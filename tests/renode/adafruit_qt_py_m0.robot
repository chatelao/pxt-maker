*** Settings ***
Suite Setup       Renode Suite Setup
Suite Teardown    Renode Suite Teardown
Test Setup        Reset Emulation

*** Variables ***
${BIN}            ${CURDIR}/../e2e-qt-py-m0-gpio/built/binary.bin
${REPL}           ${CURDIR}/xiao_samd21.repl

*** Keywords ***
Create Machine
    Execute Command    mach create "qt-py-m0"
    Execute Command    machine LoadPlatformDescription @${REPL}
    Execute Command    sysbus LoadBinary @${BIN} 0x00002000
    Execute Command    cpu0 VectorTableOffset 0x00002000

*** Test Cases ***
Should Boot Power NeoPixel Rail And Drive QT Py SAMD21 GPIO Pins
    Create Machine
    Start Emulation
    Sleep              0.5s
    ${vtor_s}=         Execute Command    cpu0 VectorTableOffset
    ${vtor}=           Convert To Integer    ${vtor_s.strip()}    16
    Should Be Equal As Integers    ${vtor}    0x2000
    ${pa_dir_s}=       Execute Command    sysbus ReadDoubleWord 0x41004400
    ${pa_out_s}=       Execute Command    sysbus ReadDoubleWord 0x41004410
    ${pa_dir}=         Convert To Integer    ${pa_dir_s.strip()}    16
    ${pa_out}=         Convert To Integer    ${pa_out_s.strip()}    16
    # D1(PA03)=0x8, D2(PA04)=0x10, D6(PA06)=0x40, D10(PA10)=0x400,
    # NEOPIXEL_POWER(PA15)=0x8000 (from init.ts), D4(PA16)=0x10000, NEOPIXEL(PA18)=0x40000
    Should Be Equal As Integers        ${pa_dir & 0x00058458}    0x00058458
    Should Be Equal As Integers        ${pa_out & 0x00018458}    0x00018458
