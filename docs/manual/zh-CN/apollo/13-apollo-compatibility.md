## 13. Apollo 兼容管理

Batata 通过 `batata-plugin-apollo` 插件提供兼容 Apollo 的管理控制台。该插件默认关闭，需按第 3.1 节使用 `BATATA_PLUGIN_APOLLO_ENABLED=true` 启用；启用后点击页面头部的 "APOLLO" 按钮，并使用 Apollo Portal 的用户名和密码登录。

### 13.1 应用与命名空间

![应用列表](../../../assets/demo-apollo-apps-zh.png)

_应用列表._

![新建应用](../../../assets/demo-apollo-app-create-zh.png)

_新建应用._

![应用详情](../../../assets/demo-apollo-app-detail-zh.png)

_应用详情._

![配置项与 Tab](../../../assets/demo-apollo-app-items-zh.png)

_配置项与 Tab._

![新增配置项](../../../assets/demo-apollo-app-item-add-zh.png)

_新增配置项._

![文本模式编辑](../../../assets/demo-apollo-app-text-mode-zh.png)

_文本模式编辑._

![应用命名空间](../../../assets/demo-apollo-app-namespaces-zh.png)

_应用命名空间._

- **应用列表**：浏览应用并进入应用详情
- **应用命名空间**：创建和管理应用所属的命名空间
- **配置项**：在命名空间中新增、编辑和删除配置项

### 13.2 发布与灰度发布

![发布历史](../../../assets/demo-apollo-app-releases-zh.png)

_发布历史._

![发布对话框](../../../assets/demo-apollo-app-release-publish-zh.png)

_发布对话框._

![灰度发布](../../../assets/demo-apollo-app-gray-zh.png)

_灰度发布._

![提交历史](../../../assets/demo-apollo-app-commits-zh.png)

_提交历史._

![配置对比](../../../assets/demo-apollo-app-compare-zh.png)

_配置对比._

- **发布历史**：查看已发布的版本及其配置快照
- **发布**：发布命名空间版本，可填写发布说明
- **灰度发布**：将配置灰度推送到指定的实例或 IP 段

### 13.3 集群与访问密钥

![集群](../../../assets/demo-apollo-clusters-zh.png)

_集群._

![新建集群](../../../assets/demo-apollo-cluster-create-zh.png)

_新建集群._

![访问密钥](../../../assets/demo-apollo-access-keys-zh.png)

_访问密钥._

![新建访问密钥](../../../assets/demo-apollo-access-key-create-zh.png)

_新建访问密钥._

![客户端实例](../../../assets/demo-apollo-app-instances-zh.png)

_客户端实例._

- **集群**：按环境创建和删除集群
- **访问控制（Access Keys）**：为 OpenAPI 调用方创建、启用/禁用和删除密钥（侧边栏显示为“访问控制”）
- **集群权限**：在集群对话框中为用户分配命名空间角色

### 13.4 导入导出与搜索

![导入导出](../../../assets/demo-apollo-import-export-zh.png)

_导入导出._

![全局搜索](../../../assets/demo-apollo-global-search-zh.png)

_全局搜索._

- **导入/导出**：以文本或 properties 格式备份和恢复命名空间配置
- **全局搜索**：跨环境搜索应用、配置项和发布版本

### 13.5 消费者与收藏

![消费者](../../../assets/demo-apollo-consumers-zh.png)

_消费者._

![收藏](../../../assets/demo-apollo-favorites-zh.png)

_收藏._

- **开放平台（Consumers）**：查看被授权应用的 Owner/部门、创建应用与用户管理权限、限流与 Token（只读，侧边栏显示为“开放平台”）
- **收藏**：收藏常用应用以便快速访问

### 13.6 审计与实例

![审计日志](../../../assets/demo-apollo-audit-zh.png)

_审计日志._

- **审计日志**：查看 Apollo 操作记录，包含操作人和时间等信息
- **实例**：查看各客户端实例当前加载的配置版本

### 13.7 系统管理

![系统信息](../../../assets/demo-apollo-system-info-zh.png)

_系统信息._

![用户管理](../../../assets/demo-apollo-users-zh.png)

_用户管理._

![新建用户](../../../assets/demo-apollo-user-create-zh.png)

_新建用户._

![用户令牌](../../../assets/demo-apollo-user-tokens-zh.png)

_用户令牌._

![PortalDB 设置](../../../assets/demo-apollo-server-config-zh.png)

_PortalDB 设置._

![ConfigDB 设置](../../../assets/demo-apollo-server-config-configdb-zh.png)

_ConfigDB 设置._

![系统权限](../../../assets/demo-apollo-system-permission-zh.png)

_系统权限._

- **用户管理**：创建用户、启用/禁用账号及删除用户
- **用户令牌**：创建、轮换和撤销个人访问令牌
- **服务配置**：维护各环境的 PortalDB 和 ConfigDB 配置
- **系统信息**：查看服务版本、提交号和环境状态
- **系统权限**：授予或撤销创建应用等系统级角色

---

**控件说明:**

| 页面         | 控件             | 操作说明                                                       |
| ------------ | ---------------- | -------------------------------------------------------------- |
| 应用详情     | 编辑应用         | 打开应用名称、负责人与组织的编辑表单。                         |
| 应用详情     | 应用权限         | 打开应用角色与权限面板。                                       |
| 应用详情     | 命名空间权限     | 打开命名空间角色与权限面板。                                   |
| 应用详情     | 关联公共命名空间 | 打开为应用关联公共命名空间的对话框。                           |
| 应用详情     | 提交历史         | 切换到提交标签页并加载提交历史。                               |
| 应用详情     | 配置对比         | 切换到对比标签页、执行发布对比，或与其他命名空间进行差异比较。 |
| 应用详情     | 删除选中         | 确认后删除选中的配置项。                                       |
| 应用详情     | 文本模式         | 将配置项列表切换为可编辑的文本模式。                           |
| 应用详情     | 添加配置项       | 打开向主分支或灰度分支添加配置项的表单。                       |
| 应用详情     | 配置键历史       | 展示某个配置键的变更历史。                                     |
| 应用详情     | Edit             | 打开配置项的编辑表单。                                         |
| 应用详情     | 创建灰度分支     | 为命名空间创建灰度分支。                                       |
| 应用详情     | 全量发布         | 将灰度分支合并回主分支并发布全部变更。                         |
| 应用详情     | 放弃灰度         | 确认后删除灰度分支。                                           |
| 应用详情     | 添加规则         | 在灰度发布规则中追加一行空白规则。                             |
| 应用详情     | 创建应用命名空间 | 应用命名空间对话框中的控件；通过内联表单创建命名空间。         |
| 应用命名空间 | 创建应用命名空间 | 打开创建应用命名空间的表单。                                   |
| 应用命名空间 | 关联所选         | 将所选的缺失命名空间关联到应用。                               |
| 集群         | 创建集群         | 打开在所选环境创建集群的表单。                                 |
