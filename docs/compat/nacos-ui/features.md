# Nacos Frontend Feature Parity Checklist (`console-ui-next`)

> **Source of truth:** `nacos/console-ui-next` (React 19 + Vite + Tailwind CSS 4 + shadcn/ui, develop branch) — `/Users/terry/work/github/easynet-cn/nacos/console-ui-next/src/`
> **Target:** `batata-ui` (Vue 3 + Tailwind CSS 4) — `/Users/terry/work/github/easynet-cn/batata-ui/src/`
> **Scope:** Only `console-ui-next` is the upstream baseline. `nacos/console-ui` (legacy React 16 + Fusion Design + Redux) is explicitly **not** the reference; features that exist only there (e.g. instance metadata filters, `core/namespace/exist`, `ai/pipelines/{list,detail}`, `v3/admin/ai/*/redraft`) are not parity requirements.
> **Method:** Enumerate upstream feature modules by reading source, then compare against `batata-ui`'s implementation (views, API, router, stores, i18n, e2e). Every status below is backed by source files.
> **Related:** Server-side Nacos API parity lives in `batata/docs/compat/nacos/`. This document covers **frontend console features only**.
> **Last verified:** 2026-12-28

## Legend

- ✅ Aligned　🟡 Partial　❌ Missing　🚀 Ahead of upstream

## 0. Architecture differences (informational, not parity gaps)

| Dimension         | `console-ui-next`                                           | `batata-ui`                                                                                |
| ----------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Framework / state | React 19 + Zustand                                          | Vue 3.5 + Pinia (no UI component library)                                                  |
| Router            | `createHashRouter`, camelCase (`#/configurationManagement`) | `createWebHistory`, kebab-case (`/configs`) — bookmarks/deep links are not interchangeable |
| Editor            | `@monaco-editor/react`                                      | CodeMirror 6                                                                               |
| i18n              | `zh-CN` / `en-US` / `ru-RU`                                 | `zh-CN` / `en-US` only                                                                     |
| Token storage     | `localStorage.token` JSON (`accessToken`, `username`)       | `localStorage['batata-token']` + `batata-username`                                         |
| API prefix        | `/v3/console/*`, `/nacos/v3/auth/*`                         | same-origin `/v3/*` via `gateway-routes.ts`                                                |
| Providers         | Nacos only                                                  | Batata / Consul / Apollo switcher                                                          |

## 1. Configuration Management (configurationManagement domain)

| Feature                                                                                          | Upstream (`console-ui-next`)                                                  | batata                                                                                                               | Status    |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------- |
| Fuzzy / exact search (dataId/group/appName/type/content/tags)                                    | ✅ `configApi.searchDetail` when `configDetail` is set, else `configApi.list` | ✅ `content` + `search` on `/cs/config/list` (batata backend supports `content`; path differs, semantics equivalent) | ✅        |
| New config: IP-based beta release                                                                | ✅ `configeditor/index.tsx` beta tab (`betaIps`)                              | ✅ + named gray rules (`grayName`, `grayRuleType` ip/tag, `grayRuleExpression`)                                      | ✅        |
| New config: encryption toggle                                                                    | ❌ (no encryption UI in next)                                                 | ✅ `cipher-*` dataId + `encrypted` toggle                                                                            | 🚀        |
| Import zip (conflict policy ABORT/SKIP/OVERWRITE)                                                | ✅                                                                            | ✅                                                                                                                   | ✅        |
| Export selected                                                                                  | ✅                                                                            | ✅                                                                                                                   | ✅        |
| **Export All** (current filter)                                                                  | ✅                                                                            | ✅                                                                                                                   | ✅ **B2** |
| Batch delete                                                                                     | ✅                                                                            | ✅                                                                                                                   | ✅        |
| **Clone**: multi-select + per-row editable dataId/group                                          | ✅                                                                            | ✅                                                                                                                   | ✅ **B1** |
| Type / beta / gray badges                                                                        | ✅                                                                            | ✅ + encryption badge                                                                                                | ✅        |
| Row actions: detail / edit / delete / history / listeners / clone / sample-code / promote-stable | ✅                                                                            | ✅ 🚀                                                                                                                | ✅        |
| Gray release / version compare / history / rollback / listener query                             | ✅                                                                            | ✅                                                                                                                   | ✅        |
| Config sync                                                                                      | ❌ `configsync/index.tsx` is `ConfigSyncPage - TODO`                          | ✅ full sync view + API                                                                                              | 🚀        |

