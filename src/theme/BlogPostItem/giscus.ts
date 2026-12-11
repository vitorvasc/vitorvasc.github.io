// Fill these in from https://giscus.app once Discussions are enabled on the repo.
// Comments stay hidden while either value is empty.
export const giscusConfig = {
  repo: 'vitorvasc/vitorvasc.github.io',
  repoId: '',
  category: 'Announcements',
  categoryId: '',
} as const;

export const isGiscusConfigured = giscusConfig.repoId !== '' && giscusConfig.categoryId !== '';
