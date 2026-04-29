import type { ThemeConfig } from '~/types'

// This is the default configuration for the template, please do not modify it directly.
// You can override this configuration in the `.config/user.ts` file.

export const userConfig: ThemeConfig = {
  site: {
    title: '语之屋',
    subtitle: '走自己的路，让别人说去吧。',
    author: 'youyu',
    description: '走自己的路，让别人说去吧。',
    website: 'https://blog-youyu.fun',
    pageSize: 5,
    socialLinks: [
      {
        name: 'github',
        href: 'https://github.com/childeyouyu',
      },
      {
        name: 'rss',
        href: '/atom.xml',
      },
      // {
      //   name: 'twitter',
      //   href: 'https://github.com/moeyua/astro-theme-typography',
      // },
      // {
      //   name: 'mastodon',
      //   href: 'https://github.com/moeyua/astro-theme-typography',
      // },
    ],
    navLinks: [
      {
        name: 'Posts',
        href: '/',
      },
      {
        name: 'Archive',
        href: '/archive',
      },
      {
        name: 'Categories',
        href: '/categories',
      },
      {
        name: 'Tags',
        href: '/tags',
      },
      {
        name: 'Links',
        href: '/links',
      },
      {
        name: 'About',
        href: '/about',
      },
    ],

    footer: [
      '© %year <a target="_blank" href="%website">%author</a>',
      'Update by <a target="_blank" href="https://blog-youyu.fun">Youyu</a>',
      'Theme <a target="_blank" href="https://github.com/Moeyua/astro-theme-typography">Typography</a> by <a target="_blank" href="https://moeyua.com">Moeyua</a>',
      'Proudly published with <a target="_blank" href="https://astro.build/">Astro</a>',
    ],
  },
  appearance: {
    theme: 'system',
    locale: 'zh-cn',
    colorsLight: {
      primary: '#2e405b',
      background: '#ffffff',
    },
    colorsDark: {
      primary: '#FFFFFF',
      background: '#232222',
    },
    fonts: {
      header:
        '"HiraMinProN-W6","Source Han Serif CN","Source Han Serif SC","Source Han Serif TC",serif',
      ui: '"Source Sans Pro","Roboto","Helvetica","Helvetica Neue","Source Han Sans SC","Source Han Sans TC","PingFang SC","PingFang HK","PingFang TC",sans-serif',
    },
  },
  seo: {
    twitter: '@moeyua13',
    meta: [],
    link: [],
  },
  rss: {
    fullText: true,
  },
  comment: {
    disqus: { shortname: 'typography-astro' },
  },
  analytics: {
    googleAnalyticsId: '',
    umamiAnalyticsId: '',
  },
  latex: {
    katex: false,
  },
}
