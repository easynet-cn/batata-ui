#!/usr/bin/env python3
"""Insert captured screenshots into the chapter sources of both manuals.

Mapping is keyed by (chapter file, section number) and lists screenshot names
without the `demo-<provider>-` prefix (derived from the chapter's provider
group). EN chapters get the plain PNG, ZH chapters get `-zh`; captions are
language-specific. Already-referenced images are skipped, so re-running is
safe.
"""

import re
from pathlib import Path

DOCS = Path(__file__).resolve().parent.parent / "docs"
ASSETS = DOCS / "assets"

# (chapter, section) -> [(short name, EN caption, ZH caption)]
MAP = [
    ("core/05-dashboard.md", "5.1", [("dashboard", "Dashboard overview", "仪表板概览")]),
    ("core/06-configuration-management.md", "6.1", [
        ("configs-advanced", "Configuration list with advanced filters expanded", "展开高级筛选的配置列表"),
        ("config-import", "Import configuration dialog", "导入配置对话框"),
        ("config-clone", "Clone configuration dialog", "克隆配置对话框"),
    ]),
    ("core/06-configuration-management.md", "6.2", [("config-new", "Create configuration form", "新建配置表单")]),
    ("core/06-configuration-management.md", "6.3", [("config-edit", "Edit configuration form", "编辑配置表单")]),
    ("core/06-configuration-management.md", "6.4", [("config-detail", "Configuration details", "配置详情")]),
    ("core/06-configuration-management.md", "6.5", [
        ("config-history", "Version history list", "版本历史列表"),
        ("config-history-view", "Historical version details", "历史版本详情"),
        ("config-history-compare", "Version comparison", "版本对比"),
    ]),
    ("core/06-configuration-management.md", "6.8", [
        ("config-listeners", "Listener query by configuration", "按配置查询监听"),
        ("config-listeners-ip", "Listener query by client IP", "按客户端 IP 查询监听"),
    ]),
    ("core/06-configuration-management.md", "6.11", [("config-sync", "Configuration sync", "配置同步")]),
    ("core/07-service-management.md", "7.1", [("services", "Service list", "服务列表")]),
    ("core/07-service-management.md", "7.2", [("service-detail", "Service details and instances", "服务详情与实例列表")]),
    ("core/07-service-management.md", "7.3", [("subscribers", "Subscriber list", "订阅者列表")]),
    ("core/08-namespace-management.md", "8.1", [("namespace-create", "Create namespace dialog", "新建命名空间对话框")]),
    ("core/09-cluster-management.md", "9.1", [("cluster", "Cluster node list", "集群节点列表")]),
    ("core/10-access-control.md", "10.1", [
        ("users", "User management", "用户管理"),
        ("user-create", "Create user dialog", "新建用户对话框"),
    ]),
    ("core/10-access-control.md", "10.2", [("roles", "Role management", "角色管理")]),
    ("core/10-access-control.md", "10.3", [
        ("permissions", "Permission management", "权限管理"),
        ("permission-create", "Add permission dialog", "新增权限对话框"),
    ]),
    ("core/11-ai-registry.md", "11.1", [
        ("skills", "Skill list", "技能列表"),
        ("skill-new", "Manual skill creation", "手动创建技能"),
        ("skill-new-ai", "AI skill generation", "AI 生成技能"),
    ]),
    ("core/11-ai-registry.md", "11.2", [
        ("prompts", "Prompt list", "提示词列表"),
        ("prompt-new", "Create prompt", "新建提示词"),
    ]),
    ("core/11-ai-registry.md", "11.3", [
        ("agents", "Agent list", "智能体列表"),
        ("agent-new", "Create agent (A2A fields)", "新建智能体（A2A 字段）"),
    ]),
    ("core/11-ai-registry.md", "11.4", [("agentspecs", "AgentSpec list", "智能体规格列表")]),
    ("core/11-ai-registry.md", "11.5", [
        ("mcp", "MCP server list", "MCP 服务器列表"),
        ("mcp-new", "Create MCP server", "新建 MCP 服务器"),
    ]),
    ("core/11-ai-registry.md", "11.6", [("copilot-settings", "Copilot settings", "Copilot 设置")]),
    ("core/14-multi-datacenter-management.md", "14.1", [("datacenters", "Datacenter list", "数据中心列表")]),
    ("core/15-audit-logs.md", "15.1", [("audit", "Audit log query", "审计日志查询")]),
    ("core/16-distributed-tracing.md", "16.2", [("tracing", "Trace list", "链路追踪列表")]),
    ("core/17-plugin-management.md", "17.1", [("plugins", "Plugin list", "插件列表")]),
    ("core/18-system-settings.md", "18.1", [("settings", "Appearance settings", "外观设置")]),
    ("consul/12-consul-compatibility.md", "12.2", [("dashboard", "Consul dashboard", "Consul 仪表板")]),
    ("consul/12-consul-compatibility.md", "12.3", [
        ("kv", "Consul KV list", "Consul KV 列表"),
        ("kv-new", "Create KV pair", "新建 KV"),
        ("kv-edit", "Edit KV pair", "编辑 KV"),
        ("kv-detail", "KV details", "KV 详情"),
    ]),
    ("consul/12-consul-compatibility.md", "12.4", [
        ("catalog-services", "Catalog services", "服务目录"),
        ("catalog-service-detail", "Service details and tabs", "服务详情与 Tab"),
        ("catalog-nodes", "Catalog nodes", "节点目录"),
        ("catalog-node-detail", "Node details and tabs", "节点详情与 Tab"),
    ]),
    ("consul/12-consul-compatibility.md", "12.5", [("health", "Health checks", "健康检查")]),
    ("consul/12-consul-compatibility.md", "12.6", [
        ("acl-tokens", "ACL tokens", "ACL 令牌"),
        ("acl-token-new", "Create ACL token", "新建 ACL 令牌"),
        ("acl-policies", "ACL policies", "ACL 策略"),
        ("acl-policy-new", "Create ACL policy", "新建 ACL 策略"),
        ("acl-roles", "ACL roles", "ACL 角色"),
        ("acl-role-new", "Create ACL role", "新建 ACL 角色"),
        ("acl-auth-methods", "Auth methods", "认证方法"),
    ]),
    ("consul/12-consul-compatibility.md", "12.7", [
        ("intentions", "Service intentions", "服务意图"),
        ("config-entries", "Config entries", "配置项"),
        ("exported-services", "Exported services", "导出服务"),
    ]),
    ("consul/12-consul-compatibility.md", "12.8", [
        ("peerings", "Cluster peerings", "集群对等"),
        ("peering-generate", "Generate peering token", "生成对等令牌"),
    ]),
    ("consul/12-consul-compatibility.md", "12.10", [("partitions", "Admin partitions", "管理分区")]),
    ("consul/12-consul-compatibility.md", "12.11", [("namespaces", "Consul namespaces", "Consul 命名空间")]),
    ("consul/12-consul-compatibility.md", "12.12", [("sessions", "Sessions", "会话")]),
    ("consul/12-consul-compatibility.md", "12.13", [("events", "Event log", "事件日志")]),
    ("consul/12-consul-compatibility.md", "12.14", [("operator", "Operator", "运维")]),
    ("apollo/13-apollo-compatibility.md", "13.1", [
        ("apps", "Application list", "应用列表"),
        ("app-create", "Create application", "新建应用"),
        ("app-detail", "Application detail", "应用详情"),
        ("app-items", "Configuration items and tabs", "配置项与 Tab"),
        ("app-item-add", "Add configuration item", "新增配置项"),
        ("app-text-mode", "Text mode editing", "文本模式编辑"),
        ("app-namespaces", "App namespaces", "应用命名空间"),
    ]),
    ("apollo/13-apollo-compatibility.md", "13.2", [
        ("app-releases", "Release history", "发布历史"),
        ("app-release-publish", "Publish release dialog", "发布对话框"),
        ("app-gray", "Gray release", "灰度发布"),
        ("app-commits", "Commit history", "提交历史"),
        ("app-compare", "Configuration comparison", "配置对比"),
    ]),
    ("apollo/13-apollo-compatibility.md", "13.3", [
        ("clusters", "Clusters", "集群"),
        ("cluster-create", "Create cluster", "新建集群"),
        ("access-keys", "Access keys", "访问密钥"),
        ("access-key-create", "Create access key", "新建访问密钥"),
        ("app-instances", "Client instances", "客户端实例"),
    ]),
    ("apollo/13-apollo-compatibility.md", "13.4", [
        ("import-export", "Import and export", "导入导出"),
        ("global-search", "Global search", "全局搜索"),
    ]),
    ("apollo/13-apollo-compatibility.md", "13.5", [
        ("consumers", "Consumers", "消费者"),
        ("favorites", "Favorites", "收藏"),
    ]),
    ("apollo/13-apollo-compatibility.md", "13.6", [("audit", "Audit log", "审计日志")]),
    ("apollo/13-apollo-compatibility.md", "13.7", [
        ("system-info", "System info", "系统信息"),
        ("users", "User management", "用户管理"),
        ("user-create", "Create user", "新建用户"),
        ("user-tokens", "User tokens", "用户令牌"),
        ("server-config", "PortalDB settings", "PortalDB 设置"),
        ("server-config-configdb", "ConfigDB settings", "ConfigDB 设置"),
        ("system-permission", "System permissions", "系统权限"),
    ]),
]


