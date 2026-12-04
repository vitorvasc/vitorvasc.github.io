// Redirects from the Jekyll site's URLs (taken from its live sitemap).
//
// Each `file` is written into the build output as-is. GitHub Pages serves
// `posts/x.html` for both `/posts/x` and `/posts/x.html` (Jekyll's two URL
// forms), and `tabs/blog/index.html` for `/tabs/blog/`.

const sevenDaysStems = [
  '2025-05-26-7-days-otel-day-1-introduction-to-observability-and-opentelemetrytel',
  '2025-05-27-7-days-otel-day-2-understanding-distributed-tracing',
  '2025-05-28-7-days-otel-day-3-setting-up-collector',
  '2025-05-29-7-days-otel-day-4-first-opentelemetry-instrumentation copy',
  '2025-05-30-7-days-otel-day-5-auto-instrumentation-and-framework-integration copy',
  '2025-05-31-7-days-otel-day-6-context-propagation-and-logs-correlation',
  '2025-06-01-7-days-otel-day-7-visualization-and-analysis',
];

/** @type {{file: string; to: string}[]} */
module.exports = [
  {file: 'posts/2024-07-26-guia-contribuicao-otel-docs-pt.html', to: '/blog/guia-contribuicao-otel-docs-pt'},
  // "7 Days of OpenTelemetry" is unpublished while it is rewritten (PERS-57).
  ...sevenDaysStems.map((stem) => ({file: `posts/${stem}.html`, to: '/blog'})),
  {file: 'posts/index.html', to: '/blog'},
  {file: 'tabs/blog/index.html', to: '/blog'},
  {file: 'tabs/blog/2/index.html', to: '/blog'},
  {file: 'tabs/archive.html', to: '/blog/archive'},
  {file: 'tabs/about.html', to: '/about'},
  {file: 'privacy-policy.html', to: '/about'},
  {file: 'tabs/projects.html', to: '/'},
  {file: 'tabs/links.html', to: '/'},
];
