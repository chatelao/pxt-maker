// Christmas Tree ESP32-C6 standalone board verification
christmasTree.initTree(TreeType.PCB, 80, true);
christmasTree.fillSegment(TreeSegment.Star, 0xffd700);
christmasTree.setPixel(0, 0x00ff00);
christmasTree.show();

christmasTree.onButtonPressed(TreeButton.A, () => {
    christmasTree.clear();
    christmasTree.show();
});

radio.setGroup(42);
settings.writeNumber("xmas_boot_ok", 1);
if (settings.readNumber("xmas_boot_ok") === 1) {
    serial.writeLine("Christmas Tree ESP32-C6 OK");
}

// Verify web dropdown with identical display/value and distinct Display=Value constants (TreePalette)
let currentPalette = TreePalette.RetroC9;
web.onDropdownChanged("Theme", "Warm,Cool", "Warm", (val) => {
    serial.writeLine("Theme: " + val);
});
web.onDropdownChanged(
    "Palette",
    "Retro C9=0,Holly=1,Fairy Light=2,Snow=5,Rainbow=8",
    "0",
    (val) => {
        currentPalette = parseInt(val);
        christmasTree.setActivePalette(currentPalette);
        christmasTree.renderTwinkleTree(currentPalette);
    }
);
web.setDropdown("Palette", "Snow");
if (web.dropdownValue("Theme") === "Warm" && web.dropdownValue("Palette") === "5") {
    currentPalette = parseInt(web.dropdownValue("Palette"));
    christmasTree.setActivePalette(currentPalette);
    christmasTree.renderTwinkleTree(currentPalette);
    serial.writeLine("Dropdown Palette OK");
}
