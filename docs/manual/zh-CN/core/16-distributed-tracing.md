## 16. 链路追踪

**路径：** 侧边栏 > 链路追踪

提供分布式链路追踪集成能力。Batata 通过 OpenTelemetry (OTLP) 协议导出追踪数据到外部追踪系统。

### 16.1 配置追踪

在 `application.yml` 中启用 OpenTelemetry：

```yaml
batata.otel.enabled: true
batata.otel.endpoint: http://jaeger:4317
batata.otel.service_name: batata-server
batata.otel.sampling_ratio: 1.0
batata.otel.export_timeout_secs: 10
```

### 16.2 追踪查询

![链路追踪列表](../../../assets/demo-batata-tracing-zh.png)

_链路追踪列表._

页面顶部提供筛选条件：服务名、操作名、Trace ID、时间范围（15 分钟 / 1 小时 / 6 小时 / 24 小时），以及最小/最大耗时（ms）、仅错误、仅根 Span 三个高级条件。结果列表展示 Trace ID、根服务、根操作、Span 数、耗时、开始时间与状态。

### 16.3 追踪详情

点击 Trace ID 或行尾的“查看详情”按钮，打开追踪详情：上方为耗时、Span 数、服务数与开始时间等摘要，下方按时间轴展示各 Span 的瀑布图与所属服务，用于定位慢调用和错误链路。详情弹窗中的“复制追踪 ID”按钮可将 Trace ID 复制到剪贴板。

---

**控件说明:**

| 页面     | 控件        | 操作说明                       |
| -------- | ----------- | ------------------------------ |
| 追踪详情 | 复制追踪 ID | 将选中追踪的 ID 复制到剪贴板。 |
