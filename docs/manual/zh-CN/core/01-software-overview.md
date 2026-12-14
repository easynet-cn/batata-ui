## 1. 软件概述

### 1.1 产品简介

Batata 微服务管理平台是一款基于 Rust 高性能后端与 Vue 3 现代前端构建的企业级微服务基础设施管理系统。本平台完全兼容 Apache Nacos 3.x 协议，提供 99% 的 HashiCorp Consul API 兼容性，并通过可选的 Apollo 兼容插件支持 Config Service、Admin Service 与 OpenAPI。一个控制台即可切换 Batata/Nacos、Consul 与 Apollo 管理界面，可作为 Nacos 或 Consul 的高性能替代方案，并为 Apollo 配置中心提供兼容的 API 与管理入口。

相比传统 Java 实现的 Nacos，Batata 具有以下显著优势：

- **极低内存占用**：运行时内存仅需 50-100MB，是 Java 版本的 1/10 至 1/20
- **极速启动**：1-2 秒即可完成启动，是 Java 版本的 1/30
- **多协议兼容**：兼容 Nacos 和 Consul 服务发现协议，并通过默认关闭的可选插件 `batata-plugin-apollo` 提供 Apollo 配置 API 兼容（Config Service / Admin Service / OpenAPI）
- **AI 原生集成**：内置 MCP（Model Context Protocol）服务器注册与 A2A（Agent-to-Agent）智能体管理能力

### 1.2 核心功能

| 功能模块    | 说明                                                       |
| ----------- | ---------------------------------------------------------- |
| 配置管理    | 配置的创建、编辑、版本控制、灰度发布、导入导出、跨环境同步 |
| 服务管理    | 服务注册与发现、实例管理、健康检查、订阅者查询             |
| 命名空间    | 多环境配置隔离、租户容量管理                               |
| 集群管理    | 节点状态监控、Raft 共识协议、多数据中心同步                |
| 权限管理    | 用户管理、角色管理、细粒度权限控制（RBAC）                 |
| AI 管理     | MCP 服务器注册、A2A 智能体管理                             |
| Consul 兼容 | KV 存储、服务目录、ACL、Service Mesh                       |
| Apollo 兼容 | 应用、命名空间、发布、灰度发布、访问密钥、审计与系统管理   |
| 可观测性    | Prometheus 指标、OpenTelemetry 链路追踪、审计日志          |
| 插件系统    | 可扩展的插件架构                                           |

### 1.3 适用场景

- 微服务架构下的服务注册与发现
- 分布式系统配置集中管理
- 多环境（开发、测试、预发布、生产）配置隔离
- 企业级权限控制与审计
- 云原生应用的服务治理
- 通过兼容的 Config Service、Admin Service 与 OpenAPI 接入或迁移 Apollo 配置
- AI/LLM 应用的工具与智能体管理

---