def provider_for(chapter):
    if chapter.startswith("consul/"):
        return "consul"
    if chapter.startswith("apollo/"):
        return "apollo"
    return "batata"


def insert_for(lang):
    base = DOCS / "manual" / lang
    suffix = "-zh" if lang == "zh-CN" else ""
    inserted = skipped = 0
    missing = []
    for chapter, section, images in MAP:
        path = base / chapter
        if not path.exists():
            missing.append(f"chapter {chapter}")
            continue
        text = path.read_text(encoding="utf-8")
        lines = text.split("\n")
        idx = next(
            (i for i, line in enumerate(lines)
             if re.match(rf"^###\s+{re.escape(section)}\s", line)),
            None,
        )
        if idx is None:
            missing.append(f"section {chapter}#{section}")
            continue
        pos = idx + 1
        if pos < len(lines) and lines[pos].strip() == "":
            pos += 1
        provider = provider_for(chapter)
        blocks = []
        for short, en_cap, zh_cap in images:
            file = f"demo-{provider}-{short}{suffix}.png"
            if not (ASSETS / file).exists():
                missing.append(f"image {file}")
                continue
            if file in text:
                skipped += 1
                continue
            cap = en_cap if lang == "en-US" else zh_cap
            blocks.append(f"![{cap}](../../../assets/{file})\n\n_{cap}._\n")
        if blocks:
            lines[pos:pos] = ["\n".join(blocks), ""]
            path.write_text("\n".join(lines), encoding="utf-8")
            inserted += len(blocks)
    print(f"{lang}: inserted {inserted}, skipped {skipped}, missing {len(missing)}")
    for m in missing[:20]:
        print("  missing:", m)


for language in ("en-US", "zh-CN"):
    insert_for(language)
