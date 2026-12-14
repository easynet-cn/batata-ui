## 15. Audit Logs

**Path:** Sidebar > Audit Logs

Tracks platform operations as an audit trail:

![Audit log](../../../assets/demo-batata-audit.png)

_Audit log with operator, resource, action and result columns._

### 15.1 Log Query

**Filter Criteria:**

- **Username**: Search by operator username
- **Resource Type**: configuration, service, namespace, user, role, permission
- **Operation Type**: create, update, delete, login, logout
- **Time Range**: last hour, 24 hours, 7 days, 30 days, or custom (no lower bound)
- **Pagination**: Customizable items per page

### 15.2 Log Details

The list shows timestamp, username, IP, resource type, action, resource name, and result; click the "View details" button at the end of a row to open a single record.

### 15.3 Export

The "Export" button at the top-right exports the current query result to a file; the "Refresh" button reloads the log list.

---
