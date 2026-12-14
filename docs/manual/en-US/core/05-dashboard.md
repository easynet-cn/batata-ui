## 5. Dashboard

After login, the dashboard displays an overview of key system metrics.

![Batata dashboard](../../../assets/demo-batata-dashboard.png)

_Dashboard with statistics cards, charts, quick actions and cluster node status._

### 5.1 Statistics Cards

Four statistics cards at the top of the dashboard:

- **Total Services**: Number of registered services, with the healthy instance count below
- **Total Configurations**: Number of created configurations, with the group count below
- **Namespaces**: Number of created namespaces, with the custom namespace count below
- **Cluster Nodes**: Total cluster nodes, with the online node count below

### 5.2 Charts

- **Service Health Distribution**: Pie/donut chart showing healthy vs unhealthy service ratios
- **Configuration Type Distribution**: Chart showing configuration counts by format (JSON, YAML, Properties, etc.)

### 5.3 Cluster Node Status

A card list shows each cluster node address and state, colour-coded as UP (green), SUSPICIOUS (amber), or DOWN (red).

### 5.4 Quick Actions and Refresh

- **Quick actions**: Four shortcuts for creating a configuration, managing services, managing namespaces, and viewing the cluster.
- **Refresh**: The button at the top-right reloads the statistics, charts, and node data.

---
