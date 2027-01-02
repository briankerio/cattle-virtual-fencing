# Hardware Connections

![Wiring diagram](connection.png)

> **Note:** The diagram was drawn for an earlier version. Use the pins in the tables below, which match the firmware.

> **Note:** The diagram includes a SIM800L GSM module. The current firmware sends data over WiFi and does not use it, so it can be left out.

## Components

- ESP32
- GPS Module
- Buzzer
- Vibration Motor
- 2N2222 Transistor
- Resistor
- Flyback Diode
- Li-ion Battery

## GPS → ESP32

| GPS Pin | ESP32 |
|---|---|
| TX | GPIO26 |
| RX | GPIO27 |
| GND | GND |
| VCC | Appropriate GPS supply |

## Buzzer → ESP32

| Buzzer | ESP32 |
|---|---|
| Positive | GPIO25 |
| Negative | GND |

## Vibration Motor → 2N2222

```text
ESP32 GPIO32
     |
    1kΩ
     |
2N2222 Base

2N2222 Emitter → GND
2N2222 Collector → Motor -

Motor + → Motor supply
```

Connect a flyback diode across the motor, with its cathode (striped end) to Motor +.

## Vibration Motor → MOSFET Module

Use this instead of the 2N2222 circuit when a MOSFET driver module is fitted.

| Module | Connects to |
|---|---|
| SIG | ESP32 motor pin (`MOTOR_PIN` in the firmware) |
| GND (signal side) | ESP32 GND |
| VIN | Motor supply + |
| GND (power side) | Motor supply - |
| V+ | Motor + |
| V- | Motor - |

Some of these modules use an IRF520, which does not switch on fully from a 3.3 V signal. That is usually enough for a small coin motor, but use a logic-level MOSFET for anything larger.

## Power

```text
18650 cell → TP4056 B+ / B-
TP4056 OUT+ / OUT- → Boost converter IN+ / IN-
Boost converter OUT+ (5 V) → ESP32 VIN
Boost converter OUT-       → ESP32 GND
```

* Set the converter output to 5 V with a multimeter **before** connecting the ESP32.
* Take the load from OUT+ and OUT-, not from B+ and B-, so that the protection circuit is used.
* Do not power the ESP32 from USB and VIN at the same time.
* All grounds must be connected together.
* Read [Battery Safety](../docs/battery-safety.md) before charging or replacing the cell.

## Battery Measurement (optional)

```text
Battery + → 100kΩ → GPIO34 → 100kΩ → GND
```

* The two equal resistors halve the voltage, so a full cell (4.2 V) reads as 2.1 V. Never connect the battery directly to an ESP32 pin.
* Connect it to the battery side of the converter, not to its 5 V output.
* Uncomment `BATTERY_PIN` in the firmware once the divider is fitted.
