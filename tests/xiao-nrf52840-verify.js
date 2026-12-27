const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { execFileSync } = require("child_process");

require("../../pxt/built/pxt.js");
const { loadPackageFiles } = require("./pxt-package-loader");

const makerDir = path.resolve(__dirname, "..");
const commonLibsDir = path.resolve(makerDir, "../pxt-common-packages/libs");
const pxtarget = JSON.parse(fs.readFileSync(path.join(makerDir, "pxtarget.json"), "utf8"));

const BOARDS = [
    {
        name: "seeed-xiao-nrf52840",
        expectedComponents: [],
        expectMic: false,
    },
    {
        name: "seeed-xiao-nrf52840-sense",
        expectedComponents: ["microphone"],
        expectMic: true,
    }
];

function verifyTargetConfig() {
    assert.ok(pxtarget.bundleddirs.includes("libs/battery---adc"), "missing libs/battery---adc in bundleddirs");
    assert.ok(pxtarget.bundleddirs.includes("libs/analog-frontend---nrf52"), "missing libs/analog-frontend---nrf52 in bundleddirs");
    for (const b of BOARDS) {
        assert.ok(pxtarget.bundleddirs.includes(`libs/${b.name}`), `missing libs/${b.name} in bundleddirs`);
    }
    const v = pxtarget.variants.nrf52840;
    assert.ok(v, "missing variants.nrf52840");
    assert.strictEqual(v.compile.uf2Family, "0xada52840");
    console.log("✔ pxtarget.json nrf52840 variant, reusable modules & board bundleddirs verified");
}

function verifyBoardFiles(b) {
    const boardDir = path.join(makerDir, "libs", b.name);
    const pxtJson = JSON.parse(fs.readFileSync(path.join(boardDir, "pxt.json"), "utf8"));
    assert.strictEqual(pxtJson.compileServiceVariant, "nrf52840");
    assert.strictEqual(pxtJson.dependencies["core---nrf52"], "file:../core---nrf52");
    assert.strictEqual(pxtJson.dependencies["battery---adc"], "file:../battery---adc");
    assert.strictEqual(pxtJson.dependencies["analog-frontend---nrf52"], "file:../analog-frontend---nrf52");
    assert.strictEqual(!!pxtJson.dependencies["microphone"], b.expectMic, `${b.name} microphone dep mismatch`);
    assert.ok(pxtJson.files.includes("init.ts"), `${b.name} must include init.ts`);

    const boardJson = JSON.parse(fs.readFileSync(path.join(boardDir, "board.json"), "utf8"));
    assert.strictEqual(boardJson.visual.pinBlocks.length, 14, `${b.name}: expected 14 XIAO edge pins`);
    assert.deepStrictEqual(boardJson.onboardComponents, b.expectedComponents);
    assert.ok(fs.existsSync(path.join(boardDir, "board.svg")));
    assert.ok(fs.existsSync(path.join(makerDir, `docs/boards/${b.name}.md`)));
    assert.ok(fs.existsSync(path.join(makerDir, `docs/static/libs/${b.name}.svg`)));
    console.log(`✔ ${b.name}/board.json, board.svg, dependencies, and docs verified`);
}