## 2. Service Management (serviceManagement / serviceDetail / subscriberList)

| Feature                                                                                                 | Upstream                                   | batata                                                                | Status    |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------- | --------- |
| Service list (name/group/cluster count/instance count/healthy count/protect threshold)                  | ✅                                         | ✅                                                                    | ✅        |
| Create / edit (serviceName/group/protectThreshold/metadata)                                             | ✅                                         | ✅                                                                    | ✅        |
| **Create** with **ephemeral toggle**                                                                    | ✅ `pages/serviceManagement/index.tsx:514` | ✅ (create-only; backend `ServiceForm` + `service_create` forward it) | ✅ **B3** |
| Create / edit with **selector** (type/expression)                                                       | ✅                                         | ✅ `ServiceDetailView.vue` + `ServiceListView.vue`                    | ✅ **B3** |
| **triggerFlag column** in list                                                                          | ✅                                         | ✅ (backend `ServiceInfo.triggerFlag`)                                | ✅ **B4** |
| Service detail: instance list / weight edit / online-offline / health / metadata / cluster health check | ✅                                         | ✅ 🚀                                                                 | ✅        |
| Subscriber list (group/service/address/agent/app)                                                       | ✅                                         | ✅                                                                    | ✅        |

> Note: per-instance metadata filtering exists only in legacy `console-ui` (`InstanceFilter.js`), **not** in `console-ui-next`; not a parity gap.

## 3. Namespace / Cluster / Permissions

| Module                                                                | Upstream                                                          | batata                                                                                             | Status    |
| --------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------- |
| Namespace (list/create/edit/delete/type category/quota)               | ✅                                                                | 🚀 Ahead                                                                                           | ✅        |
| Cluster: node list / search / state                                   | ✅                                                                | ✅                                                                                                 | ✅        |
| Cluster: health summary / leader / self refresh                       | ✅                                                                | 🚀 Ahead (dedicated health/leader cards)                                                           | ✅        |
| **Cluster: node leave** (`POST v3/console/core/cluster/server/leave`) | ✅ `pages/clusterManagement/index.tsx:85`, `api/cluster.ts:26`    | ✅ `leaveClusterNodes` + leave button in `ClusterListView.vue` (backend endpoint missing; see §10) | 🟡 **C1** |
| User (list/create/delete/reset password/status badge)                 | ✅                                                                | ✅ (B5 confirm-password validation)                                                                | ✅        |
| Role (bind role+username / ROLE_ADMIN protection)                     | ✅                                                                | ✅                                                                                                 | ✅        |
| Permission (role/resource/action + custom resource dropdown)          | ✅                                                                | 🚀 Ahead                                                                                           | ✅        |
| **AI visibility authorization** (`v3/auth/visibility` grant/revoke)   | ✅ `api/auth.ts:127`, `components/ai/visibility-authorization.ts` | ✅ real grant/revoke form in `VisibilityAuthorizationDialog.vue`                                   | ✅ **C2** |

## 4. AI Registry (router/routes.tsx `AiGuard` domain)

