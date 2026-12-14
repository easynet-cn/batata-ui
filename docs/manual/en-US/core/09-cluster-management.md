## 9. Cluster Management

**Path:** Sidebar > Cluster Management

### 9.1 Node List

![Cluster node list](../../../assets/demo-batata-cluster.png)

_Cluster node list._

Five summary cards at the top show the cluster total, the UP / DOWN / SUSPICIOUS node counts and the current leader, followed by the node list:

| Column        | Description                                                     |
| ------------- | --------------------------------------------------------------- |
| Node Address  | Node IP address and port                                        |
| Status        | UP / DOWN / SUSPICIOUS                                          |
| Capabilities  | Supported features (Remote connection, Metrics, Raft consensus) |
| Extended Info | Node extended information (JSON format, expandable for details) |

**Operations:**

- **Search**: Search nodes by IP address
- **Refresh**: Manually refresh the node list

### 9.2 Cluster Architecture

Batata supports two consistency modes:

- **CP Mode (Raft)**: Strong consistency, suitable for configuration management and scenarios requiring strict consistency
- **AP Mode (Distro)**: Eventual consistency, suitable for service discovery and scenarios prioritizing availability

---

**Control reference:**

| Screen    | Control      | Action                                                                |
| --------- | ------------ | --------------------------------------------------------------------- |
| Node list | Refresh Self | Refresh the local node's cluster membership and reload the node list. |
| Node list | Update State | Open the dialog to change the selected node’s cluster state.          |
