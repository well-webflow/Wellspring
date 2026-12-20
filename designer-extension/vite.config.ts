import { defineConfig, Plugin } from 'vite';
import fs from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

function webflowExtension(): Plugin {
  let webflowHTML = '';
  const configPath = path.join('./webflow.json');
  const configContent = fs.readFileSync(configPath, 'utf-8');
  const webflowConfig = JSON.parse(configContent);

  return {
    name: 'wellspring',
    transformIndexHtml: {
      order: 'pre',
      handler: async (html: string, ctx) => {
        // Only apply Webflow wrapper in development mode
        if (ctx.server) {
          console.log('\x1b[36m%s\x1b[0m', 'Development mode');
          if (!webflowHTML) {
            const { name, apiVersion, featureFlags } = webflowConfig;
            const template = apiVersion === '2' ? '/template/v2' : '/template';
            const flagQuery = buildFlagQuery(featureFlags);
            const url = `https://webflow-ext.com${template}?name=${name}${flagQuery}`;
            webflowHTML = await fetch(url).then((res) => res.text());
          }

          // Extract script tags from webflowHTML
          const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
          let match;
          let scripts = '';
          while ((match = scriptRegex.exec(webflowHTML)) !== null) {
            scripts += match[0] + '\n';
          }

          // Insert extracted scripts at the end of the head tag
          const finalHTML = html.replace('</head>', `${scripts}</head>`);
          return finalHTML;
        }
      },
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/__webflow') {
          res.writeHead(200, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': '*',
          });
          res.end(configContent);
        } else {
          next();
        }
      });
    },
  };
}

// Links the stylesheet that build-css.js writes after vite build. Vite doesn't emit CSS source maps
// in production, so the Tailwind CLI builds the CSS instead and renames app.css to its hashed name.
function productionStylesheet(): Plugin {
  return {
    name: 'production-stylesheet',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'stylesheet', href: './assets/app.css' }, injectTo: 'head' },
    ],
  };
}

const buildFlagQuery = (featureFlags?: Record<string, boolean>): string =>
  !featureFlags
    ? ''
    : Object.entries(featureFlags)
        .map(([key, value]) => `&ff_${value ? 'on' : 'off'}=${key}`)
        .join('');

// Turns `import faCheck from './icons/check.svg?icon'` into { name, width, height, path } for
// components/UI/Icon.tsx, read from the file at build time. Icons are drawn as React SVG elements,
// so no SVG markup is ever inserted into the page. Only the viewBox and path data are used: fills
// are ignored so icons take the text colour, and several paths are joined into one. Built for
// Font Awesome Free (Solid) downloads; a file without a viewBox or a path fails the build.
function svgIcons(): Plugin {
  const QUERY = '?icon';
  return {
    name: 'svg-icons',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith(QUERY)) return null;
      const file = id.slice(0, -QUERY.length);
      this.addWatchFile(file);
      const svg = fs.readFileSync(file, 'utf-8').replace(/<!--[\s\S]*?-->/g, '');

      const viewBox = svg.match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
      if (!viewBox || viewBox.length !== 4 || viewBox.some(Number.isNaN)) {
        this.error(`${path.basename(file)}: no usable viewBox on <svg>`);
      }
      const paths = [...svg.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)].map((m) => m[1].trim());
      if (paths.length === 0) this.error(`${path.basename(file)}: no <path d="..."> to draw`);

      const icon = {
        name: path.basename(file, '.svg'),
        width: viewBox[2],
        height: viewBox[3],
        path: paths.join(' '),
      };
      return `export default ${JSON.stringify(icon)};`;
    },
  };
}

export default defineConfig({
  plugins: [svgIcons(), react(), webflowExtension(), tailwindcss(), productionStylesheet()],
  server: {
    port: 1337,
  },
  root: './',
  base: './',
  build: {
    // Hidden maps: generated for the private review upload, but not referenced from the bundled JS.
    // extract-sourcemaps.js moves them out of dist/ into sourcemaps.zip before bundling.
    sourcemap: 'hidden',
    minify: 'terser', // Use terser for safer minification (no eval)
    // The Designer's browsers all support <link rel=modulepreload>, so skip Vite's polyfill;
    // it fetch()es preload URLs at runtime, which review scanners report as a network call.
    modulePreload: { polyfill: false },
    assetsInlineLimit: 10000, // Inline assets smaller than 10KB as base64
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
        },
      },
    },
    terserOptions: {
      compress: {
        drop_console: false, // Keep console logs for debugging
        drop_debugger: true, // Remove debugger statements
      },
      format: {
        comments: false, // Remove comments from production build
      },
    },
  },
});
