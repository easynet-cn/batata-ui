# Batata Microservice Management Platform - User Manual

**Software Name:** Batata Microservice Management Platform

**Version:** V1.0.2

**Developer:** EasyNet

---

## Table of Contents

1. [Software Overview](#1-software-overview)
2. [System Requirements](#2-system-requirements)
3. [Installation & Deployment](#3-installation--deployment)
4. [System Login](#4-system-login)
5. [Dashboard](#5-dashboard)
6. [Configuration Management](#6-configuration-management)
7. [Service Management](#7-service-management)
8. [Namespace Management](#8-namespace-management)
9. [Cluster Management](#9-cluster-management)
10. [Access Control](#10-access-control)
11. [AI Registry](#11-ai-registry)
12. [Consul Compatibility](#12-consul-compatibility)
13. [Apollo Compatibility](#13-apollo-compatibility)
14. [Multi-Datacenter Management](#14-multi-datacenter-management)
15. [Audit Logs](#15-audit-logs)
16. [Distributed Tracing](#16-distributed-tracing)
17. [Plugin Management](#17-plugin-management)
18. [System Settings](#18-system-settings)
19. [Technical Architecture](#19-technical-architecture)
20. [FAQ](#20-faq)

---

## 1. Software Overview

### 1.1 Introduction

Batata Microservice Management Platform is an enterprise-grade microservice infrastructure management system built on a high-performance Rust backend and a modern Vue 3 frontend. The platform is fully compatible with the Apache Nacos 3.x protocol, provides 99% HashiCorp Consul API compatibility, and includes an optional Apollo compatibility layer for Config Service, Admin Service, and OpenAPI. One console covers the Batata/Nacos, Consul, and Apollo provider modes, making Batata a high-performance alternative for Nacos or Consul deployments and a compatible API and management surface for Apollo users.

Compared to the traditional Java-based Nacos implementation, Batata offers significant advantages:

- **Ultra-low memory footprint**: 50-100MB runtime memory, 1/10 to 1/20 of the Java version
- **Instant startup**: 1-2 seconds startup time, 1/30 of the Java version
- **Multi-protocol compatibility**: Supports Nacos and Consul service discovery protocols, plus Apollo configuration APIs (Config Service, Admin Service, OpenAPI) through the optional `batata-plugin-apollo`, which is disabled by default
- **AI-native integration**: Built-in MCP (Model Context Protocol) server registry and A2A (Agent-to-Agent) agent management

### 1.2 Core Features

| Module                   | Description                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| Configuration Management | Create, edit, version control, gray release, import/export, cross-environment sync       |
| Service Management       | Service registration & discovery, instance management, health checks, subscriber queries |
| Namespace                | Multi-environment isolation, tenant capacity management                                  |
| Cluster Management       | Node status monitoring, Raft consensus protocol, multi-datacenter sync                   |
| Access Control           | User management, role management, fine-grained RBAC permissions                          |
| AI Management            | MCP server registry, A2A agent management                                                |
| Consul Compatibility     | KV store, service catalog, ACL, Service Mesh                                             |
| Apollo Compatibility     | Apps, namespaces, releases, gray release, access keys, audit and system administration   |
| Observability            | Prometheus metrics, OpenTelemetry tracing, audit logs                                    |
| Plugin System            | Extensible plugin architecture                                                           |

### 1.3 Use Cases

- Service registration and discovery in microservice architectures
- Centralized configuration management for distributed systems
- Multi-environment (dev, test, staging, production) configuration isolation
- Enterprise-grade access control and auditing
- Cloud-native application service governance
- Connecting or migrating Apollo configuration through compatible Config Service, Admin Service, and OpenAPI endpoints
- AI/LLM application tool and agent management

---

## 2. System Requirements

### 2.1 Server Requirements

| Item             | Requirement                                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operating System | Linux (x86_64/aarch64), macOS, Windows                                                                                                                     |
| Memory           | Minimum 256MB, recommended 512MB+                                                                                                                          |
| Disk             | Minimum 500MB available space                                                                                                                              |
| Database         | MySQL 5.7+/8.0+ or PostgreSQL (cluster mode)                                                                                                               |
| Network Ports    | 8081 (console, the only browser entry), 8848 (main server), 9848/9849 (gRPC), 8080 (Apollo compat), 8500 (Consul compat), 9080 (MCP Registry), 15010 (xDS) |

### 2.2 Browser Requirements

| Browser         | Minimum Version |
| --------------- | --------------- |
| Google Chrome   | 90+             |
| Mozilla Firefox | 90+             |
| Microsoft Edge  | 90+             |
| Safari          | 15+             |

### 2.3 Screen Resolution

- Minimum: 1280 x 720
- Recommended: 1920 x 1080 and above
- Responsive layout supporting tablet and desktop devices

---

## 3. Installation & Deployment

### 3.1 Standalone Mode

Standalone mode uses embedded RocksDB storage with no external database required, suitable for development and testing.

> The commands in Sections 3.1–3.5 come from the Batata server distribution ([batata](https://github.com/easynet-cn/batata) repository, `scripts/`), not from this frontend repository. The console frontend does not listen on its own port; see Section 3.6 for building and deploying it.

```bash
# Standalone mode (embedded storage) - recommended
./scripts/startup.sh -m standalone -p embedded

# Enable the optional Consul and Apollo plugins (disabled by default)
BATATA_PLUGIN_CONSUL_ENABLED=true BATATA_PLUGIN_APOLLO_ENABLED=true \
  ./scripts/startup.sh -m standalone -p embedded
```

Access the console at: `http://localhost:8081`

### 3.2 Cluster Mode

Cluster mode requires an external database (MySQL or PostgreSQL) and supports high availability with horizontal scaling.

```bash
# Configure database connection (conf/application.yml)
# db.url: mysql://user:password@localhost:3306/batata

# Configure cluster members (conf/cluster.conf)
# 192.168.1.1:8848
# 192.168.1.2:8848
# 192.168.1.3:8848

# Cluster mode startup - recommended
./scripts/startup.sh

# With MySQL database (-U passes the database URL)
./scripts/startup.sh -U mysql://user:pass@localhost:3306/batata
```

### 3.3 Separated Deployment

```bash
# Start Server only (no console) - recommended
./scripts/startup.sh -d server

# Start Console only (connects to remote Server)
./scripts/startup.sh -d console

# Server + MCP Registry
./scripts/startup.sh -d serverWithMcp
```

### 3.4 Docker Deployment

```bash
# Embedded mode (no database required)
docker compose up batata

# With MySQL
docker compose --profile mysql up

# With PostgreSQL
docker compose --profile postgres up

# With the Consul compatibility plugin
docker compose --profile consul up

# Three-node cluster example
docker compose --profile cluster up
```

**Stop services:**

```bash
# Using the shutdown script
./scripts/shutdown.sh

# Or using Docker Compose
docker compose down
```

### 3.5 Admin Initialization

After the first deployment, initialize the administrator password:

```bash
./scripts/init-admin.sh <username> <password> <server_url>
```

The arguments default to `nacos` / `nacos` / `http://127.0.0.1:8848` when omitted. Or complete the setup through the browser's admin initialization page.

### 3.6 Building and Deploying the Web Console

The console frontend does not serve traffic by itself. The browser always talks to the console on port 8081; in development Vite serves the live page on 5173 and proxies `/v3`, `/consul-api`, and `/apollo-api` to the backend.

```bash
# Install dependencies (Node.js ^20.19.0 or >=22.12.0, pnpm 12.29.0)
pnpm install

# Development server at http://localhost:5173
pnpm dev

# Production build into dist/
pnpm build

# Build and copy into the server's console-ui/ directory (clone batata next to this repo)
pnpm build:ui
```

To target a non-default backend, set the proxy targets in `.env.development`:

```env
VITE_API_PROXY_TARGET=http://your-batata-server:8081
VITE_CONSUL_PROXY_TARGET=http://your-batata-server:8500
VITE_APOLLO_PROXY_TARGET=http://your-batata-server:8080
```

**Note:** Browsers must not connect to 8848 directly (SDK/Admin port, no UI). In production, only port 8081 is required. When the console is deployed standalone, also configure `batata.console.gateway.consul.target` / `batata.console.gateway.apollo.target` on the server, otherwise plugin requests return 404.

---

## 4. System Login

### 4.1 Login Page

Open a browser and navigate to the console address (default `http://localhost:8081`) to reach the login page.

![Batata login page](assets/console-login-en.png)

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

---

## 5. Dashboard

After login, the dashboard displays an overview of key system metrics.

![Batata dashboard](assets/demo-batata-dashboard.png)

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

## 6. Configuration Management

Configuration management is the core module of Batata, providing full lifecycle management of configurations.

### 6.1 Configuration List

![Configuration list with advanced filters expanded](assets/demo-batata-configs-advanced.png)

_Configuration list with advanced filters expanded._

![Import configuration dialog](assets/demo-batata-config-import.png)

_Import configuration dialog._

![Clone configuration dialog](assets/demo-batata-config-clone.png)

_Clone configuration dialog._

**Path:** Sidebar > Configuration Management > Configuration List

Displays all configurations under the current namespace.

![Configuration list](assets/demo-batata-configs.png)

_Configuration list with search, filters and the configuration table._

**Statistics Cards:**
Four statistics cards at the top: Total Configurations, Encrypted Configs, Beta Configs, and Groups.

**Operations:**

- **Search & Filter**: Search by Data ID, Group, application name, and tags (supports fuzzy/exact modes)
- **Advanced Search**: Expand advanced filters for multi-criteria queries
- **Pagination**: Customizable items per page
- **Batch Operations**: Batch delete, batch export selected configurations

### 6.2 Create Configuration

![Create configuration form](assets/demo-batata-config-new.png)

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

![Edit configuration form](assets/demo-batata-config-edit.png)

_Edit configuration form._

**Path:** Configuration List > Click "Edit" in the action column

Opens the configuration editor to modify content, format, description, and other fields. A history version is automatically recorded upon saving.

### 6.4 Configuration Details

![Configuration details](assets/demo-batata-config-detail.png)

_Configuration details._

**Path:** Configuration List > Click the Data ID link

View complete configuration information:

- Basic info (Data ID, Group, namespace, format, application name, create/modify time)
- Configuration content (read-only view with a Copy button)
- Description
- Action buttons: Version Compare, Config Compare, Clone, History, and Edit (no Delete here; delete from the list row)

### 6.5 Version History

![Version history list](assets/demo-batata-config-history.png)

_Version history list._

![Historical version details](assets/demo-batata-config-history-view.png)

_Historical version details._

![Version comparison](assets/demo-batata-config-history-compare.png)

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

![Listener query by configuration](assets/demo-batata-config-listeners.png)

_Listener query by configuration._

![Listener query by client IP](assets/demo-batata-config-listeners-ip.png)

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

![Configuration sync](assets/demo-batata-config-sync.png)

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

---

## 7. Service Management

The service management module provides microservice registration, discovery, and instance management.

### 7.1 Service List

**Path:** Sidebar > Service Management > Service List

Displays all registered services under the current namespace:

![Service list](assets/demo-batata-services.png)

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

![Service details and instances](assets/demo-batata-service-detail.png)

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

![Subscriber list](assets/demo-batata-subscribers.png)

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

---

## 8. Namespace Management

**Path:** Sidebar > Namespaces

Namespaces provide logical isolation for multi-environment scenarios.

![Namespace management](assets/demo-batata-namespaces.png)

_Namespace list with the default public namespace and custom environments._

### 8.1 Namespace List

![Create namespace dialog](assets/demo-batata-namespace-create.png)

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

## 9. Cluster Management

**Path:** Sidebar > Cluster Management

### 9.1 Node List

![Cluster node list](assets/demo-batata-cluster.png)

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

---

## 10. Access Control

Batata provides Role-Based Access Control (RBAC).

### 10.1 User Management

![User management](assets/demo-batata-users.png)

_User management._

![Create user dialog](assets/demo-batata-user-create.png)

_Create user dialog._

**Path:** Sidebar > Access Control > Users

- **Create User**: Set username and password
- **Change Password**: Reset user password
- **Delete User**: Remove user account
- **Search Users**: Search by username

### 10.2 Role Management

![Role management](assets/demo-batata-roles.png)

_Role management._

**Path:** Sidebar > Access Control > Roles

- **Bind Role**: Assign a role to a user
- **Unbind Role**: Remove a user's role binding
- **Search**: Search by role name or username

### 10.3 Permission Management

![Permission management](assets/demo-batata-permissions.png)

_Permission management._

![Add permission dialog](assets/demo-batata-permission-create.png)

_Add permission dialog._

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
- **OAuth2/OIDC**: Generic OIDC provider configured via `batata.core.auth.oauth.*`; Consul ACL mode also supports SSO through OIDC auth methods

---

**Control reference:**

| Screen                | Control        | Action                                        |
| --------------------- | -------------- | --------------------------------------------- |
| Permission management | Add Permission | Open the dialog to create a permission entry. |

---

## 11. AI Registry

Batata includes a comprehensive AI-native registry for managing AI capabilities across the platform. The AI Registry supports Skills, Prompts, Agents, Agent Specifications, and MCP Servers, along with a built-in Copilot configuration.

### 11.1 Skill Management

![Skill list](assets/demo-batata-skills.png)

_Skill list._

![Manual skill creation](assets/demo-batata-skill-new.png)

_Manual skill creation._

![AI skill generation](assets/demo-batata-skill-new-ai.png)

_AI skill generation._

**Path:** Sidebar > AI Registry > Skills

Skills are reusable AI capability packages that can be versioned, published, and shared across the platform.

**Statistics Cards:**
Two statistics cards at the top: Total Skills and Online Skills.

**Skill List:**

- View all registered skills as a card grid
- Filter by scope (public/private)
- Sort by download count
- Search by skill name
- Batch select and delete skills

**Create Skill:**

Click "Create Skill" to open the skill editor. Fill in the skill metadata including name, description, labels, and business tags. Skills support a draft workflow — create a draft, submit for review, then publish.

**Upload Skill:**

Click "Upload Skill" to upload a skill package file directly.

**Skill Details:**

- View skill metadata (name, scope, labels, business tags)
- Browse version history
- Download specific versions
- Manage skill lifecycle: online/offline, publish, scope changes

**Skill Publishing Workflow:**

1. **Create Draft** — Start with a draft version of the skill
2. **Submit for Review** — Submit the draft for approval
3. **Publish** — Approve and publish the skill (admin can force publish)
4. **Online/Offline** — Control skill availability without deleting

### 11.2 Prompt Management

![Prompt list](assets/demo-batata-prompts.png)

_Prompt list._

![Create prompt](assets/demo-batata-prompt-new.png)

_Create prompt._

**Path:** Sidebar > AI Registry > Prompts

Prompts are versioned prompt templates with governance support for AI applications.

**Prompt List:**

- View all prompts as a card grid
- Search by prompt key (fuzzy or exact mode)
- Batch select and delete prompts

**Create Prompt:**

Click "Create Prompt" to open the prompt editor. Provide the prompt key, version, description, commit message, business tags, and template content; variables in the template are detected and listed automatically.

**Prompt Details:**

- View prompt metadata and content
- Browse version history
- View governance information
- Manage prompt lifecycle

**Prompt Publishing Workflow:**

1. **Create Draft** — Start with a draft version
2. **Submit for Review** — Submit for approval
3. **Publish** — Approve and publish (admin can force publish)
4. **Online/Offline** — Control prompt availability
5. **Update Metadata** — Update description, labels, and business tags independently

### 11.3 Agent Management

![Agent list](assets/demo-batata-agents.png)

_Agent list._

![Create agent (A2A fields)](assets/demo-batata-agent-new.png)

_Create agent (A2A fields)._

**Path:** Sidebar > AI Registry > Agents

Agents are A2A (Agent-to-Agent) agent definitions with a service endpoint, protocol version, capabilities, input/output modes, and a skill list.

**Agent List:**

- Card grid of all registered agents showing the name, URL, health status, description, skill count, transport, and version
- Search by name
- Each card offers edit and delete actions

**Create Agent:**

| Field               | Description                                               |
| ------------------- | --------------------------------------------------------- |
| Agent Name          | Unique name identifier                                    |
| Display Name        | Name shown in the console                                 |
| Version             | Agent version (e.g. 1.0.0)                                |
| URL                 | Agent service endpoint (required)                         |
| Protocol Version    | A2A protocol version                                      |
| Preferred Transport | Transport to use (optional, server default if empty)      |
| Description         | Purpose of the agent                                      |
| Enabled             | Whether the agent is enabled                              |
| Capabilities        | Capability toggles                                        |
| Input/Output Modes  | Supported input and output content types                  |
| Skills              | Skill name, description, and proficiency; add/remove rows |
| Provider            | Organization, URL, documentation URL, and icon URL        |
| Tags                | Tags for classification and search                        |

**Agent Details:**

- View agent configuration and metadata
- Edit agent settings
- Delete agent

### 11.4 Agent Specification Management

![AgentSpec list](assets/demo-batata-agentspecs.png)

_AgentSpec list._

**Path:** Sidebar > AI Registry > Agent Specs

Agent Specifications (AgentSpecs) are reusable agent configuration templates that can be versioned, published, and shared — similar to Skills but for agent definitions.

**AgentSpec List:**

- View all agent specs as a card grid
- Filter by scope (public/private)
- Sort by download count
- Search by spec name
- Batch select and delete specs

**Create AgentSpec:**

Click "Create Agent Spec" to open the editor, or "Upload Agent Spec" to upload a spec package file.

**AgentSpec Details:**

- View spec metadata and version history
- Download specific versions
- Manage lifecycle: online/offline, publish, scope changes

**AgentSpec Publishing Workflow:**

1. **Create Draft** — Start with a draft
2. **Submit for Review** — Submit for approval
3. **Publish** — Approve and publish (admin can force publish)
4. **Online/Offline** — Control availability

### 11.5 MCP Server Management

![MCP server list](assets/demo-batata-mcp.png)

_MCP server list._

![Create MCP server](assets/demo-batata-mcp-new.png)

_Create MCP server._

**Path:** Sidebar > AI Registry > MCP Servers

MCP (Model Context Protocol) is a tool registration protocol for AI/LLM applications.

**MCP Server List:**

- Card grid of all registered MCP servers with pagination (12 / 24 / 48 per page)
- Fuzzy or exact search and batch delete
- The footer shows the total number of matching servers

**Create MCP Server:**

| Field       | Description                                                                            |
| ----------- | -------------------------------------------------------------------------------------- |
| Server Name | MCP server name                                                                        |
| Protocol    | MCP SSE / MCP Streamable HTTP / STDIO / HTTP / Dubbo                                   |
| Description | Purpose of the server                                                                  |
| Base URL    | Service endpoint address                                                               |
| Path        | Endpoint path (e.g. `/mcp`)                                                            |
| Auth Token  | Optional; sent as the `Authorization` header when provided                             |
| Tool List   | Add tools in the tool manager, import from an endpoint, or import from an OpenAPI spec |

**MCP Server Details:**

- View server metadata
- Browse available tools
- View tool input/output schemas

**Import Features:**

- Import tool definitions from existing MCP servers
- Import from MCP Registry (search and select servers from the registry)
- Import from OpenAPI specification
- Validate import data
- Batch import

### 11.6 Copilot Settings

![Copilot settings](assets/demo-batata-copilot-settings.png)

_Copilot settings._

**Path:** Bottom of the sidebar > Copilot AI (a standalone entry, not part of the AI Registry group)

Configure the built-in AI Copilot that assists with skill and prompt optimization.

**LLM Configuration:**

| Field    | Description                                                       |
| -------- | ----------------------------------------------------------------- |
| API Key  | API key for your LLM provider (e.g., DashScope, OpenAI, DeepSeek) |
| Model    | LLM model selection (e.g., qwen-plus, qwen-turbo, gpt-4, etc.)    |
| Base URL | Custom LLM endpoint URL (optional, uses provider default)         |

**Studio Configuration:**

| Field          | Description                                            |
| -------------- | ------------------------------------------------------ |
| Studio URL     | External AI studio URL for advanced editing (optional) |
| Studio Project | Associated Studio project identifier (optional)        |

---

**Control reference:**

| Screen           | Control                                       | Action                                                           |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| Agent editor     | Add Skill                                     | Append an empty skill row to the agent form.                     |
| Agent editor     | Remove Skill                                  | Remove the selected skill row from the agent form.               |
| Agent list       | Create Agent                                  | Open the new-agent editor.                                       |
| AgentSpec detail | Edit Draft                                    | Open the draft editor for the current AgentSpec.                 |
| AgentSpec list   | Create AgentSpec                              | Open the new AgentSpec editor.                                   |
| AgentSpec list   | Upload AgentSpec                              | Open the dialog to import an AgentSpec file.                     |
| MCP server list  | Add MCP Server / Create your first MCP Server | Open the new MCP server form.                                    |
| Prompt detail    | AI Optimize                                   | Open the AI optimization dialog for the prompt.                  |
| Prompt detail    | Debug                                         | Show or hide the prompt debug panel.                             |
| Prompt detail    | Publish Version                               | Open the prompt editor to publish a new version.                 |
| Prompt detail    | Bind Label                                    | Open the dialog to bind labels to the prompt.                    |
| Prompt list      | Create Prompt                                 | Open the new prompt editor.                                      |
| Prompt list      | Fuzzy Search                                  | Switch prompt search to fuzzy matching.                          |
| Prompt list      | Exact Search                                  | Switch prompt search to exact matching.                          |
| Skill detail     | Edit Draft                                    | Open the draft editor for the current skill.                     |
| Skill detail     | AI Optimize                                   | Open the AI optimization dialog for the skill.                   |
| Skill editor     | Manual Create                                 | Switch to the manual authoring tab.                              |
| Skill editor     | AI Generate                                   | Switch to the AI generation tab.                                 |
| Skill editor     | Stop                                          | Abort the in-progress generation stream.                         |
| Skill editor     | Create as Draft                               | Save the generated skill as a draft.                             |
| Skill editor     | Regenerate                                    | Start a new generation using the current background information. |

---

## 12. Consul Compatibility

Batata provides 99% Consul API compatibility. The Consul plugin is disabled by default; enable it with `BATATA_PLUGIN_CONSUL_ENABLED=true` as shown in Section 3.1. Once enabled, switch to the Consul management interface via the Provider toggle.

### 12.1 Switch to Consul Mode

Click the "CONSUL" button in the header's Provider switcher to access the Consul management interface. When ACL is enabled, sign in with an ACL token or SSO; you can also choose "Continue without logging in" on the login page for anonymous access.

### 12.2 Consul Dashboard

Displays the Consul cluster overview:

- **Statistics cards**: total services (with Passing/Warning/Critical), total nodes, health check status, and datacenter count
- **Quick action**: "View Health" (in the current build this button calls refreshData and does not navigate; use the sidebar Health page instead)
- **Cluster members**: member names, addresses, and states

![Consul dashboard](assets/demo-consul-dashboard.png)

### 12.3 KV Store

![Create KV pair](assets/demo-consul-kv-new.png)

_Create KV pair._

![Edit KV pair](assets/demo-consul-kv-edit.png)

_Edit KV pair._

![KV details](assets/demo-consul-kv-detail.png)

_KV details._

**Path:** Consul Sidebar > KV Store

![Consul KV store](assets/demo-consul-kv.png)

- **Browse KV List**: View key-value pairs in a directory tree structure
- **Create KV**: Create new key-value pairs
- **Edit KV**: Modify values
- **Delete KV**: Remove key-value pairs

### 12.4 Service Catalog

![Catalog services](assets/demo-consul-catalog-services.png)

_Catalog services._

![Service details and tabs](assets/demo-consul-catalog-service-detail.png)

_Service details and tabs._

![Catalog nodes](assets/demo-consul-catalog-nodes.png)

_Catalog nodes._

![Node details and tabs](assets/demo-consul-catalog-node-detail.png)

_Node details and tabs._

**Path:** Consul Sidebar > Catalog > Services / Nodes

![Consul service catalog](assets/demo-consul-catalog.png)

- **Service List**: View all registered Consul services
- **Service Details**: View service instance information
- **Node List**: View all nodes in the cluster
- **Node Details**: View services running on a node

### 12.5 Health Checks

**Path:** Consul Sidebar > Health

![Consul health checks](assets/demo-consul-health.png)

View and manage service health check status.

### 12.6 ACL (Access Control List)

![ACL tokens](assets/demo-consul-acl-tokens.png)

_ACL tokens._

![Create ACL token](assets/demo-consul-acl-token-new.png)

_Create ACL token._

![ACL policies](assets/demo-consul-acl-policies.png)

_ACL policies._

![Create ACL policy](assets/demo-consul-acl-policy-new.png)

_Create ACL policy._

![ACL roles](assets/demo-consul-acl-roles.png)

_ACL roles._

![Create ACL role](assets/demo-consul-acl-role-new.png)

_Create ACL role._

![Auth methods](assets/demo-consul-acl-auth-methods.png)

_Auth methods._

**Path:** Consul Sidebar > ACL

> The ACL group appears only when ACL is enabled on the server and the current token has ACL read permission. The user menu at the top-right shows the current token's accessor ID and offers "Switch Token" to sign in again.

- **Token Management**: Create and manage ACL tokens
- **Policy Management**: Define access control policies
- **Role Management**: Manage ACL roles
- **Auth Methods**: Configure external authentication methods

### 12.7 Service Mesh

![Service intentions](assets/demo-consul-intentions.png)

_Service intentions._

![Config entries](assets/demo-consul-config-entries.png)

_Config entries._

![Exported services](assets/demo-consul-exported-services.png)

_Exported services._

**Path:** Consul Sidebar > Service Mesh

- **Intentions**: Manage inter-service communication intents (allow/deny)
- **Config Entries**: Manage Service Mesh configuration entries

### 12.8 Cluster Peering

![Cluster peerings](assets/demo-consul-peerings.png)

_Cluster peerings._

![Generate peering token](assets/demo-consul-peering-generate.png)

_Generate peering token._

**Path:** Consul Sidebar > Peerings

- **Peering List**: View cluster peering connections
- **Peering Details**: View detailed peering information including status, imported/exported service counts, and connection metadata

### 12.9 Exported Services

**Path:** Consul Sidebar > Service Mesh > Exported Services

Manage services that are exported across cluster partitions or peers for cross-cluster service discovery.

### 12.10 Admin Partitions

![Admin partitions](assets/demo-consul-partitions.png)

_Admin partitions._

**Path:** Consul Sidebar > Cluster > Partitions

Manage administrative partitions for multi-tenancy isolation within a Consul cluster.

### 12.11 Consul Namespaces

![Consul namespaces](assets/demo-consul-namespaces.png)

_Consul namespaces._

**Path:** Consul Sidebar > Cluster > Namespaces

Manage Consul namespaces for logical isolation of services and KV data within a partition.

### 12.12 Session Management

![Sessions](assets/demo-consul-sessions.png)

_Sessions._

**Path:** Consul Sidebar > Cluster > Sessions

Manage distributed lock sessions:

- **Session List**: View active sessions with TTL and lock information
- **Session Details**: View detailed session information including associated node and checks

### 12.13 Event Log

![Event log](assets/demo-consul-events.png)

_Event log._

**Path:** Consul Sidebar > Cluster > Events

View and manage Consul user events:

- Event name and payload
- Event timestamp and source node
- Fire new events

### 12.14 Operator

![Operator](assets/demo-consul-operator.png)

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

---

## 13. Apollo Compatibility

Batata provides an Apollo-compatible console backed by the `batata-plugin-apollo` plugin. The plugin is disabled by default; enable it with `BATATA_PLUGIN_APOLLO_ENABLED=true` as shown in Section 3.1. Once enabled, click "APOLLO" in the header's Provider switcher and sign in with the Apollo Portal username and password.

### 13.1 Applications and Namespaces

![Application list](assets/demo-apollo-apps.png)

_Application list._

![Create application](assets/demo-apollo-app-create.png)

_Create application._

![Application detail](assets/demo-apollo-app-detail.png)

_Application detail._

![Configuration items and tabs](assets/demo-apollo-app-items.png)

_Configuration items and tabs._

![Add configuration item](assets/demo-apollo-app-item-add.png)

_Add configuration item._

![Text mode editing](assets/demo-apollo-app-text-mode.png)

_Text mode editing._

![App namespaces](assets/demo-apollo-app-namespaces.png)

_App namespaces._

- **Application List**: Browse applications and open their detail pages
- **App Namespaces**: Create and manage namespaces owned by an application
- **Config Items**: Add, edit and delete configuration items in a namespace

### 13.2 Releases and Gray Release

![Release history](assets/demo-apollo-app-releases.png)

_Release history._

![Publish release dialog](assets/demo-apollo-app-release-publish.png)

_Publish release dialog._

![Gray release](assets/demo-apollo-app-gray.png)

_Gray release._

![Commit history](assets/demo-apollo-app-commits.png)

_Commit history._

![Configuration comparison](assets/demo-apollo-app-compare.png)

_Configuration comparison._

- **Release History**: View published releases and their configuration snapshots
- **Publish**: Publish a namespace release with an optional comment
- **Gray Release**: Roll out configuration to selected instances or IP ranges

### 13.3 Clusters and Access Keys

![Clusters](assets/demo-apollo-clusters.png)

_Clusters._

![Create cluster](assets/demo-apollo-cluster-create.png)

_Create cluster._

![Access keys](assets/demo-apollo-access-keys.png)

_Access keys._

![Create access key](assets/demo-apollo-access-key-create.png)

_Create access key._

![Client instances](assets/demo-apollo-app-instances.png)

_Client instances._

- **Clusters**: Create and delete clusters per environment
- **Access Keys**: Create, enable/disable and delete keys for OpenAPI consumers
- **Cluster Permissions**: Assign namespace roles to users from the cluster dialog

### 13.4 Import/Export and Search

![Import and export](assets/demo-apollo-import-export.png)

_Import and export._

![Global search](assets/demo-apollo-global-search.png)

_Global search._

- **Import / Export**: Back up and restore namespace configuration in text or properties format
- **Global Search**: Search applications, items and releases across environments

### 13.5 Open Platform and Favorites

![Consumers](assets/demo-apollo-consumers.png)

_Consumers._

![Favorites](assets/demo-apollo-favorites.png)

_Favorites._

- **Open Platform (Consumers)**: Inspect authorized consumer applications, their owner/department, create-app and user-management rights, rate limit, and tokens (read-only)
- **Favorites**: Bookmark frequently used applications for quick access

### 13.6 Audit and Instances

![Audit log](assets/demo-apollo-audit.png)

_Audit log._

- **Audit Log**: Review Apollo operator actions with timestamp and operator details
- **Instances**: Check the configuration version currently loaded by each client instance

### 13.7 System Administration

![System info](assets/demo-apollo-system-info.png)

_System info._

![User management](assets/demo-apollo-users.png)

_User management._

![Create user](assets/demo-apollo-user-create.png)

_Create user._

![User tokens](assets/demo-apollo-user-tokens.png)

_User tokens._

![PortalDB settings](assets/demo-apollo-server-config.png)

_PortalDB settings._

![ConfigDB settings](assets/demo-apollo-server-config-configdb.png)

_ConfigDB settings._

![System permissions](assets/demo-apollo-system-permission.png)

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

---

## 14. Multi-Datacenter Management

**Path:** Sidebar > Multi-Datacenter

### 14.1 Datacenter List

![Datacenter list](assets/demo-batata-datacenters.png)

_Datacenter list._

Manage multiple datacenter configurations:

- Add/Edit/Delete datacenters
- Set primary datacenter
- View datacenter status

Four statistics cards at the top show the total, healthy, pending-sync, and sync-error counts. Each datacenter supports viewing details, editing, deleting, and "Sync Now" (the current build reports that synchronization is not yet supported).

### 14.2 Sync Topology

Visualize the replicating (→) and receiving (←) relationships and the topology between the primary and secondary datacenters.

### 14.3 Sync Progress

Monitor cross-datacenter data synchronization progress bars and status (healthy / syncing / error / offline).

---

**Control reference:**

| Screen          | Control        | Action                                                                                |
| --------------- | -------------- | ------------------------------------------------------------------------------------- |
| Datacenter list | Add Datacenter | Open the dialog to register a new datacenter.                                         |
| Datacenter list | Sync Now       | Reserved action; the current build reports that synchronization is not yet supported. |

---

## 15. Audit Logs

**Path:** Sidebar > Audit Logs

Tracks platform operations as an audit trail:

![Audit log](assets/demo-batata-audit.png)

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

## 16. Distributed Tracing

**Path:** Sidebar > Tracing

Provides distributed tracing integration capabilities. Batata exports trace data to external tracing systems via the OpenTelemetry (OTLP) protocol.

### 16.1 Configure Tracing

Enable OpenTelemetry in `application.yml`:

```yaml
batata.otel.enabled: true
batata.otel.endpoint: http://jaeger:4317
batata.otel.service_name: batata-server
batata.otel.sampling_ratio: 1.0
batata.otel.export_timeout_secs: 10
```

### 16.2 Trace Query

![Trace list](assets/demo-batata-tracing.png)

_Trace list._

Filter by service name, operation name, trace ID, and time range (15 minutes / 1 hour / 6 hours / 24 hours), with advanced conditions for minimum/maximum duration (ms), errors only, and root spans only. Results show the trace ID, root service, root operation, span count, duration, start time, and status.

### 16.3 Trace Details

Click a trace ID or the "View details" button to open the trace detail: a summary with duration, span count, service count, and start time, followed by a per-span waterfall grouped by service to locate slow or failing calls. The "Copy Trace ID" button in the dialog copies the trace ID to the clipboard.

---

**Control reference:**

| Screen        | Control       | Action                                       |
| ------------- | ------------- | -------------------------------------------- |
| Trace details | Copy Trace ID | Copy the selected trace ID to the clipboard. |

---

## 17. Plugin Management

> **Note:** Plugins are registered at compile time through the built-in SPI mechanism, and the console does not provide a hot-loading interface for uploading or installing new plugins. The enable/disable and configuration controls submit a change request to the server, but the change takes effect with the server configuration and a restart.

**Path:** Sidebar > Plugin Management

### 17.1 Plugin List

![Plugin list](assets/demo-batata-plugins.png)

_Plugin list._

Four statistics cards at the top show total, enabled, disabled, and error plugin counts; the list supports name search and type/status filters.

- **Plugin Types**: config, auth, naming, datasource, other
- **Enable/Disable**: Submit a runtime status change; it takes effect after the server restarts
- **Plugin Configuration**: View and modify plugin parameters (JSON); the server configuration remains authoritative
- **Status Indicators**: Display plugin running status (normal/error)

---

## 18. System Settings

**Path:** Bottom of the sidebar > Setting Center (Consul mode: System > Settings)

![System settings](assets/demo-batata-settings.png)

_Appearance and editor settings with the language and theme selectors._

### 18.1 Appearance

- **Theme Toggle**: Light mode / Dark mode / System
- **Language Selection**: English / Simplified Chinese
- **Namespace Display Mode**: Show name only / Show ID only / Show both name and ID
- **Sidebar Collapsed**: Control the default sidebar collapse state

### 18.2 Editor Settings

- **Font Size**: Code editor font size
- **Tab Size**: Indentation width
- **Word Wrap**: Enable/disable automatic word wrapping
- **Line Numbers**: Show/hide line numbers

### 18.3 Notification Preferences

Configure system notification display preferences.

### 18.4 Auto Refresh

- **Auto-refresh interval**: Off / 5 s / 10 s / 30 s / 60 s
- **Consul blocking queries**: When enabled, Consul pages use blocking queries for real-time updates

### 18.5 About

The "Server Info" panel on the right shows the Nacos, Consul, and Batata versions, the running mode (standalone/cluster), and status; the footer links to the project repository and related resources.

---

**Control reference:**

| Screen           | Control            | Action                                                                                               |
| ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------- |
| Settings         | Save Settings      | Persist appearance, language and editor preferences locally and apply the theme.                     |
| Settings         | Reset to Default   | Restore defaults: light theme, zh-CN language, expanded sidebar, name display and 14 px editor font. |
| Copilot settings | Save Configuration | Save the Copilot model and API key.                                                                  |
| Copilot settings | Reset to Default   | Clear the API key and restore the default model and URLs.                                            |

---

## 19. Technical Architecture

### 19.1 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Client Layer                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │  Browser  │  │SDK Client│  │gRPC Client│  │DNS Client│ │
│  └─────┬────┘  └─────┬────┘  └─────┬────┘  └────┬────┘ │
└────────┼─────────────┼─────────────┼────────────┼──────┘
         │             │             │            │
┌────────┼─────────────┼─────────────┼────────────┼──────┐
│        ▼             ▼             ▼            ▼      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │Console   │  │HTTP  8848│  │gRPC  9848│  │DNS  53 │ │
│  │    8081  │  └─────┬────┘  └─────┬────┘  └───┬────┘ │
│  └─────┬────┘        │             │            │      │
│        │             ▼             ▼            ▼      │
│        ▼       ┌─────────────────────────────────────┐ │
│  ┌──────────┐  │          Business Logic Layer        │ │
│  │ Console  │  │  ┌──────────┐  ┌──────────┐         │ │
│  │   API    │  │  │  Config  │  │  Naming  │         │ │
│  └──────────┘  │  │ Service  │  │  Service │         │ │
│                │  └──────────┘  └──────────┘         │ │
│                │  ┌──────────┐  ┌──────────┐         │ │
│                │  │   Auth   │  │    AI    │         │ │
│                │  │ Service  │  │  Service │         │ │
│                │  └──────────┘  └──────────┘         │ │
│                │  ┌──────────┐  ┌──────────┐         │ │
│                │  │  Consul  │  │ Cluster  │         │ │
│                │  │  Plugin  │  │ Service  │         │ │
│                │  └──────────┘  └──────────┘         │ │
│                └─────────────────┬───────────────────┘ │
│                                  │                     │
│  ┌───────────────────────────────▼─────────────────┐   │
│  │            Consistency Protocol Layer            │   │
│  │  ┌──────────────┐    ┌──────────────┐           │   │
│  │  │ Raft (CP)    │    │ Distro (AP)  │           │   │
│  │  └──────────────┘    └──────────────┘           │   │
│  └───────────────────────────────┬─────────────────┘   │
│                                  │                     │
│  ┌───────────────────────────────▼─────────────────┐   │
│  │              Storage Layer                       │   │
│  │  ┌────────┐  ┌──────────┐  ┌──────────┐        │   │
│  │  │ MySQL  │  │PostgreSQL│  │ RocksDB  │        │   │
│  │  └────────┘  └──────────┘  └──────────┘        │   │
│  └─────────────────────────────────────────────────┘   │
│                    Batata Server                        │
└─────────────────────────────────────────────────────────┘
```

### 19.2 Frontend Technology Stack

| Technology   | Version | Purpose            |
| ------------ | ------- | ------------------ |
| Vue 3        | 3.5+    | Frontend framework |
| TypeScript   | 6.x     | Type safety        |
| Tailwind CSS | 4.x     | Styling framework  |
| Pinia        | 4.x     | State management   |
| Vue Router   | 5.x     | Routing            |
| Axios        | 1.x     | HTTP client        |
| ECharts      | 6.x     | Data visualization |
| CodeMirror   | 6.x     | Code editor        |
| Lucide Icons | 1.x     | Icon library       |

### 19.3 Backend Technology Stack

| Technology     | Version | Purpose               |
| -------------- | ------- | --------------------- |
| Rust           | 1.85+   | Programming language  |
| Actix-web      | 4.x     | HTTP framework        |
| Tonic          | 0.14    | gRPC framework        |
| Tokio          | 1.54    | Async runtime         |
| SeaORM         | 2.0     | Database ORM          |
| OpenRaft       | 0.10    | Raft consensus        |
| RocksDB        | 0.25    | Embedded storage      |
| JSON Web Token | 12.x    | Authentication tokens |
| OpenTelemetry  | 0.33    | Observability         |

### 19.4 Protocol Support

| Protocol  | Port  | Description                      |
| --------- | ----- | -------------------------------- |
| HTTP REST | 8848  | Nacos V2/V3 compatible API       |
| HTTP REST | 8081  | Console management API           |
| HTTP REST | 8080  | Apollo-compatible API (plugin)   |
| gRPC      | 9848  | SDK client communication         |
| gRPC      | 9849  | Inter-node cluster communication |
| xDS       | 15010 | Service mesh (Envoy/Istio)       |
| DNS       | 53    | DNS-based service discovery      |

### 19.5 Storage Backends

| Mode                 | Storage            | Use Case                               |
| -------------------- | ------------------ | -------------------------------------- |
| Standalone Embedded  | RocksDB            | Development and testing                |
| Distributed Embedded | RocksDB + Raft     | Production cluster without external DB |
| External Database    | MySQL / PostgreSQL | Production cluster with external DB    |

---

## 20. FAQ

### Q1: What should I do if I forget the admin password?

Sign in as an administrator and use **Access Control > User Management > Reset Password**. The `./scripts/init-admin.sh` command is only for the first-time bootstrap on a fresh instance; it cannot reset an existing admin password.

### Q2: How do I migrate from Nacos to Batata?

Batata is fully compatible with Nacos V2/V3 APIs. Existing Nacos SDK clients require no code changes — simply point the server address to Batata. Configuration data can be migrated using the export/import functionality.

### Q3: How do I migrate from Consul to Batata?

Batata provides 99% Consul API compatibility. Existing Consul clients only need to change the server address. KV data can be migrated via JSON format import/export.

### Q4: How many nodes are required for cluster mode?

It is recommended to use 3 or 5 nodes (odd numbers) to satisfy the Raft protocol's majority requirement.

### Q5: How do I configure HTTPS?

Deploy Nginx or another reverse proxy in front of Batata to provide HTTPS support.

### Q6: What configuration formats are supported?

Seven formats are supported: TEXT, JSON, YAML, XML, HTML, Properties, and TOML. The editor provides corresponding syntax highlighting for each format.

### Q7: How do I enable authentication?

Set the following in the configuration file `conf/application.yml`:

```yaml
batata.core.auth.enabled: true
batata.core.auth.system.type: default
batata.core.auth.plugin.nacos.token.secret.key: 'your-base64-encoded-secret-key'
```

### Q8: Does Batata support Kubernetes?

Yes. Deployment manifests are provided under `deploy/k8s/` (ConfigMap, Deployment, Service) and Docker Compose files under `deploy/compose/`. Kubernetes service sync and pod service account integration are supported.

### Q9: What observability integrations are available?

- **Metrics**: Prometheus endpoint at `/nacos/actuator/prometheus`
- **Tracing**: OpenTelemetry OTLP compatible with Jaeger, Zipkin, Tempo, and Datadog
- **Logging**: Structured JSON logging with file rotation

### Q10: What is the difference between CP and AP modes?

- **CP Mode (Raft)**: Provides strong consistency guarantees. Used for configuration management where data correctness is critical.
- **AP Mode (Distro)**: Provides eventual consistency with high availability. Used for service discovery where availability is prioritized over strict consistency.

### Q11: Why is there no CONSUL / APOLLO switcher in the header?

The Consul and Apollo plugins are disabled by default. Enable them explicitly through server startup flags or environment variables (for example `--batata.plugin.consul.enabled=true`, `BATATA_PLUGIN_APOLLO_ENABLED=true`); the console decides whether to show the entries from `consul_enabled` / `apollo_enabled` in `GET /v3/console/server/state`. When the console is deployed standalone, also configure `batata.console.gateway.consul.target` / `batata.console.gateway.apollo.target`; otherwise the related requests return 404.

---

**Batata Microservice Management Platform V1.0.2 User Manual**

Copyright (C) EasyNet. All rights reserved.
