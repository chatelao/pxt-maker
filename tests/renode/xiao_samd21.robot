*** Settings ***
Suite Setup       Renode Suite Setup
Suite Teardown    Renode Suite Teardown
Test Setup        Reset Emulation

*** Variables ***
${BIN}            ${CURDIR}/../e2e-xiao-samd21-blink/built/binary.bin
${REPL}           ${CURDIR}/xiao_samd21.repl

*** Keywords ***
Create Machine
    Execute Command    mach create "xiao-samd21"
    Execute Command    machine LoadPlatformDescription @${REPL}
    Execute Command    sysbus LoadBinary @${BIN} 0x00002000
    Execute Command    cpu0 VectorTableOffset 0x00002000

*** Test Cases ***
Should Boot Relocate Vector Table And Drive XIAO SAMD21 GPIO Pins
    Create Machine
    Start Emulation
    Sleep              0.5s
    ${vtor_s}=         Execute Command    cpu0 VectorTableOffset
    ${vtor}=           Convert To Integer    ${vtor_s.strip()}    16
    Should Be Equal As Integers    ${vtor}    0x2000
    ${pa_dir_s}=       Execute Command    sysbus ReadDoubleWord 0x41004400
    ${pa_out_s}=       Execute Command    sysbus ReadDoubleWord 0x41004410
    ${pb_dir_s}=       Execute Command    sysbus ReadDoubleWord 0x41004480
    ${pb_out_s}=       Execute Command    sysbus ReadDoubleWord 0x41004490
    ${pa_dir}=         Convert To Integer    ${pa_dir_s.strip()}    16
    ${pa_out}=         Convert To Integer    ${pa_out_s.strip()}    16
    ${pb_dir}=         Convert To Integer    ${pb_dir_s.strip()}    16
    ${pb_out}=         Convert To Integer    ${pb_out_s.strip()}    16
    # D1 (PA04 = 1<<4), D2 (PA10 = 1<<10), LED (PA17 = 1<<17) configured as outputs
    Should Be Equal As Integers        ${pa_dir & 0x00020410}    0x00020410
    # D1 and D2 driven HIGH; active-low LED (PA17) driven LOW (ON)
    Should Be Equal As Integers        ${pa_out & 0x00020410}    0x00000410
    ${led_state}=      Execute Command    sysbus.gpio_a.userLed State
    Should Contain     ${led_state}    True
    # D6 (PB08 = 1<<8) configured as output and driven HIGH
    Should Be Equal As Integers        ${pb_dir & 0x00000100}    0x00000100
    Should Be Equal As Integers        ${pb_out & 0x00000100}    0x00000100
