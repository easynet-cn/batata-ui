## 6. Configuration Management

Configuration management is the core module of Batata, providing full lifecycle management of configurations.

### 6.1 Configuration List

![Configuration list with advanced filters expanded](../../../assets/demo-batata-configs-advanced.png)

_Configuration list with advanced filters expanded._

![Import configuration dialog](../../../assets/demo-batata-config-import.png)

_Import configuration dialog._

![Clone configuration dialog](../../../assets/demo-batata-config-clone.png)

_Clone configuration dialog._

**Path:** Sidebar > Configuration Management > Configuration List

Displays all configurations under the current namespace.

![Configuration list](../../../assets/demo-batata-configs.png)

_Configuration list with search, filters and the configuration table._

**Statistics Cards:**
Four statistics cards at the top: Total Configurations, Encrypted Configs, Beta Configs, and Groups.

**Operations:**

- **Search & Filter**: Search by Data ID, Group, application name, and tags (supports fuzzy/exact modes)
- **Advanced Search**: Expand advanced filters for multi-criteria queries
- **Pagination**: Customizable items per page
- **Batch Operations**: Batch delete, batch export selected configurations

### 6.2 Create Configuration

![Create configuration form](../../../assets/demo-batata-config-new.png)

_Create configuration form._

**Path:** Configuration List > Create Configuration

Creating a new configuration requires the following fields:

| Field            | Required | Description                                            |
| ---------------- | -------- | ------------------------------------------------------ |
| Data ID          | Yes      | Unique identifier for the configuration                |
| Group            | Yes      | Configuration group, defaults to DEFAULT_GROUP         |
| Format           | Yes      | Supports TEXT, JSON, YAML, XML, HTML, Properties, TOML |
| Content          | Yes      | Edit using the code editor with syntax highlighting    |
| Application Name | No       | Associated application name                            |
| Tags             | No       | Configuration tags for categorization                  |
| Description      | No       | Configuration description                              |

The code editor is built on CodeMirror 6 and supports:

- Multi-language syntax highlighting (JSON, YAML, XML, Properties, etc.)
- Code folding
- Line numbers
- Search and replace
- Auto-indentation

### 6.3 Edit Configuration

![Edit configuration form](../../../assets/demo-batata-config-edit.png)

_Edit configuration form._

**Path:** Configuration List > Click "Edit" in the action column

Opens the configuration editor to modify content, format, description, and other fields. A history version is automatically recorded upon saving.

### 6.4 Configuration Details

![Configuration details](../../../assets/demo-batata-config-detail.png)

_Configuration details._

**Path:** Configuration List > Click the Data ID link

View complete configuration information:

- Basic info (Data ID, Group, namespace, format, application name, create/modify time)
- Configuration content (read-only view with a Copy button)
- Description
- Action buttons: Version Compare, Config Compare, Clone, History, and Edit (no Delete here; delete from the list row)

### 6.5 Version History

![Version history list](../../../assets/demo-batata-config-history.png)

_Version history list._

![Historical version details](../../../assets/demo-batata-config-history-view.png)

_Historical version details._

![Version comparison](../../../assets/demo-batata-config-history-compare.png)

_Version comparison._

**Path:** Configuration Details > History

View all historical change records for a configuration:

- **Version List**: Shows timestamp, operator, and operation type for each change
- **Version Comparison**: Side-by-side diff view comparing two versions
- **Rollback**: Restore configuration to a specific historical version
- **View Details**: View the full content of any historical version

### 6.6 Gray Release (Beta)

Gray release allows pushing configuration changes to a subset of clients for validation before full rollout.

**Gray Rule Types:**

- **IP Mode**: Specify client IP addresses, separated by commas
- **Tag Mode**: Use tag expressions to match clients (e.g., `env=gray AND region=cn-east`)

**Workflow:**

- **Publish Beta Configuration**: Enable "Beta Release" in the editor, then set the gray rule type (IP or tag) and value
- **Promote to Stable**: Use the row action in the configuration list to promote a beta configuration to the stable version
- **Version History**: Gray-release records cannot be rolled back from the history page; the rollback control is disabled for them

### 6.7 Configuration Encryption

Batata supports automatic encryption and decryption of configuration content:

- **Prerequisites**: Enable `batata.config.encryption.enabled=true` and provide a 32-byte Base64 key via `batata.config.encryption.key`; without them the `cipher-` prefix does not trigger encryption
- **Auto-detection**: Once encryption is enabled, a Data ID starting with `cipher-` is encrypted automatically
- **Encryption Algorithm**: AES-256-GCM encryption
- **Transparent Decryption**: Clients automatically decrypt when fetching configurations via SDK

### 6.8 Listener Query

![Listener query by configuration](../../../assets/demo-batata-config-listeners.png)

_Listener query by configuration._

![Listener query by client IP](../../../assets/demo-batata-config-listeners-ip.png)

_Listener query by client IP._

**Path:** Sidebar > Configuration Management > Listener Query

Query clients currently listening for configuration changes:

- **Query by Configuration**: Enter Data ID and Group to find all listening client IPs
- **Query by IP**: Enter a client IP to find all configurations it is listening to

### 6.9 Import & Export

**Export Configurations:**

- Select configurations to export from the list
- Click "Export" to download a ZIP package

**Import Configurations:**

- Click "Import" and upload a configuration package
- Select import policy:
  - **Skip**: Skip if configuration already exists
  - **Overwrite**: Overwrite existing configurations
  - **Abort**: Abort import if any configuration exists

### 6.10 Clone Configuration

Clone selected configurations to another namespace, ideal for cross-environment configuration migration.

### 6.11 Configuration Sync

![Configuration sync](../../../assets/demo-batata-config-sync.png)

_Configuration sync._

**Path:** Sidebar > Configuration Management > Configuration Sync

Cross-environment configuration synchronization, supporting syncing configurations from the current environment to target environments:

- **Target Environment Management**: Configure `batata.sync.targets` in `application.yml` to specify target environment addresses
- **Sync Policies**:
  - **Skip** (SKIP): Do not overwrite configurations that already exist on the target
  - **Overwrite** (OVERWRITE): Force overwrite target configurations
  - **Abort** (ABORT): Abort synchronization when conflicts are encountered
- **Sync History**: View historical sync records and results

---

**Control reference:**

| Screen                       | Control                | Action                                                                                    |
| ---------------------------- | ---------------------- | ----------------------------------------------------------------------------------------- |
| Configuration details        | Version Compare        | Compare the current configuration with a selected historical version.                     |
| Configuration details        | Config Compare         | Choose another namespace and configuration, then compare it with the current one.         |
| Configuration history detail | Rollback Configuration | Open the rollback form pre-filled with this history entry to restore it as a new version. |
| Configuration list           | Export All             | Download a ZIP archive containing all configurations in the current namespace.            |
| Configuration list           | Clone Selected         | Open the clone dialog for the configurations selected in the list.                        |
| Configuration list           | Sample Code            | Show a code sample for reading this configuration from the current namespace.             |
| Configuration list           | Promote to Stable      | Promote a beta configuration to the stable version.                                       |
| Configuration sync           | Sync Now               | Open the synchronization dialog for the selected configurations and target environments.  |
| Configuration sync           | Deselect All           | Clear the current configuration selection.                                                |