async function verifySamplesCompile(b) {
    pxtarget.bundledpkgs = pxtarget.bundledpkgs || {};
    pxtarget.versions = pxtarget.versions || { target: "0.0.0", pxt: "0.0.0" };
    pxt.setAppTarget(pxtarget);

    const boardDir = path.join(makerDir, "libs", b.name);
    const fileSystem = loadPackageFiles(boardDir, `pxt_modules/${b.name}/`, commonLibsDir, new Set(), {}, true);
    loadPackageFiles(path.join(commonLibsDir, "base"), "pxt_modules/base/", commonLibsDir, new Set(), fileSystem, true);
    const baseBuiltDir = fs.existsSync(path.join(makerDir, "libs/base/built/pxt-core.d.ts"))
        ? path.join(makerDir, "libs/base/built")
        : path.resolve(makerDir, "../pxt/libs/pxt-common");
    fileSystem["pxt_modules/base/pxt-core.d.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-core.d.ts"), "utf8");
    fileSystem["pxt_modules/base/pxt-helpers.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-helpers.ts"), "utf8");

    fileSystem["pxt.json"] = JSON.stringify({
        name: `${b.name}-samples`,
        dependencies: {
            [b.name]: `file:pxt_modules/${b.name}`
        },
        files: ["main.ts"]
    });
    fileSystem["main.ts"] = fs.readFileSync(path.join(boardDir, "test.ts"), "utf8");

    const host = {
        readFile: (pkg, fn) => {
            const p = pkg.id === "this" ? fn : `pxt_modules/${pkg.id}/${fn}`;
            return fileSystem[p] !== undefined ? fileSystem[p] : null;
        },
        writeFile: () => { },
        getHexInfoAsync: async () => ({ hex: [] }),
        cacheStoreAsync: async () => { },
        cacheGetAsync: async () => null,
        downloadPackageAsync: async () => { },
        resolveVersionAsync: async () => "*",
    };

    const mainPkg = new pxt.MainPackage(host);
    const opts = await mainPkg.getCompileOptionsAsync({ isNative: false, hasHex: false, switches: {} });
    const res = pxtc.compile(opts);
    if (!res.success) {
        console.error(`${b.name} diagnostics:`, JSON.stringify(res.diagnostics, null, 2));
    }
    assert.strictEqual(res.success, true, `expected all ${b.name} samples to compile without errors`);
    assert.ok(res.outfiles[pxtc.BINARY_JS], `expected binary.js simulator output for ${b.name}`);
    console.log(`✔ All ${b.name} samples (RGB LED, battery---adc, COMP, radio${b.expectMic ? ", PDM mic, IMU_POWER" : ""}) compiled cleanly!`);
}

async function verifyNativeBuildIfRequested(b) {
    if (!process.env.BUILD_NATIVE) return;
    const pxtBin = path.resolve(makerDir, "../pxt/built/pxt.js");
    const boardDir = path.join(makerDir, "libs", b.name);
    execFileSync(
        process.execPath,
        [pxtBin, "build", "--localbuild", "--hwvariant", "nrf52840"],
        {
            cwd: boardDir,
            env: Object.assign({}, process.env, {
                CMAKE_POLICY_VERSION_MINIMUM: "3.5",
                PXT_FORCE_LOCAL: "1",
                PXT_NODOCKER: "force"
            }),
            stdio: "inherit"
        }
    );
    const uf2Path = path.join(boardDir, "built", "binary.uf2");
    assert.ok(fs.existsSync(uf2Path), `expected ${uf2Path} to exist`);
    const buf = fs.readFileSync(uf2Path);
    assert.ok(buf.length > 10 * 1024 && buf.length % 512 === 0, `${b.name}: UF2 size must be non-empty multiple of 512`);
    assert.strictEqual(buf.readUInt32LE(0), 0x0a324655, `${b.name}: UF2 magic0`);
    assert.strictEqual(buf.readUInt32LE(4), 0x9e5d5157, `${b.name}: UF2 magic1`);
    assert.strictEqual(buf.readUInt32LE(28), 0xada52840, `${b.name}: nRF52840 UF2 family ID`);
    assert.strictEqual(buf.readUInt32LE(508), 0x0ab16f30, `${b.name}: UF2 magicEnd`);
    console.log(`✔ ${b.name}: Native nRF52840 UF2 compiled & verified (${buf.length} bytes, familyId=0xada52840)`);
}

(async () => {
    verifyTargetConfig();
    for (const b of BOARDS) {
        verifyBoardFiles(b);
        await verifySamplesCompile(b);
        await verifyNativeBuildIfRequested(b);
    }
})().catch(err => {
    console.error(err);
    process.exit(1);
});
