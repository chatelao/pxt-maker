#include "microbit-sound/microbit_audio.h"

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
#include "StreamRecording.h"

#undef PinName

namespace record {

static codal::StreamRecording *recording = nullptr;
static codal::SplitterChannel *splitterChannel = nullptr;
static codal::MixerChannel *channel = nullptr;

static void checkEnv() {
    if (recording == nullptr) {
        int defaultSampleRate = 11000;
        auto *audio = pxt::getMicroBitAudio();
        codal::MicroBitAudio::requestActivation();

        splitterChannel = audio->splitter->createChannel();
        audio->mic->setSampleRate(defaultSampleRate);

        recording = new codal::StreamRecording(*splitterChannel);
        channel = audio->mixer.addChannel(*recording, defaultSampleRate);
        channel->setVolume(75.0);
    }
}

//% promise
void record() {
    checkEnv();
    recording->recordAsync();
}

//%
void play() {
    checkEnv();
    recording->playAsync();
}

//%
void stop() {
    checkEnv();
    recording->stop();
}

//%
void erase() {
    checkEnv();
    recording->erase();
}

//%
void setMicrophoneGain(float gain) {
    auto *audio = pxt::getMicroBitAudio();
    if (audio->processor)
        audio->processor->setGain(gain);
}

//%
int audioDuration(int sampleRate) {
    checkEnv();
    return recording->duration(sampleRate);
}

//%
bool audioIsPlaying() {
    return recording ? recording->isPlaying() : false;
}

//%
bool audioIsRecording() {
    return recording ? recording->isRecording() : false;
}

//%
bool audioIsStopped() {
    return recording ? recording->isStopped() : true;
}

//%
void setInputSampleRate(int sampleRate) {
    checkEnv();
    pxt::getMicroBitAudio()->mic->setSampleRate(sampleRate);
}

//%
void setOutputSampleRate(int sampleRate) {
    checkEnv();
    channel->setSampleRate(sampleRate);
}

//%
void setBothSamples(int sampleRate) {
    setOutputSampleRate(sampleRate);
    pxt::getMicroBitAudio()->mic->setSampleRate(sampleRate);
}

} // namespace record
