## 12. Consul Compatibility

Batata provides 99% Consul API compatibility. The Consul plugin is disabled by default; enable it with `BATATA_PLUGIN_CONSUL_ENABLED=true` as shown in Section 3.1. Once enabled, switch to the Consul management interface via the Provider toggle.

### 12.1 Switch to Consul Mode

Click the "CONSUL" button in the header's Provider switcher to access the Consul management interface. When ACL is enabled, sign in with an ACL token or SSO; you can also choose "Continue without logging in" on the login page for anonymous access.

### 12.2 Consul Dashboard

Displays the Consul cluster overview:

- **Statistics cards**: total services (with Passing/Warning/Critical), total nodes, health check status, and datacenter count
- **Quick action**: "View Health" (in the current build this button calls refreshData and does not navigate; use the sidebar Health page instead)
- **Cluster members**: member names, addresses, and states

![Consul dashboard](../../../assets/demo-consul-dashboard.png)

### 12.3 KV Store

![Create KV pair](../../../assets/demo-consul-kv-new.png)

_Create KV pair._

![Edit KV pair](../../../assets/demo-consul-kv-edit.png)

_Edit KV pair._

![KV details](../../../assets/demo-consul-kv-detail.png)

_KV details._

**Path:** Consul Sidebar > KV Store

![Consul KV store](../../../assets/demo-consul-kv.png)

- **Browse KV List**: View key-value pairs in a directory tree structure
- **Create KV**: Create new key-value pairs
- **Edit KV**: Modify values
- **Delete KV**: Remove key-value pairs

### 12.4 Service Catalog

![Catalog services](../../../assets/demo-consul-catalog-services.png)

_Catalog services._

![Service details and tabs](../../../assets/demo-consul-catalog-service-detail.png)

_Service details and tabs._

![Catalog nodes](../../../assets/demo-consul-catalog-nodes.png)

_Catalog nodes._

![Node details and tabs](../../../assets/demo-consul-catalog-node-detail.png)

_Node details and tabs._

**Path:** Consul Sidebar > Catalog > Services / Nodes

![Consul service catalog](../../../assets/demo-consul-catalog.png)

- **Service List**: View all registered Consul services
- **Service Details**: View service instance information
- **Node List**: View all nodes in the cluster
- **Node Details**: View services running on a node

### 12.5 Health Checks

**Path:** Consul Sidebar > Health

![Consul health checks](../../../assets/demo-consul-health.png)

View and manage service health check status.

### 12.6 ACL (Access Control List)

![ACL tokens](../../../assets/demo-consul-acl-tokens.png)

_ACL tokens._

![Create ACL token](../../../assets/demo-consul-acl-token-new.png)

_Create ACL token._

![ACL policies](../../../assets/demo-consul-acl-policies.png)

_ACL policies._

![Create ACL policy](../../../assets/demo-consul-acl-policy-new.png)

_Create ACL policy._

![ACL roles](../../../assets/demo-consul-acl-roles.png)

_ACL roles._

![Create ACL role](../../../assets/demo-consul-acl-role-new.png)

_Create ACL role._

![Auth methods](../../../assets/demo-consul-acl-auth-methods.png)

_Auth methods._

**Path:** Consul Sidebar > ACL

> The ACL group appears only when ACL is enabled on the server and the current token has ACL read permission. The user menu at the top-right shows the current token's accessor ID and offers "Switch Token" to sign in again.

- **Token Management**: Create and manage ACL tokens
- **Policy Management**: Define access control policies
- **Role Management**: Manage ACL roles
- **Auth Methods**: Configure external authentication methods

### 12.7 Service Mesh

![Service intentions](../../../assets/demo-consul-intentions.png)

_Service intentions._

![Config entries](../../../assets/demo-consul-config-entries.png)

_Config entries._

![Exported services](../../../assets/demo-consul-exported-services.png)

_Exported services._

**Path:** Consul Sidebar > Service Mesh

- **Intentions**: Manage inter-service communication intents (allow/deny)
- **Config Entries**: Manage Service Mesh configuration entries

### 12.8 Cluster Peering

![Cluster peerings](../../../assets/demo-consul-peerings.png)

_Cluster peerings._

