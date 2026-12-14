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
