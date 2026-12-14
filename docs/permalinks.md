# Direct Deep Links & Permalinks

You can open boards, examples, tutorials, and pre-configured module combinations directly via URL without clicking through the home page.

## URL Formats

Base URL: `https://chatelao.github.io/pxt-maker/`

| Target | Permalink | Example |
| :--- | :--- | :--- |
| **Board (new project)** | `#board:<boardId>` | `#board:xmas-tree-pro` |
| **Board + editor** | `#board:<blocks\|js\|py>:<boardId>` | `#board:js:seeed-xiao-esp32c6` |
| **Board + modules** | `#board:<boardId>+<mod1>,<mod2>` | `#board:seeed-xiao-esp32c6+neopixel,servos` |
| **Template** | `#template:<docPath>` | `#template:/projects/microbit/flashing-heart` |
| **Tutorial** | `#tutorial:<docPath>` | `#tutorial:/projects/seeed/opamp-tutorial` |
| **Example** | `#example:<docPath>` | `#example:/projects/seeed/comparator-tutorial` |
| **Query fallback** | `?board=<id>&ext=<m1,m2>` / `?tutorial=<path>` | `?board=xmas-tree-pro` |

## Quick Examples

* **Christmas Tree ESP32-C6 (new Blocks project):**
  `https://chatelao.github.io/pxt-maker/#board:xmas-tree-pro`
* **OpAmp Signal Amplifier (XIAO RA4M1 tutorial):**
  `https://chatelao.github.io/pxt-maker/#tutorial:/projects/seeed/opamp-tutorial`
* **Seeed XIAO ESP32-C6 with NeoPixel & Servos:**
  `https://chatelao.github.io/pxt-maker/#board:seeed-xiao-esp32c6+neopixel,servos`

## Copying Permalinks from the UI

Click any board, example, or tutorial card on the home page and select **Share** to copy its direct permalink (with optional Blocks / JavaScript / Python selection).
