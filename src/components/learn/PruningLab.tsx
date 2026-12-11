import {useState} from 'react';
import clsx from 'clsx';
import styles from './learn.module.css';

/**
 * Toy model of a Parquet reader planning a span query. A file of four row
 * groups is laid out two ways; the reader uses footer min/max statistics to
 * skip row groups and reads only the column chunks the query needs.
 * Sizes are illustrative, not measured.
 */

type RowGroup = {
  svcMin: string;
  svcMax: string;
  durMax: number;
};

const COLUMNS = [
  {name: 'trace_id', mb: 9.0},
  {name: 'start_time', mb: 1.2},
  {name: 'service.name', mb: 0.1},
  {name: 'duration_ms', mb: 1.6},
  {name: 'span_attributes', mb: 22.0},
] as const;

type ColumnName = (typeof COLUMNS)[number]['name'];

const LAYOUTS: Record<string, {label: string; groups: RowGroup[]}> = {
  arrival: {
    label: 'arrival order (sorted by start_time)',
    groups: [
      {svcMin: 'api', svcMax: 'web', durMax: 4200},
      {svcMin: 'api', svcMax: 'web', durMax: 900},
      {svcMin: 'api', svcMax: 'web', durMax: 2600},
      {svcMin: 'api', svcMax: 'web', durMax: 1300},
    ],
  },
  sorted: {
    label: 'sorted by service.name, start_time',
    groups: [
      {svcMin: 'api', svcMax: 'auth', durMax: 2600},
      {svcMin: 'cart', svcMax: 'checkout', durMax: 4200},
      {svcMin: 'checkout', svcMax: 'payments', durMax: 900},
      {svcMin: 'payments', svcMax: 'web', durMax: 1300},
    ],
  },
};

const SERVICES = ['any', 'api', 'auth', 'cart', 'checkout', 'payments', 'web'];
const FOOTER_MB = 0.02;
const ROWS_PER_GROUP = '250k';

const fmt = (mb: number) => (mb < 1 ? `${(mb * 1024).toFixed(0)} KB` : `${mb.toFixed(1)} MB`);

export default function PruningLab() {
  const [layout, setLayout] = useState<keyof typeof LAYOUTS>('arrival');
  const [service, setService] = useState('checkout');
  const [minDuration, setMinDuration] = useState(1000);
  const [selected, setSelected] = useState<ColumnName[]>(['trace_id', 'duration_ms']);

  const groups = LAYOUTS[layout].groups;
  const filterCols: ColumnName[] = [
    ...(service !== 'any' ? (['service.name'] as const) : []),
    ...(minDuration > 0 ? (['duration_ms'] as const) : []),
  ];
  const needed = COLUMNS.filter((c) => selected.includes(c.name) || filterCols.includes(c.name));
  const perGroupMb = needed.reduce((sum, c) => sum + c.mb, 0);
  const fileMb = COLUMNS.reduce((sum, c) => sum + c.mb, 0) * groups.length + FOOTER_MB;

  const verdicts = groups.map((g) => {
    if (service !== 'any' && (service < g.svcMin || service > g.svcMax)) {
      return {read: false, why: `skip: '${service}' outside service.name min/max`};
    }
    if (minDuration > 0 && g.durMax <= minDuration) {
      return {read: false, why: `skip: duration_ms max ≤ ${minDuration}`};
    }
    return {read: true, why: 'read: stats cannot rule it out'};
  });
  const readGroups = verdicts.filter((v) => v.read).length;
  const readMb = readGroups * perGroupMb + FOOTER_MB;

  const where = [
    service !== 'any' ? `service.name = '${service}'` : null,
    minDuration > 0 ? `duration_ms > ${minDuration}` : null,
  ].filter(Boolean);
  const sql =
    `SELECT ${selected.length ? selected.join(', ') : 'count(*)'}\nFROM spans.parquet` +
    (where.length ? `\nWHERE ${where.join('\n  AND ')}` : '');

  const toggle = (name: ColumnName) =>
    setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));

  return (
    <section className={styles.box} aria-label="Row group pruning lab">
      <header className={styles.boxHeader}>
        <span>Lab: what does the reader fetch?</span>
        <span className={styles.boxMeta}>4 row groups × {ROWS_PER_GROUP} spans · toy sizes</span>
      </header>
      <div className={styles.boxBody}>
        <div className={styles.controls}>
          <label className={styles.control}>
            <span className={styles.controlLabel}>file layout</span>
            <select value={layout} onChange={(e) => setLayout(e.target.value as keyof typeof LAYOUTS)}>
              {Object.entries(LAYOUTS).map(([key, l]) => (
                <option key={key} value={key}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.control}>
            <span className={styles.controlLabel}>service.name =</span>
            <select value={service} onChange={(e) => setService(e.target.value)}>
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.control}>
            <span className={styles.controlLabel}>duration_ms &gt; {minDuration || 'off'}</span>
            <input
              type="range"
              min={0}
              max={5000}
              step={100}
              value={minDuration}
              onChange={(e) => setMinDuration(Number(e.target.value))}
            />
          </label>
          <div className={styles.control}>
            <span className={styles.controlLabel}>SELECT columns</span>
            <div className={styles.checks}>
              {COLUMNS.map((c) => (
                <label key={c.name}>
                  <input type="checkbox" checked={selected.includes(c.name)} onChange={() => toggle(c.name)} />
                  {c.name}
                </label>
              ))}
            </div>
          </div>
        </div>

        <pre className={styles.query}>{sql}</pre>

        <div className={styles.rgGrid}>
          {groups.map((g, i) => (
            <div key={i} className={clsx(styles.rg, verdicts[i].read ? styles.rgRead : styles.rgSkipped)}>
              <span className={styles.rgTitle}>row group {i}</span>
              service.name: {g.svcMin}…{g.svcMax}
              <br />
              duration_ms max: {g.durMax}
              <span className={styles.rgVerdict}>{verdicts[i].why}</span>
            </div>
          ))}
        </div>

        <div className={styles.footerRow}>
          <span>
            row groups read: <span className={styles.stat}>{readGroups}/4</span>
          </span>
          <span>
            column chunks per row group: <span className={styles.stat}>{needed.length}/5</span>
          </span>
          <span>
            bytes fetched: <span className={styles.stat}>{fmt(readMb)}</span> of {fmt(fileMb)} (
            {((readMb / fileMb) * 100).toFixed(1)}%)
          </span>
        </div>
        <div className={styles.bar} aria-hidden="true">
          <div className={styles.barFill} style={{width: `${(readMb / fileMb) * 100}%`}} />
        </div>
        <p className={styles.note}>
          The footer ({fmt(FOOTER_MB)}) is read first in every case: it holds the schema, the row group
          offsets and the min/max statistics used above.
        </p>
      </div>
    </section>
  );
}
