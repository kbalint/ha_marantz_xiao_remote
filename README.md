# Marantz Remote for Home Assistant

[Magyar leírás](README.hu.md)

An interactive vector recreation of the RC8000PM remote for the Marantz PM7000. It uses a Seeed Studio XIAO Smart IR Mate over ESPHome. A draggable Learn switch lets you capture a physical button onto the matching button in the dashboard. Successful captures show a check mark. The last pressed button is highlighted for 15 seconds, and leaving Learn mode clears the highlight immediately.

## Install

1. In HACS, add `https://github.com/kbalint/ha_marantz_remote` as an **Integration** custom repository and download **Marantz Remote**. For a manual install, copy the release's `custom_components/marantz_remote` directory to the corresponding directory in your Home Assistant configuration.
2. When you are ready to reload integrations, restart Home Assistant yourself. Under **Settings → Devices & services**, add **Marantz Remote**.
3. Add the XIAO to Home Assistant through ESPHome. The [example firmware](esphome/xiao-marantz-remote.yaml) exposes the CD button, factory codes and per-button capture. Stock Seeed firmware uses a different service interface. Review the firmware configuration and supply your local Wi-Fi, OTA and fallback AP entries through ESPHome secrets before installing it. Back up your unit if you want to preserve its current firmware or learned commands.
4. Add a panel view to your existing Lovelace dashboard. Replace the example CD entity ID and ESPHome node name with the values from your ESPHome device.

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

## Use

Enable **Betanítás**, tap a button in the picture, and press the matching button on the original remote pointed at the XIAO. After the check mark appears, move immediately to the next button. Turn off Learn to use the remote again. The default mode sends a saved code when available, otherwise it uses the factory mapping. Some buttons require teaching. Volume buttons are intentionally disabled.

The panel stops waiting immediately when Learn is turned off. An already armed capture on this firmware can remain active on the XIAO for the remainder of its 15-second window. Learned timings stay on the device. Home Assistant stores the indices of confirmed captures on the server for automatic selection.

The factory CD button sends three presses 150 ms apart. Device placement and IR range still affect reception.

## Sources

The firmware example builds on the [Seeed Studio XIAO Smart IR Mate project](https://github.com/Seeed-Studio/xiao-esphome-projects). Factory code references come from Hans de Jonge's [RC8000PM LIRC configuration](https://sourceforge.net/p/lirc-remotes/code/ci/master/tree/remotes/marantz/RC8000PM.lircd.conf). The drawing follows the [Marantz PM7000 manual](https://www.marantz.com/on/demandware.static/-/Library-Sites-marantz_europe_shared/default/dwcb70702d/archive-downloads/pm7000_u_en_ug_v00.pdf).
