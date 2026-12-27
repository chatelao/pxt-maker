const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { execFileSync } = require("child_process");

require("../../pxt/built/pxt.js");
const { loadPackageFiles } = require("./pxt-package-loader");

const makerDir = path.resolve(__dirname, "..");
const commonLibsDir = path.resolve(makerDir, "../pxt-common-packages/libs");
const pxtarget = JSON.parse(fs.readFileSync(path.join(makerDir, "pxtarget.json"), "utf8"));

function verifyTargetConfig() {
    assert.ok(pxtarget.bundleddirs.includes("libs/battery---adc"), "missing libs/battery---adc in bundleddirs");
    assert.ok(pxtarget.bundleddirs.includes("libs/seeed-xiao-rp2350"), "missing libs/seeed-xiao-rp2350 in bundleddirs");
    const v = pxtarget.variants.rp2350;
    assert.ok(v, "missing variants.rp2350");
    assert.strictEqual(v.compile.uf2Family, "0xe48bff59");
    console.log("✔ pxtarget.json rp2350 variant, battery---adc & seeed-xiao-rp2350 verified");
}

function verifyBoardFiles() {
    const boardDir = path.join(makerDir, "libs/seeed-xiao-rp2350");
    const pxtJson = JSON.parse(fs.readFileSync(path.join(boardDir, "pxt.json"), "utf8"));
    assert.strictEqual(pxtJson.compileServiceVariant, "rp2350");
    assert.strictEqual(pxtJson.dependencies["core---rp2350"], "file:../core---rp2350");
    assert.strictEqual(pxtJson.dependencies["battery---adc"], "file:../battery---adc");
    assert.ok(pxtJson.files.includes("init.ts"), "init.ts must enable NeoPixel power & configure battery---adc");

    const boardJson = JSON.parse(fs.readFileSync(path.join(boardDir, "board.json"), "utf8"));
    assert.strictEqual(boardJson.driveDisplayName, "RP2350");
    assert.strictEqual(boardJson.visual.pinBlocks.length, 14, "expected 14 XIAO edge pins");
    assert.ok(boardJson.onboardComponents.includes("pixel"), "expected onboard pixel component");
    assert.ok(fs.existsSync(path.join(boardDir, "board.svg")));
    assert.ok(fs.existsSync(path.join(makerDir, "docs/boards/seeed-xiao-rp2350.md")));
    assert.ok(fs.existsSync(path.join(makerDir, "docs/static/libs/seeed-xiao-rp2350.svg")));
    console.log("✔ seeed-xiao-rp2350/board.json, board.svg, and docs verified");
}

async function verifySamplesCompile() {
    pxtarget.bundledpkgs = pxtarget.bundledpkgs || {};
    pxtarget.versions = pxtarget.versions || { target: "0.0.0", pxt: "0.0.0" };
    pxt.setAppTarget(pxtarget);

    const boardDir = path.join(makerDir, "libs/seeed-xiao-rp2350");
    const fileSystem = loadPackageFiles(boardDir, "pxt_modules/seeed-xiao-rp2350/", commonLibsDir, new Set(), {}, true);
    loadPackageFiles(path.join(commonLibsDir, "base"), "pxt_modules/base/", commonLibsDir, new Set(), fileSystem, true);
    const baseBuiltDir = fs.existsSync(path.join(makerDir, "libs/base/built/pxt-core.d.ts"))
        ? path.join(makerDir, "libs/base/built")
        : path.resolve(makerDir, "../pxt/libs/pxt-common");
    fileSystem["pxt_modules/base/pxt-core.d.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-core.d.ts"), "utf8");
    fileSystem["pxt_modules/base/pxt-helpers.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-helpers.ts"), "utf8");

    fileSystem["pxt.json"] = JSON.stringify({
        name: "xiao-rp2350-samples",
        dependencies: {
            "seeed-xiao-rp2350": "file:pxt_modules/seeed-xiao-rp2350"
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
        console.error("Diagnostics:", JSON.stringify(res.diagnostics, null, 2));
    }
    assert.strictEqual(res.success, true, "expected all XIAO RP2350 samples to compile without errors");
    assert.ok(res.outfiles[pxtc.BINARY_JS], "expected binary.js simulator output");
    console.log("✔ All XIAO RP2350 samples (LED, NeoPixel, D0..D18, ADC, battery---adc, Serial, I2C, SPI) compiled cleanly!");
}

async function verifyNativeUf2Build() {
    const pxtBin = path.resolve(makerDir, "../pxt/built/pxt.js");
    const boardDir = path.join(makerDir, "libs/seeed-xiao-rp2350");

    execFileSync(
        process.execPath,
        [pxtBin, "build", "--localbuild", "--hwvariant", "rp2350"],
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
    assert.ok(buf.length > 10 * 1024 && buf.length % 512 === 0, "UF2 size must be non-empty multiple of 512");
    assert.strictEqual(buf.readUInt32LE(0), 0x0a324655, "UF2 magic0");
    assert.strictEqual(buf.readUInt32LE(4), 0x9e5d5157, "UF2 magic1");
    assert.strictEqual(buf.readUInt32LE(28), 0xe48bff59, "RP2350 ARM-S UF2 family ID");
    assert.strictEqual(buf.readUInt32LE(508), 0x0ab16f30, "UF2 magicEnd");
    console.log(`✔ seeed-xiao-rp2350: Native RP2350 UF2 compiled & verified (${buf.length} bytes, familyId=0xe48bff59)`);
}

(async () => {
    verifyTargetConfig();
    verifyBoardFiles();
    await verifySamplesCompile();
    if (!process.env.SKIP_NATIVE_BUILD) {
        await verifyNativeUf2Build();
    }
})().catch(err => {
    console.error(err);
    process.exit(1);
});
