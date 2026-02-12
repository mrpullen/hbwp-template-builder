import { defineConfig, type Plugin } from 'vite';
import path from 'path';
import fs from 'fs';

const emptyShim = path.resolve(__dirname, 'src/empty-shim.ts');

/**
 * Generic regex replacer that rewrites the lazy-cache `require = varName`
 * pattern used throughout handlebars-helpers and its transitive deps.
 *
 * Pattern:
 *   var fn = require;
 *   require = <varName>;   ← illegal when esbuild converts require to const
 *   ...
 *   require(<args>);       ← lazy-cache registration calls
 *   ...
 *   require = fn;          ← restore (also illegal)
 *
 * The fix replaces all `require = <x>` with a local `var _require = <x>` and
 * rewrites the bare `require(` calls to `_require(` so the lazy-cache
 * registration still works.
 */
function patchRequireReassignment(code: string): string {
  if (!code.includes('require = ')) return code;

  let patched = code;

  // Step 1: Replace `require = <varName>;` (but NOT `var ... = require(...)`)
  // with `var _require = <varName>;`  — handles the first assignment.
  patched = patched.replace(
    /^(var\s+fn\s*=\s*require\s*;\s*\n)\s*require\s*=\s*(\w+)\s*;/m,
    '$1var _require = $2;'
  );

  // Step 2: Replace bare `require('...' ...)` calls on their own line
  // (the lazy-cache registration calls) with `_require(...)`
  patched = patched.replace(/^require\(/gm, '_require(');

  // Step 3: Replace the final `require = fn;` restore — just a no-op now
  patched = patched.replace(/^require\s*=\s*fn\s*;/gm, '// require restored');

  return patched;
}

/**
 * Vite transform plugin — patches during production build (Rollup pipeline).
 */
function patchLazyCacheRequire(): Plugin {
  return {
    name: 'patch-lazy-cache-require',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('node_modules')) return null;
      if (!code.includes('require = ')) return null;
      return { code: patchRequireReassignment(code), map: null };
    },
  };
}

/**
 * esbuild plugin — patches during dev pre-bundling (`optimizeDeps`).
 * esbuild doesn't go through Vite's transform pipeline, so we need to
 * intercept loads at the esbuild level.
 */
function esbuildPatchLazyCache() {
  return {
    name: 'esbuild-patch-lazy-cache',
    setup(build: any) {
      // Only patch .js files inside node_modules
      build.onLoad({ filter: /node_modules[/\\].*\.js$/ }, async (args: any) => {
        const source = await fs.promises.readFile(args.path, 'utf8');
        if (!source.includes('require = ')) return undefined;
        return {
          contents: patchRequireReassignment(source),
          loader: 'js',
        };
      });
    },
  };
}

export default defineConfig({
  root: '.',
  plugins: [patchLazyCacheRequire()],
  define: {
    // lazy-cache reads process.env at runtime — shim it for the browser.
    'process.env': JSON.stringify({}),
  },
  resolve: {
    alias: {
      // Use the pre-built browser bundle (no Node.js require('fs') etc.)
      // Same as the SPFx webpack alias.
      handlebars: 'handlebars/dist/handlebars.min.js',
      // Shim Node-only modules that handlebars-helpers' deep deps reference.
      // Equivalent to webpack's  node: { fs: 'empty', readline: 'empty' }
      fs: emptyShim,
      readline: emptyShim,
      path: emptyShim,
      url: emptyShim,
      querystring: emptyShim,
      util: emptyShim,
    },
  },
  optimizeDeps: {
    // Pre-bundle handlebars-helpers and patch the require reassignment
    // at the esbuild level so the const-variable error doesn't happen.
    include: ['handlebars-helpers'],
    esbuildOptions: {
      plugins: [esbuildPatchLazyCache()],
    },
  },
  build: {
    outDir: 'dist',
    commonjsOptions: {
      // Let Rollup handle the `require = ...` pattern in create-frame/utils.js
      ignoreDynamicRequires: true,
      transformMixedEsModules: true,
    },
  },
  server: {
    open: true,
    port: 3000,
  },
});