| Feature                                                                                                      | Upstream                                                                        | batata                                                                                                             | Status    |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------- |
| MCP / Agent / AgentSpec / Skill / Prompt list & detail pages                                                 | ✅                                                                              | ✅ (all 5 domains)                                                                                                 | ✅        |
| Version lifecycle (draft / submit / publish / force-publish / online / offline / redraft / pipeline status)  | ✅                                                                              | ✅                                                                                                                 | ✅        |
| AI resource import (sources / validate / search / execute)                                                   | ✅ `api/aiResourceImport.ts`                                                    | ✅ `src/api/aiResourceImport.ts`                                                                                   | ✅        |
| Prompt optimization / debug, Skill optimization                                                              | ✅                                                                              | ✅ (`PromptOptimizeDialog`, `PromptDebugPanel`, `SkillOptimizeDialog`)                                             | ✅        |
| **MCP security schemes & credentials** (upstream/downstream default security, credential override)           | ✅ `pages/newMcpServer/index.tsx:924-1008`                                      | ✅ `McpEditorView.vue` submits `securitySchemes` / `extensions` / `toolsMeta` (backend ignores extra keys; see §9) | ✅ **C3** |
| **MCP OpenAPI/Swagger import to tools**                                                                      | ✅ `tool-manager/ImportOpenApiDialog.tsx`, `utils/openapi/swagger2Tools.ts`     | ✅ `src/utils/openapi/swagger2Tools.ts` + `ImportOpenApiDialog.vue` + `ToolManager.vue`                            | ✅ **C3** |
| **MCP `importToolsFromMcp`, `/status`**                                                                      | ✅ `api/mcp.ts`                                                                 | ✅ `mcpApi.updateStatus` + `mcpApi.importToolsFromMcp`                                                             | ✅        |
| **Agent protocol editor** (`a2a` / `ag-ui` / `openai-chat-completions` / `custom` / `raw`, `callInterfaces`) | ✅ `pages/newAgent/agent-console-model.ts`, `pages/newAgent/index.tsx:936-1055` | ✅ `protocol-editor.ts` presets + `AgentEditorView.vue`                                                            | ✅ **C4** |
| **Agent `runtime-endpoints`**                                                                                | ✅ `api/agent.ts`                                                               | ✅ `agentApi.getRuntimeEndpoints` + runtime endpoint view                                                          | ✅ **C4** |
| AI visibility authorization dialog                                                                           | ✅                                                                              | ✅ real grant/revoke dialog (see C2)                                                                               | ✅ **C2** |

## 5. Plugin Management

| Feature                                                                                                                     | Upstream                                               | batata                                                                                         | Status    |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | --------- |
| Plugin list / enable-disable / availability                                                                                 | ✅                                                     | ✅                                                                                             | ✅        |
| **Schema-driven config detail** (`configDefinitions`, `configValueMetas`, `executionMode`, `sensitive`/`enum`/`effectMode`) | ✅ `plugin-detail-dialog.tsx`                          | ✅ `usePluginConfig.ts` + `PluginDetailDialog.vue` (raw JSON fallback when definitions absent) | ✅ **C5** |
| **`localOnly` status/config toggle, backend `configurable`/`critical` flags**                                               | ✅ `api/plugin.ts`, `pages/pluginManagement/index.tsx` | ✅ `PluginListView.vue` / `PluginDetailDialog.vue` map backend flags & `localOnly`             | ✅ **C5** |

## 6. Server State, Guards, Login & i18n

| Feature                                                                                      | Upstream                                                                    | batata                                                                                                     | Status                             |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `consoleUiEnable` guard / disabled page                                                      | ✅ `router/guards.tsx:56`, `guideMsg` from `v3/console/server/guide`        | ✅ `BatataLayout.vue` + `LoginView.vue` render `guideMsg` from `batataApi.getServerGuide()`                | ✅ **C6**                          |
| `authEnabled` / `loginPageEnabled` / `auth_admin_request` (admin init)                       | ✅ `pages/login/index.tsx:56`                                               | ✅ `LoginView.vue:445` → `/admin-init` + `AdminInitView.vue`                                               | ✅                                 |
| **`auth_system_type === 'oidc'` SSO login button**                                           | ✅ `pages/login/index.tsx:124`                                              | ✅ `LoginView.vue` OIDC button → `${baseUrl}/v1/auth/oidc/login`                                           | ✅ **C7**                          |
| **`/register` self-registration page**                                                       | ✅ `routes.tsx:46`                                                          | ✅ `/register` alias → `AdminInitView.vue` (admin password init; see §10)                                  | ✅ **C7**                          |
| **`function_mode` / `ai_enabled` / `copilot_enabled` menu & route gating, default redirect** | ✅ `components/layout/sidebar.tsx:87-166`, `router/guards.tsx:9-105`        | ✅ `stores/server.ts` + `nav-config.ts` + `router/index.ts` consume flags & default redirect               | ✅ **C8**                          |
| `v3/console/server/announcement` (`fetchNotice`)                                             | 🟡 defined in `stores/server-store.ts:98` but never called/rendered in next | ❌ not called                                                                                              | 🟡 (upstream dead code; not a gap) |
| `zh-CN` / `en-US` / `ru-RU` i18n                                                             | ✅ 3 languages                                                              | ✅ `zh.ts` / `en.ts` / `ru.ts` + language switchers; hardcoded Chinese AI statuses replaced with i18n keys | ✅ **C9**                          |

