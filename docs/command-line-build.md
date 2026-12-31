# Building from the Command Line

Install [Arduino CLI](https://arduino.github.io/arduino-cli/latest/installation/), then add the ESP32 core and the libraries:

```sh
arduino-cli config init
arduino-cli config add board_manager.additional_urls https://espressif.github.io/arduino-esp32/package_esp32_index.json
arduino-cli core update-index
arduino-cli core install esp32:esp32@3.3.11
arduino-cli lib install "TinyGPSPlus" "Firebase Arduino Client Library for ESP8266 and ESP32"
```

Compile and upload from a folder named `virtual_fencing` that contains the sketch and your `secrets.h`. Replace `COM3` with your port, which `arduino-cli board list` shows:

```sh
arduino-cli compile -b esp32:esp32:esp32doit-devkit-v1 .
arduino-cli upload -b esp32:esp32:esp32doit-devkit-v1 -p COM3 .
arduino-cli monitor -p COM3 -c baudrate=115200
```
