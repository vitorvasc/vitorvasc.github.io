---
title: "Cheat sheet: Parquet and MergeTree for telemetry"
sidebar_label: Cheat sheet
description: Parquet and ClickHouse MergeTree for telemetry on one page; concept mapping, query shapes and the numbers worth remembering.
---

# Cheat sheet: Parquet and MergeTree for telemetry

Try to rebuild the first table from memory before reading it. Sources are linked in the [lessons](../index.md).

## Parquet in one paragraph

A file is split into **row groups**, each row group into one **column chunk** per column, and each chunk into **pages**. The **footer** at the end holds the schema, offsets and min/max statistics; a reader fetches it first. Readers skip data by column projection, row group statistics, the **page index** and **bloom filters**. Min/max statistics prune only when the data is sorted on the filtered column. Nested OTLP data is stored with **repetition and definition levels**.

## Concept mapping

| Parquet | ClickHouse MergeTree | Tempo | LSM engine on Parquet |
|---|---|---|---|
| File | Part | Block (`data.parquet`) | SST (a Parquet file) |
| Row group | No direct equivalent | Row group | Row group |
| Page | Granule (8192 rows) | Page | Page |
| Footer min/max | Sparse primary index (marks) | Footer min/max | Row group statistics |
| Page index | `minmax` skip index | Not covered | Not covered |
| Bloom filter | `bloom_filter` / `text` skip index | Own bloom filters + trace ID index | Separate index file per SST |
| Writer's sort order | `ORDER BY` | Sorted by trace ID | Primary key, then time |
| External compaction | Background merges | Block compaction | Time-window compaction |
| Write buffer (not in spec) | Insert creates a part; async inserts batch | Not covered in these notes | WAL + memtable |

## Query shape guide

| Query | Needs | Weak spot |
|---|---|---|
| Spans of service X, last hour, slow ones | Sort key starting with service | Arrival-order files: min/max covers all services |
| Whole trace by ID | ID index or lookup table | Spans sorted by service scatter a trace |
| Filter on a span attribute | Attribute in its own column | Generic key/value maps: up to 70% of a Tempo block |
| Months of cold data, few columns | Columnar files on object storage | Latency per object read |
| PromQL over long-term metrics | PromQL engine + series index | Parquet paths in Cortex/Thanos are experimental; ClickHouse PromQL is float-only |

## Numbers worth remembering

| Number | What | Source |
|---|---|---|
| 512 MB–1 GB / 8 KB | Spec's recommended row group / page size | Parquet README |
| ~10.5 bits per value | Bloom filter size for 1% false positives | BloomFilter.md |
| 21.11 s → 0.18 s | Tempo protobuf vs Parquet search, early local test | Tempo design doc |
| up to 70% | Share of a Tempo block taken by generic attribute columns | Grafana blog |
| 8192 | Default rows per MergeTree granule | ClickHouse docs |
| 1,000 / 10,000–100,000 | Minimum / ideal rows per ClickHouse insert | ClickHouse docs |
| 28 s vs 56 s | ClickBench cold: MergeTree vs Parquet (vendor-run) | ClickHouse blog |
| 113 vs 468 GiB | Data processed in that run | ClickHouse blog |

## Maturity as of December 2026

| Project | Status |
|---|---|
| Tempo vParquet5 | Default schema |
| Cortex Parquet mode | Experimental |
| `prometheus-community/parquet-common` | Early development |
| `thanos-parquet-gateway` | Proof of concept |
| ClickHouse OTel exporter | Traces/logs beta, metrics alpha |
| ClickHouse `TimeSeries` engine | Private preview |
| ClickHouse native Parquet reader | Experimental at 25.8 |
