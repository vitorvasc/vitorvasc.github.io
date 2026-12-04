// Exposes the latest blog posts and the most recently updated notes as global
// data, so the home dashboard can list them without importing every page.

const MAX_ITEMS = 5;

/** @type {import('@docusaurus/types').PluginModule} */
module.exports = function recentContentPlugin() {
  return {
    name: 'recent-content',

    async allContentLoaded({allContent, actions}) {
      const blog = allContent['docusaurus-plugin-content-blog']?.default;
      const docs = allContent['docusaurus-plugin-content-docs']?.default;

      const posts = (blog?.blogPosts ?? [])
        .filter((post) => !post.metadata.unlisted)
        .slice(0, MAX_ITEMS)
        .map(({metadata}) => ({
          title: metadata.title,
          permalink: metadata.permalink,
          date: metadata.date,
          readingTime: metadata.readingTime,
          tags: metadata.tags.map((tag) => tag.label),
        }));

      const notes = (docs?.loadedVersions ?? [])
        .flatMap((version) => version.docs)
        .filter((doc) => !doc.unlisted && doc.id !== 'intro' && !doc.frontMatter.stub)
        .sort((a, b) => (b.lastUpdatedAt ?? 0) - (a.lastUpdatedAt ?? 0))
        .slice(0, MAX_ITEMS)
        .map((doc) => ({
          title: doc.title,
          permalink: doc.permalink,
          lastUpdatedAt: doc.lastUpdatedAt ?? null,
        }));

      actions.setGlobalData({posts, notes});
    },
  };
};
