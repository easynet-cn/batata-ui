## 17. Plugin Management

> **Note:** Plugins are registered at compile time through the built-in SPI mechanism, and the console does not provide a hot-loading interface for uploading or installing new plugins. The enable/disable and configuration controls submit a change request to the server, but the change takes effect with the server configuration and a restart.

**Path:** Sidebar > Plugin Management

### 17.1 Plugin List

![Plugin list](../../../assets/demo-batata-plugins.png)

_Plugin list._

Four statistics cards at the top show total, enabled, disabled, and error plugin counts; the list supports name search and type/status filters.

- **Plugin Types**: config, auth, naming, datasource, other
- **Enable/Disable**: Submit a runtime status change; it takes effect after the server restarts
- **Plugin Configuration**: View and modify plugin parameters (JSON); the server configuration remains authoritative
- **Status Indicators**: Display plugin running status (normal/error)

---