![Generate peering token](../../../assets/demo-consul-peering-generate.png)

_Generate peering token._

**Path:** Consul Sidebar > Peerings

- **Peering List**: View cluster peering connections
- **Peering Details**: View detailed peering information including status, imported/exported service counts, and connection metadata

### 12.9 Exported Services

**Path:** Consul Sidebar > Service Mesh > Exported Services

Manage services that are exported across cluster partitions or peers for cross-cluster service discovery.

### 12.10 Admin Partitions

![Admin partitions](../../../assets/demo-consul-partitions.png)

_Admin partitions._

**Path:** Consul Sidebar > Cluster > Partitions

Manage administrative partitions for multi-tenancy isolation within a Consul cluster.

### 12.11 Consul Namespaces

![Consul namespaces](../../../assets/demo-consul-namespaces.png)

_Consul namespaces._

**Path:** Consul Sidebar > Cluster > Namespaces

Manage Consul namespaces for logical isolation of services and KV data within a partition.

### 12.12 Session Management

![Sessions](../../../assets/demo-consul-sessions.png)

_Sessions._

**Path:** Consul Sidebar > Cluster > Sessions

Manage distributed lock sessions:

- **Session List**: View active sessions with TTL and lock information
- **Session Details**: View detailed session information including associated node and checks

### 12.13 Event Log

![Event log](../../../assets/demo-consul-events.png)

_Event log._

**Path:** Consul Sidebar > Cluster > Events

View and manage Consul user events:

- Event name and payload
- Event timestamp and source node
- Fire new events

### 12.14 Operator

![Operator](../../../assets/demo-consul-operator.png)

_Operator._

**Path:** Consul Sidebar > Cluster > Operator

View cluster operator information including Raft peer status and autopilot configuration, and perform operations such as reloading the agent, transferring leadership, force-leaving a member, and downloading a snapshot.

### 12.15 Consul Settings

**Path:** Consul Sidebar > System > Settings

Shares the same console preference page as Batata mode (theme, language, namespace display, editor, notifications, and about); it does not configure the Consul server.

---

**Control reference:**

| Screen             | Control              | Action                                                                        |
| ------------------ | -------------------- | ----------------------------------------------------------------------------- |
| ACL role editor    | Add Service Identity | Append an empty service identity row to the role form.                        |
| ACL role editor    | Add Node Identity    | Append an empty node identity row to the role form.                           |
| ACL token editor   | Add Service Identity | Append an empty service identity row to the token form.                       |
| ACL token editor   | Add Node Identity    | Append an empty node identity row to the token form.                          |
| ACL token list     | Copy Secret ID       | Fetch and copy the token's secret ID to the clipboard.                        |
| ACL token list     | Clone Token          | Duplicate the selected token and reload the list.                             |
| Auth method detail | Create Binding Rule  | Open the form to create a binding rule for the auth method.                   |
| Config entry list  | Create Config Entry  | Open the editor for a new config entry of the selected kind.                  |
| Config entry list  | View JSON            | Display the selected config entry as formatted JSON.                          |
| Consul dashboard   | View Health          | Quick action in the dashboard; the full health view is under Consul > Health. |
| Event list         | Fire Event           | Open the form to fire a user event with a name, payload and filters.          |
| Intention list     | Create Intention     | Open the form to create a service intention.                                  |
| Intention list     | Add Permission       | Append an empty L7 permission row to the intention form.                      |
| Operator           | Reload Agent         | Send a reload signal to the Consul agent.                                     |
| Operator           | Transfer Leadership  | Transfer Raft leadership, optionally to the selected node.                    |
| Operator           | Force Leave          | Force the selected member out of the cluster after confirmation.              |
| Operator           | Download Snapshot    | Download a Raft snapshot as a binary file.                                    |
| Admin partitions   | Create Partition     | Open the form to create a new admin partition.                                |
| Peering            | Generate Token       | Open the dialog to generate a peering token for a peer name.                  |
| Peering            | Establish Peering    | Open the dialog to establish peering with a generated token.                  |
| Peering            | Copy Token           | Copy the generated peering token to the clipboard.                            |
| Session list       | Create Session       | Open the form to create a session with TTL, lock delay and behavior.          |
