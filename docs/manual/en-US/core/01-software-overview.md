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