## 7. e2e Blind Spots (pages exist, functional specs added)

| Page                               | Existing coverage                                 | Notes                                                                                                 |
| ---------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ConfigSyncView` (config sync)     | smoke + **A1** `config-sync.spec.ts` ✅           | Stat cards / config selection table / sync dialog guard (Start Sync disabled with no target env)      |
| `SubscriberListView` (subscribers) | smoke + **A2** `subscribers.spec.ts` ✅           | Service-name echo / column headers / empty state / search path                                        |
| `ConfigDetailView`                 | smoke + **A3** `config-detail.spec.ts` ✅         | Version-compare dialog / cross-config compare (form → result) / clone-to-target-namespace from detail |
| `ConfigHistoryDetailView`          | smoke + **A4** `config-history-detail.spec.ts` ✅ | opType badge / metadata (Source User/IP/MD5) / rollback navigation to `config/rollback`               |

## 8. Todo List

- [x] **B1** Config clone: multi-select + per-row editable dataId/group — `ConfigListView.vue`
- [x] **B2** Config export-all (+ `exportAll` i18n) — `ConfigListView.vue` + translations
- [x] **B3** Service selector (type/expression) + ephemeral toggle — `ServiceListView.vue`, `ServiceDetailView.vue`
- [x] **B4** Service list triggerFlag column — `ServiceListView.vue`
- [x] **B5** User create confirm-password validation — `UserListView.vue` + translations
- [x] **A1–A4** Four e2e specs added (running requires a local batata server)
- [x] **C1** Cluster node leave — `leaveClusterNodes` API + leave button in `ClusterListView.vue` (⚠️ backend endpoint absent; see §10)
- [x] **C2** AI visibility authorization — grant/revoke (`v3/auth/visibility`) replacing `VisibilityAuthorizationDialog.vue` placeholder
- [x] **C3** MCP security schemes / credentials / OpenAPI tool import — `McpEditorView.vue`, `ToolManager.vue`, `ImportOpenApiDialog.vue`, `swagger2Tools.ts`
- [x] **C4** Agent protocol editor presets (`a2a` / `ag-ui` / `openai-chat-completions` / `custom` / `raw`) + `runtime-endpoints` — `AgentEditorView.vue`, `protocol-editor.ts`, `api/agent.ts`
- [x] **C5** Plugin schema-driven config dialog, `localOnly` + `configurable`/`critical` flags — `PluginDetailDialog.vue`, `PluginListView.vue`, `usePluginConfig.ts`
- [x] **C6** Show `server/guide` `guideMsg` on console-disabled view — `BatataLayout.vue`, `LoginView.vue`
- [x] **C7** `/register` alias + `auth_system_type === 'oidc'` login button — `router/index.ts`, `LoginView.vue`
- [x] **C8** Consume `function_mode` / `ai_enabled` / `copilot_enabled` in `nav-config.ts` / router guards / default redirect — `stores/server.ts`, `router/index.ts`
- [x] **C9** `ru-RU` i18n + remove hardcoded Chinese AI status labels

## 9. Ahead of Upstream (keep, do not break)

Config Sync, Config encryption toggle & gray-rule editor, Config History & cross-config compare, Listeners,
Cluster health/leader/self-refresh cards, Namespace type category + quota, User status badge, Permission resource dropdown,
Service sample-code, multi-provider (Consul/Apollo) consoles, Dashboard, Tracing, Audit, multi-datacenter.

## 10. Upstream Source References (`nacos/console-ui-next/src`)

- Config: `api/config.ts`, `stores/config-store.ts`, `pages/configurationManagement/`, `newconfig/`, `configeditor/`, `configdetail/`, `configsync/`, `listeningToQuery/`, `historyRollback/`, `historyDetail/`, `configRollback/`
- Service: `pages/serviceManagement/`, `serviceDetail/`, `subscriberList/`
- Namespace / Cluster / Auth / Plugin / Settings: `pages/namespace/`, `clusterManagement/`, `userManagement/`, `rolesManagement/`, `permissionsManagement/`, `pluginManagement/`, `settingCenter/`
- AI: `api/{mcp,agent,agentspec,skill,prompt,aiResourceImport,auth}.ts`, `pages/newMcpServer/`, `mcpServerDetail/`, `newAgent/`, `agentDetail/`, `newSkill/`, `skillDetail/`, `promptManagement/`, `promptDetail/`, `agentSpecManagement/`
- Server state / guards / routing: `api/server.ts`, `stores/server-store.ts`, `router/{routes,guards,index}.tsx`, `components/layout/sidebar.tsx`, `pages/login/index.tsx`, `pages/register/`

## 10. Backend Contract Caveats (frontend-only alignment)

Verified read-only against `/Users/terry/work/github/easynet-cn/batata` (server project untouched; no server integration tests run because `batata --full` is active).

| Item                                                | Upstream `console-ui-next`                                                                        | Batata backend                                                        | Frontend behavior                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **C1** `POST /v3/console/core/cluster/server/leave` | Present (`api/cluster.ts`)                                                                        | **Absent** in `crates/batata-console/src/v3/cluster.rs`               | `batataApi.leaveClusterNodes()` + button added; returns 404 until backend implements it |
| **C2** `POST/DELETE /v3/auth/visibility`            | Form-encoded POST / query DELETE                                                                  | Form-encoded POST / query DELETE                                      | Matched batata contract (`URLSearchParams` + `application/x-www-form-urlencoded`)       |
| **C3** `toolSpecification` extra keys               | `securitySchemes`, `extensions`, `toolsMeta`                                                      | Only `tools` parsed                                                   | Upstream-compatible fields sent; ignored by batata backend until supported              |
| **C4** Agent `callInterfaces` / `runtime-endpoints` | Structured protocol presets + lifecycle                                                           | `GET .../runtime-endpoints` exists; `callInterfaces` semantics differ | Presets & runtime endpoint view added; full protocol behavior awaits backend            |
| **C5** Plugin schema                                | `configDefinitions`, `configValueMetas`, `configurable`, `critical`, `executionMode`, `localOnly` | Not returned in `v3/plugin.rs` detail                                 | Schema-driven dialog when present; raw JSON fallback otherwise                          |
| **C7** `/register`                                  | Admin password init for `nacos` user                                                              | Admin password init for `batata` user (`/user/admin`)                 | `/register` aliased to `AdminInitView.vue`; preserves batata admin flow                 |
| **C8** `function_mode`                              | Single values (`naming`, `config`, `ai`, `microservice`)                                          | Comma-separated (`naming,config`); no `ai_enabled`/`copilot_enabled`  | Comma-split mode parsing; AI/copilot default enabled when absent                        |

## 11. Frontend Verification (C1–C9)

- `pnpm run format` — passed.
- `pnpm exec eslint . --cache --ignore-pattern 'e2e-report/**'` — passed (0 errors). Without the ignore pattern, generated `e2e-report/trace/*` files contribute 2,900 pre-existing errors; they are `.gitignore`d but not ignored by ESLint flat config.
- `pnpm run type-check` (`vue-tsc --build`) — passed.
- `pnpm run build` (`type-check` + `vite build`) — passed.
- `pnpm exec vitest run` — 19 files, 205 tests passed.
- No commit made; no files in `batata` modified.
