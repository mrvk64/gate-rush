// tools/lib/strip.cjs — the shipped copy of a source file (1.7.1): the same program without comments and indentation, and the
// proof that it is the same. tools/package.js starts it as
//   node --expose-internals tools/lib/strip.cjs <root> <notice> <file> …      (files relative to <root>)
// and reads one JSON object { <file>: <shipped text> } from stdout. The parser is the acorn inside Node (hence the flag), so there
// is nothing to install. Any problem: a message on stderr, exit code 1, no output. The same input always gives the same bytes.
//
//   .js   Only the gaps BETWEEN tokens are rewritten (blanks and comments: to their newlines, else to one space); strings,
//         templates and regular expressions are copied as they are. Every newline stays, so a line number in an error report names
//         the source line. Proof, for every file, on every run: the syntax trees of source and result are the same node by node,
//         line numbers included, literals by their source text.
//   .css  Comments go. A run of blanks becomes one newline or one space; inside a declaration it stays as written, so Chrome reports
//         the same cssText for every rule (it hands a value with var() back as written). Strings and url() are copied as they are. A
//         comment that no blank touches becomes the empty comment: a space would turn .a/* */.b into a descendant selector.
//         An escape outside a string stops the build: what it means can hang on the blank behind it (.\31  .b), and css has no
//         proof like the one above.
// The notice goes in front of line 1, so it adds no line.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function fail(msg) { fs.writeSync(2, `strip: ${msg}\n`); process.exit(1); }

let acorn = null;
try { acorn = require('internal/deps/acorn/acorn/dist/acorn'); } catch { acorn = null; }
if (!acorn || typeof acorn.parse !== 'function') {
  fail(`Node ${process.version} does not offer its built-in acorn parser (node --expose-internals), so the shipped js/ cannot be proven equal to the sources. Build with Node 24, which does.`);
}

const lines = (s) => s.split('\n').length - 1;

/** Source text as acorn sees it: the syntax tree, with the tokens pushed to `onToken` when given. Throws on a syntax error. */
const parse = (src, sourceType, onToken) => acorn.parse(src, { ecmaVersion: 'latest', sourceType, locations: true, preserveParens: true, onToken });

/** The first difference between two syntax trees (text), or null. Offsets and columns may differ; line numbers may not. */
function firstDiff(a, b, at) {
  if (a === null || typeof a !== 'object') return Object.is(a, b) ? null : at;
  if (b === null || typeof b !== 'object') return at;
  if (a instanceof RegExp) return String(a) === String(b) ? null : at;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return at;
  const moved = (edge) => a.loc && (!b.loc || a.loc[edge].line !== b.loc[edge].line);
  if (a.loc) at = `${a.type} at source line ${a.loc.start.line}`;
  if (moved('start')) return `${at} (on another line in the result)`;
  for (const k of keys) {
    if (k === 'start' || k === 'end' || k === 'loc') continue;
    const d = k in b ? firstDiff(a[k], b[k], at) : at;
    if (d) return d;
  }
  return moved('end') ? `${at} (ends on another line in the result)` : null;
}

function stripJs(src, sourceType, notice) {
  const tokens = [];
  const tree = parse(src, sourceType, tokens);
  let out = '', at = 0;
  for (const t of tokens) {          // the last one is the end of the file
    if (t.start > at) { const n = lines(src.slice(at, t.start)); out += n ? '\n'.repeat(n) : ' '; }
    out += src.slice(t.start, t.end);
    at = t.end;
  }
  out = notice + (out[0] === '\n' ? '' : ' ') + out;
  const d = firstDiff(tree, parse(out, sourceType), 'the program');
  if (d) throw new Error(`the stripped copy is not the same program: ${d}`);
  return out;
}

// comment | blanks | a string, an unquoted url(), a name, an escape or any other character
const CSS_TOKEN = /(\/\*[^]*?\*\/)|(\s+)|(?:"(?:[^"\\\n]|\\[^])*"|'(?:[^'\\\n]|\\[^])*'|url\(\s*(?!["'\s])(?:[^)\\]|\\[^])*\)|[-\w\u0080-\uffff]+|\\[^]|\/(?!\*)|[^"'\\/])/giy;

function stripCss(src, notice) {
  if (/@charset/i.test(src)) throw new Error('an @charset rule only works at the very start of the file, where the notice goes');
  const short = (gap) => (gap.includes('\n') ? '\n' : gap === '/**/' ? gap : gap && ' ');
  let out = '', gap = '', comment = false, depth = 0, st = [];   // st: the statement being read, [the gap in front, token] each
  const put = (end) => {                                        // `{` ends a selector or the head of an @ rule, the others a declaration
    st.forEach(([g, t], i) => { out += (end !== '{' && i && i < st.length - 1 ? g : out && short(g)) + t; });
    st = [];
  };
  CSS_TOKEN.lastIndex = 0;
  while (CSS_TOKEN.lastIndex < src.length) {
    const at = CSS_TOKEN.lastIndex, m = CSS_TOKEN.exec(src);
    if (!m) throw new Error(`line ${lines(src.slice(0, at)) + 1}: a string or a comment without an end`);
    if (m[1]) { comment = true; continue; }
    if (m[2]) { gap += m[2]; continue; }
    const t = m[0];
    if (t.includes('\\') && t[0] !== '"' && t[0] !== "'") throw new Error(`line ${lines(src.slice(0, at)) + 1}: an escape outside a string, whose meaning a stripped copy may not keep`);
    st.push([comment ? short(gap) || '/**/' : gap, t]);
    gap = ''; comment = false;
    if (t === '(' || t === '[') depth++;
    else if (t === ')' || t === ']') depth--;
    else if (!depth && (t === '{' || t === '}' || t === ';')) put(t);
  }
  if (st.length || depth) throw new Error('the last rule or a bracket has no end');
  return notice + '\n' + out + '\n';
}

function main() {
  const [root, notice, ...files] = process.argv.slice(2);
  const res = {};
  for (const rel of files) {
    try {
      const src = fs.readFileSync(path.join(root, rel), 'utf8');
      res[rel] = rel.endsWith('.css') ? stripCss(src, notice) : stripJs(src, rel.startsWith('js/') ? 'module' : 'script', notice);
    } catch (e) { fail(`${rel}: ${e.message}`); }
  }
  process.stdout.write(JSON.stringify(res));   // no process.exit(): a pipe may still be draining
}

if (require.main === module) main();
else module.exports = { parse, firstDiff, stripJs, stripCss };   // for tests
