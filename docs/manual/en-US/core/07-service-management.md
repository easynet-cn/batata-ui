## 7. Service Management

The service management module provides microservice registration, discovery, and instance management.

### 7.1 Service List

**Path:** Sidebar > Service Management > Service List

Displays all registered services under the current namespace:

![Service list](../../../assets/demo-batata-services.png)

_Service list with cluster, instance and health columns._

| Column               | Description                             |
| -------------------- | --------------------------------------- |
| Service Name         | Unique service name                     |
| Group                | Service group                           |
| Cluster Count        | Number of clusters in the service       |
| Instance Count       | Total number of instances               |
| Healthy Instances    | Number of healthy instances             |
| Protection Threshold | Service protection threshold (0-1)      |
| Trigger Flag         | Whether service protection is triggered |

**Operations:**

- Search by service name and group
- Create service manually
- Hide empty services (filter services with no instances)
- Edit/Delete services

### 7.2 Service Details

![Service details and instances](../../../assets/demo-batata-service-detail.png)

_Service details and instances._

**Path:** Service List > Click service name

Displays detailed service information:

**Cluster Information:**

- Cluster name
- Health check type and configuration
- Instance count statistics

**Instance List:**

| Column    | Description                           |
| --------- | ------------------------------------- |
| IP        | Instance IP address                   |
| Port      | Service port                          |
| Weight    | Routing weight                        |
| Health    | Whether health check passed           |
| Enabled   | Instance availability (on/offline)    |
| Ephemeral | Whether this is an ephemeral instance |
| Actions   | Edit, enable/disable, deregister      |

**Instance Operations:**

- Edit weight, enabled flag and instance metadata (JSON)
- Enable/Disable instance
- Deregister instance (remove from the service)
- Edit cluster health check configuration (TCP / HTTP / NONE, including check port and whether to use the instance port)

### 7.3 Subscriber List

![Subscriber list](../../../assets/demo-batata-subscribers.png)

_Subscriber list._

**Path:** Sidebar > Service Management > Subscribers

View clients subscribing to service change notifications:

- Client IP address
- Subscribed service name
- Application identifier

---

**Control reference:**

| Screen          | Control             | Action                                                                     |
| --------------- | ------------------- | -------------------------------------------------------------------------- |
| Service details | Edit Service        | Open the form for the service name, protection threshold and selector.     |
| Service details | Deregister Instance | Confirm and remove the selected instance from the service.                 |
| Service list    | Sample Code         | Show a code sample for discovering the service from the current namespace. |
