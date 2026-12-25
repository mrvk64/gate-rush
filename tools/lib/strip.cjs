// tools/lib/strip.cjs — the shipped copy of a source file (1.7.1): the same program without comments and indentation, since 1.9.0 with
// short local names, and the proof that it is the same. tools/package.js starts it as
//   node --expose-internals tools/lib/strip.cjs <root> <notice> <file> …      (files relative to <root>)
// and reads one JSON object { <file>: <shipped text> } from stdout. The parser is the acorn inside Node (hence the flag), so there
// is nothing to install. Any problem: a message on stderr, exit code 1, no output. The same input always gives the same bytes.
//
//   .js   Only the gaps BETWEEN tokens are rewritten (blanks and comments: to their newlines, else to nothing, or to one space where
//         the two tokens would run together: 1.8.0, 4 % less to download); strings, templates and regular expressions are copied as
//         they are. Every newline stays, so a line number in an error report names the source line. In js/ the names that only one
//         file sees become short (1.9.0, names.cjs, 11 % less to download). Proof, for every file, on every run (proof.cjs, after it
//         has refused the wrong copies of proof-test.cjs): the syntax trees of source and result are the same node by node, line
//         numbers included, literals by their source text, and every name stands for the same declaration in both. sw.js keeps its
//         names: short ones would save 0.2 KB, in the one file whose failure the game cannot repair.
//         A template with /* glsl */ right in front of it is shader source (1.8.0, 1 % less to download): its comments go as well,
//         and the blanks at both ends of its lines. The inside of a line stays as written, because code may look for a piece of it
//         (night.js, the eye line). Proof: the same tokens on the same lines, with a blank wherever one was, a # line as a whole.
//         The mark on anything else stops the build: in the text of a page the // of an address would go as a comment.
//         A template without the mark is copied like a string, and the trees say so.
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

const { read, write } = require('./names.cjs');
const { prove, PUBLIC } = require('./proof.cjs');

const lines = (s) => s.split('\n').length - 1;

/** Source text as acorn sees it: the syntax tree, with the tokens pushed to `onToken` when given. Throws on a syntax error. */
const parse = (src, sourceType, onToken) => acorn.parse(src, { ecmaVersion: 'latest', sourceType, locations: true, preserveParens: true, onToken });

