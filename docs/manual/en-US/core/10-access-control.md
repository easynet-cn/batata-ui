## 10. Access Control

Batata provides Role-Based Access Control (RBAC).

### 10.1 User Management

**Path:** Sidebar > Access Control > Users

- **Create User**: Set username and password
- **Change Password**: Reset user password
- **Delete User**: Remove user account
- **Search Users**: Search by username

### 10.2 Role Management

**Path:** Sidebar > Access Control > Roles

- **Bind Role**: Assign a role to a user
- **Unbind Role**: Remove a user's role binding
- **Search**: Search by role name or username

### 10.3 Permission Management

**Path:** Sidebar > Access Control > Permissions

Configure fine-grained resource access permissions:

| Field    | Description                                      |
| -------- | ------------------------------------------------ |
| Role     | The role this permission belongs to              |
| Resource | Resource identifier in namespace:group:dataId    |
| Action   | Read-only (r) / write-only (w) / read-write (rw) |

**Resource Format:** `{namespace}:{group}:{dataId}`, where any segment may be the `*` wildcard, for example `public:DEFAULT_GROUP:*` or `*:*:*`. Pick a namespace from the drop-down to generate the prefix, or enter a custom resource manually.

Example: resource `public:DEFAULT_GROUP:application.yml` with action `r` grants read-only access to `application.yml` in the `DEFAULT_GROUP` group under the `public` namespace.

### 10.4 Authentication Methods

Batata supports multiple authentication methods:

- **Local Authentication**: Username/password with JWT tokens
- **LDAP**: Enterprise directory service integration
- **OAuth2/OIDC**: Third-party login via Google, GitHub, Microsoft

---

**Control reference:**

| Screen                | Control        | Action                                        |
| --------------------- | -------------- | --------------------------------------------- |
| Permission management | Add Permission | Open the dialog to create a permission entry. |
