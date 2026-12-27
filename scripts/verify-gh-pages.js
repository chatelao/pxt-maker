#!/usr/bin/env node
/**
 * Post-build verification for GitHub Pages (built/packaged/pxt-maker):
 * 1. Validates targetconfig.json galleries, markdown structure (## headings + codecards),
 *    referenced board docs, libs/<board>/pxt.json, and static card images.
 * 2. Serves built/packaged/pxt-maker under /pxt-maker/ and launches headless Chrome:
 *    - Verifies all gallery categories & board cards render on the home page with valid images.
 *    - Initializes each board in an example sketch ("New Project") and verifies the editor
 *      and board simulator SVG render without errors.
 *
 * Usage:
 *   node scripts/verify-gh-pages.js [--static-only] [--url https://chatelao.github.io/pxt-maker/]
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn, execSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const PACKAGED_DIR = path.join(ROOT, "built", "packaged", "pxt-maker");

const args = process.argv.slice(2);
const staticOnly = args.includes("--static-only");
const urlIdx = args.indexOf("--url");
const externalUrl = urlIdx !== -1 ? args[urlIdx + 1] : null;

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".wasm": "application/wasm",
    ".hex": "text/plain; charset=utf-8",
    ".uf2": "application/octet-stream",
    ".md": "text/markdown; charset=utf-8",
};

function loadPxtLib() {
    const candidates = [
        path.join(ROOT, "node_modules", "pxt-core", "built", "pxtlib.js"),
        path.join(ROOT, "..", "pxt", "built", "pxtlib.js"),
    ];
    for (const c of candidates) {
        if (fs.existsSync(c)) {
            return require(c);
        }
    }
    return null;
}

function parseGalleryFallback(md) {
    // Mirrors pxt.gallery.parseGalleryMardown requirement: ## <heading> before ### ~ codecard
    const galleries = [];
    let incard = false;
    let name = undefined;
    let cardsSource = "";
    for (const line of md.split(/\r?\n/)) {
        if (/^## /.test(line)) {
            name = line.slice(2).trim();
        } else if (/^(### ~ |```)codecard$/.test(line)) {
            incard = true;
        } else if (/^(### ~|```)$/.test(line)) {
            incard = false;
            if (name && cardsSource) {
                const cards = [];
                for (const block of cardsSource.split(/\n---\s*\n/)) {
                    const card = {};
                    for (const l of block.split(/\r?\n/)) {
                        const m = /^\s*\*\s*(\w+)\s*:\s*(.*)$/.exec(l);
                        if (m) card[m[1]] = m[2].trim();
                    }
                    if (Object.keys(card).length > 0) cards.push(card);
                }
                if (cards.length > 0) galleries.push({ name, cards });
            }
            cardsSource = "";
            name = undefined;
        } else if (incard) {
            cardsSource += line + "\n";
        }
    }
    return galleries;
}

function validateStaticStructures() {
    console.log("=== 1. Validating gallery structures & board assets ===");
    const targetConfigPath = path.join(ROOT, "targetconfig.json");
    if (!fs.existsSync(targetConfigPath)) {
        throw new Error(`Missing targetconfig.json at ${targetConfigPath}`);
    }
    const targetConfig = JSON.parse(fs.readFileSync(targetConfigPath, "utf8"));
    const galleriesCfg = targetConfig.galleries || {};
    const categoryNames = Object.keys(galleriesCfg);
    if (categoryNames.length === 0) {
        throw new Error("targetconfig.json has no galleries defined");
    }

    const pxtLib = loadPxtLib();
    const parseGallery = pxtLib && pxtLib.gallery && typeof pxtLib.gallery.parseGalleryMardown === "function"
        ? (md) => pxtLib.gallery.parseGalleryMardown(md)
        : parseGalleryFallback;

    const hasPackaged = fs.existsSync(PACKAGED_DIR);
    if (!externalUrl && !staticOnly && !hasPackaged) {
        throw new Error(`Packaged output not found at ${PACKAGED_DIR}. Run 'pxt staticpkg' first.`);
    }

    const expectedGalleries = [];
    const errors = [];

    for (const category of categoryNames) {
        const galleryUrl = typeof galleriesCfg[category] === "string"
            ? galleriesCfg[category]
            : galleriesCfg[category]?.url;
        if (!galleryUrl) {
            errors.push(`Gallery "${category}" has no URL in targetconfig.json`);
            continue;
        }
        const galleryMdPath = path.join(ROOT, "docs", galleryUrl.replace(/^\//, "") + ".md");
        if (!fs.existsSync(galleryMdPath)) {
            errors.push(`Gallery "${category}" markdown not found: ${galleryMdPath}`);
            continue;
        }
        const md = fs.readFileSync(galleryMdPath, "utf8");
        const sections = parseGallery(md);
        const cards = sections.flatMap(s => s.cards || []);
        if (cards.length === 0) {
            errors.push(
                `Gallery "${category}" (${galleryMdPath}) parsed to 0 cards! ` +
                `Ensure a '## <Heading>' precedes '### ~ codecard'.`
            );
            continue;
        }

        console.log(`  ✓ ${category}: ${cards.length} board(s)`);
        expectedGalleries.push({ category, cards });

        for (const card of cards) {
            if (!card.name) {
                errors.push(`Card without name in gallery "${category}"`);
                continue;
            }
            if (!card.url) {
                errors.push(`Card "${card.name}" in "${category}" has no url`);
                continue;
            }
            const boardMdPath = path.join(ROOT, "docs", card.url.replace(/^\//, "") + ".md");
            if (!fs.existsSync(boardMdPath)) {
                errors.push(`Board doc missing for "${card.name}": ${boardMdPath}`);
            } else {
                const boardMd = fs.readFileSync(boardMdPath, "utf8");
                const pkgMatch = /```package\s*\n([^\n`]+)/.exec(boardMd);
                if (!pkgMatch) {
                    errors.push(`Board doc ${boardMdPath} has no \`\`\`package block`);
                } else {
                    const pkgName = pkgMatch[1].trim().split("=")[0].trim();
                    const libDir = path.join(ROOT, "libs", pkgName);
                    if (!fs.existsSync(path.join(libDir, "pxt.json"))) {
                        errors.push(`Board library missing pxt.json: ${libDir}`);
                    }
                    const hasBoardSvg =
                        fs.existsSync(path.join(libDir, "board.svg")) ||
                        fs.existsSync(path.join(libDir, "boardhd.svg")) ||
                        fs.existsSync(path.join(libDir, "board.json"));
                    if (!hasBoardSvg) {
                        errors.push(`Board library missing board.svg/boardhd.svg/board.json: ${libDir}`);
                    }
                }
            }

            if (card.imageUrl && card.imageUrl.startsWith("/static/")) {
                const srcImg = path.join(ROOT, "docs", card.imageUrl.replace(/^\//, ""));
                if (!fs.existsSync(srcImg)) {
                    errors.push(`Card "${card.name}" imageUrl missing in docs/: ${srcImg}`);
                }
                if (hasPackaged) {
                    const pkgImg = path.join(PACKAGED_DIR, "docs", card.imageUrl.replace(/^\//, ""));
                    if (!fs.existsSync(pkgImg)) {
                        errors.push(`Card "${card.name}" imageUrl missing in packaged bundle: ${pkgImg}`);
                    }
                }
            }
        }
    }

    if (hasPackaged) {
        const hexcacheDir = path.join(PACKAGED_DIR, "hexcache");
        if (fs.existsSync(hexcacheDir)) {
            const jsonFiles = fs.readdirSync(hexcacheDir).filter(f => f.endsWith(".json"));
            for (const jf of jsonFiles) {
                try {
                    const data = JSON.parse(fs.readFileSync(path.join(hexcacheDir, jf), "utf8"));
                    if (Array.isArray(data.hex) && data.hex.length > 0) {
                        const firstBytes = Buffer.from(data.hex.join(""), "base64");
                        // ESP32-C6 image magic (0xE9) with chipId == 13 at offset 12
                        if (firstBytes.length >= 14 && firstBytes[0] === 0xE9 && firstBytes.readUInt16LE(12) === 13) {
                            if (!Array.isArray(data.bootloaderHex) || data.bootloaderHex.length === 0) {
                                errors.push(`ESP32-C6 hexcache ${jf} is missing bootloaderHex`);
                            } else {
                                const bootBytes = Buffer.from(data.bootloaderHex.join(""), "base64");
                                if (bootBytes.length < 1 || bootBytes[0] !== 0xE9) {
                                    errors.push(`ESP32-C6 hexcache ${jf} has invalid bootloaderHex magic`);
                                }
                            }
                            if (!Array.isArray(data.partitionTableHex) || data.partitionTableHex.length === 0) {
                                errors.push(`ESP32-C6 hexcache ${jf} is missing partitionTableHex`);
                            } else {
                                const ptBytes = Buffer.from(data.partitionTableHex.join(""), "base64");
                                if (ptBytes.length < 2 || ptBytes[0] !== 0xAA || ptBytes[1] !== 0x50) {
                                    errors.push(`ESP32-C6 hexcache ${jf} has invalid partitionTableHex magic`);
                                }
                            }
                        }
                    }
                } catch (e) {
                    errors.push(`Failed to inspect hexcache ${jf}: ${e.message}`);
                }
            }
        }
    }

    if (errors.length > 0) {
        throw new Error("Static structure validation failed:\n  - " + errors.join("\n  - "));
    }
    return expectedGalleries;
}

function startStaticServer() {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
            let rel = urlPath;
            if (rel === "/pxt-maker" || rel === "/pxt-maker/") {
                rel = "/index.html";
            } else if (rel.startsWith("/pxt-maker/")) {
                rel = rel.slice("/pxt-maker".length);
            } else if (rel === "/") {
                res.writeHead(302, { Location: "/pxt-maker/" });
                res.end();
                return;
            }

            let filePath = path.join(PACKAGED_DIR, rel);
            if (!filePath.startsWith(PACKAGED_DIR)) {
                res.writeHead(403);
                res.end("Forbidden");
                return;
            }
            if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
                filePath = path.join(filePath, "index.html");
            }
            if (!fs.existsSync(filePath)) {
                res.writeHead(404);
                res.end("Not found: " + urlPath);
                return;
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
    throw new Error("No Chrome/Chromium binary found in PATH");
}

async function connectCdp(port, getChromeOutput) {
    let wsUrl;
    for (let i = 0; i < 120; i++) {
        await new Promise(r => setTimeout(r, 250));
        try {
            const res = await fetch(`http://127.0.0.1:${port}/json`);
            const targets = await res.json();
            const page = targets.find(t => t.type === "page");
            if (page && page.webSocketDebuggerUrl) {
                wsUrl = page.webSocketDebuggerUrl;
                break;
            }
        } catch {}
    }
    if (!wsUrl) {
        const out = getChromeOutput ? getChromeOutput() : "";
        throw new Error(`Timed out waiting for Chrome CDP endpoint on port ${port}${out ? "\nChrome output:\n" + out : ""}`);
    }

    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve);
        ws.addEventListener("error", reject);
    });

    let nextId = 1;
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const id = nextId++;
        const timer = setTimeout(() => {
            ws.removeEventListener("message", handler);
            reject(new Error(`CDP timeout for ${method}`));
        }, 30000);
        const handler = (ev) => {
            const msg = JSON.parse(ev.data);
            if (msg.id === id) {
                clearTimeout(timer);
                ws.removeEventListener("message", handler);
                if (msg.error) reject(new Error(JSON.stringify(msg.error)));
                else resolve(msg.result);
            }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
    });

    const evalJs = async (expression) => {
        const res = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        if (res.exceptionDetails) {
            throw new Error(`JS error: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
        }
        return res.result ? res.result.value : undefined;
    };

    return { ws, call, evalJs };
}

async function waitForHomeCards(evalJs, expectedTotal) {
    for (let i = 0; i < 60; i++) {
        const count = await evalJs(`document.querySelectorAll(".ui.card.example").length`);
        if (count >= expectedTotal) {
            await new Promise(r => setTimeout(r, 1000));
            return;
        }
        await new Promise(r => setTimeout(r, 500));
    }
    throw new Error(`Timed out waiting for >= ${expectedTotal} board cards on home page`);
}

async function verifyInBrowser(baseUrl, expectedGalleries) {
    console.log(`\n=== 2. Verifying live UI & board initialization at ${baseUrl} ===`);
    const chromeBin = findChromeBinary();
    console.log(`  Using browser: ${chromeBin}`);
    const cdpPort = 9222 + Math.floor(Math.random() * 500);
    const userDataDir = fs.mkdtempSync("/tmp/pxt-verify-chrome-");

    let chromeLog = "";
    const chrome = spawn(chromeBin, [
        "--headless=new",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--no-first-run",
        "--no-default-browser-check",
        `--user-data-dir=${userDataDir}`,
        `--remote-debugging-port=${cdpPort}`,
        "--window-size=1280,1800",
        baseUrl,
    ], { stdio: ["ignore", "pipe", "pipe"] });
    chrome.stdout.on("data", d => { chromeLog += d.toString(); });
    chrome.stderr.on("data", d => { chromeLog += d.toString(); });

    try {
        const { ws, call, evalJs } = await connectCdp(cdpPort, () => chromeLog.slice(-2000));
        await call("Runtime.enable");

        const pageExceptions = [];
        ws.addEventListener("message", (ev) => {
            const msg = JSON.parse(ev.data);
            if (msg.method === "Runtime.exceptionThrown") {
                const ed = msg.params.exceptionDetails || {};
                const desc = ed.exception?.description || ed.exception?.value || ed.text || "Unknown JS exception";
                pageExceptions.push(`${desc} (${ed.url || "no-url"}:${ed.lineNumber || 0})`);
            }
        });

        const totalExpected = expectedGalleries.reduce((acc, g) => acc + g.cards.length, 0);
        await waitForHomeCards(evalJs, totalExpected);

        // Verify every category heading and card count on home page
        const domGalleries = await evalJs(`(() => {
            const result = [];
            const headers = Array.from(document.querySelectorAll(".carouselcomponent .carouselheader, h2"));
            for (const h of headers) {
                const title = h.textContent.trim();
                const container = h.parentElement;
                const cards = container ? Array.from(container.querySelectorAll(".ui.card.example")) : [];
                if (cards.length > 0 || ${JSON.stringify(expectedGalleries.map(g => g.category))}.includes(title)) {
                    result.push({
                        title,
                        cards: cards.map(c => ({
                            name: c.querySelector(".header")?.textContent?.trim() || c.innerText.trim(),
                            imgUrl: c.querySelector(".cardimage")?.getAttribute("data-src") || null
                        }))
                    });
                }
            }
            return result;
        })()`);

        const homeErrors = [];
        for (const exp of expectedGalleries) {
            const found = domGalleries.find(g => g.title === exp.category);
            if (!found) {
                homeErrors.push(`Category "${exp.category}" not found on home page`);
                continue;
            }
            if (found.cards.length !== exp.cards.length) {
                homeErrors.push(
                    `Category "${exp.category}" rendered ${found.cards.length} cards, expected ${exp.cards.length}`
                );
            }
            for (const expCard of exp.cards) {
                const rendered = found.cards.find(c => c.name === expCard.name);
                if (!rendered) {
                    homeErrors.push(`Board "${expCard.name}" missing from "${exp.category}" on home page`);
                } else if (rendered.imgUrl) {
                    const status = await evalJs(`fetch(${JSON.stringify(rendered.imgUrl)}).then(r => r.status).catch(() => 0)`);
                    if (status !== 200) {
                        homeErrors.push(`Image for "${expCard.name}" returned HTTP ${status}: ${rendered.imgUrl}`);
                    }
                }
            }
            console.log(`  ✓ Home category "${exp.category}": ${found.cards.length}/${exp.cards.length} boards + images OK`);
        }
        if (homeErrors.length > 0) {
            throw new Error("Home page verification failed:\n  - " + homeErrors.join("\n  - "));
        }

        // Test initializing every board in an example sketch
        console.log(`\n=== 3. Initializing each of ${totalExpected} boards in an example sketch ===`);
        const precompiledCategories = new Set(["Christmas Trees", "Seeed Studio", "Raspberry", "Adafruit"]);
        const boardErrors = [];
        for (const exp of expectedGalleries) {
            const requireSimSvg = precompiledCategories.has(exp.category);
            for (const card of exp.cards) {
                const label = `[${exp.category}] ${card.name}`;
                try {
                    await waitForHomeCards(evalJs, totalExpected);

                    const clicked = await evalJs(`(() => {
                        const cards = Array.from(document.querySelectorAll(".ui.card.example"));
                        const el = cards.find(c => (c.querySelector(".header")?.textContent?.trim() || c.innerText.trim()) === ${JSON.stringify(card.name)});
                        if (!el) return false;
                        el.scrollIntoView();
                        el.click();
                        return true;
                    })()`);
                    if (!clicked) throw new Error("Card element not found to click");

                    // Wait for detailview primary action button ('New Project' / 'Start Tutorial') and click it
                    let btnClicked = false;
                    for (let i = 0; i < 20; i++) {
                        btnClicked = await evalJs(`(() => {
                            const btn = document.querySelector(".detailview .actions button.approve, .detailview .actions .ui.button.approve, .detailview button.approve, .detailview .ui.button.approve");
                            if (btn) { btn.click(); return true; }
                            return false;
                        })()`);
                        if (btnClicked) break;
                        await new Promise(r => setTimeout(r, 250));
                    }
                    if (!btnClicked) throw new Error("Detail view action button did not appear");

                    const isTutorial = card.cardType === "tutorial";

                    // Wait for editor + simulator iframe (and simulator SVG for precompiled boards)
                    let simState = null;
                    const maxPolls = requireSimSvg ? 90 : 30;
                    for (let i = 0; i < maxPolls; i++) {
                        simState = await evalJs(`(() => {
                            const activeModal = document.querySelector(".ui.modal.active");
                            if (activeModal && activeModal.classList.contains("hintdialog")) {
                                const okBtn = activeModal.querySelector("button.green, button.approve, .ui.button.approve");
                                if (okBtn) okBtn.click();
                            }
                            const nonHintModal = activeModal && !activeModal.classList.contains("hintdialog") ? activeModal : null;
                            const home = document.querySelector(".projectsdialog");
                            const sim = document.querySelector("#boardview iframe, .simframe iframe");
                            let simSvgW = 0, simSvgH = 0;
                            try {
                                const svg = sim?.contentDocument?.querySelector("svg");
                                const box = svg?.getBoundingClientRect();
                                simSvgW = box?.width || 0;
                                simSvgH = box?.height || 0;
                            } catch {}
                            const errModal = nonHintModal?.querySelector(".header")?.textContent?.trim() || null;
                            const editorReady = !!document.querySelector(".blocklySvg") || !!document.querySelector(".monaco-editor");
                            const tutorialReady = (!!document.querySelector(".tutorial-container") || !!document.querySelector("#tutorialcard")) && !!document.querySelector(".blocklySvg");
                            return {
                                homeExists: !!home,
                                simExists: !!sim,
                                simSvgW,
                                simSvgH,
                                errModal,
                                editorReady,
                                tutorialReady
                            };
                        })()`);
                        if (simState.errModal) {
                            throw new Error(`Error modal shown: ${simState.errModal}`);
                        }
                        const simOk = requireSimSvg ? (simState.simSvgW > 0 && simState.simSvgH > 0) : simState.simExists;
                        const modeReady = isTutorial ? simState.tutorialReady : simState.editorReady;
                        if (!simState.homeExists && simState.simExists && simOk && modeReady) {
                            break;
                        }
                        await new Promise(r => setTimeout(r, 500));
                    }

                    const simReady = requireSimSvg ? (simState.simSvgW > 0 && simState.simSvgH > 0) : simState.simExists;
                    const modeReady = isTutorial ? simState.tutorialReady : simState.editorReady;
                    if (!simState || simState.homeExists || !simState.simExists || !simReady || !modeReady) {
                        throw new Error(`Board sketch/simulator did not initialize cleanly: ${JSON.stringify(simState)}`);
                    }

                    const simNote = simState.simSvgW > 0
                        ? `sim SVG ${Math.round(simState.simSvgW)}x${Math.round(simState.simSvgH)}`
                        : "editor + sim iframe OK (no static hexcache)";

                    if (isTutorial) {
                        // Allow tutorial block filters to settle and check for decompile warnings
                        await new Promise(r => setTimeout(r, 1500));
                        const tutInit = await evalJs(`(() => {
                            const text = document.body?.innerText || "";
                            const catCount = document.querySelectorAll(".blocklyTreeRow, .blocklyToolboxCategory").length;
                            return {
                                filterWarn: text.includes("Could not filter tutorial blocks"),
                                catCount
                            };
                        })()`);
                        if (tutInit.filterWarn) {
                            throw new Error("Tutorial showed 'Could not filter tutorial blocks' warning");
                        }
                        if (tutInit.catCount < 1) {
                            throw new Error("Tutorial toolbox has no Blockly categories");
                        }

                        let stepsVisited = 1;
                        let finishFound = false;
                        for (let s = 0; s < 12; s++) {
                            const stepState = await evalJs(`(() => {
                                const fin = document.querySelector(".tutorial-container button[aria-label='Finish the tutorial.'], #tutorialcard button.orange");
                                if (fin) return { finish: true };
                                const next = document.querySelector(".tutorial-container button[aria-label='Go to the next step of the tutorial.'], #tutorialcard .nextbutton");
                                if (next && !next.disabled && !next.classList.contains("disabled")) {
                                    next.click();
                                    return { finish: false, advanced: true };
                                }
                                return { finish: false, advanced: false };
                            })()`);
                            if (stepState.finish) {
                                finishFound = true;
                                break;
                            }
                            if (!stepState.advanced) break;
                            stepsVisited++;
                            await new Promise(r => setTimeout(r, 250));
                        }
                        if (!finishFound || stepsVisited < 4) {
                            throw new Error(`Tutorial did not complete expected steps cleanly (finish=${finishFound}, stepsVisited=${stepsVisited})`);
                        }
                        console.log(`  ✓ ${label} (${simNote}, tutorial OK, ${stepsVisited} steps)`);
                    } else {
                        // Switch to JavaScript editor and run a minimal Blink sketch in the simulator
                        const jsClicked = await evalJs(`(() => {
                            const btn = document.querySelector(".javascript-menuitem");
                            if (!btn) return false;
                            btn.click();
                            return true;
                        })()`);
                        if (!jsClicked) throw new Error("JavaScript editor toggle (.javascript-menuitem) not found");

                        let monacoReady = false;
                        const monacoPolls = requireSimSvg ? 40 : 12;
                        for (let i = 0; i < monacoPolls; i++) {
                            monacoReady = await evalJs(`(() => {
                                const ta = document.querySelector(".monaco-editor textarea.inputarea");
                                if (!ta) return false;
                                ta.focus();
                                return true;
                            })()`);
                            if (monacoReady) break;
                            await new Promise(r => setTimeout(r, 250));
                        }

                        let blinkNote = "editor + sim iframe OK (no static hexcache)";
                        if (!monacoReady) {
                            if (requireSimSvg) {
                                throw new Error("Monaco editor did not load after switching to JavaScript");
                            }
                        } else {
                            await new Promise(r => setTimeout(r, 300));
                            // Replace editor content with minimal Blink sketch via CDP selectAll + Backspace + ClipboardEvent paste
                            await call("Input.dispatchKeyEvent", { type: "keyDown", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65, commands: ["selectAll"] });
                            await call("Input.dispatchKeyEvent", { type: "keyUp", modifiers: 2, key: "a", code: "KeyA", windowsVirtualKeyCode: 65 });
                            await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
                            await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
                            const blinkCode = card.name === "Adafruit QT Py SAMD21"
                                ? "forever(function () {\n    pixel.setColor(0x00ff00)\n    pause(100)\n    pixel.setColor(0x000000)\n    pause(100)\n})\n"
                                : "forever(function () {\n    pins.LED.digitalWrite(true)\n    pause(100)\n    pins.LED.digitalWrite(false)\n    pause(100)\n})\n";
                            await evalJs(`(() => {
                                const ta = document.querySelector(".monaco-editor textarea.inputarea");
                                ta.focus();
                                const dt = new DataTransfer();
                                dt.setData("text/plain", ${JSON.stringify(blinkCode)});
                                ta.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
                            })()`);

                            // Wait for compilation & simulator run
                            await new Promise(r => setTimeout(r, 1500));
                            let blinkState = null;
                            const blinkPolls = requireSimSvg ? 40 : 12;
                            for (let i = 0; i < blinkPolls; i++) {
                                blinkState = await evalJs(`(() => {
                                    const sim = document.querySelector("#boardview iframe, .simframe iframe");
                                    const w = sim?.contentWindow;
                                    const playBtn = document.querySelector("button.play-button");
                                    if (playBtn && playBtn.title === "Start the simulator") playBtn.click();
                                    return {
                                        tsErrors: document.querySelectorAll(".monaco-editor .squiggly-error").length,
                                        running: !!(w?.pxsim?.runtime && !w.pxsim.runtime.dead),
                                        playTitle: playBtn?.title || ""
                                    };
                                })()`);
                                if (blinkState.tsErrors === 0 && (requireSimSvg ? (blinkState.running && blinkState.playTitle === "Stop the simulator") : i >= 4)) {
                                    break;
                                }
                                await new Promise(r => setTimeout(r, 500));
                            }
                            if (blinkState && blinkState.tsErrors > 0) {
                                const editorText = await evalJs(`document.querySelector(".monaco-editor .view-lines")?.innerText || ""`);
                                throw new Error(`Blink sketch had ${blinkState.tsErrors} TypeScript error(s). Editor text:\n${editorText}`);
                            }
                            if (requireSimSvg && (!blinkState || !blinkState.running)) {
                                throw new Error(`Blink simulator did not start running: ${JSON.stringify(blinkState)}`);
                            }
                            blinkNote = blinkState?.running ? "blink sim running" : "blink TS OK";
                        }
                        console.log(`  ✓ ${label} (${simNote}, ${blinkNote})`);
                    }

                    // Return to home screen cleanly for next board
                    await call("Page.navigate", { url: baseUrl });
                } catch (err) {
                    boardErrors.push(`${label}: ${err.message}`);
                    console.error(`  ✗ ${label}: ${err.message}`);
                    await call("Page.navigate", { url: baseUrl }).catch(() => {});
                }
            }
        }

        // 3. Verify direct deep links (#board:... and #tutorial:...)
        console.log("\nVerifying direct deep links...");
        await waitForHomeCards(evalJs, totalExpected);
        const deepLinks = [
            {
                name: "Christmas Tree ESP32-C6 board",
                url: `${baseUrl}#board:xmas-tree-pro`,
                check: async () => {
                    for (let i = 0; i < 60; i++) {
                        try {
                            const s = await evalJs(`(() => ({
                                ready: document.readyState,
                                home: !!document.querySelector(".home-screen, .projects-carousel"),
                                editor: !!document.querySelector("#blocksArea, .blocklySvg, .monaco-editor"),
                                sim: !!document.querySelector("#boardview iframe, .simframe iframe")
                            }))()`);
                            if (s && !s.home && s.editor && s.sim) return s;
                        } catch {}
                        await new Promise(r => setTimeout(r, 500));
                    }
                    throw new Error("Timed out waiting for #board:xmas-tree-pro editor");
                }
            },
            {
                name: "OpAmp Signal Amplifier tutorial",
                url: `${baseUrl}#tutorial:/projects/seeed/opamp-tutorial`,
                check: async () => {
                    for (let i = 0; i < 60; i++) {
                        try {
                            const s = await evalJs(`(() => ({
                                ready: document.readyState,
                                home: !!document.querySelector(".home-screen, .projects-carousel"),
                                tutorial: !!document.querySelector(".tutorial-container, .tutorialWrapper, #tutorialcard"),
                                editor: !!document.querySelector("#blocksArea, .blocklySvg, .monaco-editor")
                            }))()`);
                            if (s && !s.home && s.tutorial && s.editor) return s;
                        } catch {}
                        await new Promise(r => setTimeout(r, 500));
                    }
                    throw new Error("Timed out waiting for #tutorial:/projects/seeed/opamp-tutorial");
                }
            }
        ];
        for (const dl of deepLinks) {
            try {
                await evalJs(`window.location.href = ${JSON.stringify(dl.url)}; window.location.reload();`);
                await new Promise(r => setTimeout(r, 1000));
                await dl.check();
                console.log(`  ✓ Deep link: ${dl.name}`);
            } catch (err) {
                boardErrors.push(`Deep link (${dl.name}): ${err.message}`);
                console.error(`  ✗ Deep link (${dl.name}): ${err.message}`);
            }
        }

        if (pageExceptions.length > 0) {
            throw new Error("Uncaught page JS exceptions:\n  - " + pageExceptions.join("\n  - "));
        }
        if (boardErrors.length > 0) {
            throw new Error("Board initialization checks failed:\n  - " + boardErrors.join("\n  - "));
        }

        ws.close();
    } finally {
        chrome.kill("SIGKILL");
        await new Promise(r => setTimeout(r, 300));
        try {
            fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        } catch {}
    }
}

async function main() {
    const expectedGalleries = validateStaticStructures();
    if (staticOnly) {
        console.log("\nStatic structure validation passed (--static-only).");
        return;
    }

    let serverObj = null;
    try {
        const targetUrl = externalUrl || (serverObj = await startStaticServer()).url;
        await verifyInBrowser(targetUrl, expectedGalleries);
        console.log("\nAll GitHub Pages structure, display, and board initialization checks PASSED!");
    } finally {
        if (serverObj) serverObj.server.close();
    }
}

main().catch((err) => {
    console.error("\nVERIFICATION FAILED:\n" + err.stack);
    process.exit(1);
});
