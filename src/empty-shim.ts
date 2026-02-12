/**
 * Empty module shim for Node.js-only modules (fs, readline, etc.)
 * that handlebars-helpers transitively imports but never actually
 * uses in the browser.  Equivalent to webpack's `node: { fs: 'empty' }`.
 */
export default {};
