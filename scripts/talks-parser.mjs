// Parses one talk README from https://github.com/vitorvasc/talks.
//
// Expected shape: "# Title", a two-column "Key Information | Details" table
// (Event, Date, Speaker or Speakers, Slides, optional Video, optional Language),
// then a "## ... Abstract" section.

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function parseLinks(cell) {
  return [...cell.matchAll(LINK)].map(([, text, url]) => ({text, url}));
}

function stripLinks(cell) {
  return cell.replace(LINK, '$1').trim();
}

function parseTable(lines) {
  const rows = {};
  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length < 2) continue;
    const [key, value] = cells;
    if (!key || /^-+$/.test(key) || key === 'Key Information') continue;
    rows[key.toLowerCase()] = value;
  }
  return rows;
}

function parseAbstract(markdown) {
  const start = markdown.search(/^##[^\n]*Abstract/m);
  if (start < 0) return '';
  const body = markdown.slice(markdown.indexOf('\n', start) + 1);
  const end = body.search(/^## /m);
  const section = (end < 0 ? body : body.slice(0, end)).trim();
  return section
    .split(/\n\s*\n/)[0]
    .replace(/\s*\n\s*/g, ' ')
    .trim();
}

/**
 * @param {string} markdown README contents
 * @param {string} dir talk directory relative to the repo root, e.g. "2025/2025-11-04-slug"
 */
export function parseTalk(markdown, dir) {
  const title = (markdown.match(/^#\s+(.+)$/m) ?? [])[1]?.trim();
  if (!title) throw new Error(`${dir}: missing "# Title" heading`);

  const table = parseTable(markdown.split('\n'));
  const date = (dir.match(/(\d{4}-\d{2}-\d{2})/) ?? [])[1];
  if (!date) throw new Error(`${dir}: directory name has no YYYY-MM-DD date`);

  const blob = `https://github.com/vitorvasc/talks/blob/main/${dir}`;
  const resolve = (url) => (/^https?:\/\//.test(url) ? url : `${blob}/${url}`);

  const event = table.event ? parseLinks(table.event)[0] : undefined;
  const speakerCell = table.speakers ?? table.speaker ?? '';
  const speakers = parseLinks(speakerCell).map((l) => l.text);
  const slides = table.slides ? parseLinks(table.slides)[0] : undefined;
  const video = table.video ? parseLinks(table.video)[0] : undefined;

  return {
    id: dir.split('/').pop(),
    title,
    date,
    event: table.event ? stripLinks(table.event) : '',
    eventUrl: event?.url,
    speakers: speakers.length ? speakers : speakerCell ? [stripLinks(speakerCell)] : [],
    language: table.language ? stripLinks(table.language) : undefined,
    slidesUrl: slides ? resolve(slides.url) : undefined,
    videoUrl: video?.url,
    abstract: parseAbstract(markdown),
    sourceUrl: `https://github.com/vitorvasc/talks/tree/main/${dir}`,
  };
}
