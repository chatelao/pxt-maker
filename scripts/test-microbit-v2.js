#!/usr/bin/env node
/**
 * Dedicated end-to-end simulator test for BBC micro:bit V2 in built/packaged/pxt-maker.
 * Verifies:
 *   1. Board initialization & 5x5 LED matrix + A/B buttons SVG rendering.
 *   2. basic.showIcon(IconNames.Heart) renders the exact 5x5 Heart pattern.
 *   3. led.plot, led.plotBrightness (greyscale), microbit-game sprite, and Button A click event.
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn, execSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const PACKAGED_DIR = path.join(ROOT, "built", "packaged", "pxt-maker");

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".wasm": "application/wasm",
    ".hex": "text/plain; charset=utf-8",
};

function startStaticServer() {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
            let rel = urlPath;
            if (rel === "/pxt-maker" || rel === "/pxt-maker/") rel = "/index.html";
            else if (rel.startsWith("/pxt-maker/")) rel = rel.slice("/pxt-maker".length);
            else if (rel === "/") {
                res.writeHead(302, { Location: "/pxt-maker/" });
                res.end();
                return;
            }
            let filePath = path.join(PACKAGED_DIR, rel);
            if (!filePath.startsWith(PACKAGED_DIR)) {
                res.writeHead(403); res.end("Forbidden"); return;
            }
            if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
                filePath = path.join(filePath, "index.html");
            }
            if (!fs.existsSync(filePath)) {
                console.error("  [404]", urlPath);
                res.writeHead(404); res.end("Not found"); return;
            }
            const ext = path.extname(filePath).toLowerCase();
            res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
            fs.createReadStream(filePath).pipe(res);
        });
        server.on("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const addr = server.address();
            resolve({ server, url: `http://127.0.0.1:${addr.port}/pxt-maker/` });
        });
    });
}

function findChromeBinary() {
    for (const bin of ["google-chrome", "chromium", "chromium-browser"]) {
        try {
            const out = execSync(`which ${bin}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
            if (out) return out;
        } catch {}
    }
    throw new Error("No Chrome/Chromium binary found");
}

async function connectCdp(port) {
    let wsUrl;
    for (let i = 0; i < 80; i++) {
        await new Promise(r => setTimeout(r, 250));
        try {
            const res = await fetch(`http://127.0.0.1:${port}/json`);
            const targets = await res.json();
            const page = targets.find(t => t.type === "page");
            if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
        } catch {}
    }
    if (!wsUrl) throw new Error("CDP timeout");
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => { ws.addEventListener("open", resolve); ws.addEventListener("error", reject); });
    let nextId = 1;
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const id = nextId++;
        const timer = setTimeout(() => { ws.removeEventListener("message", handler); reject(new Error(`CDP timeout: ${method}`)); }, 30000);
        const handler = (ev) => {
            const msg = JSON.parse(ev.data);
            if (msg.id === id) {
                clearTimeout(timer); ws.removeEventListener("message", handler);
                if (msg.error) reject(new Error(JSON.stringify(msg.error)));
                else resolve(msg.result);
            }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJs = async (expression) => {
        const res = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        if (res.exceptionDetails) throw new Error(`JS error: ${res.exceptionDetails.text}`);
        return res.result ? res.result.value : undefined;
    };
    return { ws, call, evalJs };
}

async function main() {
    if (!fs.existsSync(PACKAGED_DIR)) {
        throw new Error(`Missing packaged dir at ${PACKAGED_DIR}`);
    }
    const { server, url } = await startStaticServer();
    const chromeBin = findChromeBinary();
    const cdpPort = 9300 + Math.floor(Math.random() * 400);
    const userDataDir = fs.mkdtempSync("/tmp/pxt-microbit-test-");
    const chrome = spawn(chromeBin, [
        "--headless=new", "--no-sandbox", "--disable-setuid-sandbox",
        "--disable-gpu", "--disable-dev-shm-usage", "--no-first-run",
        "--no-default-browser-check", `--user-data-dir=${userDataDir}`,
        `--remote-debugging-port=${cdpPort}`, "--window-size=1280,1400", url,
    ], { stdio: "ignore" });

    try {
        const { ws, call, evalJs } = await connectCdp(cdpPort);
        await call("Runtime.enable");
        const logs = [];
        ws.addEventListener("message", (ev) => {
            const msg = JSON.parse(ev.data);
            if (msg.method === "Runtime.exceptionThrown") {
                const d = msg.params.exceptionDetails;
                logs.push("EXCEPTION: " + (d?.exception?.description || d?.text || JSON.stringify(d)));
            } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
                logs.push("CONSOLE_ERR: " + (msg.params.args || []).map(a => a.value || a.description).join(" "));
            }
        });

        // 1. Open BBC micro:bit V2 card
        for (let i = 0; i < 60; i++) {
            const found = await evalJs(`(() => {
                const cards = Array.from(document.querySelectorAll(".ui.card.example"));
                const el = cards.find(c => (c.querySelector(".header")?.textContent?.trim() || "") === "BBC micro:bit V2");
                if (el) { el.click(); return true; }
                return false;
            })()`);
            if (found) break;
            await new Promise(r => setTimeout(r, 300));
        }
        for (let i = 0; i < 30; i++) {
            const clicked = await evalJs(`(() => {
                const btn = document.querySelector(".detailview button.approve, .detailview .ui.button.approve");
                if (btn) { btn.click(); return true; }
                return false;
            })()`);
            if (clicked) break;
            await new Promise(r => setTimeout(r, 250));
        }

        // 2. Wait for 25 LEDs + 2 buttons in simulator SVG
        let leds = [];
        for (let i = 0; i < 60; i++) {
            leds = await evalJs(`(() => {
                const doc = document.querySelector("#boardview iframe, .simframe iframe")?.contentDocument;
                if (!doc) return [];
                return Array.from(doc.querySelectorAll("circle.sim-led")).map(c => parseFloat(c.style.opacity || "0"));
            })()`);
            if (leds.length === 25 && leds.some(v => v > 0)) break;
            await new Promise(r => setTimeout(r, 500));
        }
        if (leds.length !== 25) {
            const diag = await evalJs(`(() => {
                const sim = document.querySelector("#boardview iframe, .simframe iframe");
                const errModal = document.querySelector(".ui.modal.active")?.innerText || null;
                return {
                    url: location.href,
                    simExists: !!sim,
                    simSrc: sim?.src || null,
                    simHtml: sim?.contentDocument?.body?.innerHTML?.slice(0, 400) || null,
                    errModal,
                    playTitle: document.querySelector("button.play-button")?.title || null,
                };
            })()`);
            throw new Error(`Expected 25 .sim-led circles, got ${leds.length}. Diag=${JSON.stringify(diag)} Logs=${JSON.stringify(logs)}`);
        }
        console.log("  ✓ Simulator rendered 25 .sim-led elements");

        // Verify default Heart icon (row0: .#.#., row1: #####, row2: #####, row3: .###., row4: ..#..)
        const expectedHeart = [
            0, 1, 0, 1, 0,
            1, 1, 1, 1, 1,
            1, 1, 1, 1, 1,
            0, 1, 1, 1, 0,
            0, 0, 1, 0, 0,
        ];
        for (let idx = 0; idx < 25; idx++) {
            const on = leds[idx] > 0.5 ? 1 : 0;
            if (on !== expectedHeart[idx]) {
                throw new Error(`Heart pattern mismatch at index ${idx}: got ${leds[idx]}, expected ${expectedHeart[idx]}`);
            }
        }
        console.log("  ✓ basic.showIcon(IconNames.Heart) verified pixel-for-pixel");

        // 3. Switch to JavaScript and test led.plot, led.plotBrightness, game.createSprite, Button A click
        await evalJs(`document.querySelector(".javascript-menuitem").click()`);
        for (let i = 0; i < 40; i++) {
            const ok = await evalJs(`(() => { const ta = document.querySelector(".monaco-editor textarea.inputarea"); if (ta) { ta.focus(); return true; } return false; })()`);
            if (ok) break;
            await new Promise(r => setTimeout(r, 250));
        }

        await call("Input.dispatchKeyEvent", { type: "keyDown", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
        await call("Input.dispatchKeyEvent", { type: "keyUp", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
        await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
        await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });

        const testCode = [
            "music.play(soundExpression.happy, music.PlaybackMode.UntilDone)",
            "music.setBuiltInSpeakerEnabled(true)",
            "datalogger.log(datalogger.createCV(\"temp\", 22))",
            "record.setMicGain(record.AudioLevels.Medium)",
            "record.startRecording(record.BlockingState.Blocking)",
            "led.plot(0, 0)",
            "led.plotBrightness(2, 2, 128)",
            "let heading = input.compassHeading()",
            "input.buttonA.onEvent(ButtonEvent.Click, function () {",
            "    led.plot(1, 0)",
            "})",
            "input.onButtonPressed(input.buttonB, function () {",
            "    led.plot(4, 0)",
            "})",
            "input.onLogoEvent(TouchButtonEvent.Pressed, function () {",
            "    led.plot(3, 0)",
            "})",
            ""
        ].join("\n");
        await call("Input.insertText", { text: testCode });
        await new Promise(r => setTimeout(r, 2000));

        let matrix = [];
        let lastMatrix = [];
        let compassText = "";
        for (let i = 0; i < 40; i++) {
            const res = await evalJs(`(() => {
                const tsErrors = document.querySelectorAll(".monaco-editor .squiggly-error").length;
                const sim = document.querySelector("#boardview iframe, .simframe iframe");
                const doc = sim?.contentDocument;
                const playBtn = document.querySelector("button.play-button");
                if (playBtn && playBtn.title === "Start the simulator") playBtn.click();
                const vals = doc ? Array.from(doc.querySelectorAll("circle.sim-led")).map(c => parseFloat(c.style.opacity || "0")) : [];
                const compass = doc?.querySelector("text.sim-compass-label")?.textContent || "";
                return { tsErrors, vals, compass };
            })()`);
            if (res.tsErrors > 0) throw new Error(`Test sketch had ${res.tsErrors} TypeScript error(s)`);
            lastMatrix = res.vals;
            compassText = res.compass;
            if (res.vals.length === 25 && res.vals[0] > 0.9 && res.vals[12] > 0.3 && res.vals[12] < 0.7 && /^\d+°$/.test(res.compass)) {
                matrix = res.vals;
                break;
            }
            await new Promise(r => setTimeout(r, 400));
        }
        if (matrix.length !== 25) {
            throw new Error(`led.plot / greyscale / compass did not render expected state. Got=${JSON.stringify(lastMatrix)} compass=${JSON.stringify(compassText)}`);
        }
        console.log(`  ✓ led.plot(0,0)=${matrix[0].toFixed(2)}, greyscale(2,2)=${matrix[12].toFixed(2)}, compass=${compassText}`);

        // 4. Simulate Button A, Button B (compat), and Touch Logo clicks
        await evalJs(`(() => {
            const doc = document.querySelector("#boardview iframe, .simframe iframe").contentDocument;
            const btns = doc.querySelectorAll("circle.sim-board-button");
            const btnA = btns[0];
            const btnB = btns[1];
            const logo = doc.querySelector(".sim-logo-touch");
            if (!btnA || !btnB || !logo) throw new Error("Button A/B or Touch Logo element not found");
            for (const el of [btnA, btnB, logo]) {
                el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
                el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
                el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
                el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
            }
        })()`);

        let btnOk = false;
        for (let i = 0; i < 20; i++) {
            btnOk = await evalJs(`(() => {
                const doc = document.querySelector("#boardview iframe, .simframe iframe").contentDocument;
                const leds = doc.querySelectorAll("circle.sim-led");
                const a = parseFloat(leds[1]?.style?.opacity || "0");
                const l = parseFloat(leds[3]?.style?.opacity || "0");
                const b = parseFloat(leds[4]?.style?.opacity || "0");
                return a > 0.9 && l > 0.9 && b > 0.9;
            })()`);
            if (btnOk) break;
            await new Promise(r => setTimeout(r, 200));
        }
        if (!btnOk) throw new Error(`Button A/B or Touch Logo click did not light expected LEDs (1,0), (3,0), (4,0)`);
        console.log("  ✓ Button A, Button B (compat), and Touch Logo click events verified");

        // 5. Test microbit-game sprite rendering
        await evalJs(`document.querySelector(".monaco-editor textarea.inputarea").focus()`);
        await call("Input.dispatchKeyEvent", { type: "keyDown", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
        await call("Input.dispatchKeyEvent", { type: "keyUp", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
        await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
        await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
        await call("Input.insertText", { text: "let sprite = game.createSprite(4, 4)\n" });
        await new Promise(r => setTimeout(r, 1500));

        let spriteLed = 0;
        for (let i = 0; i < 40; i++) {
            const res = await evalJs(`(() => {
                const tsErrors = document.querySelectorAll(".monaco-editor .squiggly-error").length;
                const playBtn = document.querySelector("button.play-button");
                if (playBtn && playBtn.title === "Start the simulator") playBtn.click();
                const doc = document.querySelector("#boardview iframe, .simframe iframe")?.contentDocument;
                const leds = doc?.querySelectorAll("circle.sim-led");
                return { tsErrors, val: leds ? parseFloat(leds[24]?.style?.opacity || "0") : 0 };
            })()`);
            if (res.tsErrors > 0) throw new Error(`game.createSprite had ${res.tsErrors} TS error(s)`);
            spriteLed = res.val;
            if (spriteLed > 0.9) break;
            await new Promise(r => setTimeout(r, 300));
        }
        if (spriteLed <= 0.9) throw new Error(`game.createSprite(4,4) did not light LED (4,4), got ${spriteLed}`);
        console.log("  ✓ microbit-game sprite(4,4) verified");

        // 6. Verify all 12 curated example cards compile and start simulator without errors
        const examples = [
            "Flashing Heart", "Name Tag", "Smiley Buttons", "Dice",
            "Rock Paper Scissors", "Compass", "Spirit Level", "Light Level Meter",
            "Love Meter", "Fireflies", "Micro Chat", "Snap the Dot"
        ];
        for (const name of examples) {
            await call("Page.navigate", { url });
            let opened = false;
            for (let i = 0; i < 40; i++) {
                opened = await evalJs(`(() => {
                    const cards = Array.from(document.querySelectorAll(".ui.card.example"));
                    const el = cards.find(c => (c.querySelector(".header")?.textContent?.trim() || "") === ${JSON.stringify(name)});
                    if (el) { el.click(); return true; }
                    return false;
                })()`);
                if (opened) break;
                await new Promise(r => setTimeout(r, 250));
            }
            if (!opened) throw new Error(`Example card "${name}" not found`);
            for (let i = 0; i < 20; i++) {
                const ok = await evalJs(`(() => {
                    const btn = document.querySelector(".detailview button.approve, .detailview .ui.button.approve");
                    if (btn) { btn.click(); return true; }
                    return false;
                })()`);
                if (ok) break;
                await new Promise(r => setTimeout(r, 200));
            }
            let exOk = false;
            for (let i = 0; i < 80; i++) {
                const st = await evalJs(`(() => {
                    const sim = document.querySelector("#boardview iframe, .simframe iframe");
                    const leds = sim?.contentDocument?.querySelectorAll("circle.sim-led")?.length || 0;
                    const errModal = document.querySelector(".ui.modal.active .header")?.textContent?.trim() || null;
                    return { leds, errModal };
                })()`);
                if (st.errModal) throw new Error(`Example "${name}" showed error modal: ${st.errModal}`);
                if (st.leds === 25) { exOk = true; break; }
                await new Promise(r => setTimeout(r, 300));
            }
            if (!exOk) {
                const diag = await evalJs(`(() => {
                    const sim = document.querySelector("#boardview iframe, .simframe iframe");
                    return {
                        url: location.href,
                        simSrc: sim?.src || null,
                        simHtml: sim?.contentDocument?.body?.innerHTML?.slice(0, 200) || null,
                        playTitle: document.querySelector("button.play-button")?.title || null,
                        tsErrors: document.querySelectorAll(".monaco-editor .squiggly-error").length,
                    };
                })()`);
                throw new Error(`Example "${name}" did not render 25 simulator LEDs: ${JSON.stringify(diag)} Logs=${JSON.stringify(logs.slice(-5))}`);
            }
        }
        console.log(`  ✓ All ${examples.length} curated micro:bit examples verified in simulator`);

        ws.close();
        console.log("\nAll BBC micro:bit V2 simulator tests passed!");
    } finally {
        chrome.kill("SIGKILL");
        server.close();
        try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    }
}

main().catch(err => {
    console.error("\n✗ micro:bit V2 test failed:", err.message || err);
    process.exit(1);
});
