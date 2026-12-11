---
title: Telemetry storage
sidebar_label: Overview
description: A study path on Apache Parquet and ClickHouse as storage for OpenTelemetry and Prometheus metrics and traces.
---

# Telemetry storage: Parquet and ClickHouse

A study path on how telemetry backends store metrics and traces on disk. It covers how Apache Parquet works, where it fits for Prometheus/OTel metrics and traces, and how it compares with ClickHouse's MergeTree engine. The last lesson covers what engines build around the format, and what changes when a backend skips Parquet.

Parquet is a file format and ClickHouse is a database, so the comparison runs between Parquet plus the engine a backend builds around it (write buffer, indexes, compaction, metadata) and MergeTree, which ships all of those.

## Lessons

Each lesson takes about 15 minutes and ends with a quiz. Do them in order.

1. [How a Parquet file is laid out](./lessons/01-parquet-file-anatomy.mdx): row groups, column chunks, pages, the footer, and how a reader decides what to skip. Includes a pruning lab.
2. [Parquet in trace and metric backends](./lessons/02-parquet-in-telemetry-backends.mdx): why Grafana Tempo and Cortex/Thanos moved to Parquet, and what they had to add on top.
3. [ClickHouse MergeTree next to Parquet](./lessons/03-clickhouse-mergetree-vs-parquet.mdx): parts, granules and the sparse index, mapped onto Parquet's structures, plus the published numbers.
4. [What engines build around Parquet](./lessons/04-engines-around-parquet.mdx): LSM write paths, index files beside each data file, shared metric tables, and custom formats that replace Parquet.

## Reference

- [Cheat sheet](./reference/cheat-sheet.md): concept mapping, query-shape guide and the numbers worth remembering.
- [Glossary](./reference/glossary.md): the terms used across the lessons.
- [Resources](./reference/resources.md): primary sources, ranked, and where to discuss this with practitioners.

## How to use these notes

- Answer the recall prompts before opening them. Retrieval is what makes this stick.
- Revisit the [cheat sheet](./reference/cheat-sheet.md) a few days after each lesson and try to rebuild the mapping table from memory first.
- Vendor numbers are labelled as vendor numbers. I found no independent benchmark comparing these systems on telemetry data.
