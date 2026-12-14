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
