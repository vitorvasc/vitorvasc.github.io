import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// Cloudflare Web Analytics beacon token. The build works without it, and no
// beacon is injected until the token is set in the deploy workflow.
const cfBeaconToken = process.env.CF_WEB_ANALYTICS_TOKEN;

const config: Config = {
  title: 'Vitor Vasconcellos',
  tagline: 'Software engineer working on observability, OpenTelemetry and open source.',
  favicon: 'img/favicons/favicon.ico',

  future: {
    v4: true,
    faster: true,
  },

  url: 'https://vasconcellos.dev',
  baseUrl: '/',
  trailingSlash: false,

  organizationName: 'vitorvasc',
  projectName: 'vitorvasc.github.io',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',

  markdown: {
    // .md files are parsed as CommonMark, so legacy posts with `{` or raw
    // HTML don't break MDX compilation. Use .mdx when a page needs JSX.
    format: 'detect',
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Vitor Vasconcellos',
        url: 'https://vasconcellos.dev',
        sameAs: [
          'https://github.com/vitorvasc',
          'https://www.linkedin.com/in/vvasconcellos/',
          'https://bsky.app/profile/vasconcellos.dev',
        ],
      }),
    },
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Vitor Vasconcellos',
        url: 'https://vasconcellos.dev',
      }),
    },
    ...(cfBeaconToken
      ? [
          {
            tagName: 'link',
            attributes: {rel: 'preconnect', href: 'https://static.cloudflareinsights.com'},
          },
        ]
      : []),
  ],

  scripts: cfBeaconToken
    ? [
        {
          src: 'https://static.cloudflareinsights.com/beacon.min.js',
          defer: true,
          'data-cf-beacon': JSON.stringify({token: cfBeaconToken}),
        },
      ]
    : [],

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'docs',
          routeBasePath: 'notes',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/vitorvasc/vitorvasc.github.io/tree/main/',
          showLastUpdateTime: true,
        },
        blog: {
          showReadingTime: true,
          showLastUpdateTime: true,
          blogSidebarTitle: 'Recent posts',
          blogSidebarCount: 10,
          postsPerPage: 10,
          onInlineTags: 'ignore',
          onInlineAuthors: 'throw',
          onUntruncatedBlogPosts: 'ignore',
          feedOptions: {
            type: ['rss', 'atom'],
            limit: false,
            xslt: true,
            copyright: `Copyright © ${new Date().getFullYear()} Vitor Vasconcellos`,
          },
        },
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
          ignorePatterns: [
            '/search',
            '/blog/archive',
            '/blog/authors',
            '/blog/authors/**',
            '/blog/tags',
            '/blog/tags/**',
            '/blog/page/**',
          ],
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    './plugins/recent-content',
    './plugins/legacy-redirects',
    [
      'docusaurus-plugin-llms',
      {
        docsDir: [{path: 'docs', routeBasePath: 'notes'}],
        includeBlog: true,
        blogRouteBasePath: 'blog',
        title: 'Vitor Vasconcellos',
        description: 'Software engineer working on observability, OpenTelemetry and open source.',
      },
    ],
  ],

  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexPages: true,
        docsRouteBasePath: 'notes',
        blogRouteBasePath: 'blog',
        language: ['en', 'pt'],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig: {
    image: 'img/avatar.png',
    metadata: [
      {
        name: 'description',
        content: 'Vitor Vasconcellos: software engineer, OpenTelemetry maintainer, observability and open source.',
      },
    ],
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: false,
    },
    docs: {
      sidebar: {
        hideable: true,
      },
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
    mermaid: {
      theme: {light: 'neutral', dark: 'dark'},
    },
    navbar: {
      title: 'vasconcellos.dev',
      logo: {
        alt: 'Vitor Vasconcellos',
        src: 'img/avatar.png',
        className: 'navbar-avatar',
      },
      items: [
        {to: '/blog', label: 'blog', position: 'left'},
        {type: 'docSidebar', sidebarId: 'notes', label: 'notes', position: 'left'},
        {to: '/talks', label: 'talks', position: 'left'},
        {to: '/about', label: 'about', position: 'left'},
        {type: 'search', position: 'right'},
        {
          href: 'https://github.com/vitorvasc',
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub profile',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Site',
          items: [
            {label: 'Blog', to: '/blog'},
            {label: 'Notes', to: '/notes'},
            {label: 'Talks', to: '/talks'},
            {label: 'About', to: '/about'},
          ],
        },
        {
          title: 'Elsewhere',
          items: [
            {label: 'GitHub', href: 'https://github.com/vitorvasc'},
            {label: 'LinkedIn', href: 'https://www.linkedin.com/in/vvasconcellos/'},
            {label: 'Bluesky', href: 'https://bsky.app/profile/vasconcellos.dev'},
            {label: 'Email', href: 'mailto:hi@vasconcellos.dev'},
          ],
        },
        {
          title: 'Feeds',
          items: [
            {label: 'RSS', href: 'https://vasconcellos.dev/blog/rss.xml'},
            {label: 'Atom', href: 'https://vasconcellos.dev/blog/atom.xml'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Vitor Vasconcellos · content CC BY-SA 4.0 · built with Docusaurus`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['bash', 'docker', 'diff', 'toml'],
      magicComments: [
        {
          className: 'theme-code-block-highlighted-line',
          line: 'highlight-next-line',
          block: {start: 'highlight-start', end: 'highlight-end'},
        },
        {className: 'code-block-error-line', line: 'This will error'},
      ],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
