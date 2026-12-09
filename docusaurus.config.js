// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'NOAA Weather.gov API Guide (Unofficial)',
  tagline: 'Clear, practical documentation for the NWS Weather API',
  
  url: 'https://noaadocs.rubystudio.com',
  baseUrl: '/',
  trailingSlash: true,
  
  onBrokenLinks: 'throw',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      },
    ],
  ],

  themeConfig: {
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: false,
      },
      navbar: {
        title: 'NOAA Weather API Guide (Unofficial)',
        logo: {
            alt: 'NOAA Logo',
            src: 'img/noaa.svg',
      },
      items: [],
      style: 'primary',
      },
      footer: {
        style: 'dark',
        links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'Getting Started',
              to: '/getting-started',
            },
            {
              label: 'Forecasts',
              to: '/forecast',
            },
            {
              label: 'Alerts',
              to: '/alerts',
            },
          ],
        },
        {
          title: 'Resources',
          items: [
            {
              label: 'Official NOAA API',
              href: 'https://www.weather.gov/documentation/services-web-api',
            },
            {
              label: 'API Specification',
              href: 'https://api.weather.gov/openapi.json',
            },
          ],
        },
      ],
      copyright: `Unofficial Documentation guide created ${new Date().getFullYear()}. NOAA and National Weather Service are U.S. government agencies.`,
    },
  },
};

export default config;
