#include "microbit_audio.h"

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

#include "MicroBitAudio.h"
#include "NRF52ADC.h"

#undef PinName

namespace pxt {

static codal::MicroBitAudio *mbAudio = nullptr;

codal::MicroBitAudio *getMicroBitAudio() {
    if (!mbAudio) {
        auto *adcTimer = (codal::NRFLowLevelTimer *)allocateTimer();
        auto *adc = new codal::NRF52ADC(*adcTimer, 91);
        mbAudio = new codal::MicroBitAudio(
            *getPin(0x02),   // P0_2 (P0)
            *getPin(0x00),   // P0_0 (speaker)
            *adc,
            *getPin(0x05),   // P0_5 (microphone)
            *getPin(0x14)    // P0_20 (runmic)
        );
    }
    return mbAudio;
}

} // namespace pxt

namespace music {

//% async
void __playSoundExpression(String nodes, bool waitTillDone) {
    if (!nodes) return;
    auto *audio = pxt::getMicroBitAudio();
    codal::ManagedString s(nodes->getUTF8Data(), nodes->getUTF8Size());
    if (waitTillDone)
        audio->soundExpressions.play(s);
    else
        audio->soundExpressions.playAsync(s);
}

//%
void __stopSoundExpressions() {
    pxt::getMicroBitAudio()->soundExpressions.stop();
}

//%
void setBuiltInSpeakerEnabled(bool enabled) {
    pxt::getMicroBitAudio()->setSpeakerEnabled(enabled);
}

} // namespace music
