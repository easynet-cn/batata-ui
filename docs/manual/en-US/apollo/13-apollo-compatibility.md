## 13. Apollo Compatibility

Batata provides an Apollo-compatible console backed by the `batata-plugin-apollo` plugin. The plugin is disabled by default; enable it with `BATATA_PLUGIN_APOLLO_ENABLED=true` as shown in Section 3.1. Once enabled, click "APOLLO" in the header's Provider switcher and sign in with the Apollo Portal username and password.

### 13.1 Applications and Namespaces

![Application list](../../../assets/demo-apollo-apps.png)

_Application list._

![Create application](../../../assets/demo-apollo-app-create.png)

_Create application._

![Application detail](../../../assets/demo-apollo-app-detail.png)

_Application detail._

![Configuration items and tabs](../../../assets/demo-apollo-app-items.png)

_Configuration items and tabs._

![Add configuration item](../../../assets/demo-apollo-app-item-add.png)

_Add configuration item._

![Text mode editing](../../../assets/demo-apollo-app-text-mode.png)

_Text mode editing._

![App namespaces](../../../assets/demo-apollo-app-namespaces.png)

_App namespaces._

- **Application List**: Browse applications and open their detail pages
- **App Namespaces**: Create and manage namespaces owned by an application
- **Config Items**: Add, edit and delete configuration items in a namespace

### 13.2 Releases and Gray Release

![Release history](../../../assets/demo-apollo-app-releases.png)

_Release history._

![Publish release dialog](../../../assets/demo-apollo-app-release-publish.png)

_Publish release dialog._

![Gray release](../../../assets/demo-apollo-app-gray.png)

_Gray release._

![Commit history](../../../assets/demo-apollo-app-commits.png)

_Commit history._

![Configuration comparison](../../../assets/demo-apollo-app-compare.png)

_Configuration comparison._

- **Release History**: View published releases and their configuration snapshots
- **Publish**: Publish a namespace release with an optional comment
- **Gray Release**: Roll out configuration to selected instances or IP ranges

### 13.3 Clusters and Access Keys

![Clusters](../../../assets/demo-apollo-clusters.png)

_Clusters._

![Create cluster](../../../assets/demo-apollo-cluster-create.png)

_Create cluster._

![Access keys](../../../assets/demo-apollo-access-keys.png)

_Access keys._

![Create access key](../../../assets/demo-apollo-access-key-create.png)

_Create access key._

![Client instances](../../../assets/demo-apollo-app-instances.png)

_Client instances._

- **Clusters**: Create and delete clusters per environment
- **Access Keys**: Create, enable/disable and delete keys for OpenAPI consumers
- **Cluster Permissions**: Assign namespace roles to users from the cluster dialog

### 13.4 Import/Export and Search

![Import and export](../../../assets/demo-apollo-import-export.png)

_Import and export._

![Global search](../../../assets/demo-apollo-global-search.png)

_Global search._

- **Import / Export**: Back up and restore namespace configuration in text or properties format
- **Global Search**: Search applications, items and releases across environments

### 13.5 Open Platform and Favorites

![Consumers](../../../assets/demo-apollo-consumers.png)

_Consumers._

![Favorites](../../../assets/demo-apollo-favorites.png)

_Favorites._

- **Open Platform (Consumers)**: Inspect authorized consumer applications, their owner/department, create-app and user-management rights, rate limit, and tokens (read-only)
- **Favorites**: Bookmark frequently used applications for quick access

### 13.6 Audit and Instances

![Audit log](../../../assets/demo-apollo-audit.png)

_Audit log._

- **Audit Log**: Review Apollo operator actions with timestamp and operator details
- **Instances**: Check the configuration version currently loaded by each client instance

### 13.7 System Administration

![System info](../../../assets/demo-apollo-system-info.png)

_System info._

![User management](../../../assets/demo-apollo-users.png)

_User management._

![Create user](../../../assets/demo-apollo-user-create.png)

_Create user._

![User tokens](../../../assets/demo-apollo-user-tokens.png)

_User tokens._

![PortalDB settings](../../../assets/demo-apollo-server-config.png)

_PortalDB settings._

![ConfigDB settings](../../../assets/demo-apollo-server-config-configdb.png)

_ConfigDB settings._

![System permissions](../../../assets/demo-apollo-system-permission.png)

_System permissions._

- **Users**: Create users, enable/disable accounts and delete users
- **User Tokens**: Create, rotate and revoke personal access tokens
- **Server Config**: Maintain PortalDB and ConfigDB settings per environment
- **System Info**: View server version, commit and environment status
- **System Permissions**: Grant or revoke system-wide roles such as create-app permission

---

**Control reference:**

| Screen         | Control                    | Action                                                                                  |
| -------------- | -------------------------- | --------------------------------------------------------------------------------------- |
| App detail     | Edit App                   | Open the form to edit the app name, owner and organization.                             |
| App detail     | App Permission             | Open the app role and permission panel.                                                 |
| App detail     | Namespace Permission       | Open the namespace role and permission panel.                                           |
| App detail     | Associate Public Namespace | Open the dialog to associate a public namespace with the app.                           |
| App detail     | Commit History             | Switch to the commits tab and load commit history.                                      |
| App detail     | Compare                    | Switch to the compare tab, run a release comparison, or diff against another namespace. |
| App detail     | Delete Selected            | Delete the selected configuration items after confirmation.                             |
| App detail     | Text Mode                  | Switch the item list to editable text mode.                                             |
| App detail     | Add Item                   | Open the form to add a configuration item to the main branch or a gray branch.          |
| App detail     | Key History                | Show the change history of a configuration key.                                         |
| App detail     | Edit                       | Open the form to edit a configuration item.                                             |
| App detail     | Create Gray Branch         | Create a gray branch for the namespace.                                                 |
| App detail     | Merge & Publish            | Merge the gray branch back and publish all changes.                                     |
| App detail     | Discard Gray Release       | Delete the gray branch after confirmation.                                              |
| App detail     | Add Rule                   | Append an empty gray release rule row.                                                  |
| App detail     | Create App Namespace       | Control in the App Namespaces dialog; create the namespace from the inline form.        |
| App namespaces | Create App Namespace       | Open the form to create an app namespace.                                               |
| App namespaces | Associate Selected         | Associate the selected missing namespaces with the app.                                 |
| Clusters       | Create Cluster             | Open the form to create a cluster in the selected environment.                          |
