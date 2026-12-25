*** Settings ***
Suite Setup       Setup
Suite Teardown    Teardown
Test Setup        Reset Emulation

*** Variables ***
${ELF}            ${CURDIR}/../../libs/seeed-xiao-stm32c5/built/codal/build/XIAO-STM32C5
${REPL}           ${CURDIR}/xiao_stm32c5.repl

*** Keywords ***
Create Machine
    Execute Command    mach create "xiao-stm32c5"
    Execute Command    machine LoadPlatformDescription @${REPL}
    Execute Command    sysbus LoadELF @${ELF}
    Execute Command    cpu VectorTableOffset 0x08008000

*** Test Cases ***
Should Boot And Relocate Vector Table With Safe Defaults
    Create Machine
    Start Emulation
    Sleep              0.1s
    ${vtor}=           Execute Command    cpu VectorTableOffset
    Should Contain     ${vtor}    0x8008000
    ${pb_odr}=         Execute Command    sysbus ReadDoubleWord 0x42020414
    Should Not Be Equal As Strings    ${pb_odr}    0x00000000
