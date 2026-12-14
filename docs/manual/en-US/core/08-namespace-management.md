## 8. Namespace Management

**Path:** Sidebar > Namespaces

Namespaces provide logical isolation for multi-environment scenarios.

![Namespace management](../../../assets/demo-batata-namespaces.png)

_Namespace list with the default public namespace and custom environments._

### 8.1 Namespace List

![Create namespace dialog](../../../assets/demo-batata-namespace-create.png)

_Create namespace dialog._

Displays all namespace information:

| Column               | Description                                                                    |
| -------------------- | ------------------------------------------------------------------------------ |
| Namespace Name       | Display name                                                                   |
| Namespace ID         | Unique identifier ("public" is the default namespace)                          |
| Config Count / Quota | Number of configurations in the namespace and its quota (unlimited when unset) |
| Type                 | Namespace type (default public vs custom namespace)                            |
| Actions              | Edit and delete (not available for the public namespace)                       |

### 8.2 Create Namespace

Click "Create Namespace" and fill in:

- **Namespace ID**: Unique identifier (can be auto-generated)
- **Namespace Name**: Display name
- **Description**: Purpose description

Custom namespaces can be edited or deleted from the row actions; the built-in public namespace cannot be edited or deleted.

### 8.3 Switch Namespace

Use the namespace selector in the header bar to switch the current working namespace. Configuration and service lists will update to show data from the selected namespace.

---
