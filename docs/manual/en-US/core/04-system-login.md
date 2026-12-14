## 4. System Login

### 4.1 Login Page

Open a browser and navigate to the console address (default `http://localhost:8081`) to reach the login page.

![Batata login page](../../../assets/console-login-en.png)

_Login page with the provider switcher and username/password form._

**Login fields:**

- **Username**: Enter your registered username
- **Password**: Enter your password
- **Provider switcher**: Switch the login entry between BATATA / CONSUL / APOLLO at the top of the page (shown only when the corresponding plugin is enabled)

### 4.2 Admin Initialization

On first use, the system automatically redirects to the admin initialization page to set the initial password for the administrator (batata) account.

### 4.3 Consul and Apollo Login

Self-service registration is not available; accounts are created by an administrator under Access Control.

- **Consul mode**: Sign in with an ACL token or SSO (the page shows the tabs enabled by the server), or click "Continue without logging in" to open the Consul dashboard anonymously.
- **Apollo mode**: Sign in with the Apollo Portal username and password; the provider indicator switches to APOLLO after login.

### 4.4 OIDC Single Sign-On

When OAuth2/OIDC authentication is configured (`batata.core.auth.system.type=oauth`), users can log in through the configured identity provider. The provider is defined by `batata.core.auth.oauth.*` (issuer URI, client ID/secret, scopes) rather than a fixed list of vendors; Consul ACL mode additionally supports SSO via configured OIDC auth methods. After the external provider authenticates the user, `/oidc/callback` completes the login.

---

**Control reference:**

| Screen               | Control                     | Action                                                                              |
| -------------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| Login page           | Toggle Theme                | Switch the login screen between light and dark appearance.                          |
| Login page           | Sign in with ...            | Start OIDC single sign-on with the provider selected in the drop-down.              |
| Login page           | Continue without logging in | Re-enter Consul's anonymous mode and open the Consul dashboard without credentials. |
| Admin initialization | Toggle Theme                | Switch the initialization screen between light and dark appearance.                 |
| Admin initialization | Initialize Password         | Submit the administrator name and password to create the initial admin account.     |
| 404 page             | Back to Home                | Navigate to the dashboard.                                                          |
