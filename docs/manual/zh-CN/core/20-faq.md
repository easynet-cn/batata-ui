## 20. 常见问题

### Q1: 忘记管理员密码怎么办？

以管理员身份登录后，进入**权限管理 > 用户管理**，点击**重置密码**。`./scripts/init-admin.sh` 仅用于首次部署时初始化管理员，无法重置已有管理员的密码。

### Q2: 如何从 Nacos 迁移到 Batata？

Batata 完全兼容 Nacos V2/V3 API，现有的 Nacos SDK 客户端无需修改代码，只需将服务端地址指向 Batata 即可。配置数据可通过导出/导入功能迁移。

### Q3: 如何从 Consul 迁移到 Batata？

Batata 提供 99% 的 Consul API 兼容性。现有 Consul 客户端只需修改服务端地址即可接入。KV 数据可通过 JSON 格式导入导出。

### Q4: 集群模式下节点数量有什么要求？

建议使用 3 个或 5 个节点组成集群（奇数节点），以满足 Raft 协议的多数派要求。

### Q5: 如何配置 HTTPS？

可在 Batata 前部署 Nginx 或其他反向代理来提供 HTTPS 支持。

### Q6: 支持哪些配置格式？

支持 TEXT、JSON、YAML、XML、HTML、Properties、TOML 共 7 种配置格式，编辑器提供对应的语法高亮支持。

### Q7: 如何开启鉴权？

在配置文件 `conf/application.yml` 中设置：

```yaml
batata.core.auth.enabled: true
batata.core.auth.system.type: default
batata.core.auth.plugin.nacos.token.secret.key: 'your-base64-encoded-secret-key'
```

### Q8: Batata 是否支持 Kubernetes？

支持。部署清单位于 `deploy/k8s/`（ConfigMap、Deployment、Service），Docker Compose 文件位于 `deploy/compose/`。同时支持 Kubernetes 服务同步与 Pod 服务账户集成。

### Q9: 有哪些可观测性集成？

- **指标**：Prometheus 端点 `/nacos/actuator/prometheus`
- **链路追踪**：OpenTelemetry OTLP 兼容 Jaeger、Zipkin、Tempo 和 Datadog
- **日志**：结构化 JSON 日志，支持文件轮转

### Q10: CP 模式和 AP 模式有什么区别？

- **CP 模式（Raft）**：提供强一致性保证。适用于配置管理等对数据正确性要求严格的场景。
- **AP 模式（Distro）**：提供最终一致性和高可用性。适用于服务发现等优先保证可用性的场景。

### Q11: 为什么顶部没有 CONSUL / APOLLO 切换入口？

Consul 与 Apollo 插件默认关闭。需在服务端启动参数或环境变量中显式开启（如 `--batata.plugin.consul.enabled=true`、`BATATA_PLUGIN_APOLLO_ENABLED=true`），控制台会根据 `GET /v3/console/server/state` 返回的 `consul_enabled` / `apollo_enabled` 决定是否显示入口。独立部署 Console 时，还需配置 `batata.console.gateway.consul.target` / `batata.console.gateway.apollo.target` 指向插件端口，否则相关请求返回 404。

---

**Batata 微服务管理平台 V1.0.2 用户使用手册**

版权所有 (C) EasyNet。保留所有权利。
