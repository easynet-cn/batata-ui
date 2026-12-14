## 12. Consul 兼容管理

Batata 提供 99% 的 Consul API 兼容性。Consul 插件默认关闭，需按第 3.1 节使用 `BATATA_PLUGIN_CONSUL_ENABLED=true` 启用；启用后可通过 Provider 切换使用 Consul 管理界面。

### 12.1 切换到 Consul 模式

在页面头部的 Provider 切换器中，点击 "CONSUL" 按钮即可切换到 Consul 管理界面。启用 ACL 时，可使用 ACL Token 或 SSO 登录；也可在登录页选择“跳过登录直接进入”匿名访问。

### 12.2 Consul 仪表板

展示 Consul 集群的概览信息：

- **统计卡片**：服务总数（含 Passing/Warning/Critical）、节点总数、健康检查状态、数据中心数量
- **快速操作**：「查看健康状态」（当前版本该按钮实际调用 refreshData，不会跳转；请通过侧边栏「健康检查」进入）
- **集群成员**：列出集群成员名称、地址与状态

![Consul 仪表板](../../../assets/demo-consul-dashboard-zh.png)

### 12.3 KV 存储

![新建 KV](../../../assets/demo-consul-kv-new-zh.png)

_新建 KV._

![编辑 KV](../../../assets/demo-consul-kv-edit-zh.png)

_编辑 KV._

![KV 详情](../../../assets/demo-consul-kv-detail-zh.png)

_KV 详情._

**路径：** Consul 侧边栏 > KV 存储

![Consul KV 存储](../../../assets/demo-consul-kv-zh.png)

- **浏览 KV 列表**：以目录树形式展示键值对
- **创建 KV**：新建键值对
- **编辑 KV**：修改值内容
- **删除 KV**：删除键值对

### 12.4 服务目录

![服务目录](../../../assets/demo-consul-catalog-services-zh.png)

_服务目录._

![服务详情与 Tab](../../../assets/demo-consul-catalog-service-detail-zh.png)

_服务详情与 Tab._

![节点目录](../../../assets/demo-consul-catalog-nodes-zh.png)

_节点目录._

![节点详情与 Tab](../../../assets/demo-consul-catalog-node-detail-zh.png)

_节点详情与 Tab._

**路径：** Consul 侧边栏 > 目录 > 服务 / 节点

![Consul 服务目录](../../../assets/demo-consul-catalog-zh.png)

- **服务列表**：查看所有注册的 Consul 服务
- **服务详情**：查看服务的实例信息
- **节点列表**：查看集群中的所有节点
- **节点详情**：查看节点上运行的服务

### 12.5 健康检查

**路径：** Consul 侧边栏 > 目录 > 健康检查

![Consul 健康检查](../../../assets/demo-consul-health-zh.png)

查看和管理服务的健康检查状态。

### 12.6 ACL 访问控制

![ACL 令牌](../../../assets/demo-consul-acl-tokens-zh.png)

_ACL 令牌._

![新建 ACL 令牌](../../../assets/demo-consul-acl-token-new-zh.png)

_新建 ACL 令牌._

![ACL 策略](../../../assets/demo-consul-acl-policies-zh.png)

_ACL 策略._

![新建 ACL 策略](../../../assets/demo-consul-acl-policy-new-zh.png)

_新建 ACL 策略._

![ACL 角色](../../../assets/demo-consul-acl-roles-zh.png)

_ACL 角色._

![新建 ACL 角色](../../../assets/demo-consul-acl-role-new-zh.png)

_新建 ACL 角色._

![认证方法](../../../assets/demo-consul-acl-auth-methods-zh.png)

_认证方法._

**路径：** Consul 侧边栏 > 访问控制

> ACL 分组仅在服务端启用 ACL、且当前 Token 具备 ACL 读权限时显示。可在右上角用户菜单中查看当前 Token 的 Accessor ID，或通过“切换 Token”重新登录。

- **Token 管理**：创建和管理 ACL Token
- **策略管理**：定义访问控制策略
- **角色管理**：管理 ACL 角色
- **认证方法**：配置外部认证方法

### 12.7 Service Mesh

![服务意图](../../../assets/demo-consul-intentions-zh.png)

_服务意图._

![配置项](../../../assets/demo-consul-config-entries-zh.png)

_配置项._

![导出服务](../../../assets/demo-consul-exported-services-zh.png)

_导出服务._

**路径：** Consul 侧边栏 > 服务网格

- **Intentions**：管理服务间的通信意图（允许/拒绝）
- **配置条目**：管理 Service Mesh 的配置条目

### 12.8 集群对等

![集群对等](../../../assets/demo-consul-peerings-zh.png)

_集群对等._

