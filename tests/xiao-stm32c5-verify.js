const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { execFileSync } = require("child_process");

require("../../pxt/built/pxt.js");
const { loadPackageFiles } = require("./pxt-package-loader");

const makerDir = path.resolve(__dirname, "..");
const commonLibsDir = path.resolve(makerDir, "../pxt-common-packages/libs");
const pxtarget = JSON.parse(fs.readFileSync(path.join(makerDir, "pxtarget.json"), "utf8"));

const EXPECTED_UF2_FAMILY = 0x00c5c5c5;
const EXPECTED_APP_BASE = 0x08008000;

function verifyTargetConfig() {
    assert.ok(pxtarget.bundleddirs.includes("libs/core---stm32c5"), "missing libs/core---stm32c5 in bundleddirs");
    assert.ok(pxtarget.bundleddirs.includes("libs/seeed-xiao-stm32c5"), "missing libs/seeed-xiao-stm32c5 in bundleddirs");

    const v = pxtarget.variants.stm32c5;
    assert.ok(v, "missing variants.stm32c5");
    assert.strictEqual(v.compile.hasHex, true);
    assert.strictEqual(v.compile.useUF2, true);
    assert.strictEqual(v.compile.webUSB, false);
    assert.strictEqual(v.compile.uf2Family, "0x00C5C5C5");
    assert.strictEqual(v.compile.ramSize, 262144);
    assert.strictEqual(v.compile.flashEnd, 1048576);
    assert.strictEqual(v.compile.flashUsableEnd, undefined, "flashUsableEnd must be omitted for STM32C5");
    assert.strictEqual(v.compileService.codalBinary, "XIAO-STM32C5");
    console.log("✔ pxtarget.json stm32c5 variant & bundleddirs verified");
}

function verifyBoardAndDalFiles() {
    const coreDir = path.join(makerDir, "libs/core---stm32c5");
    const dal = fs.readFileSync(path.join(coreDir, "dal.d.ts"), "utf8");
    assert.ok(dal.includes("DEV_NUM_PINS = 80"), "expected DEV_NUM_PINS = 80 in core---stm32c5/dal.d.ts");
    assert.ok(dal.includes("PXT_UF2_FAMILY = 12961221"), "expected PXT_UF2_FAMILY = 0x00C5C5C5 (12961221)");
    assert.ok(dal.includes("PE_2 = 66"), "expected PE_2 = 66 in core---stm32c5/dal.d.ts");

    const boardDir = path.join(makerDir, "libs/seeed-xiao-stm32c5");
    const pxtJson = JSON.parse(fs.readFileSync(path.join(boardDir, "pxt.json"), "utf8"));
    assert.strictEqual(pxtJson.compileServiceVariant, "stm32c5");
    assert.strictEqual(pxtJson.dependencies["core---stm32c5"], "file:../core---stm32c5");

    const boardJson = JSON.parse(fs.readFileSync(path.join(boardDir, "board.json"), "utf8"));
    assert.strictEqual(boardJson.driveDisplayName, "XIAOC5BOOT");
    assert.strictEqual(boardJson.visual.pinBlocks.length, 14, "expected 14 XIAO edge pins");
    assert.strictEqual(boardJson.i2cPins.SDA, "D4");
    assert.strictEqual(boardJson.i2cPins.SCL, "D5");
    assert.strictEqual(boardJson.spiPins.MOSI, "D10");
    assert.strictEqual(boardJson.spiPins.MISO, "D9");
    assert.strictEqual(boardJson.spiPins.SCK, "D8");
    assert.ok(fs.existsSync(path.join(boardDir, "board.svg")), "seeed-xiao-stm32c5/board.svg must exist");
    console.log("✔ seeed-xiao-stm32c5 and core---stm32c5 files verified");
}

async function verifySamplesCompile() {
    pxtarget.bundledpkgs = pxtarget.bundledpkgs || {};
    pxtarget.versions = pxtarget.versions || { target: "0.0.0", pxt: "0.0.0" };
    pxt.setAppTarget(pxtarget);

    const boardDir = path.join(makerDir, "libs/seeed-xiao-stm32c5");
    const sampleTest = fs.readFileSync(path.join(boardDir, "test.ts"), "utf8");

    const fileSystem = loadPackageFiles(boardDir, "pxt_modules/seeed-xiao-stm32c5/", commonLibsDir, new Set(), {}, true);
    loadPackageFiles(path.join(commonLibsDir, "base"), "pxt_modules/base/", commonLibsDir, new Set(), fileSystem, true);
    const baseBuiltDir = fs.existsSync(path.join(makerDir, "libs/base/built/pxt-core.d.ts"))
        ? path.join(makerDir, "libs/base/built")
        : path.resolve(makerDir, "../pxt/libs/pxt-common");
    fileSystem["pxt_modules/base/pxt-core.d.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-core.d.ts"), "utf8");
    fileSystem["pxt_modules/base/pxt-helpers.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-helpers.ts"), "utf8");

    fileSystem["pxt.json"] = JSON.stringify({
        name: "xiao-stm32c5-samples",
        dependencies: {
            "seeed-xiao-stm32c5": "file:pxt_modules/seeed-xiao-stm32c5"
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
    assert.strictEqual(res.success, true, "expected XIAO STM32C5 samples to compile without errors");
    assert.ok(res.outfiles[pxtc.BINARY_JS], "expected binary.js simulator output");
    console.log("✔ XIAO STM32C5 samples compiled cleanly (JS simulator)!");
}

async function verifyNativeUf2Build() {
    const pxtBin = path.resolve(makerDir, "../pxt/built/pxt.js");
    const boardDir = path.join(makerDir, "libs/seeed-xiao-stm32c5");

    execFileSync(
        process.execPath,
        [pxtBin, "build", "--localbuild", "--hwvariant", "stm32c5"],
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
    assert.ok(buf.length >= 512 && buf.length % 512 === 0, "UF2 must be a non-empty multiple of 512 bytes");
    assert.strictEqual(buf.readUInt32LE(0), 0x0a324655, "bad UF2 magic0");
    assert.strictEqual(buf.readUInt32LE(4), 0x9e5d5157, "bad UF2 magic1");
    assert.strictEqual(buf.readUInt32LE(12), EXPECTED_APP_BASE, `expected UF2 start addr 0x${EXPECTED_APP_BASE.toString(16)}`);
    assert.strictEqual(buf.readUInt32LE(28), EXPECTED_UF2_FAMILY, `expected UF2 familyId 0x${EXPECTED_UF2_FAMILY.toString(16)}`);
    assert.strictEqual(buf.readUInt32LE(508), 0x0ab16f30, "bad UF2 magicEnd");
    console.log(`✔ seeed-xiao-stm32c5: Native UF2 verified (${buf.length} bytes, family=0x00c5c5c5, addr=0x08008000)`);
}

(async () => {
    verifyTargetConfig();
    verifyBoardAndDalFiles();
    await verifySamplesCompile();
    await verifyNativeUf2Build();
})().catch(err => {
    console.error(err);
    process.exit(1);
});
