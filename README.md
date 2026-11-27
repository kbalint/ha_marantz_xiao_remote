# Marantz XIAO Remote for Home Assistant

[Magyar leírás](README.hu.md)

A Lovelace remote for the **Marantz PM7000** amplifier and **Marantz CC3000** CD changer. Both modes use the RC8000PM button layout. An ESPHome XIAO Smart IR Mate sends the infrared commands and stores captured buttons. One tap sends a four-frame burst on firmware 2.2. The amplifier and CD modes keep separate learned buttons.

## Install the Home Assistant integration

1. In HACS, add `https://github.com/kbalint/ha_marantz_xiao_remote` as an **Integration** custom repository. Download **Marantz XIAO Remote**. For a manual install, place the release archive's `custom_components/marantz_remote` directory under your Home Assistant configuration directory.
2. When you are ready to reload integrations, restart Home Assistant. In **Settings → Devices & services**, add **Marantz XIAO Remote**. The integration domain stays `marantz_remote` for upgrades.
3. Add your XIAO through ESPHome. Add a panel view to the dashboard using the example below. Replace the entity ID and ESPHome node name with the values from your installation.

```yaml
title: Marantz
path: marantz
icon: mdi:remote-tv
type: panel
cards:
  - type: iframe
    url: /marantz_remote/index.html?cd_entity=button.xiao_smart_ir_mate_example_marantz_pm7000_cd&node=xiao-smart-ir-mate-example
    aspect_ratio: "150%"
```

## Install the XIAO firmware

**For a new device**, download the ESP32-C3 factory binary from the [GitHub release](https://github.com/kbalint/ha_marantz_xiao_remote/releases/latest). Connect the XIAO Smart IR Mate to a computer with a USB data cable. In [ESPHome Web](https://web.esphome.io/), connect to the serial port, select **Install**, and choose the downloaded factory binary. After flashing, connect again and use **Configure Wi-Fi** for USB provisioning. The factory binary is for a fresh install and uses serial provisioning. It does not contain Wi-Fi or OTA credentials. A factory flash can erase learned signals and Wi-Fi settings.

**For your existing device or an OTA-capable build**, use [the ESPHome YAML](esphome/xiao-marantz-remote.yaml). Use the same node name and add `wifi_ssid`, `wifi_password`, `ota_password`, and `fallback_password` through your local ESPHome secrets. Compile using ESPHome 2026.10.0 or newer. An OTA upload requires the password of the currently running firmware. Back up the device before upgrading if you have learned buttons to preserve. Keep the application and NVS partition layout. USB updates to an existing install should use an application-only image and the unit's active application partition.

## Use

Select **Erősítő · PM7000** or **CD · CC3000**. For a button with no preset, enable **Betanítás**, tap a button on the dashboard, and press the matching button on the physical remote pointed at the XIAO. A check mark confirms capture. The highlight clears after 15 seconds or when Learn is switched off. An already armed capture can remain active on the XIAO until its 15-second window expires.

The PM7000 amplifier volume commands use RC5 address 16 and commands 16 and 17. The CC3000 playback and output-level commands use address 20. Firmware 2.2 repeats RC5 frames with the same toggle bit. Older firmware falls back to four service calls on supported amplifier buttons. Range depends on placement and line of sight.

## Sources

The firmware builds on the [Seeed Studio XIAO Smart IR Mate project](https://github.com/Seeed-Studio/xiao-esphome-projects). Amplifier button references come from Hans de Jonge's [RC8000PM LIRC configuration](https://sourceforge.net/p/lirc-remotes/code/ci/master/tree/remotes/marantz/RC8000PM.lircd.conf). CD commands use the common Marantz RC5 table linked on the [CC3000 product page](https://www.marantz.com/en/product/archive-hi-fi-components/cc3000/CC3000.html). The drawing follows the [Marantz PM7000 manual](https://www.marantz.com/on/demandware.static/-/Library-Sites-marantz_europe_shared/default/dwcb70702d/archive-downloads/pm7000_u_en_ug_v00.pdf).
