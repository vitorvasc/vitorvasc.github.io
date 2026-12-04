import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTalk } from './talks-parser.mjs';

const single = `# Observability for Critical Applications at MELI

| Key Information | Details                                                    |
| --------------- | ---------------------------------------------------------- |
| Event           | [ClickHouse Meetup @ São Paulo](https://www.meetup.com/x)  |
| Date            | November 4, 2025                                           |
| Speaker         | [Vitor Vasconcellos](https://www.linkedin.com/in/vvasconcellos/) |
| Slides          | [Slides (PDF)](slides.pdf)                                 |
| Video           | [Recording (YouTube)](https://youtu.be/YGCAcTjolA0)        |
| Language        | Portuguese 🇧🇷                                              |

## 📌 Abstract

This talk shows how Mercado Libre dealt with
the challenge of debugging failures.

Second paragraph.
`;

const multi = `# OpenTelemetry at Mercado Libre

| Key Information | Details |
| --------------- | ------- |
| Event           | OTel Afternoon - São Paulo @ Bradesco Núcleo Alphaville |
| Date            | March 6, 2026 |
| Speakers        | [Francislei Reis](https://x), [Vitor Vasconcellos](https://y) |
| Slides          | [Slides (PDF)](slides.pdf) |

## 📌 Abstract

Learn how Mercado Libre uses OpenTelemetry.
`;

test('parses a single-speaker talk with video and language', () => {
  const t = parseTalk(single, '2025/2025-11-04-observability-for-critical-applications-at-MELI');
  assert.equal(t.title, 'Observability for Critical Applications at MELI');
  assert.equal(t.date, '2025-11-04');
  assert.equal(t.event, 'ClickHouse Meetup @ São Paulo');
  assert.equal(t.eventUrl, 'https://www.meetup.com/x');
  assert.deepEqual(t.speakers, ['Vitor Vasconcellos']);
  assert.equal(t.language, 'Portuguese 🇧🇷');
  assert.equal(
    t.slidesUrl,
    'https://github.com/vitorvasc/talks/blob/main/2025/2025-11-04-observability-for-critical-applications-at-MELI/slides.pdf',
  );
  assert.equal(t.videoUrl, 'https://youtu.be/YGCAcTjolA0');
  assert.equal(t.abstract, 'This talk shows how Mercado Libre dealt with the challenge of debugging failures.');
});

test('parses a multi-speaker talk without video or language', () => {
  const t = parseTalk(multi, '2026/2026-03-06-otel-at-meli');
  assert.deepEqual(t.speakers, ['Francislei Reis', 'Vitor Vasconcellos']);
  assert.equal(t.event, 'OTel Afternoon - São Paulo @ Bradesco Núcleo Alphaville');
  assert.equal(t.eventUrl, undefined);
  assert.equal(t.videoUrl, undefined);
  assert.equal(t.language, undefined);
});

test('rejects a README without a title', () => {
  assert.throws(() => parseTalk('no title', '2025/2025-01-01-x'), /missing/);
});
