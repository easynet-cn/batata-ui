## 14. Multi-Datacenter Management

**Path:** Sidebar > Multi-Datacenter

### 14.1 Datacenter List

![Datacenter list](../../../assets/demo-batata-datacenters.png)

_Datacenter list._

Manage multiple datacenter configurations:

- Add/Edit/Delete datacenters
- Set primary datacenter
- View datacenter status

Four statistics cards at the top show the total, healthy, pending-sync, and sync-error counts. Each datacenter supports viewing details, editing, deleting, and "Sync Now" (the current build reports that synchronization is not yet supported).

### 14.2 Sync Topology

Visualize the replicating (→) and receiving (←) relationships and the topology between the primary and secondary datacenters.

### 14.3 Sync Progress

Monitor cross-datacenter data synchronization progress bars and status (healthy / syncing / error / offline).

---

**Control reference:**

| Screen          | Control        | Action                                                                                |
| --------------- | -------------- | ------------------------------------------------------------------------------------- |
| Datacenter list | Add Datacenter | Open the dialog to register a new datacenter.                                         |
| Datacenter list | Sync Now       | Reserved action; the current build reports that synchronization is not yet supported. |
