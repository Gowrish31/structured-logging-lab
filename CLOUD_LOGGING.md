# Cloud Logging Mapping & Query Guide

This document explains how the structured JSON logs emitted by `orders-api` map to production cloud log aggregation services (such as **Google Cloud Logging** and **Grafana Loki**), enabling fast queryability and incident investigation.

---

## 1. Field Mapping Table

When `orders-api` emits JSON log records to stdout/stderr, cloud log collectors automatically parse the JSON body into indexed payload fields.

| Local JSON Field | Google Cloud Logging | Grafana Loki | Description |
| :--- | :--- | :--- | :--- |
| `ts` | `timestamp` | Time index | ISO 8601 UTC timestamp of log event |
| `level` | `severity` (`INFO`, `WARN`, `ERROR`, `DEBUG`) | Extracted JSON field `level` | Log severity level for filtering |
| `service` | `resource.labels.service_name` or `jsonPayload.service` | Stream Label `service="orders-api"` | Microservice identifier |
| `reqId` | `jsonPayload.reqId` | Extracted JSON field `reqId` | Correlation ID uniquely identifying a single HTTP request flow |
| `msg` | `jsonPayload.msg` | Extracted JSON field `msg` | Event message name (e.g., `payment.started`, `orders.fetch.failed`) |
| `orderId`, `durationMs`, etc. | `jsonPayload.<field>` | Extracted JSON field `<field>` | Contextual metadata |

---

## 2. Querying in Google Cloud Logging (GCP)

In Google Cloud Logging (Log Explorer), structured JSON logs are automatically mapped into `jsonPayload`.

### Filter to errors only:
```gcp-logging
resource.type="k8s_container"
jsonPayload.service="orders-api"
severity="ERROR"
```

### Trace the complete lifecycle of a single request:
```gcp-logging
jsonPayload.service="orders-api"
jsonPayload.reqId="550e8400-e29b-41d4-a716-446655440000"
```

---

## 3. Querying in Grafana Loki (LogQL)

In Grafana Loki, logs are indexed by labels (`service`) and filtered using LogQL JSON parsers.

### Filter to errors only:
```logql
{service="orders-api"} | json | level="error"
```

### Trace the complete lifecycle of a single request:
```logql
{service="orders-api"} | json | reqId="550e8400-e29b-41d4-a716-446655440000"
```

### Calculate 5-minute error rate:
```logql
sum(rate({service="orders-api"} | json | level="error" [5m]))
```

---

## 4. Security & Compliance Rules

- **No Credential Logging**: Secrets (JWT tokens, session IDs, API keys, passwords, credit card numbers) MUST NOT be included in log context.
- **Safe Context**: Only log non-sensitive identifiers (e.g. `orderId`, `customer_id`, `product_id`, `reqId`).
