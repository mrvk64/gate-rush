// tools/lib/proof.cjs — is a shipped script still its source, although its local names are shorter? (1.9.0)
//
// tools/lib/strip.cjs asks this for every script on every build. The proof is told nothing about the new names and shares no code with
// tools/lib/names.cjs, which chose them: it reads the syntax trees of source and copy side by side, and
//   - everything but the names is the same: the same nodes on the same lines, literals by their text, operators, labels, properties;
//   - wherever a name stands for something, both programs look it up in their OWN scopes and must find the same declaration: the same
//     scope, the same place in it. A name that the file does not declare is a global and must be the same word. So a name that is
//     swapped, forgotten at one place, caught by a nearer declaration or put in the way of a global or an import is found;
//   - names that are seen from outside are the same words: exports, classes (error reports, constructor.name), the top level of a
//     classic script (it belongs to the whole page or worker) and PUBLIC;
//   - the tokens are the same, too, but for those names; only { a } may have grown to { a: e }, import { a } to { a as e } and
//     export { a } to { e as a }.
// What it cannot follow stops the build: eval, arguments, with, a script without 'use strict', syntax it does not know. So does `var`, which
// reaches out of its block and into the parameters and the catch variables around it: js/ has none, and the proof is simpler without.
// What no tree shows: the text of a function and its .name. Nothing in js/ reads them. three.js does for a material that has its own
// onBeforeCompile and no customProgramCacheKey (two hooks of the same text share one shader), so such a material stops the build, too.
// tools/lib/proof-test.cjs shows wrong copies to the proof.
'use strict';

/** Names that somebody looks for in the shipped TEXT: sw.js reads the version of the build in js/main.js (GET_BUILD), package.js in sw.js. */
const PUBLIC = new Set(['VERSION']);

/** Syntax that declares nothing and opens no scope: its parts are compared one by one. */
const PLAIN = new Set(`EmptyStatement ExpressionStatement IfStatement SwitchCase ReturnStatement ThrowStatement TryStatement WhileStatement
  DoWhileStatement DebuggerStatement ClassBody ThisExpression Super Literal TemplateLiteral TemplateElement TaggedTemplateExpression ArrayExpression
  ObjectExpression UnaryExpression UpdateExpression BinaryExpression LogicalExpression ConditionalExpression CallExpression NewExpression
  ChainExpression YieldExpression AwaitExpression SequenceExpression ImportExpression SpreadElement ParenthesizedExpression PrivateIdentifier
  ObjectPattern ArrayPattern RestElement AssignmentPattern ExportDefaultDeclaration`.split(/\s+/));

// ---- what a piece of a program declares; always in the same order, so the n-th name of the source belongs to the n-th of the copy

const list = (x) => (x ? [].concat(x) : []);

/** The names that patterns bind: parameters, the left sides of declarations. */
const bound = (patterns) => list(patterns).flatMap((p) => {
  switch (p && p.type) {
    case 'Identifier': return [p.name];
    case 'ObjectPattern': return bound(p.properties);
    case 'Property': return bound(p.value);
    case 'ArrayPattern': return bound(p.elements);
    case 'RestElement': return bound(p.argument);
    case 'AssignmentPattern': return bound(p.left);
    default: return [];                                 // a hole: [, a]
  }
});
const declared = (n) => bound(n.declarations.map((d) => d.id));

/** What the statements of a block, a function or the program declare there. */
const inside = (statements) => list(statements).flatMap((s) => {
  const d = /^Export(Named|Default)/.test(s.type) && s.declaration || s;
  if (d.type === 'VariableDeclaration') return declared(d);
  if (d.type === 'ImportDeclaration') return d.specifiers.map((x) => x.local.name);
  return /^(Function|Class)Declaration$/.test(d.type) && d.id ? [d.id.name] : [];
});

/** The names of a loop's head: known in the whole loop, also in the list behind `of` (for (const a of a) fails). */
const head = (n) => (n && n.type === 'VariableDeclaration' ? declared(n) : []);

/** The word of a property: m.word, m['word'], { word: … }, { 'word': … }. */
const spelled = (key, computed) => (computed || key.type === 'Literal' ? key.value : key.name);

// ---- the proof

/**
 * Throws unless `copy` is the same program as `source` up to its local names. Both are { src, tree, tokens } of acorn (locations, preserveParens);
 * the pieces of a shader template stand in the trees as lists of tokens (strip.cjs), because blanks and comments may differ there.
 */
