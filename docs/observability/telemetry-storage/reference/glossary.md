---
title: "Glossary: telemetry storage"
sidebar_label: Glossary
description: Terms used in the telemetry storage notes, for Parquet, ClickHouse MergeTree, Tempo, Cortex/Thanos and LSM engines.
---

# Glossary: telemetry storage

Terms as these notes use them. Each lesson sticks to these names.

## Parquet

| Term | Meaning |
|---|---|
| **Row group** | A horizontal slice of a Parquet file. The unit a reader skips or processes in parallel. |
| **Column chunk** | The data for one column inside one row group. |
| **Page** | The unit of encoding and compression inside a column chunk. A chunk may start with one dictionary page. |
| **Footer** | `FileMetaData` at the end of the file: schema, row group offsets, statistics. Written last, read first. |
| **Statistics** | Min, max and null count per column chunk (and per page in the page index). |
| **Page index** | `ColumnIndex` (min/max per page) plus `OffsetIndex` (row-to-page offsets), stored near the footer. |
| **Bloom filter** | A per-column-chunk probabilistic set that answers "definitely absent" or "maybe present". |
| **Repetition level** | Per-value number that records at which repeated field in its path a value repeats. |
| **Definition level** | Per-value number that records how many optional fields in its path are defined. Encodes nulls. |
| **Dictionary encoding** | Distinct values stored once; data pages hold indices. |
| **DELTA_BINARY_PACKED** | Integer encoding that bit-packs deltas from a block minimum. |
| **BYTE_STREAM_SPLIT** | Splits value bytes into streams so the compressor finds longer runs. |
| **Projection** (Parquet sense) | Reading only the columns a query needs. |
| **Pruning** | Skipping row groups or pages because their statistics or filters rule out a match. |

## ClickHouse

| Term | Meaning |
|---|---|
| **MergeTree** | ClickHouse's main table engine family. |
| **Part** | An immutable directory written by one insert or one merge. |
| **Merge** | Background job that combines small parts into larger ones. |
| **Granule** | Group of rows (8192 by default) indexed by one mark. |
| **Mark** | One entry of the sparse primary index, plus per-column offsets in mark files. |
| **Sparse primary index** | Index with one entry per granule on the `ORDER BY` key. |
| **Skip index** | Optional per-block summary (`minmax`, `set`, `bloom_filter`, `text`) on any expression. |
| **Codec** | Per-column encoding and compression chain, such as `Delta(8), ZSTD(3)`. |
| **`LowCardinality`** | Dictionary-encoded column type for repeated strings. |
| **Mutation** | An update or delete that rewrites affected parts. |
| **Async insert** | Server-side batching of small inserts into fewer parts. |
| **SharedMergeTree** | ClickHouse Cloud's MergeTree variant on shared object storage. |

## Backends

| Term | Meaning |
|---|---|
| **vParquet** | Tempo's Parquet block schemas (vParquet5 is the current default). |
| **Dedicated column** | Tempo column reserved for one chosen attribute. |
| **Store Gateway** | Cortex/Thanos component that serves TSDB blocks from object storage. |
| **LSM tree** | Storage design that buffers writes in memory and flushes them to immutable sorted files, merged later by compaction. |
| **WAL** | Write-ahead log: writes are appended here first so the memtable can be rebuilt after a crash. |
| **Memtable** | In-memory buffer of recent writes in an LSM tree. |
| **SST** | Sorted string table: an immutable sorted file in an LSM tree. In lesson 4, a Parquet file. |
| **Manifest** | Metadata that records which files an engine's tables consist of. |
| **Time-window compaction** | Compaction that merges files within time windows, so expired windows can be dropped by TTL. |
| **Inverted index** | Index from each distinct value to the rows that contain it. |
| **Wide physical table** | One stored table shared by many logical tables, such as one per metric name. |
