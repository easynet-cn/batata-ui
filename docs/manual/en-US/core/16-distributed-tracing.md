## 16. Distributed Tracing

**Path:** Sidebar > Tracing

Provides distributed tracing integration capabilities. Batata exports trace data to external tracing systems via the OpenTelemetry (OTLP) protocol.

### 16.1 Configure Tracing

Enable OpenTelemetry in `application.yml`:

```yaml
batata.otel.enabled: true
batata.otel.endpoint: http://jaeger:4317
batata.otel.service_name: batata-server
batata.otel.sampling_ratio: 1.0
batata.otel.export_timeout_secs: 10
```

### 16.2 Trace Query

![Trace list](../../../assets/demo-batata-tracing.png)

_Trace list._

Filter by service name, operation name, trace ID, and time range (15 minutes / 1 hour / 6 hours / 24 hours), with advanced conditions for minimum/maximum duration (ms), errors only, and root spans only. Results show the trace ID, root service, root operation, span count, duration, start time, and status.

### 16.3 Trace Details

Click a trace ID or the "View details" button to open the trace detail: a summary with duration, span count, service count, and start time, followed by a per-span waterfall grouped by service to locate slow or failing calls. The "Copy Trace ID" button in the dialog copies the trace ID to the clipboard.

---

**Control reference:**

| Screen        | Control       | Action                                       |
| ------------- | ------------- | -------------------------------------------- |
| Trace details | Copy Trace ID | Copy the selected trace ID to the clipboard. |
