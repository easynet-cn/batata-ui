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
