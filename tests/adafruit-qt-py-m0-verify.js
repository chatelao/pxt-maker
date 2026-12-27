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
    assert.ok(pxtarget.bundleddirs.includes("libs/core---samd"), "missing libs/core---samd in bundleddirs");
    assert.ok(pxtarget.bundleddirs.includes("libs/adafruit-qt-py-m0"), "missing libs/adafruit-qt-py-m0 in bundleddirs");

    const v = pxtarget.variants.samd21;
    assert.ok(v, "missing variants.samd21");
    assert.strictEqual(v.compile.hasHex, true);
    assert.strictEqual(v.compile.flashEnd, 262144);
    assert.strictEqual(v.compile.uf2Family, "0x68ed2b88");
    assert.strictEqual(v.compileService.codalBinary, "CIRCUIT_PLAYGROUND");
    console.log("✔ pxtarget.json samd21 variant & adafruit-qt-py-m0 bundleddir verified");
}

function verifyBoardFiles() {
    const boardDir = path.join(makerDir, "libs/adafruit-qt-py-m0");
    const pxtJson = JSON.parse(fs.readFileSync(path.join(boardDir, "pxt.json"), "utf8"));
    assert.strictEqual(pxtJson.compileServiceVariant, "samd21");
    assert.strictEqual(pxtJson.dependencies["core---samd"], "file:../core---samd");
    assert.strictEqual(pxtJson.dependencies["pixel"], "file:../pixel");
    assert.ok(pxtJson.files.includes("init.ts"), "init.ts must be included to power PA15 NeoPixel rail");

    const boardJson = JSON.parse(fs.readFileSync(path.join(boardDir, "board.json"), "utf8"));
    assert.strictEqual(boardJson.driveDisplayName, "QTPY_BOOT");
    assert.strictEqual(boardJson.visual.pinBlocks.length, 14, "expected 14 QT Py edge pins");
    assert.strictEqual(boardJson.i2cPins.SDA, "D4");
    assert.strictEqual(boardJson.i2cPins.SCL, "D5");
    assert.strictEqual(boardJson.spiPins.MOSI, "D10");
    assert.strictEqual(boardJson.spiPins.MISO, "D9");
    assert.strictEqual(boardJson.spiPins.SCK, "D8");
    assert.ok(boardJson.onboardComponents.includes("pixel"), "expected onboard pixel component");
    assert.ok(fs.existsSync(path.join(boardDir, "board.svg")), "adafruit-qt-py-m0/board.svg must exist");

    const deviceDts = fs.readFileSync(path.join(boardDir, "device.d.ts"), "utf8");
    assert.ok(!/\btouchA(?:8|9|10)\b/.test(deviceDts), "A8/A9/A10 (PA11/PA09/PA10) are NO_TOUCH and panic in CapTouchButton");
    assert.ok(!/\bconst A[45]:/.test(deviceDts), "D4/SDA (PA16) and D5/SCL (PA17) have no ADC on QT Py SAMD21");
    assert.ok(fs.existsSync(path.join(makerDir, "docs/boards/adafruit-qt-py-m0.md")), "board docs must exist");
    assert.ok(fs.existsSync(path.join(makerDir, "docs/static/libs/adafruit-qt-py-m0.svg")), "board thumbnail SVG must exist");
    console.log("✔ adafruit-qt-py-m0/board.json, board.svg, device.d.ts, and docs verified");
}

