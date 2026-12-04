// Writes static redirect pages for the Jekyll site's URLs after the build.

const {existsSync} = require('node:fs');
const {mkdir, writeFile} = require('node:fs/promises');
const {dirname, join} = require('node:path');
const redirects = require('./redirects');

function page(siteUrl, to) {
  const target = new URL(to, siteUrl).href;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${target}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash);</script>
</head>
<body><a href="${to}">This page moved to ${target}</a></body>
</html>
`;
}

/** @type {import('@docusaurus/types').PluginModule} */
module.exports = function legacyRedirectsPlugin(context) {
  return {
    name: 'legacy-redirects',
    async postBuild({outDir, routesPaths}) {
      for (const {file, to} of redirects) {
        if (!routesPaths.includes(to)) throw new Error(`[legacy-redirects] target ${to} is not a route`);
        const path = join(outDir, file);
        if (existsSync(path)) throw new Error(`[legacy-redirects] ${file} would overwrite a built page`);
        await mkdir(dirname(path), {recursive: true});
        await writeFile(path, page(context.siteConfig.url, to));
      }
    },
  };
};
