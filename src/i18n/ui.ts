export type Lang = 'zh' | 'en';

export const ui = {
  zh: {
    siteTitle: '邢家豪',
    siteSubtitle: '全栈工程师 · 项目档案、写作与纸上实验',
    nav: {
      home: '首页',
      projects: '项目',
      writing: '写作',
      lab: '实验',
      gallery: '画廊',
      now: '近况',
      about: '关于',
    },
    controls: {
      search: '搜索',
      commandHint: '⌘K',
      toggleTheme: '切换明暗主题',
      switchLang: 'EN',
      switchLangAria: 'Switch to English',
      menu: '菜单',
      close: '关闭',
    },
    home: {
      eyebrow: '个人档案 · NO. 01',
      statusPrefix: '近况',
      ctaProjects: '浏览全部项目',
      ctaWriting: '阅读笔记',
      featuredEyebrow: '01 / 精选项目',
      featuredTitle: '近期与过往作品',
      featuredDesc: '把值得留下的产品、工具与设计实验整理在一处，可随时切换预览或进入复盘。',
      viewAll: '查看全部',
      writingEyebrow: '02 / 最新写作',
      writingTitle: '文章与开发笔记',
      writingDesc: '记录设计判断、技术踩坑以及做一个东西时的思考过程。',
      labEyebrow: '03 / 实验室',
      labTitle: '小玩意儿与工具',
      labDesc: '平时顺手做的轻量交互工具，零后端、即开即用。',
      openLab: '进入实验室',
      galleryEyebrow: '04 / 画廊',
      galleryTitle: '视觉样本与印记',
      galleryDesc: '旅途、器物与排版观察的纸面索引。',
      openGallery: '浏览画廊',
      linkedPost: '篇关联文章',
      linkedPosts: '篇关联文章',
    },
    projects: {
      eyebrow: 'PROJECTS ARCHIVE',
      title: '项目',
      description: '过往与进行中的独立项目、工具与设计实验。支持卡片预览、极简索引切换，以及侧边抽屉快速翻阅。',
      all: '全部',
      viewCards: '卡片',
      viewIndex: '索引',
      quickView: '预览',
      openCase: '阅读详情',
      liveDemo: '在线体验',
      sourceCode: '源码仓库',
      relatedWriting: '关联写作',
      relatedWritingDesc: '与这个项目相关的复盘、设计思考与技术记录。',
      prevProject: '上一个项目',
      nextProject: '下一个项目',
      backToProjects: '返回项目列表',
      role: '角色',
      year: '年份',
      status: '状态',
      stack: '技术栈',
      category: '分类',
      empty: '当前筛选条件下暂无项目。',
      colYear: '年份',
      colProject: '项目',
      colCategory: '类型',
      colStatus: '状态',
      colLinks: '关联',
      countUnit: '个项目',
      drawerHint: '使用 ← / → 切换项目，Esc 关闭',
    },
    writing: {
      eyebrow: 'WRITING & NOTES',
      title: '写作',
      description: '关于设计美学、前端工程与独立创造的长期笔记。部分文章会双向关联到对应项目。',
      all: '全部标签',
      searchPlaceholder: '搜索标题、摘要或标签…',
      readTimeUnit: '分钟阅读',
      relatedProject: '关联项目',
      relatedProjectHint: '这篇文章源自以下项目的实践与复盘：',
      toc: '目录',
      prevPost: '上一篇',
      nextPost: '下一篇',
      backToWriting: '返回文章列表',
      empty: '没有找到符合条件的文章。',
      countUnit: '篇文章',
    },
    lab: {
      eyebrow: 'LAB & PLAYGROUND',
      title: '实验室',
      description: '平时随手做的小玩意儿：配色对比度计算器、专注计时器、中英文排版润色工具。',
    },
    gallery: {
      eyebrow: 'VISUAL GALLERY',
      title: '画廊',
      description: '按编号归档的视觉切片——器物、街景与排版样本。点击任意图版可放大检视。',
      all: '全部',
      categories: {
        places: '场所',
        craft: '器物',
        notes: '样本',
      },
      plate: '图版',
      lightboxHint: '← / → 切换图版 · Esc 关闭',
    },
    now: {
      eyebrow: 'NOW PAGE',
      title: '近况',
      description: '一页随时更新的当下切片——我在做什么、在读什么、最近在留意什么。',
      updated: '更新于',
      location: '所在地',
      changelog: '过往记录',
      inspiredNote: '灵感来自 Derek Sivers 的 /now 页面倡议。',
    },
    about: {
      eyebrow: 'ABOUT & COLOPHON',
      title: '关于',
      description: '关于我、过往经历，以及这个站点是如何用纸感编辑风与 Astro 搭建起来的。',
      timelineTitle: '经历与节点',
      skillsTitle: '专业技能',
      educationTitle: '教育经历',
      colophonTitle: '制作信息（Colophon）',
      contactTitle: '打个招呼',
      contactDesc: '如果你对某个项目、文章或合作想法感兴趣，欢迎随时写信或去 GitHub 交流。',
      copyEmail: '复制邮箱',
      copied: '已复制',
    },
    status: {
      active: '进行中',
      shipped: '已上线',
      archived: '已归档',
      experiment: '实验中',
    },
    categories: {
      web: 'Web 应用',
      tool: '工具',
      design: '设计',
      ai: 'AI 探索',
      experiment: '实验',
    },
    palette: {
      placeholder: '搜索页面、项目、文章或快捷操作…',
      noResults: '未找到匹配结果',
      groupNav: '页面导航',
      groupProjects: '项目',
      groupWriting: '写作',
      groupLab: '实验室工具',
      groupActions: '快捷操作',
      actionTheme: '切换浅色 / 深色主题',
      actionLang: 'Switch to English',
      hintSelect: '选择',
      hintMove: '移动',
      hintClose: '关闭',
    },
    footer: {
      builtWith: '基于 Astro 7 · React Islands · Tailwind CSS v4 构建',
      shortcut: '按 ⌘K / Ctrl+K 快速跳转',
      rights: '保留所有权利。',
    },
    notFound: {
      eyebrow: 'ERROR 404',
      title: '这一页暂时不在这本册子里',
      desc: '你访问的链接可能已移动、重命名，或尚未出版。',
      backHome: '回到首页',
    },
  },
  en: {
    siteTitle: 'Jiahao Xing',
    siteSubtitle: 'Full-Stack Engineer · Projects, writing, and paper experiments',
    nav: {
      home: 'Home',
      projects: 'Projects',
      writing: 'Writing',
      lab: 'Lab',
      gallery: 'Gallery',
      now: 'Now',
      about: 'About',
    },
    controls: {
      search: 'Search',
      commandHint: '⌘K',
      toggleTheme: 'Toggle color theme',
      switchLang: '中文',
      switchLangAria: '切换到中文',
      menu: 'Menu',
      close: 'Close',
    },
    home: {
      eyebrow: 'PERSONAL ARCHIVE · NO. 01',
      statusPrefix: 'Now',
      ctaProjects: 'Explore projects',
      ctaWriting: 'Read writing',
      featuredEyebrow: '01 / SELECTED PROJECTS',
      featuredTitle: 'Recent & past work',
      featuredDesc: 'Products, developer tools, and small design experiments kept together with quick previews and case studies.',
      viewAll: 'View all',
      writingEyebrow: '02 / LATEST WRITING',
      writingTitle: 'Essays & field notes',
      writingDesc: 'Notes on interface craft, engineering trade-offs, and lessons from building in public.',
      labEyebrow: '03 / LAB',
      labTitle: 'Tiny interactive tools',
      labDesc: 'Client-side micro-utilities built for fun—no backend, instant load.',
      openLab: 'Open lab',
      galleryEyebrow: '04 / GALLERY',
      galleryTitle: 'Visual plates & studies',
      galleryDesc: 'A quiet contact sheet of places, objects, and typographic specimens.',
      openGallery: 'View gallery',
      linkedPost: 'linked essay',
      linkedPosts: 'linked essays',
    },
    projects: {
      eyebrow: 'PROJECTS ARCHIVE',
      title: 'Projects',
      description: 'Selected shipped work, ongoing tools, and experiments. Switch between editorial cards and a compact index, or flip through previews in a drawer.',
      all: 'All',
      viewCards: 'Cards',
      viewIndex: 'Index',
      quickView: 'Preview',
      openCase: 'Case study',
      liveDemo: 'Live demo',
      sourceCode: 'Source',
      relatedWriting: 'Related writing',
      relatedWritingDesc: 'Essays, design notes, and retrospectives connected to this project.',
      prevProject: 'Previous project',
      nextProject: 'Next project',
      backToProjects: 'All projects',
      role: 'Role',
      year: 'Year',
      status: 'Status',
      stack: 'Stack',
      category: 'Category',
      empty: 'No projects match the current filter.',
      colYear: 'Year',
      colProject: 'Project',
      colCategory: 'Type',
      colStatus: 'Status',
      colLinks: 'Notes',
      countUnit: 'projects',
      drawerHint: 'Use ← / → to flip projects, Esc to close',
    },
    writing: {
      eyebrow: 'WRITING & NOTES',
      title: 'Writing',
      description: 'Long-form essays and practical notes on editorial web design, frontend engineering, and building tools. Posts link back to their sibling projects.',
      all: 'All tags',
      searchPlaceholder: 'Search titles, summaries, or tags…',
      readTimeUnit: 'min read',
      relatedProject: 'Related project',
      relatedProjectHint: 'This essay grew out of building the following project:',
      toc: 'Contents',
      prevPost: 'Previous',
      nextPost: 'Next',
      backToWriting: 'All writing',
      empty: 'No essays match your search.',
      countUnit: 'essays',
    },
    lab: {
      eyebrow: 'LAB & PLAYGROUND',
      title: 'Lab',
      description: 'A shelf of small interactive utilities: a paper palette contrast checker, an ink pomodoro timer, and a CJK typography polisher.',
    },
    gallery: {
      eyebrow: 'VISUAL GALLERY',
      title: 'Gallery',
      description: 'Numbered editorial plates of places, craft objects, and typographic studies. Click any plate to inspect.',
      all: 'All',
      categories: {
        places: 'Places',
        craft: 'Craft',
        notes: 'Notes',
      },
      plate: 'Plate',
      lightboxHint: '← / → to navigate · Esc to close',
    },
    now: {
      eyebrow: 'NOW PAGE',
      title: 'Now',
      description: 'A living snapshot of what I am focused on, reading, and noticing right now.',
      updated: 'Updated',
      location: 'Location',
      changelog: 'Past snapshots',
      inspiredNote: 'Inspired by Derek Sivers’ /now page movement.',
    },
    about: {
      eyebrow: 'ABOUT & COLOPHON',
      title: 'About',
      description: 'A little about me, past chapters, and how this paper-editorial garden is put together with Astro.',
      timelineTitle: 'Timeline',
      skillsTitle: 'Skills & Stack',
      educationTitle: 'Education',
      colophonTitle: 'Colophon',
      contactTitle: 'Say hello',
      contactDesc: 'If a project, essay, or idea resonates with you, feel free to write or find me on GitHub.',
      copyEmail: 'Copy email',
      copied: 'Copied',
    },
    status: {
      active: 'Active',
      shipped: 'Shipped',
      archived: 'Archived',
      experiment: 'Experiment',
    },
    categories: {
      web: 'Web App',
      tool: 'Tool',
      design: 'Design',
      ai: 'AI',
      experiment: 'Experiment',
    },
    palette: {
      placeholder: 'Search pages, projects, writing, or actions…',
      noResults: 'No matching results',
      groupNav: 'Navigation',
      groupProjects: 'Projects',
      groupWriting: 'Writing',
      groupLab: 'Lab tools',
      groupActions: 'Actions',
      actionTheme: 'Toggle light / dark theme',
      actionLang: '切换到中文',
      hintSelect: 'Open',
      hintMove: 'Move',
      hintClose: 'Close',
    },
    footer: {
      builtWith: 'Built with Astro 7 · React Islands · Tailwind CSS v4',
      shortcut: 'Press ⌘K / Ctrl+K to jump anywhere',
      rights: 'All rights reserved.',
    },
    notFound: {
      eyebrow: 'ERROR 404',
      title: 'This page is missing from the folio',
      desc: 'The link you followed may have moved, been renamed, or has not been printed yet.',
      backHome: 'Return home',
    },
  },
} as const;

export function getUI(lang: Lang) {
  return ui[lang];
}

export function localePath(lang: Lang, path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'en') {
    return normalized === '/' ? '/en' : `/en${normalized}`;
  }
  return normalized;
}

export function stripLocale(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/en') return '/';
  if (clean.startsWith('/en/')) return clean.slice(3) || '/';
  return clean;
}

export function switchLangPath(pathname: string, targetLang: Lang): string {
  const base = stripLocale(pathname);
  return localePath(targetLang, base);
}

export function formatDate(date: Date, lang: Lang): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  if (lang === 'zh') {
    return `${year}.${String(month + 1).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[month]} ${day}, ${year}`;
}

export function isNavActive(currentPath: string, navHref: string): boolean {
  const current = stripLocale(currentPath);
  const target = stripLocale(navHref);
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}
