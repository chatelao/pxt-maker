#include "microbit_v2.h"
#include "NRF52TouchSensor.h"
#include "TouchButton.h"
#include "LSM303Magnetometer.h"

namespace pxt {

static codal::NRF52TouchSensor *logoTouchSensor = nullptr;
static codal::TouchButton *logoTouchButton = nullptr;
static codal::LSM303Magnetometer *mbCompass = nullptr;
static codal::CoordinateSpace mbCompassSpace(codal::SIMPLE_CARTESIAN);

static codal::TouchButton &getLogoButton() {
    if (!logoTouchButton) {
        auto *timer = (codal::NRFLowLevelTimer *)allocateTimer();
        logoTouchSensor = new codal::NRF52TouchSensor(*timer);
        auto *pin = getPin(P1_4);
        logoTouchButton = new codal::TouchButton(*pin, *logoTouchSensor, 3500);
        logoTouchButton->init();
    }
    return *logoTouchButton;
}

static codal::Compass &getCompass() {
    if (!mbCompass) {
        auto *i2c = getI2C(getPin(P0_16), getPin(P0_8));
        auto *intPin = getPin(P0_25);
        mbCompass = new codal::LSM303Magnetometer(*i2c, *intPin, mbCompassSpace);
        mbCompass->init();
    }
    return *mbCompass;
}

} // namespace pxt

namespace input {

//%
void onLogoEvent(TouchButtonEvent action, Action body) {
    auto &btn = pxt::getLogoButton();
    pxt::registerWithDal(btn.id, (int)action, body);
}

//%
bool logoIsPressed() {
    return pxt::getLogoButton().isPressed();
}

//%
int compassHeading() {
    return pxt::getCompass().heading();
}

//%
TNumber magneticForce(int dimension) {
    auto &c = pxt::getCompass();
    double d = 0;
    switch (dimension) {
        case 0: d = c.getX(); break;
        case 1: d = c.getY(); break;
        case 2: d = c.getZ(); break;
        case 3: d = c.getFieldStrength(); break;
    }
    return fromDouble(d / 1000.0);
}

//%
void calibrateCompass() {
    pxt::getCompass().calibrate();
}

} // namespace input
