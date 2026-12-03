#include "ledmatrix.h"
#include "MicroBitDisplay.h"

namespace pxt {

PXT_VTABLE(RefMImage, ValType::Object)

RefMImage::RefMImage(ImageData *d) : PXT_VTABLE_INIT(RefMImage), img(d) {
    img->incr();
}

void RefMImage::destroy(RefMImage *t) {
    t->img->decr();
}

void RefMImage::print(RefMImage *t) {
    DMESG("RefMImage %p size=%d x %d", t, t->img->width, t->img->height);
}

void RefMImage::makeWritable() {
    if (img->isReadOnly()) {
        codal::Image i(img);
        img = i.clone().leakData();
    }
}

void RefMImage::scan(RefMImage *t) {}

unsigned RefMImage::gcsize(RefMImage *t) {
    return (sizeof(*t) + 3) >> 2;
}

static inline ImageData *imageBytes(ImageLiteral lit) {
    return (ImageData *)(void *)lit;
}

static const codal::MatrixPoint ledMatrixPositions[5 * 5] = {
    {0, 0}, {0, 1}, {0, 2}, {0, 3}, {0, 4},
    {1, 0}, {1, 1}, {1, 2}, {1, 3}, {1, 4},
    {2, 0}, {2, 1}, {2, 2}, {2, 3}, {2, 4},
    {3, 0}, {3, 1}, {3, 2}, {3, 3}, {3, 4},
    {4, 0}, {4, 1}, {4, 2}, {4, 3}, {4, 4}
};

static codal::MicroBitDisplay *ledMatrixDisplay = nullptr;
static codal::Pin *ledRowPins[5];
static codal::Pin *ledColPins[5];
static codal::MatrixMap ledMatrixMap;

static codal::MicroBitDisplay &getDisplay() {
    if (!ledMatrixDisplay) {
        // micro:bit V2 (nRF52833) 5x5 LED Matrix pins
        ledRowPins[0] = getPin(P0_21);
        ledRowPins[1] = getPin(P0_22);
        ledRowPins[2] = getPin(P0_15);
        ledRowPins[3] = getPin(P0_24);
        ledRowPins[4] = getPin(P0_19);

        ledColPins[0] = getPin(P0_28);
        ledColPins[1] = getPin(P0_11);
        ledColPins[2] = getPin(P0_31);
        ledColPins[3] = getPin(P1_5);
        ledColPins[4] = getPin(P0_30);

        ledMatrixMap = {5, 5, 5, 5, ledRowPins, ledColPins, ledMatrixPositions};
        auto *timer = (codal::NRFLowLevelTimer *)allocateTimer();
        ledMatrixDisplay = new codal::MicroBitDisplay(*timer, ledMatrixMap);
        ledMatrixDisplay->NRF52LEDMatrix::init();
    }
    return *ledMatrixDisplay;
}

} // namespace pxt

using pxt::MImage;
using pxt::RefMImage;
using pxt::imageBytes;
using pxt::getDisplay;

namespace images {
//%
MImage createImage(ImageLiteral leds) {
    return NEW_GC(RefMImage, imageBytes(leds));
}

//%
MImage createBigImage(ImageLiteral leds) {
    return createImage(leds);
}
} // namespace images

namespace LedImageMethods {
//%
void plotImage(MImage i, int xOffset = 0) {
    getDisplay().print(codal::Image(i->img), -xOffset, 0, 0, 0);
}

//%
void showImage(MImage sprite, int xOffset, int interval = 400) {
    getDisplay().print(codal::Image(sprite->img), -xOffset, 0, 0, interval);
}

//%
void plotFrame(MImage i, int xOffset) {
    plotImage(i, xOffset * i->img->height);
}

//%
void scrollImage(MImage id, int frameOffset, int interval) {
    codal::Image i(id->img);
    getDisplay().animate(i, interval, frameOffset, DISPLAY_ANIMATE_DEFAULT_POS, 0);
}

//%
void clear(MImage i) {
    i->makeWritable();
    codal::Image(i->img).clear();
}

//%
void setPixelBrightness(MImage i, int x, int y, int value) {
    i->makeWritable();
    codal::Image(i->img).setPixelValue(x, y, value);
}

//%
int pixelBrightness(MImage i, int x, int y) {
    int pix = codal::Image(i->img).getPixelValue(x, y);
    return pix < 0 ? 0 : pix;
}

//%
int width(MImage i) {
    return i->img->width;
}

//%
int height(MImage i) {
    return i->img->height;
}

//%
void setPixel(MImage i, int x, int y, bool value) {
    setPixelBrightness(i, x, y, value ? 255 : 0);
}

//%
bool pixel(MImage i, int x, int y) {
    return pixelBrightness(i, x, y) > 0;
}

//%
void showFrame(MImage i, int frame, int interval = 400) {
    showImage(i, frame * i->img->height, interval);
}
} // namespace LedImageMethods

namespace basic {
//%
void showLeds(ImageLiteral leds, int interval = 400) {
    getDisplay().print(codal::Image(imageBytes(leds)), 0, 0, 0, interval);
}

//%
void showString(String text, int interval = 150) {
    if (interval <= 0)
        interval = 1;
    int l = text ? text->getUTF8Size() : 0;
    if (l == 0) {
        getDisplay().clear();
        fiber_sleep(interval * 5);
    } else if (l > 1) {
        getDisplay().scroll(codal::ManagedString(text->getUTF8Data(), l), interval);
    } else {
        getDisplay().printChar(text->getUTF8Data()[0], interval * 5);
    }
}

//%
void clearScreen() {
    getDisplay().image.clear();
}

//%
void showAnimation(ImageLiteral leds, int interval = 400) {
    getDisplay().animate(codal::Image(imageBytes(leds)), interval, 5, 0, 0);
}

//%
void plotLeds(ImageLiteral leds) {
    codal::Image i(imageBytes(leds));
    getDisplay().print(i, 0, 0, 0, 0);
}
} // namespace basic

namespace led {
//%
void plot(int x, int y) {
    getDisplay().image.setPixelValue(x, y, 0xff);
}

//%
void plotBrightness(int x, int y, int brightness) {
    if (brightness < 0) brightness = 0;
    if (brightness > 0xff) brightness = 0xff;
    auto &disp = getDisplay();
    if (brightness != 0 && brightness != 0xff && disp.getDisplayMode() != DISPLAY_MODE_GREYSCALE)
        disp.setDisplayMode(DISPLAY_MODE_GREYSCALE);
    disp.image.setPixelValue(x, y, brightness);
}

//%
void unplot(int x, int y) {
    getDisplay().image.setPixelValue(x, y, 0);
}

//%
int pointBrightness(int x, int y) {
    return getDisplay().image.getPixelValue(x, y);
}

//%
int brightness() {
    return getDisplay().getBrightness();
}

//%
void setBrightness(int value) {
    getDisplay().setBrightness(value);
}

//%
void stopAnimation() {
    getDisplay().stopAnimation();
}

//%
void setDisplayMode(DisplayMode_ mode) {
    getDisplay().setDisplayMode((codal::DisplayMode)mode);
}

//%
DisplayMode_ displayMode() {
    return (DisplayMode_)getDisplay().getDisplayMode();
}

//%
void enable(bool on) {
    if (on)
        getDisplay().enable();
    else
        getDisplay().disable();
}

//%
MImage screenshot() {
    auto d = getDisplay().screenShot().leakData();
    auto r = NEW_GC(RefMImage, d);
    d->decr();
    return r;
}
} // namespace led
