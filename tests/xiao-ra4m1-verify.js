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
    assert.ok(pxtarget.bundleddirs.includes("libs/core---ra4m1"), "missing libs/core---ra4m1 in bundleddirs");
    assert.ok(pxtarget.bundleddirs.includes("libs/seeed-xiao-ra4m1"), "missing libs/seeed-xiao-ra4m1 in bundleddirs");

    const v = pxtarget.variants.ra4m1;
    assert.ok(v, "missing variants.ra4m1");
    assert.strictEqual(v.compile.hasHex, true);
    assert.strictEqual(v.compile.webDFU, true);
    assert.strictEqual(v.compile.dfuBaseAddr, 0x4000);
    assert.strictEqual(v.compile.ramSize, 32768);
    assert.strictEqual(v.compile.flashEnd, 262144);
    assert.strictEqual(v.compileService.codalBinary, "XIAO-RA4M1");
    console.log("✔ pxtarget.json ra4m1 variant & bundleddirs verified");
}

function verifyBoardFiles() {
    const boardDir = path.join(makerDir, "libs/seeed-xiao-ra4m1");
    const pxtJson = JSON.parse(fs.readFileSync(path.join(boardDir, "pxt.json"), "utf8"));
    assert.strictEqual(pxtJson.compileServiceVariant, "ra4m1");
    assert.strictEqual(pxtJson.dependencies["core---ra4m1"], "file:../core---ra4m1");

    const boardJson = JSON.parse(fs.readFileSync(path.join(boardDir, "board.json"), "utf8"));
    assert.strictEqual(boardJson.driveDisplayName, "XIAO-RA4M1");
    assert.strictEqual(boardJson.visual.pinBlocks.length, 14, "expected 14 XIAO edge pins");
    assert.strictEqual(boardJson.i2cPins.SDA, "D4");
    assert.strictEqual(boardJson.i2cPins.SCL, "D5");
    assert.strictEqual(boardJson.spiPins.MOSI, "D10");
    assert.strictEqual(boardJson.spiPins.MISO, "D9");
    assert.strictEqual(boardJson.spiPins.SCK, "D8");
    assert.ok(boardJson.onboardComponents.includes("pixel"));
    assert.ok(fs.existsSync(path.join(boardDir, "board.svg")), "seeed-xiao-ra4m1/board.svg must exist");
    console.log("✔ seeed-xiao-ra4m1/board.json and board.svg verified");
}

async function verifySamplesCompile() {
    pxtarget.bundledpkgs = pxtarget.bundledpkgs || {};
    pxtarget.versions = pxtarget.versions || { target: "0.0.0", pxt: "0.0.0" };
    pxt.setAppTarget(pxtarget);

    const boardDir = path.join(makerDir, "libs/seeed-xiao-ra4m1");
    const sampleTest = fs.readFileSync(path.join(boardDir, "test.ts"), "utf8");

    const fileSystem = loadPackageFiles(boardDir, "pxt_modules/seeed-xiao-ra4m1/", commonLibsDir, new Set(), {}, true);
    loadPackageFiles(path.join(commonLibsDir, "base"), "pxt_modules/base/", commonLibsDir, new Set(), fileSystem, true);
    const baseBuiltDir = fs.existsSync(path.join(makerDir, "libs/base/built/pxt-core.d.ts"))
        ? path.join(makerDir, "libs/base/built")
        : path.resolve(makerDir, "../pxt/libs/pxt-common");
    fileSystem["pxt_modules/base/pxt-core.d.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-core.d.ts"), "utf8");
    fileSystem["pxt_modules/base/pxt-helpers.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-helpers.ts"), "utf8");

    fileSystem["pxt.json"] = JSON.stringify({
        name: "xiao-ra4m1-samples",
        dependencies: {
            "seeed-xiao-ra4m1": "file:pxt_modules/seeed-xiao-ra4m1"
        },
        files: ["main.ts"]
    });
    fileSystem["main.ts"] = sampleTest;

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
    const targetOpts = { isNative: false, hasHex: false, switches: {} };
    const opts = await mainPkg.getCompileOptionsAsync(targetOpts);
    const res = pxtc.compile(opts);
    if (!res.success) {
        console.error("Diagnostics:", JSON.stringify(res.diagnostics, null, 2));
    }
    assert.strictEqual(res.success, true, "expected XIAO RA4M1 samples to compile without errors");
    assert.ok(res.outfiles[pxtc.BINARY_JS], "expected binary.js simulator output");
    console.log("✔ XIAO RA4M1 samples compiled cleanly (JS simulator)!");
}

async function verifyNativeHexBuild() {
    const pxtBin = path.resolve(makerDir, "../pxt/built/pxt.js");
    const boardDir = path.join(makerDir, "libs/seeed-xiao-ra4m1");

    execFileSync(
        process.execPath,
        [pxtBin, "build", "--localbuild", "--hwvariant", "ra4m1"],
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

    const hexPath = path.join(boardDir, "built", "binary.hex");
    assert.ok(fs.existsSync(hexPath), `expected ${hexPath} to exist`);
    const hex = fs.readFileSync(hexPath, "utf8");
    assert.ok(hex.includes(":020000040000FA") || hex.startsWith(":"), "expected valid Intel HEX output");
    console.log(`✔ seeed-xiao-ra4m1: Native RA4M1 HEX compiled & verified (${hex.length} chars)`);
}

(async () => {
    verifyTargetConfig();
    verifyBoardFiles();
    await verifySamplesCompile();
    await verifyNativeHexBuild();
})().catch(err => {
    console.error(err);
    process.exit(1);
});