/** Would the token ending in character p and the one starting with q read as something else without a blank between them? */
const WORD = /[\w$\\#\u0080-\uffff]/;
const PAIRS = new Set(['++', '--', '//', '/*', '<!', '->']);
const runTogether = (p, q, afterRegExp) => WORD.test(q) && (afterRegExp || WORD.test(p)) || PAIRS.has(p + q) || q === '.' && /\d/.test(p);

const SHADER = '/* glsl */';

/** All template literals of a syntax tree (the same order for the same program). */
function templates(node, found = []) {
  if (node === null || typeof node !== 'object' || node instanceof RegExp) return found;
  if (node.type === 'TemplateLiteral') found.push(node);
  for (const k of Object.keys(node)) if (k !== 'loc') templates(node[k], found);
  return found;
}

/** The text of a template as written, \0 for each ${…}. */
const textOf = (template) => template.quasis.map((q) => q.value.raw).join('\0');

/** What no shader source holds: an address, or a tag of a page (the <name> of an #include is none). */
const NOT_SHADER = /:\/\/|(?<!#\s*include\s*)<(?:!--|\/?[a-z][\w-]*(?:\s+[a-z][\w:-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*\s*\/?>)/i;

/** The shipped texts of a shader template, one per piece between its ${…}. */
function stripShader(template) {
  const src = textOf(template), line = template.loc.start.line, where = `the shader source at line ${line}`, odd = NOT_SHADER.exec(src);
  const wrongMark = (what) => new Error(`the template at line ${line} is marked ${SHADER} but holds ${what}: take the mark away`);
  if (odd) throw wrongMark(odd[0].replace(/\0/g, '${…}'));
  if (src.includes('\\')) throw new Error(`${where} holds an escape, whose meaning a stripped copy may not keep`);
  const out = src.replace(/\/\*[^]*?\*\/|\/\/.*/g, (c, at) => {
    if (c.includes('\0')) throw new Error(`${where} has a \${…} inside a comment`);
    if (c[1] === '/' && at + c.length === src.length) throw new Error(`${where} ends in a comment, which would hide what the code puts behind it`);
    return '\n'.repeat(lines(c)) || ' ';
  });
  if (!/[;{}]|^\s*#/m.test(out)) throw wrongMark('no statement');
  return out.replace(/[ \t]*\n[ \t]*/g, '\n').split('\0');
}

/** Shader source as its tokens: line, gap in front or not, text. A # line is one token (its blanks have a meaning), less a comment in it; the last # is the end. */
function shaderTokens(template) {
  const out = [];
  let line = 1, gap = '';
  for (const [t, blank] of (textOf(template) + '#').matchAll(/(\s+|\/\*[^]*?\*\/|\/\/.*)|#.*|\w+|[^]/g)) {
    if (!blank) out.push(`${line}${gap} ${t[0] === '#' ? t.replace(/\/\*.*?\*\/|\/\/.*/g, ' ').trimEnd() : t}`);
    gap = blank ? ' gap' : '';
    line += lines(t);
  }
  return out;
}

/** The shipped text of a script. `short`: its local names become short ones (names.cjs). */
function stripJs(src, sourceType, notice, short = false) {
  const tokens = [], shader = new Map();   // shader: where a piece of shader source starts → its shipped text
  const tree = parse(src, sourceType, tokens), literals = templates(tree), marked = literals.map((t) => src.startsWith(SHADER, t.start - SHADER.length));
  literals.forEach((t, i) => { if (marked[i]) stripShader(t).forEach((text, k) => shader.set(t.quasis[k].start, text)); });
  const { names, places } = short ? read(tree, (word) => PUBLIC.has(word)) : { names: [], places: new Map() };
  const pieces = [], cuts = [];            // the text is cut where a name stands that may change
  let out = '', at = 0, regexp = false;
  for (const t of tokens) {          // the last one is the end of the file
    if (t.start > at) {
      const n = lines(src.slice(at, t.start));
      out += n ? '\n'.repeat(n) : runTogether(src[at - 1] || '', src[t.start] || '', regexp) ? ' ' : '';
    }
    if (places.has(t.start)) { pieces.push(out); cuts.push(places.get(t.start)); out = ''; }
    else out += t.type.label === 'template' && shader.has(t.start) ? shader.get(t.start) : src.slice(t.start, t.end);
    at = t.end; regexp = t.type.label === 'regexp';
  }
  out = write([...pieces, out], cuts, names);
  out = notice + (out[0] === '\n' ? '' : ' ') + out;
  const copyTokens = [], copy = parse(out, sourceType, copyTokens);
  for (const found of [literals, templates(copy)]) found.forEach((t, i) => { if (marked[i]) t.quasis = shaderTokens(t); });
  try { prove({ src, tree, tokens }, { src: out, tree: copy, tokens: copyTokens }); } catch (e) { throw new Error(`the shipped copy is not the same program: ${e.message}`); }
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
  const res = {}, holes = require('./proof-test.cjs').test(parse);
  if (holes.length) fail(`the proof itself is wrong, tools/lib/proof-test.cjs says: ${holes[0]}${holes.length > 1 ? ` (and ${holes.length - 1} more)` : ''}`);
  for (const rel of files) {
    try {
      const src = fs.readFileSync(path.join(root, rel), 'utf8'), game = rel.startsWith('js/');
      res[rel] = rel.endsWith('.css') ? stripCss(src, notice) : stripJs(src, game ? 'module' : 'script', notice, game);
    } catch (e) { fail(`${rel}: ${e.message}`); }
  }
  process.stdout.write(JSON.stringify(res));   // no process.exit(): a pipe may still be draining
}

if (require.main === module) main();
else module.exports = { parse, templates, shaderTokens, stripJs, stripCss };   // for tests
