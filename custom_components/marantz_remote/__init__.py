"""Serve the Marantz dashboard and remember successful button captures."""

from asyncio import Lock
from pathlib import Path

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.storage import Store

DOMAIN = "marantz_remote"

async def async_setup_entry(hass, entry):
    if DOMAIN in hass.data:
        return True

    store = Store(hass, 1, DOMAIN)
    learned = await store.async_load() or {}
    lock = Lock()

    @websocket_api.websocket_command({
        vol.Required("type"): "marantz_remote/learned",
        vol.Required("entity_id"): cv.entity_id,
    })
    @websocket_api.async_response
    async def get_learned(hass, connection, msg):
        connection.send_result(msg["id"], learned.get(msg["entity_id"], []))

    @websocket_api.websocket_command({
        vol.Required("type"): "marantz_remote/mark_learned",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("key"): vol.All(int, vol.Range(min=0, max=87)),
    })
    @websocket_api.async_response
    async def mark_learned(hass, connection, msg):
        entity_id = msg["entity_id"]
        if not entity_id.startswith("button.") or hass.states.get(entity_id) is None:
            connection.send_error(msg["id"], "unknown_entity", "ESPHome CD button is missing")
            return
        async with lock:
            keys = learned.get(entity_id, [])
            if msg["key"] not in keys:
                learned[entity_id] = sorted([*keys, msg["key"]])
                await store.async_save(learned)
        connection.send_result(msg["id"])

    await hass.http.async_register_static_paths([
        StaticPathConfig("/marantz_remote", str(Path(__file__).parent / "frontend"), False)
    ])
    websocket_api.async_register_command(hass, get_learned)
    websocket_api.async_register_command(hass, mark_learned)
    hass.data[DOMAIN] = True
    return True