function prove(source, copy) {
  const local = new Set(), grown = new Set();           // where in the source a name stands for something, and where it grew ({ a } → { a: e })
  const hooks = [], keys = [];                          // m.onBeforeCompile = …, m.customProgramCacheKey = …
  let line = 0;
  const no = (what) => { throw new Error(`source line ${line}: ${what}`); };

  /** One scope of both programs. A and B: a name in the source, in the copy → the number of its declaration. */
  const scope = (outer, a, b) => {
    const A = new Map(), B = new Map();
    if (a.length !== b.length) no('another number of declarations in the copy');
    a.forEach((x, i) => {
      const y = b[i];
      if (!A.has(x)) A.set(x, i);
      if (!B.has(y)) B.set(y, i);
      if (A.get(x) !== B.get(y)) no(`${x} and ${y} are declared at different places`);   // a function twice in one program only
    });
    return { outer, A, B };
  };
  /** Do x in the source and y in the copy stand for the same declaration, or for the same global? */
  const same = (at, x, y) => {
    for (let s = at; s; s = s.outer) { const i = s.A.get(x), j = s.B.get(y); if (i !== undefined || j !== undefined) return i === j; }
    return x === y;
  };
  /** A declaration that inside() overlooks would be taken for a global: stop instead. */
  const known = (at, names) => { for (const x of names) if (!at.A.has(x)) no(`the proof overlooked the declaration of ${x}`); };

  /** The same words. */
  const words = (a, b, what) => a.forEach((x, i) => { if (x !== b[i]) no(`${what} ${x} is ${b[i]} in the copy`); });
  const word = (a, b, what) => { alike(a, b); const w = (n) => [n.type === 'Literal' ? n.raw : n.name]; words(w(a), w(b), what); };
  /** The same kind of node on the same lines. */
  const alike = (a, b) => {
    if (!a || !b || a.type !== b.type) no(`${a ? a.type : 'nothing'} is ${b ? b.type : 'nothing'} in the copy`);
    line = a.loc.start.line;
    if (line !== b.loc.start.line || a.loc.end.line !== b.loc.end.line) no(`${a.type} stands on other lines in the copy`);
  };
  /** All parts of a node but those in `done`: nodes in the scope `at`, everything else by value. */
  const rest = (a, b, at, ...done) => {
    const parts = Object.keys(a);
    if (parts.length !== Object.keys(b).length) no(`${a.type || 'something'} has other parts in the copy`);
    for (const k of parts) {
      if (k === 'start' || k === 'end' || k === 'loc' || done.includes(k)) continue;
      if (!(k in b)) no(`no ${k} in the copy`);
      if (a[k] !== b[k]) both(a[k], b[k], at);
    }
  };
  /** The parts of a node that opens a scope; names(node) = what is declared there. */
  const within = (a, b, at, names, ...done) => rest(a, b, scope(at, names(a), names(b)), ...done);

  function both(a, b, at) {
    if (a === null || typeof a !== 'object') { if (!Object.is(a, b)) no(`${String(a).slice(0, 80)} is ${String(b).slice(0, 80)} in the copy`); return; }
    if (b === null || typeof b !== 'object') no('something is missing in the copy');
    if (a instanceof RegExp) { both(String(a), String(b), at); return; }
    if (!a.type) { rest(a, b, at); return; }            // a list, or the text of a template piece or regular expression
    alike(a, b);
    if (PLAIN.has(a.type)) { rest(a, b, at); return; }
    switch (a.type) {
      case 'Identifier':
        if (a.name === 'eval' || a.name === 'arguments') no(`${a.name}: nobody can prove what it reaches`);
        if (!same(at, a.name, b.name)) no(`${a.name} is ${b.name} in the copy, which stands for something else there`);
        local.add(a.start);
        return;

      // words that are no names of variables
      case 'MemberExpression':
        if (a.computed) rest(a, b, at); else { word(a.property, b.property, 'property'); rest(a, b, at, 'property'); }
        return;
      case 'Property': case 'MethodDefinition': case 'PropertyDefinition': {
        const grew = Boolean(a.shorthand) && !b.shorthand;
        if (!a.computed) word(a.key, b.key, 'property');
        if (spelled(a.key, a.computed) === 'onBeforeCompile') no('write it as m.onBeforeCompile = …, with m.customProgramCacheKey = … beside it');
        if (grew) { if (a.key.name === '__proto__') no('{ __proto__ } sets a prototype when it is written out'); grown.add(a.key.start); }
        rest(a, b, at, a.computed ? '' : 'key', grew ? 'shorthand' : '');
        return;
      }
      case 'AssignmentExpression':
        if (a.left.type === 'MemberExpression') {
          const name = spelled(a.left.property, a.left.computed), found = name === 'onBeforeCompile' ? hooks : name === 'customProgramCacheKey' ? keys : null;
          if (found) found.push({ at, line, on: source.src.slice(a.left.object.start, a.left.object.end) });
        }
        rest(a, b, at);
        return;
      case 'LabeledStatement': case 'BreakStatement': case 'ContinueStatement':
        if (a.label || b.label) word(a.label, b.label, 'label');
        rest(a, b, at, 'label');
        return;
      case 'MetaProperty': word(a.meta, b.meta, 'word'); word(a.property, b.property, 'word'); return;

      // modules
      case 'ImportDeclaration': case 'ExportAllDeclaration':
        if (a.specifiers) known(at, inside(a));
        if (a.exported || b.exported) word(a.exported, b.exported, 'export');
        rest(a, b, at, 'exported');
        return;
      case 'ImportAttribute': word(a.key, b.key, 'word'); rest(a, b, at, 'key'); return;
      case 'ImportDefaultSpecifier': case 'ImportNamespaceSpecifier': case 'ImportSpecifier':
        if (a.imported) {
          word(a.imported, b.imported, 'import');
          if (a.imported.start === a.local.start && b.imported.start !== b.local.start) grown.add(a.local.start);
        }
        rest(a, b, at, 'imported');
        return;
      case 'ExportNamedDeclaration':
        words(inside(a), inside(b), 'export');
        if (a.specifiers.length !== b.specifiers.length) no('another number of exports in the copy');
        a.specifiers.forEach((x, i) => {
          const y = b.specifiers[i];
          alike(x, y); word(x.exported, y.exported, 'export');
          if (a.source) word(x.local, y.local, 'import'); else both(x.local, y.local, at);
          if (x.exported.start === x.local.start && y.exported.start !== y.local.start) grown.add(x.local.start);
        });
        rest(a, b, at, 'specifiers');
        return;

      // declarations and scopes
      case 'VariableDeclaration':
        if (a.kind !== 'let' && a.kind !== 'const') no(`the proof cannot follow \`${a.kind}\`: write let or const`);
        known(at, declared(a));
        rest(a, b, at);
        return;
      case 'VariableDeclarator':
        if (a.init && a.init.type === 'ClassExpression' && !a.init.id) words(bound(a.id), bound(b.id), 'class');   // const A = class {}: its name is A
        rest(a, b, at);
        return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
        const id = (n) => (n.id ? [n.id.name] : []), own = a.type === 'FunctionExpression' ? scope(at, id(a), id(b)) : at;   // a function expression knows its name inside only
        if (a.type === 'FunctionDeclaration') known(at, id(a));
        both(a.id, b.id, own);
        const P = scope(own, bound(a.params), bound(b.params));
        both(a.params, b.params, P);                    // a default value sees the parameters, but not what the body declares
        both(a.body, b.body, P);                        // the block of the body opens a scope of its own
        rest(a, b, at, 'id', 'params', 'body');
        return;
      }
      case 'ClassDeclaration': case 'ClassExpression':
        if (a.id && b.id) words([a.id.name], [b.id.name], 'class');
        if (a.id && a.type === 'ClassDeclaration') { known(at, [a.id.name]); both(a.id, b.id, at); }
        within(a, b, at, (n) => (n.id ? [n.id.name] : []));   // inside a class its name is a constant of its own
        return;
      case 'BlockStatement': case 'StaticBlock': within(a, b, at, (n) => inside(n.body)); return;
      case 'ForStatement': within(a, b, at, (n) => head(n.init)); return;
      case 'ForInStatement': case 'ForOfStatement': within(a, b, at, (n) => head(n.left)); return;
      case 'SwitchStatement':
        both(a.discriminant, b.discriminant, at);
        within(a, b, at, (n) => inside(n.cases.flatMap((c) => c.consequent)), 'discriminant');
        return;
      case 'CatchClause': within(a, b, at, (n) => bound(n.param)); return;
      default: no(`the proof does not know ${a.type}: teach it what this declares and which scope it opens`);
    }
  }

  const { tree } = source, script = tree.sourceType === 'script', x = inside(tree.body), y = inside(copy.tree.body);
  alike(tree, copy.tree);
  if (script && !(tree.body[0] && tree.body[0].directive === 'use strict')) no("a script without 'use strict' in front");
  x.forEach((n, i) => { if (script || PUBLIC.has(n)) words([n], [y[i]], 'the name'); });
  within(tree, copy.tree, null, (n) => inside(n.body));
  for (const h of hooks) {
    line = h.line;
    if (!keys.some((k) => k.at === h.at && k.on === h.on)) no(`${h.on}.onBeforeCompile without ${h.on}.customProgramCacheKey beside it: three.js would tell its shaders apart by the text of the function`);
  }
  sameTokens(source, copy, local, grown);
}

/** The same tokens on the same lines, but for the names that the trees have compared. This sees what no tree shows, like a comma at the end of a list. */
function sameTokens(source, copy, local, grown) {
  const text = (s, t) => s.src.slice(t.start, t.end);
  let j = 0;
  for (const t of source.tokens) {
    const u = copy.tokens[j++], line = t.loc.start.line;
    let ok = Boolean(u) && u.type.label === t.type.label && u.loc.start.line === line;
    if (ok && grown.has(t.start)) {
      const sign = copy.tokens[j++], name = copy.tokens[j++];
      ok = Boolean(name) && /^(:|as)$/.test(text(copy, sign)) && name.type.label === 'name' && name.loc.start.line === line;
    } else if (ok && !local.has(t.start) && t.type.label !== 'template') ok = text(source, t) === text(copy, u);   // the pieces of a template: compared in the trees
    if (!ok) throw new Error(`source line ${line}: the token ${text(source, t).slice(0, 80)} is ${u ? text(copy, u).slice(0, 80) : 'missing'} in the copy`);
  }
  if (j !== copy.tokens.length) throw new Error('the copy has more tokens than its source');
}

module.exports = { prove, PUBLIC };
