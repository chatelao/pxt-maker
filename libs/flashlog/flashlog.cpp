#include "pxt.h"

#undef P0_0
#undef P0_1
#undef P0_2
#undef P0_3
#undef P0_4
#undef P0_5
#undef P0_6
#undef P0_7
#undef P0_8
#undef P0_9
#undef P0_10
#undef P0_11
#undef P0_12
#undef P0_13
#undef P0_14
#undef P0_15
#undef P0_16
#undef P0_17
#undef P0_18
#undef P0_19
#undef P0_20
#undef P0_21
#undef P0_22
#undef P0_23
#undef P0_24
#undef P0_25
#undef P0_26
#undef P0_27
#undef P0_28
#undef P0_29
#undef P0_30
#undef P0_31
#undef P1_0
#undef P1_1
#undef P1_2
#undef P1_3
#undef P1_4
#undef P1_5
#undef P1_6
#undef P1_7
#undef P1_8
#undef P1_9
#undef P1_10
#undef P1_11
#undef P1_12
#undef P1_13
#undef P1_14
#undef P1_15
#define PinName MicroBitPinName

#include "MicroBitLog.h"
#include "NRF52TouchSensor.h"

#undef PinName

enum class FlashLogTimeStampFormat {
    //% block="none"
    None = 0,
    //% block="milliseconds"
    Milliseconds = 1,
    //% block="seconds"
    Seconds = 10,
    //% block="minutes"
    Minutes = 600,
    //% block="hours"
    Hours = 36000,
    //% block="days"
    Days = 864000
};

namespace pxt {

static codal::MicroBitLog *mbLog = nullptr;

static codal::MicroBitLog &getFlashLog() {
    if (!mbLog) {
        auto *t1 = (codal::NRFLowLevelTimer *)allocateTimer();
        auto *t2 = (codal::NRFLowLevelTimer *)allocateTimer();
        auto *adc = new codal::NRF52ADC(*t1, 91);
        auto *touch = new codal::NRF52TouchSensor(*t2);
        auto *io = new codal::MicroBitIO(*adc, *touch);
        auto *ser = new codal::NRF52Serial(io->usbTx, io->usbRx, NRF_UARTE0);
        auto *i2c = new codal::MicroBitI2C(io->sda, io->scl);
        auto *power = new codal::MicroBitPowerManager(*i2c, *io, *t1);
        auto *flash = new codal::MicroBitUSBFlashManager(*i2c, *io, *power);
        mbLog = new codal::MicroBitLog(*flash, *power, *ser);
    }
    return *mbLog;
}

} // namespace pxt

namespace flashlog {

//%
int beginRow() {
    return pxt::getFlashLog().beginRow();
}

//%
int logData(String key, String value) {
    if (NULL == key || NULL == value)
        return DEVICE_INVALID_PARAMETER;
    return pxt::getFlashLog().logData(
        codal::ManagedString(key->getUTF8Data(), key->getUTF8Size()),
        codal::ManagedString(value->getUTF8Data(), value->getUTF8Size())
    );
}

//%
int logString(String value) {
    if (NULL == value)
        return DEVICE_INVALID_PARAMETER;
    return pxt::getFlashLog().logString(
        codal::ManagedString(value->getUTF8Data(), value->getUTF8Size())
    );
}

//%
int endRow() {
    return pxt::getFlashLog().endRow();
}

//%
void clear(bool fullErase) {
    pxt::getFlashLog().clear(fullErase);
}

//%
void setTimeStamp(FlashLogTimeStampFormat format) {
    pxt::getFlashLog().setTimeStamp((codal::TimeStampFormat)format);
}

//%
void setSerialMirroring(bool enable) {
    pxt::getFlashLog().setSerialMirroring(enable);
}

//%
int getNumberOfRows(int fromRowIndex = 0) {
    return pxt::getFlashLog().getNumberOfRows(fromRowIndex);
}

//%
String getRows(int fromRowIndex, int nRows) {
    codal::ManagedString s = pxt::getFlashLog().getRows(fromRowIndex, nRows);
    return mkString(s.toCharArray(), s.length());
}

} // namespace flashlog
