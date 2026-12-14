## 3. 安装与部署

### 3.1 单机模式部署

单机模式使用内嵌 RocksDB 存储，无需外部数据库，适合开发与测试环境。

> 第 3.1–3.5 节的命令均来自 Batata 服务端发行包（[batata](https://github.com/easynet-cn/batata) 仓库）的 `scripts/` 目录，不是本前端仓库的脚本。控制台前端本身不监听端口，构建与部署方式见第 3.6 节。

```bash
# 单机模式（内嵌存储）- 推荐方式
./scripts/startup.sh -m standalone -p embedded

# 启用可选的 Consul 和 Apollo 插件（默认关闭）
BATATA_PLUGIN_CONSUL_ENABLED=true BATATA_PLUGIN_APOLLO_ENABLED=true \
  ./scripts/startup.sh -m standalone -p embedded
```

启动后访问控制台：`http://localhost:8081`

### 3.2 集群模式部署

集群模式需要外部数据库（MySQL 或 PostgreSQL），支持高可用和水平扩展。

```bash
# 配置数据库连接（conf/application.yml）
# db.url: mysql://user:password@localhost:3306/batata

# 配置集群成员（conf/cluster.conf）
# 192.168.1.1:8848
# 192.168.1.2:8848
# 192.168.1.3:8848

# 集群模式启动 - 推荐方式
./scripts/startup.sh

# 使用 MySQL 数据库（-U 传入数据库连接地址）
./scripts/startup.sh -U mysql://user:pass@localhost:3306/batata
```

### 3.3 前后端分离部署

```bash
# 仅启动 Server（无控制台）- 推荐方式
./scripts/startup.sh -d server

# 仅启动 Console（连接远程 Server）
./scripts/startup.sh -d console

# Server + MCP Registry
./scripts/startup.sh -d serverWithMcp
```

### 3.4 Docker 部署

```bash
# 内嵌模式（无需数据库）
docker compose up batata

# 使用 MySQL
docker compose --profile mysql up

# 使用 PostgreSQL
docker compose --profile postgres up

# 启用 Consul 兼容插件
docker compose --profile consul up

# 3 节点集群示例
docker compose --profile cluster up
```

**停止服务：**

```bash
# 使用脚本停止
./scripts/shutdown.sh

# 或使用 Docker Compose 停止
docker compose down
```

### 3.5 初始化管理员

首次部署后，需要初始化管理员密码：

```bash
./scripts/init-admin.sh <用户名> <密码> <服务地址>
```

省略参数时默认使用 `nacos` / `nacos` / `http://127.0.0.1:8848`。也可通过浏览器访问管理员初始化页面完成设置。

### 3.6 Web 控制台构建与部署

控制台前端不独立提供服务，浏览器始终只访问 Console 的 8081 端口；开发态由 Vite 在 5173 端口提供热重载页面，并通过代理把 `/v3`、`/consul-api`、`/apollo-api` 转发到后端。

```bash
# 安装依赖（Node.js ^20.19.0 或 >=22.12.0，pnpm 12.29.0）
pnpm install

# 开发模式，访问 http://localhost:5173
pnpm dev

# 生产构建，产物位于 dist/
pnpm build

# 构建并复制到服务端 console-ui/ 目录（需将 batata 仓库克隆到同级目录）
pnpm build:ui
```

连接非默认后端时，在 `.env.development` 中设置代理目标：

```env
VITE_API_PROXY_TARGET=http://your-batata-server:8081
VITE_CONSUL_PROXY_TARGET=http://your-batata-server:8500
VITE_APOLLO_PROXY_TARGET=http://your-batata-server:8080
```

**注意：** 浏览器不要直连 8848（SDK/Admin 端口，不托管 UI）。生产环境只需通过 8081 访问控制台；控制台独立部署时还需在服务端配置 `batata.console.gateway.consul.target` / `batata.console.gateway.apollo.target`，否则插件相关请求会返回 404。

---
