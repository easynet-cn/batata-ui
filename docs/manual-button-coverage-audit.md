# User Manual Button-Level Coverage Audit

Generated 2026-12-14 from source. Scope: every native `<button>` element under
`src/views/**/*.vue`, its EN/ZH label resolved through `src/i18n/translations.ts`,
its click handler, and the matching chapter of `USER_MANUAL_EN.md` / `USER_MANUAL_ZH.md`.
One link-style button (`<router-link class="btn">`) is outside this scope.

> **Status (2026-12-14): remediated.** The figures below are the original baseline.
> See [Remediation status](#remediation-status-2026-12-14) for the current state.

## Summary

- 407 button elements across 83 view files and 15 feature areas
- 322 actionable/visible buttons after filtering placeholders and hint text
- 102 described in the matching manual chapter
- 91 use wording found only in other chapters
- 32 icon-only or very short labels
- **97 buttons have no matching wording in either manual**
- Screenshots: 22 assets cover 11 pages; 77 of 88 views have no screenshot

Method note: coverage means the button label appears in the corresponding chapter text.
A manual that describes an action with different wording is counted as undocumented;
this is intentionally conservative. Dynamic labels and handler-only icon buttons are
grouped under icon/short rather than treated as confirmed gaps.

## Coverage by area

| Area       | Buttons | Documented | Generic | Icon/short | Undocumented | Buttons on captured pages |
| ---------- | ------: | ---------: | ------: | ---------: | -----------: | ------------------------: |
| ai         |     101 |         26 |      22 |          7 |           23 |                         0 |
| consul     |      89 |         14 |      24 |          6 |           22 |                        14 |
| apollo     |      84 |         25 |      18 |          8 |           23 |                         0 |
| config     |      51 |         15 |       3 |          9 |            9 |                        12 |
| (root)     |      18 |          0 |       7 |          2 |            7 |                        13 |
| service    |      17 |          6 |       0 |          0 |            3 |                         6 |
| auth       |      10 |          8 |       1 |          0 |            1 |                         0 |
| cluster    |       6 |          2 |       1 |          0 |            2 |                         0 |
| datacenter |       6 |          2 |       2 |          0 |            2 |                         0 |
| plugin     |       6 |          2 |       4 |          0 |            0 |                         0 |
| audit      |       5 |          1 |       3 |          0 |            0 |                         5 |
| settings   |       5 |          0 |       0 |          0 |            4 |                         2 |
| tracing    |       5 |          0 |       3 |          0 |            1 |                         0 |
| namespace  |       3 |          1 |       2 |          0 |            0 |                         3 |
| dashboard  |       1 |          0 |       1 |          0 |            0 |                         1 |

## Undocumented buttons by area

### ai (23)

| File                    | Button (EN)                  | Button (ZH)         | Handler                            |
| ----------------------- | ---------------------------- | ------------------- | ---------------------------------- |
| AgentEditorView.vue     | Add Skill                    | 添加技能            | `addSkill`                         |
| AgentEditorView.vue     | Remove Skill                 | 移除技能            | `removeSkill(index)`               |
| AgentListView.vue       | Create Agent                 | 创建代理            | `handleCreate`                     |
| AgentSpecDetailView.vue | Edit Draft                   | 编辑草稿            | `handleEditDraft`                  |
| AgentSpecListView.vue   | Create AgentSpec             | 创建 AgentSpec      | `handleCreate`                     |
| AgentSpecListView.vue   | Upload AgentSpec             | 上传 AgentSpec      | `openUploadModal()`                |
| McpListView.vue         | Add MCP Server               | 添加 MCP 服务器     | `goCreate`                         |
| McpListView.vue         | Create your first MCP Server | 新建第一个 MCP 服务 | `goCreate`                         |
| PromptDetailView.vue    | AI Optimize                  | AI Optimize         | `openOptimizeDialog()`             |
| PromptDetailView.vue    | Bind Label                   | 绑定标签            | `openBindLabelModal()`             |
| PromptDetailView.vue    | Debug                        | Debug               | `showDebugPanel = !showDebugPanel` |
| PromptDetailView.vue    | Publish Version              | 发布版本            | `handlePublishNew`                 |
| PromptListView.vue      | Create Prompt                | 创建 Prompt         | `handleCreate`                     |
| PromptListView.vue      | Exact Search                 | 精确搜索            | `searchMode = 'accurate'`          |
| PromptListView.vue      | Fuzzy Search                 | 模糊搜索            | `searchMode = 'blur'`              |
| SkillDetailView.vue     | AI Optimize                  | AI Optimize         | `openOptimizeDialog()`             |
| SkillDetailView.vue     | Edit Draft                   | 编辑草稿            | `handleEditDraft`                  |
| SkillEditorView.vue     | AI Generate                  | AI Generate         | `activeTab = 'ai'`                 |
| SkillEditorView.vue     | Create as Draft              | Create as Draft     | `handleApplyGenerated`             |
| SkillEditorView.vue     | Manual Create                | Manual Create       | `activeTab = 'manual'`             |
| SkillEditorView.vue     | Regenerate                   | Regenerate          | `handleGenerate`                   |
| SkillEditorView.vue     | Stop                         | Stop                | `stopGeneration`                   |

### consul (22)

| File                     | Button (EN)          | Button (ZH)    | Handler                                                        |
| ------------------------ | -------------------- | -------------- | -------------------------------------------------------------- |
| ACLRoleEditorView.vue    | Add Node Identity    | 添加节点身份   | `nodeIdentities.push({ NodeName: '', Datacenter: '' })`        |
| ACLRoleEditorView.vue    | Add Service Identity | 添加服务身份   | `serviceIdentities.push({ ServiceName: '', Datacenter: '' })`  |
| ACLTokenEditorView.vue   | Add Node Identity    | 添加节点身份   | `nodeIdentities.push({ NodeName: '', Datacenter: '' })`        |
| ACLTokenEditorView.vue   | Add Service Identity | 添加服务身份   | `serviceIdentities.push({ ServiceName: '', Datacenter: '' })`  |
| ACLTokenListView.vue     | Clone Token          | 克隆 Token     | `handleClone(token)`                                           |
| ACLTokenListView.vue     | Copy Secret ID       | 复制 Secret ID | `copySecretId(token)`                                          |
| AuthMethodDetailView.vue | Create Binding Rule  | 创建绑定规则   | `openCreateRuleModal`                                          |
| ConfigEntryListView.vue  | Create Config Entry  | 创建配置条目   | `handleCreate`                                                 |
| ConfigEntryListView.vue  | View JSON            | 查看 JSON      | `handleViewJson(entry)`                                        |
| ConsulDashboardView.vue  | View Health          | 查看健康状态   | `refreshData`                                                  |
| EventListView.vue        | Fire Event           | 触发事件       | `openFireModal`                                                |
| IntentionListView.vue    | Add Permission       | 添加权限       | ` l7Permissions.push({ Action: 'allow', HTTP: { PathType: '',` |
| IntentionListView.vue    | Create Intention     | 创建意图       | `openCreateModal`                                              |
| OperatorView.vue         | Download Snapshot    | 下载快照       | `handleDownloadSnapshot`                                       |
| OperatorView.vue         | Force Leave          | 强制下线       | `openForceLeave(m.Name)`                                       |
| OperatorView.vue         | Reload Agent         | 重载 Agent     | `handleReloadAgent`                                            |
| OperatorView.vue         | Transfer Leadership  | 转移领导权     | `handleTransferLeader`                                         |
| PartitionListView.vue    | Create Partition     | 创建分区       | `openCreateModal`                                              |
| PeeringListView.vue      | Copy Token           | 复制令牌       | `copyToClipboard(generatedToken)`                              |
| PeeringListView.vue      | Establish Peering    | 建立对等       | `openEstablishModal`                                           |
| PeeringListView.vue      | Generate Token       | 生成令牌       | `openGenerateTokenModal`                                       |
| SessionListView.vue      | Create Session       | 创建会话       | `openCreateModal`                                              |

### apollo (23)

| File                        | Button (EN)                | Button (ZH)      | Handler                                      |
| --------------------------- | -------------------------- | ---------------- | -------------------------------------------- |
| ApolloAppDetailView.vue     | Add Item                   | 添加配置项       | `openCreateItem`                             |
| ApolloAppDetailView.vue     | Add Item                   | 添加配置项       | `openCreateGrayItem`                         |
| ApolloAppDetailView.vue     | Add Rule                   | 添加规则         | `addGrayRuleRow`                             |
| ApolloAppDetailView.vue     | App Permission             | 应用权限         | `openAppRole()`                              |
| ApolloAppDetailView.vue     | Associate Public Namespace | 关联公共命名空间 | `openAssociateNs()`                          |
| ApolloAppDetailView.vue     | Commit History             | 提交历史         | `onTabChange('commits')`                     |
| ApolloAppDetailView.vue     | Compare                    | 配置对比         | `onTabChange('compare')`                     |
| ApolloAppDetailView.vue     | Compare                    | 配置对比         | `runCompare`                                 |
| ApolloAppDetailView.vue     | Compare                    | 配置对比         | `runNsDiff`                                  |
| ApolloAppDetailView.vue     | Create App Namespace       | 创建应用命名空间 | `closeAppNsModal`                            |
| ApolloAppDetailView.vue     | Create Gray Branch         | 创建灰度分支     | `createBranch`                               |
| ApolloAppDetailView.vue     | Delete Selected            | 删除选中         | `batchDeleteItems`                           |
| ApolloAppDetailView.vue     | Discard Gray Release       | 放弃灰度         | `discardGray`                                |
| ApolloAppDetailView.vue     | Edit                       | Edit             | `openEditItem(item)`                         |
| ApolloAppDetailView.vue     | Edit App                   | 编辑应用         | `openEditApp`                                |
| ApolloAppDetailView.vue     | Key History                | 配置键历史       | `openKeyHistory(item.key)`                   |
| ApolloAppDetailView.vue     | Key History                | 配置键历史       | `openKeyHistory(gi.key, branch?.branchName)` |
| ApolloAppDetailView.vue     | Merge & Publish            | 全量发布         | `mergeGray`                                  |
| ApolloAppDetailView.vue     | Namespace Permission       | 命名空间权限     | `openNsRole()`                               |
| ApolloAppDetailView.vue     | Text Mode                  | 文本模式         | `openTextMode`                               |
| ApolloAppNamespacesView.vue | Associate Selected         | 关联所选         | `associateMissing`                           |
| ApolloAppNamespacesView.vue | Create App Namespace       | 创建应用命名空间 | `openCreate()`                               |
| ApolloClustersView.vue      | Create Cluster             | 创建集群         | `openCreate()`                               |

### config (9)

| File                        | Button (EN)            | Button (ZH)  | Handler                  |
| --------------------------- | ---------------------- | ------------ | ------------------------ |
| ConfigDetailView.vue        | Config Compare         | 配置对比     | `handleCrossCompare`     |
| ConfigDetailView.vue        | Version Compare        | 版本对比     | `handleVersionCompare`   |
| ConfigHistoryDetailView.vue | Rollback Configuration | 回滚配置     | `handleRollback`         |
| ConfigListView.vue          | Clone Selected         | 克隆选中     | `handleCloneSelected`    |
| ConfigListView.vue          | Export All             | 导出全部     | `handleExportAll`        |
| ConfigListView.vue          | Promote to Stable      | 升级为正式版 | `handlePromote(config)`  |
| ConfigListView.vue          | Sample Code            | 示例代码     | `handleShowCode(config)` |
| ConfigSyncView.vue          | Deselect All           | 取消全选     | `deselectAllConfigs`     |
| ConfigSyncView.vue          | Sync Now               | 立即同步     | `openSyncModal()`        |

### (root) (7)

| File              | Button (EN)                 | Button (ZH)      | Handler                |
| ----------------- | --------------------------- | ---------------- | ---------------------- |
| AdminInitView.vue | Initialize Password         | 初始化密码       | ``                     |
| AdminInitView.vue | Toggle Theme                | 切换主题         | `toggleTheme`          |
| LoginView.vue     | Continue without logging in | 跳过登录直接进入 | `continueWithoutLogin` |
| LoginView.vue     | Sign in with                | 通过以下方式登录 | `handleOidcLogin`      |
| LoginView.vue     | Toggle Theme                | 切换主题         | `toggleTheme`          |
| NotFoundView.vue  | Back to Home                | 回到首页         | `goHome`               |

### service (3)

| File                  | Button (EN)         | Button (ZH) | Handler                              |
| --------------------- | ------------------- | ----------- | ------------------------------------ |
| ServiceDetailView.vue | Deregister Instance | 注销实例    | `handleDeregisterInstance(instance)` |
| ServiceDetailView.vue | Edit Service        | 编辑服务    | `handleEditService`                  |
| ServiceListView.vue   | Sample Code         | 示例代码    | `handleShowCode(service)`            |

### auth (1)

| File                   | Button (EN)    | Button (ZH) | Handler             |
| ---------------------- | -------------- | ----------- | ------------------- |
| PermissionListView.vue | Add Permission | 添加权限    | `openCreateModal()` |

### cluster (2)

| File                | Button (EN)  | Button (ZH) | Handler                 |
| ------------------- | ------------ | ----------- | ----------------------- |
| ClusterListView.vue | Refresh Self | 刷新本节点  | `handleRefreshSelf`     |
| ClusterListView.vue | Update State | 修改状态    | `openStateDialog(node)` |

### datacenter (2)

| File               | Button (EN)    | Button (ZH)  | Handler              |
| ------------------ | -------------- | ------------ | -------------------- |
| DatacenterView.vue | Add Datacenter | 添加数据中心 | `openAddModal()`     |
| DatacenterView.vue | Sync Now       | 立即同步     | `syncDatacenter(dc)` |

### settings (4)

| File                    | Button (EN)        | Button (ZH)        | Handler       |
| ----------------------- | ------------------ | ------------------ | ------------- |
| CopilotSettingsView.vue | Reset to Default   | Reset to Default   | `handleReset` |
| CopilotSettingsView.vue | Save Configuration | Save Configuration | `handleSave`  |
| SettingsView.vue        | Reset to Default   | 恢复默认           | `handleReset` |
| SettingsView.vue        | Save Settings      | 保存设置           | `handleSave`  |

### tracing (1)

| File            | Button (EN)   | Button (ZH) | Handler       |
| --------------- | ------------- | ----------- | ------------- |
| TracingView.vue | Copy Trace ID | 复制追踪 ID | `copyTraceId` |

## Screenshot coverage

The 22 committed screenshots cover these 11 pages in both languages:

| Area      | Captured page                                  | Asset pair                    |
| --------- | ---------------------------------------------- | ----------------------------- |
| Login     | `LoginView`                                    | `console-login-*.png`         |
| Dashboard | `DashboardView`                                | `demo-batata-dashboard*.png`  |
| Config    | `ConfigListView`                               | `demo-batata-configs*.png`    |
| Service   | `ServiceListView`                              | `demo-batata-services*.png`   |
| Namespace | `NamespaceListView`                            | `demo-batata-namespaces*.png` |
| Consul    | `ConsulDashboardView`                          | `demo-consul-dashboard*.png`  |
| Consul    | `KVListView`                                   | `demo-consul-kv*.png`         |
| Consul    | `CatalogServiceListView / CatalogNodeListView` | `demo-consul-catalog*.png`    |
| Consul    | `HealthCheckListView`                          | `demo-consul-health*.png`     |
| Audit     | `AuditLogView`                                 | `demo-batata-audit*.png`      |
| Settings  | `SettingsView`                                 | `demo-batata-settings*.png`   |

No screenshots exist for the AI Registry (15 views), Apollo (16 views),
Access Control (3), Cluster, Datacenter, Tracing, Plugin, Copilot settings,
or any detail/editor/dialog state beyond the 11 list pages above.

## Recommended next steps

1. **Document the 29 core undocumented buttons first**: Settings (4), Config (9),
   Service (3), login/admin bootstrap (7), Access Control (1), Cluster (2),
   Datacenter (2), Tracing (1). These are short, high-frequency operations on pages
   already described in the manuals.
2. **Then cover the 68 provider-specific buttons**: Apollo (23), Consul (22), AI (23).
   The new Apollo chapter is text-only; adding these labels would make it actionable.
3. **Screenshot priority if the scope is reopened**: Apollo list/detail pages,
   Config detail/history/rollback and Service detail, then Consul ACL/Operator/
   Intention pages. AI pages need seeded skills/prompts/agents and have unstable
   state, so capture them last or keep them text-only.
4. **Reuse the committed capture script**: `scripts/capture-manual.mjs` can be
   extended with new routes and labels without rewriting the seeding logic.

## Remediation status (2026-12-14)

Steps 1 and 2 of the recommendation were completed in both manuals. Each manual
now has 11 `Control reference` / `控件说明` tables at the end of the relevant
chapter, containing 90 rows in total:

| Chapter | Area                      | Rows |
| ------- | ------------------------- | ---: |
| 4       | Login and admin bootstrap |    6 |
| 6       | Configuration             |    9 |
| 7       | Service                   |    3 |
| 9       | Cluster                   |    2 |
| 10      | Access control            |    1 |
| 11      | AI Registry               |   21 |
| 12      | Consul                    |   22 |
| 13      | Apollo                    |   19 |
| 14      | Multi-datacenter          |    2 |
| 16      | Tracing                   |    1 |
| 18      | System settings           |    4 |

Re-running the same source-to-manual comparison after the change:

- Buttons whose EN and ZH labels both appear in the matching chapter rose from
  102 to 208 (the inventory contains duplicate button instances).
- The six remaining unmatched strings are not actionable controls: four are
  Vue template fragments captured from pagination buttons, one is the
  `Thinking...` progress label and one is a confirmation/hint message.
- Actionable button coverage is therefore complete in both language versions.

Chapter numbers, subsection numbers, headings and TOC anchors were not changed.

### Source discrepancies found while documenting

These are implementation defects, not documentation gaps. They were documented
as-is and are reported here for a separate decision:

| Location                                                               | Control                                           | Observed binding                               | Expected                                                                                                                      |
| ---------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/views/consul/ConsulDashboardView.vue`, quick actions              | `consulViewHealth` / View Health                  | `@click="refreshData"` refreshes the dashboard | Navigate to `/consul/health`, as the sibling View Services / View Nodes quick actions do with `<RouterLink>`                  |
| `src/views/apollo/ApolloAppDetailView.vue:2008`, App Namespaces dialog | `apolloCreateAppNamespace` / Create App Namespace | `@click="closeAppNsModal"` closes the dialog   | Open or submit the app-namespace create form; the inline form's Create button already calls `createAppNamespace` at line 2069 |
| `src/views/datacenter/DatacenterView.vue`, datacenter list             | `syncDatacenter` / Sync Now                       | Shows the `featureNotSupported` toast          | Intended synchronization; documented as a reserved action until implemented                                                   |

Step 3 (more screenshots) was deliberately not executed: it was conditional on
reopening the screenshot scope, and the AI pages still need seeded data with
unstable state. The 22 existing EN/ZH screenshots remain unchanged.
