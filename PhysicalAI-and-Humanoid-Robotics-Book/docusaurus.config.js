// @ts-check
// `@type` JSDoc annotations allow IDEs and type checkers to check
// complete type information.

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Physical AI and Humanoid Robotics Book',
  tagline: 'A comprehensive guide to Physical AI and Humanoid Robotics',
  favicon: 'img/favicon.ico',

  // Set the production url of your site here
  url: 'https://physicalai-humanoid-robotics-book.vercel.app',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  // For Vercel deployment, use '/'
  baseUrl: '/',

  // GitHub pages deployment config.
  organizationName: 'memoona-zahur', // Usually your GitHub org/user name.
  projectName: 'Spec-Driven-Book', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/PhysicalAI/PhysicalAI-and-Humanoid-Robotics-Book/edit/main/',
          routeBasePath: '/',
        },
        blog: false, // Optional: disable the blog plugin
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/docusaurus-social-card.jpg',
      navbar: {
        title: 'Physical AI & Humanoid Robotics',
        logo: {
          alt: 'Physical AI Book Cover',
          src: 'img/book-cover.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docsSidebar',
            position: 'left',
            label: 'Modules',
          },
          {
            href: 'https://github.com/PhysicalAI/PhysicalAI-and-Humanoid-Robotics-Book',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Modules',
            items: [
              {
                label: 'Module 1: The Robotic Nervous System',
                to: '/module1/',
              },
              {
                label: 'Module 2: The Digital Twin (Gazebo & Unity)',
                to: '/module2/',
              },
              {
                label: 'Module 3: The AI-Robot Brain (NVIDIA Isaac™)',
                to: '/module3/',
              },
              {
                label: 'Module 4: Vision-Language-Action (VLA)',
                to: '/module4/',
              },
            ],
          },
          {
            title: 'Resources',
            items: [
              {
                label: 'Documentation',
                to: '/',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/PhysicalAI/PhysicalAI-and-Humanoid-Robotics-Book',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Discord',
                href: 'https://discord.gg/physicalai',
              },
              {
                label: 'Twitter',
                href: 'https://twitter.com/physicalai',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Physical AI & Humanoid Robotics Book. Built with Docusaurus.`,
      },
      prism: {
        theme: require('prism-react-renderer').themes.github,
        darkTheme: require('prism-react-renderer').themes.vsDark,
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      algolia: {
        // The application ID provided by Algolia
        appId: 'VQHJP5RH1F',
        // Public API key: it is safe to commit it
        apiKey: '7ed2e868b0ccca2e05dd73e53f3cbbab',
        indexName: 'physicalai-humanoid-robotics',
        contextualSearch: true,
        searchPagePath: 'search',
      },
    }),
};

module.exports = config;