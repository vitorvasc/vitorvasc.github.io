---
title: "Resources: telemetry storage"
sidebar_label: Resources
description: Ranked primary sources on Parquet, ClickHouse and telemetry storage, and where to discuss them.
---

# Resources: telemetry storage

Ranked within each section. "Vendor" marks material written by the company that sells the product.

## Parquet

1. [`apache/parquet-format`](https://github.com/apache/parquet-format): the specification. Read the README, then [Encodings.md](https://github.com/apache/parquet-format/blob/master/Encodings.md), [PageIndex.md](https://github.com/apache/parquet-format/blob/master/PageIndex.md) and [BloomFilter.md](https://github.com/apache/parquet-format/blob/master/BloomFilter.md).
2. [Dremel: Interactive Analysis of Web-Scale Datasets](https://research.google/pubs/dremel-interactive-analysis-of-web-scale-datasets-2/) (VLDB 2010): origin of the repetition/definition level encoding for nested data.

## Parquet for traces and metrics

1. [Tempo Parquet design proposal (2022)](https://github.com/grafana/tempo/blob/main/docs/design-proposals/2022-04%20Parquet.md): alternatives, schema, early benchmarks, open questions.
2. [Tempo dedicated attribute columns](https://grafana.com/blog/accelerate-traceql-queries-at-scale-with-dedicated-attribute-columns-in-grafana-tempo/) (vendor): the cost of attribute maps and one fix, with its limits.
3. [Tempo schema](https://grafana.com/docs/tempo/latest/operations/schema/) and [block format](https://grafana.com/docs/tempo/latest/reference-tempo-architecture/block-format/): current state.
4. [Cortex Parquet storage proposal](https://cortexmetrics.io/docs/proposals/parquet-storage/): why Prometheus TSDB blocks struggle on object storage, and the Parquet schema.
5. [Cortex Parquet mode guide](https://cortexmetrics.io/docs/guides/parquet-mode/): configuration and stated limitations.
6. [`prometheus-community/parquet-common`](https://github.com/prometheus-community/parquet-common) and [`thanos-parquet-gateway`](https://github.com/thanos-io/thanos-parquet-gateway): the code.
7. [InfluxDB 3 FDAP architecture](https://www.influxdata.com/blog/flight-datafusion-arrow-parquet-fdap-architecture-influxdb/) (vendor): another time-series database built on Parquet. Not covered in the lessons.

## ClickHouse

1. [Observability schema design](https://clickhouse.com/docs/use-cases/observability/schema-design): ordering keys, maps, trace ID lookups.
2. [ClickHouse exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/clickhouseexporter) and its [SQL templates](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/clickhouseexporter/internal/sqltemplates): the actual tables.
3. [Sparse primary indexes](https://clickhouse.com/docs/guides/best-practices/sparse-primary-indexes): granules and marks in depth.
4. [ClickHouse and Parquet](https://clickhouse.com/blog/clickhouse-and-parquet-a-foundation-for-fast-lakehouse-analytics) (vendor): MergeTree vs Parquet numbers with the authors' caveats.
5. [MergeTree engine reference](https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree): parts, skip indexes, TTL, storage policies.
6. [Selecting an insert strategy](https://clickhouse.com/docs/best-practices/selecting-an-insert-strategy): parts and small inserts.
7. [Prometheus interface](https://clickhouse.com/docs/interfaces/prometheus): remote write/read and PromQL status.

## Engines around the format

1. [GreptimeDB storage engine](https://docs.greptime.com/contributor-guide/datanode/storage-engine/): an LSM write path that ends in Parquet files.
2. [GreptimeDB persistence and indexing](https://docs.greptime.com/contributor-guide/datanode/data-persistence-indexing/): index files stored beside each Parquet file.
3. [GreptimeDB data index](https://docs.greptime.com/user-guide/manage-data/data-index/): the costs of those indexes.
4. [GreptimeDB engines](https://docs.greptime.com/reference/about-greptimedb-engines/): many metric tables on one wide physical table.
5. [BrontoDB: the polymorphic database](https://bronto.io/blog/brontodb-the-polymorphic-database-for-observability) (vendor): custom per-signal columnar formats.
6. [Why is Bronto so fast](https://bronto.io/blog/why-is-bronto-so-fast) (vendor): per-record indexes and serverless search on object storage.
7. [Rethink: it's the data](https://bronto.io/blog/rethink-its-the-data-stupid-get-over-100x-more-data-and-value-with-bronto) (vendor): the argument that cheaper storage means keeping more telemetry.

## Communities

- [CNCF Slack](https://slack.cncf.io/): OpenTelemetry, Cortex and Thanos channels.
- [Grafana community Slack](https://slack.grafana.com/): Tempo.
- [ClickHouse community Slack](https://clickhouse.com/slack).
- [Apache Parquet dev mailing list](https://parquet.apache.org/community/): format changes are discussed there.