![生成对等令牌](../../../assets/demo-consul-peering-generate-zh.png)

_生成对等令牌._

**路径：** Consul 侧边栏 > 对等连接

- **对等连接列表**：查看集群间的对等连接
- **对等详情**：查看对等连接的详细信息，包括状态、导入/导出服务数量和连接元数据

### 12.9 导出服务

**路径：** Consul 侧边栏 > 服务网格 > 导出的服务

管理跨集群分区或对等体导出的服务，用于跨集群服务发现。

### 12.10 管理分区

![管理分区](../../../assets/demo-consul-partitions-zh.png)

_管理分区._

**路径：** Consul 侧边栏 > 集群 > 分区

管理 Consul 集群中的管理分区（Admin Partitions），用于实现多租户隔离。

### 12.11 Consul 命名空间

![Consul 命名空间](../../../assets/demo-consul-namespaces-zh.png)

_Consul 命名空间._

**路径：** Consul 侧边栏 > 集群 > 命名空间

管理 Consul 命名空间，用于在分区内实现服务和 KV 数据的逻辑隔离。

### 12.12 会话管理

![会话](../../../assets/demo-consul-sessions-zh.png)

_会话._

**路径：** Consul 侧边栏 > 集群 > 会话

管理分布式锁会话：

- **会话列表**：查看活跃会话的 TTL 和锁信息
- **会话详情**：查看会话的详细信息，包括关联的节点和检查项

### 12.13 事件日志

![事件日志](../../../assets/demo-consul-events-zh.png)

_事件日志._

**路径：** Consul 侧边栏 > 集群 > 事件

查看和管理 Consul 用户事件：

- 事件名称和载荷
- 事件时间戳和来源节点
- 触发新事件

### 12.14 Operator

![运维](../../../assets/demo-consul-operator-zh.png)

_运维._

**路径：** Consul 侧边栏 > 集群 > 操作者（Operator）

查看集群运维信息，包括 Raft 对等体状态和 Autopilot 配置，并提供重载 Agent、转移领导权、强制下线与下载快照等操作。

### 12.15 Consul 设置

**路径：** Consul 侧边栏 > 系统 > 设置

与 Batata 模式共用同一套控制台偏好设置（主题、语言、命名空间显示、编辑器、通知与关于信息），不涉及 Consul 服务端配置。

---

**控件说明:**

| 页面           | 控件           | 操作说明                                               |
| -------------- | -------------- | ------------------------------------------------------ |
| ACL 角色编辑器 | 添加服务身份   | 在角色表单中追加一行空白服务身份。                     |
| ACL 角色编辑器 | 添加节点身份   | 在角色表单中追加一行空白节点身份。                     |
| ACL 令牌编辑器 | 添加服务身份   | 在令牌表单中追加一行空白服务身份。                     |
| ACL 令牌编辑器 | 添加节点身份   | 在令牌表单中追加一行空白节点身份。                     |
| ACL 令牌列表   | 复制 Secret ID | 获取该令牌的 Secret ID 并复制到剪贴板。                |
| ACL 令牌列表   | 克隆 Token     | 复制选中的令牌并重新加载列表。                         |
| 认证方式详情   | 创建绑定规则   | 打开为该认证方式创建绑定规则的表单。                   |
| 配置条目列表   | 创建配置条目   | 打开所选类型的新配置条目编辑器。                       |
| 配置条目列表   | 查看 JSON      | 以格式化 JSON 展示选中的配置条目。                     |
| Consul 仪表板  | 查看健康状态   | 仪表板快捷入口；完整健康视图位于 Consul > 健康检查。   |
| 事件列表       | 触发事件       | 打开表单以填写事件名称、载荷与过滤条件并触发用户事件。 |
| 意图列表       | 创建意图       | 打开创建服务意图的表单。                               |
| 意图列表       | 添加权限       | 在意图表单中追加一行空白 L7 权限。                     |
| Operator       | 重载 Agent     | 向 Consul Agent 发送重载信号。                         |
| Operator       | 转移领导权     | 转移 Raft 领导权，可指定目标节点。                     |
| Operator       | 强制下线       | 确认后强制将选中成员移出集群。                         |
| Operator       | 下载快照       | 以二进制文件下载 Raft 快照。                           |
| 管理分区       | 创建分区       | 打开新建管理分区的表单。                               |
| 集群对等       | 生成令牌       | 打开为指定对等名称生成令牌的对话框。                   |
| 集群对等       | 建立对等       | 打开使用已生成令牌建立对等关系的对话框。               |
| 集群对等       | 复制令牌       | 将生成的对等令牌复制到剪贴板。                         |
| 会话列表       | 创建会话       | 打开表单以设置 TTL、锁定延迟与行为并创建会话。         |
