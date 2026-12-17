import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import rehypeSlug from 'rehype-slug';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(__dirname, '../docs');
const base = process.env.VITE_BASE_PATH || '/agentskills-cn/';

/**
 * Injects Mintlify globals (React, hooks, Icon) into docs/snippets/*.jsx
 * and prefixes /images/ asset paths with the configured Vite base path.
 */
function mintlifySnippetsPlugin() {
  return {
    name: 'mintlify-snippets',
    enforce: 'pre',
    transform(code, id) {
      const normalized = id.replace(/\\/g, '/');
      if (!normalized.includes('/docs/snippets/')) return null;

      let transformed = code;
      if (normalized.endsWith('/clients.jsx')) {
        transformed = transformed.replaceAll('"/images/', `"${base}images/`);
      }
      const preamble =
        `import React, { useState, useEffect, useReducer } from 'react';\n` +
        `import { Icon } from '@site/components/MintlifyComponents.jsx';\n`;
      return { code: preamble + transformed, map: null };
    },
  };
}

export default defineConfig({
  base,
  publicDir: path.resolve(docsDir, 'images') ? docsDir : false,
  plugins: [
    mintlifySnippetsPlugin(),
    tailwindcss(),
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [
          remarkFrontmatter,
          [remarkMdxFrontmatter, { name: 'frontmatter' }],
          remarkGfm,
        ],
        rehypePlugins: [rehypeSlug],
        providerImportSource: '@mdx-js/react',
      }),
    },
    react({ include: /\.(jsx|js|mdx|md)$/ }),
  ],
  resolve: {
    alias: {
      '@docs': docsDir,
      '@site': path.resolve(__dirname, 'src'),
      '/snippets': path.resolve(docsDir, 'snippets'),
      '@mdx-js/react': path.resolve(__dirname, 'node_modules/@mdx-js/react'),
      'react/jsx-runtime': path.resolve(__dirname, 'node_modules/react/jsx-runtime.js'),
      'react/jsx-dev-runtime': path.resolve(__dirname, 'node_modules/react/jsx-dev-runtime.js'),
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
    },
  },
  server: {
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: true,
  },
});
