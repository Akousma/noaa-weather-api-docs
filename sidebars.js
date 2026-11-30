// @ts-check

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.

 @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */

const sidebars = {
  tutorialSidebar: [
    'index',
    'getting-started',
    'understanding-grids',
    'forecast',
    'current-conditions',
    'alerts',
    'code-examples',
    'error-handling',
    {
      type: 'category',
      label: '🔧 Troubleshooting',
      collapsed: true,
      items: [
        'troubleshooting/index',
        'troubleshooting/forbidden',
        'troubleshooting/not-found',
        'troubleshooting/null-values',
        'troubleshooting/api-down',
        'troubleshooting/slow-requests',
        'troubleshooting/diagnostic-flowchart',
      ],
    },
  ],
};

module.exports = sidebars;
//export default sidebars;