async function verifySamplesCompile() {
    pxtarget.bundledpkgs = pxtarget.bundledpkgs || {};
    pxtarget.versions = pxtarget.versions || { target: "0.0.0", pxt: "0.0.0" };
    pxt.setAppTarget(pxtarget);

    const boardDir = path.join(makerDir, "libs/adafruit-qt-py-m0");
    const sampleTest = fs.readFileSync(path.join(boardDir, "test.ts"), "utf8");

    const fileSystem = loadPackageFiles(boardDir, "pxt_modules/adafruit-qt-py-m0/", commonLibsDir, new Set(), {}, true);
    loadPackageFiles(path.join(commonLibsDir, "base"), "pxt_modules/base/", commonLibsDir, new Set(), fileSystem, true);
    const baseBuiltDir = fs.existsSync(path.join(makerDir, "libs/base/built/pxt-core.d.ts"))
        ? path.join(makerDir, "libs/base/built")
        : path.resolve(makerDir, "../pxt/libs/pxt-common");
    fileSystem["pxt_modules/base/pxt-core.d.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-core.d.ts"), "utf8");
    fileSystem["pxt_modules/base/pxt-helpers.ts"] = fs.readFileSync(path.join(baseBuiltDir, "pxt-helpers.ts"), "utf8");

    fileSystem["pxt.json"] = JSON.stringify({
        name: "adafruit-qt-py-m0-samples",
        dependencies: {
            "adafruit-qt-py-m0": "file:pxt_modules/adafruit-qt-py-m0"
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
    assert.strictEqual(res.success, true, "expected all QT Py SAMD21 samples to compile without errors");
    assert.ok(res.outfiles[pxtc.BINARY_JS], "expected binary.js simulator output");
    console.log("✔ All Adafruit QT Py SAMD21 samples (pixel, light, GPIO, ADC, DAC, PWM, touch, Serial, I2C, SPI) compiled cleanly (JS simulator)!");
}

async function verifyNativeUf2Build() {
    const os = require("os");
    const pxtBin = path.resolve(makerDir, "../pxt/built/pxt.js");
    const boardDir = path.join(makerDir, "libs/adafruit-qt-py-m0");

    // Ubuntu 24.04 GCC 13 emits .LVU debug views inside codal-core Timer.h's .data section.
    const realGxx = execFileSync("command", ["-v", "arm-none-eabi-g++"], { shell: "/bin/sh", encoding: "utf8" }).trim();
    const wrapDir = fs.mkdtempSync(path.join(os.tmpdir(), "pxt-qtpy-gxx-"));
    try {
        const shimPath = path.join(wrapDir, "arm-none-eabi-g++");
        fs.writeFileSync(shimPath, `#!/bin/sh\nexec ${JSON.stringify(realGxx)} "$@" -gno-variable-location-views -g0\n`, { mode: 0o755 });

        const cmakeCache = path.join(boardDir, "built/codal/build/CMakeCache.txt");
        if (fs.existsSync(cmakeCache)) {
            const cacheText = fs.readFileSync(cmakeCache, "utf8");
            const m = cacheText.match(/^CMAKE_CXX_COMPILER:FILEPATH=(.+)$/m);
            if (m && !fs.existsSync(m[1].trim())) {
                fs.rmSync(path.join(boardDir, "built/codal/build"), { recursive: true, force: true });
            }
        }

        execFileSync(
            process.execPath,
            [pxtBin, "build", "--localbuild", "--hwvariant", "samd21"],
            {
                cwd: boardDir,
                env: Object.assign({}, process.env, {
                    PATH: `${wrapDir}:${process.env.PATH}`,
                    CMAKE_POLICY_VERSION_MINIMUM: "3.5",
                    PXT_FORCE_LOCAL: "1",
                    PXT_NODOCKER: "force"
                }),
                stdio: "inherit"
            }
        );
    } finally {
        fs.rmSync(wrapDir, { recursive: true, force: true });
    }

    const uf2Path = path.join(boardDir, "built", "binary.uf2");
    assert.ok(fs.existsSync(uf2Path), `expected ${uf2Path} to exist`);
    const buf = fs.readFileSync(uf2Path);
    assert.ok(buf.length > 10 * 1024 && buf.length % 512 === 0, "UF2 size must be non-empty multiple of 512");

    assert.strictEqual(buf.readUInt32LE(0), 0x0a324655, "UF2 magic0");
    assert.strictEqual(buf.readUInt32LE(4), 0x9e5d5157, "UF2 magic1");
    assert.strictEqual(buf.readUInt32LE(8) & 0x2000, 0x2000, "UF2 familyID present flag");
    assert.strictEqual(buf.readUInt32LE(12), 0x2000, "SAMD21 UF2 bootloader offset 0x2000");
    assert.strictEqual(buf.readUInt32LE(16), 256, "UF2 256-byte flash payload");
    assert.strictEqual(buf.readUInt32LE(28), 0x68ed2b88, "SAMD21 UF2 family ID 0x68ed2b88");
    assert.strictEqual(buf.readUInt32LE(508), 0x0ab16f30, "UF2 magicEnd");

    console.log(`✔ adafruit-qt-py-m0: Native SAMD21 UF2 compiled & verified (${buf.length} bytes, familyId=0x68ed2b88, addr=0x2000)`);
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
