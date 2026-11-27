"""Configure one Marantz Remote dashboard provider."""

from homeassistant.config_entries import ConfigFlow

class MarantzRemoteConfigFlow(ConfigFlow, domain="marantz_remote"):
    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id("marantz_remote")
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="Marantz XIAO Remote", data={})
        return self.async_show_form(step_id="user")
