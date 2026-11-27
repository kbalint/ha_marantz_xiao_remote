# Marantz XIAO távirányító Home Assistanthoz

Kattintható RC8000PM távirányító **PM7000** erősítőhöz és **CC3000** CD-váltóhoz. A két üzemmódnak külön előre beállított és betanítható gombjai vannak. A XIAO 2.2-es firmware egy gombnyomásra négy infrajelet küld.

1. A HACS-ban add hozzá a `kbalint/ha_marantz_xiao_remote` tárolót **Integration** típussal, majd telepítsd a **Marantz XIAO Remote** integrációt. A dashboard fül beállítása az [angol útmutatóban](README.md#install-the-home-assistant-integration) található.
2. Új XIAO esetén a [GitHub-kiadásból](https://github.com/kbalint/ha_marantz_xiao_remote/releases/latest) töltsd le a gyári telepítőképet, és USB-n telepítsd az [ESPHome Web](https://web.esphome.io/) felületén. A telepítés után ugyanott állítsd be az IoT-wifit USB-n. Újratelepítéskor a korábban tanított jelek megőrzéséhez előbb készíts mentést.
3. Meglévő eszköz frissítéséhez az [ESPHome YAML](esphome/xiao-marantz-remote.yaml) használható. A helyi Wi-Fi- és OTA-adatokat az ESPHome secrets fájljában add meg.
