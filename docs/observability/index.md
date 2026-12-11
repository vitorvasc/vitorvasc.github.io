---
title: Observability
stub: true
---

# Observability

OpenTelemetry instrumentation, the Collector, semantic conventions, tracing at scale and telemetry storage.

## Notes

- [Telemetry storage](./telemetry-storage/index.md): how Parquet and ClickHouse store metrics and traces, as a study path with quizzes.

## Collector pipeline

The OpenTelemetry Collector wires components into pipelines, one per signal (traces, metrics, logs), declared under `service.pipelines`. A receiver ingests data, processors transform it in the order listed, and every exporter in the pipeline receives the result ([architecture](https://opentelemetry.io/docs/collector/architecture/)).

```mermaid
flowchart LR
    subgraph Receivers
        otlp[otlp]
        prom[prometheus]
    end
    subgraph Processors
        ml[memory_limiter] --> batch[batch]
    end
    subgraph Exporters
        otlpx[otlp]
        dbg[debug]
    end
    otlp --> ml
    prom --> ml
    batch --> otlpx
    batch --> dbg
```
