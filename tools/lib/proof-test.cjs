// tools/lib/proof-test.cjs — does the proof (proof.cjs) still refuse wrong copies, and accept right ones? (1.9.0)
//
// strip.cjs runs this in front of every build: it takes about a tenth of a second, and a proof that has lost a rule would otherwise go
// unnoticed until a player meets the wrong copy. By hand: node --expose-internals tools/lib/proof-test.cjs
// Each case: what it is about, a source, a copy of it. New syntax in proof.cjs needs its cases here.
'use strict';
const { prove } = require('./proof.cjs');

/** Right copies: the same program under other names. */
const RIGHT = [
  ['variables', 'const one = 1; let two = one; two += one;', 'const e = 1; let t = e; t += e;'],
  ['{ a } written out', 'const one = 1; g({ one, two: one });', 'const e = 1; g({ one: e, two: e });'],
  ['patterns', 'const { a = 1, b: [c, , ...d], ...f } = q; g(a, c, d, f);', 'const { a: e = 1, b: [t, , ...n], ...r } = q; g(e, t, n, r);'],
  ['an assignment to a pattern', 'let a, b; ({ a, b = a } = q); [a, b] = [b, a];', 'let e, t; ({ a: e, b: t = e } = q); [e, t] = [t, e];'],
  ['imports', "import { a, b as c } from './m.js'; import * as d from './n.js'; import f from './o.js'; a(c, d, f);", "import { a as e, b as t } from './m.js'; import * as n from './n.js'; import r from './o.js'; e(t, n, r);"],
  ['exports', "let a = 1; export { a, a as b }; export { c } from './m.js'; export const d = a;", "let e = 1; export { e as a, e as b }; export { c } from './m.js'; export const d = e;"],
  ['a default export', 'export default function a(b) { return b ? a(b - 1) : 0; }', 'export default function e(t) { return t ? e(t - 1) : 0; }'],
  ['one name in two blocks', '{ let a = 1; g(a); } { let b = 2; g(b); }', '{ let e = 1; g(e); } { let e = 2; g(e); }'],
  ['a name that hides one nobody needs there', 'const a = 1; function b(c) { return c; } b(a);', 'const e = 1; function t(e) { return e; } t(e);'],
  ['a function expression with a name', 'const a = function b(c) { return c ? b(c - 1) : 0; };', 'const e = function e(t) { return t ? e(t - 1) : 0; };'],
  ['default values', 'const a = 3; function f(b, c = b, d = () => a + c) { let h = d(); return h; }', 'const e = 3; function f(t, n = t, r = () => e + n) { let i = r(); return i; }'],
  ['a default value beside a name of the body', 'const a = 3; function f(b = () => a) { let c = 1; return b() + c; }', 'const e = 3; function f(t = () => e) { let e = 1; return t() + e; }'],
  ['a function under the name of a parameter', 'function f(a, b = () => a) { function a() {} return [a, b()]; }', 'function f(e, t = () => e) { function n() {} return [n, t()]; }'],
  ['loops', 'const q = []; for (let i = 0, n = 3; i < n; i++) q.push(() => i); for (const f of q) f(); for (const k in q) g(k);', 'const e = []; for (let t = 0, n = 3; t < n; t++) e.push(() => t); for (const t of e) t(); for (const t in e) g(t);'],
  ['catch', 'try { g(); } catch (err) { const s = String(err); g(s); }', 'try { g(); } catch (e) { const t = String(e); g(t); }'],
  ['a class', 'const one = 1; class A { #p = one; m(x) { return new A(x + this.#p); } }', 'const e = 1; class A { #p = e; m(t) { return new A(t + this.#p); } }'],
  ['a class and a name that it hides', 'const one = 1; g(class A { m() { return A; } }, one);', 'const A = 1; g(class A { m() { return A; } }, A);'],
  ['labels keep their words', 'a: for (const a of q) { if (a) continue a; }', 'a: for (const e of q) { if (e) continue a; }'],
  ['switch', 'const a = 1; switch (a) { case 1: { let b = a; g(b); } default: let c = a; g(c); }', 'const e = 1; switch (e) { case 1: { let t = e; g(t); } default: let t = e; g(t); }'],
  ['the head of a switch', 'const a = 1; switch (a) { default: let b = 2; g(b); }', 'const e = 1; switch (e) { default: let e = 2; g(e); }'],
  ['a static block', 'const a = 1; class B { static { let c = a; g(c); } }', 'const e = 1; class B { static { let t = e; g(t); } }'],
  ['an assignment to a property', 'const a = {}; a.constructor = 1; a["b"] = a;', 'const e = {}; e.constructor = 1; e["b"] = e;'],
  ['a hook with its key', 'const mat = g(); mat.onBeforeCompile = (s) => g(s); mat.customProgramCacheKey = () => 1;', 'const e = g(); e.onBeforeCompile = (e) => g(e); e.customProgramCacheKey = () => 1;'],
];

/** Wrong copies: every one of them would run differently, break another file or hide what somebody looks for. */
const WRONG = [
  // a name that stands for something else
  ['two names swapped', 'function f(a, b) { return a - b; }', 'function f(e, t) { return t - e; }'],
  ['two names swapped in a pattern', 'function f({ a, b }) { return a - b; }', 'function f({ a: e, b: t }) { return t - e; }'],
  ['two imports swapped', "import { a, b } from './m.js'; a(b);", "import { a as e, b as t } from './m.js'; t(e);"],
  ['forgotten at one place', 'let a = 1; g(a); g(a);', 'let e = 1; g(e); g(a);'],
  ['renamed at one place only', 'let a = 1; g(a); g(a);', 'let a = 1; g(a); g(e);'],
  ['a global renamed', 'g(performance);', 'g(e);'],
  ['a global renamed behind typeof', 'g(typeof window);', 'g(typeof e);'],
  ['a global captured by a parameter', 'function f(a) { return Math.max(a, 1); }', 'function f(Math) { return Math.max(Math, 1); }'],
  ['a global captured at the top', 'const a = 1; g(() => self, a);', 'const self = 1; g(() => self, self);'],
  ['a global captured by a function', 'function a() { return parseInt("1"); } a();', 'function parseInt() { return parseInt("1"); } parseInt();'],
  ['an import captured', "import { q } from './m.js'; function f(a) { return q(a); }", "import { q } from './m.js'; function f(q) { return q(q); }"],
  ['an outer name captured by an arrow function', 'g((a) => (b) => a + b);', 'g((e) => (e) => e + e);'],
  ['a default value that sees the wrong parameter', 'function f(a, b = a) { return b; }', 'function f(e, t = t) { return t; }'],
  ['a default value that sees the body', 'let a = 1; function f(b = () => a) { let c = 2; return b() + a + c; }', 'let e = 1; function f(t = () => e) { let e = 2; return t() + e + e; }'],
  ['a default value that means a global, not what the body declares', 'function f(b = () => c) { let c = 2; return b() + c; }', 'function f(t = () => e) { let e = 2; return t() + e; }'],
  ['captured by the name of a function expression', 'const a = 1; g(function b() { return a; });', 'const e = 1; g(function e() { return e; });'],
  ['a function expression that calls another one', 'const a = g(function b() { return b; });', 'const e = g(function t() { return e; });'],
  ['captured by a catch variable', 'let a = 1; try { g(); } catch (b) { g(a); }', 'let e = 1; try { g(); } catch (e) { g(e); }'],
  ['a catch variable that is another one', 'let a = 1; try { g(); } catch (b) { g(b); }', 'let e = 1; try { g(); } catch (t) { g(e); }'],
  ['captured by a loop: the closure', 'let a = 5; for (let i = 0; i < 3; i++) g(() => a);', 'let e = 5; for (let e = 0; e < 3; e++) g(() => e);'],
  ['captured by a loop: the end', 'const n = 3; for (let i = 0; i < n; i++) g(i);', 'const e = 3; for (let e = 0; e < e; e++) g(e);'],
  ['captured by a loop: its own list', 'const a = []; for (const b of a) g(b);', 'const e = []; for (const e of e) g(e);'],
  ['captured by a loop: in', 'const a = {}; for (const b in a) g(b);', 'const e = {}; for (const e in e) g(e);'],
  ['captured by a block', 'let a = 1; { let b = 2; g(a, b); }', 'let e = 1; { let e = 2; g(e, e); }'],
  ['captured by a function in a block', 'let a = 1; { g(a); function b() {} }', 'let e = 1; { g(e); function e() {} }'],
  ['captured by a case', 'let a = 1; switch (q) { case a: g(); break; default: let b = 2; g(b); }', 'let e = 1; switch (q) { case e: g(); break; default: let e = 2; g(e); }'],
  ['the head of a switch that means a global', 'switch (c) { default: let c = 2; g(c); }', 'switch (e) { default: let e = 2; g(e); }'],
  ['captured in a static block', 'let a = 1; class B { static { let c = 2; g(a, c); } }', 'let e = 1; class B { static { let e = 2; g(e, e); } }'],
  ['captured by the name of a class', 'const a = 1; g(class B { m() { return a; } });', 'const B = 1; g(class B { m() { return B; } });'],
  ['a function in the place of a parameter', 'function f(a) { function b() {} return a; }', 'function f(e) { function e() {} return e; }'],
  // words that others know
  ['{ a } not written out', 'const a = 1; g({ a });', 'const e = 1; g({ e });'],
  ['{ a } written out with another word', 'const a = 1; g({ a });', 'const e = 1; g({ e: e });'],
  ['a pattern not written out', 'const { a } = q; g(a);', 'const { e } = q; g(e);'],
  ['a pattern with a default value not written out', 'const { a = 1 } = q; g(a);', 'const { e = 1 } = q; g(e);'],
  ['an assignment not written out', 'let a; ({ a } = q);', 'let e; ({ e } = q);'],
  ['{ __proto__ } written out', 'const __proto__ = q; g({ __proto__ });', 'const e = q; g({ __proto__: e });'],
  ['an exported constant', 'export const a = 1;', 'export const e = 1;'],
  ['an exported function', 'export function a() {}', 'export function e() {}'],
  ['an exported pattern', 'export const { a } = q;', 'export const { a: e } = q;'],
  ['an export without its word', 'let a = 1; export { a };', 'let e = 1; export { e };'],
  ['two exports swapped', 'let a = 1, b = 2; export { a, b };', 'let e = 1, t = 2; export { t as a, e as b };'],
  ['two exported words swapped', 'let a = 1, b = 2; export { a, b };', 'let e = 1, t = 2; export { e as b, t as a };'],
  ['an import without its word', "import { a } from './m.js'; a();", "import { e } from './m.js'; e();"],
  ['an import passed on under another word', "export { a } from './m.js';", "export { e } from './m.js';"],
  ['another import passed on', "export { a as b } from './m.js';", "export { e as b } from './m.js';"],
  ['an import from another file', "import { a } from './m.js'; a();", "import { a } from './n.js'; a();"],
  ['the name of a class', 'class A {} g(new A());', 'class e {} g(new e());'],
  ['the name of a class without one', 'const A = class {}; g(A);', 'const e = class {}; g(e);'],
  ['VERSION', "const VERSION = '1'; g(VERSION);", "const e = '1'; g(e);"],
  ['the top level of a script', "'use strict'; function a() {} a();", "'use strict'; function e() {} e();", 'script'],
  ['a property', 'g(q.a);', 'g(q.e);'],
  ['a property that becomes a variable', 'const a = 1; g(q.a, a);', 'const a = 1; g(q[a], a);'],
  ['a method', 'g({ a() {} });', 'g({ e() {} });'],
  ['a private name', 'class A { #a = 1; m() { return this.#a; } }', 'class A { #e = 1; m() { return this.#e; } }'],
  ['a label', 'a: for (;;) { b: for (;;) { break a; } }', 'a: for (;;) { b: for (;;) { break b; } }'],
  // another program
  ['a string', "g('a');", "g('e');"],
  ['a number', 'g(1);', 'g(2);'],
  ['a regular expression', 'g(/a/g);', 'g(/a/);'],
  ['a template', 'const a = 1; g(`a ${a}`);', 'const e = 1; g(`e ${e}`);'],
  ['an operator', 'g(q < 1);', 'g(q <= 1);'],
  ['the kind of a declaration', 'let a = 1; g(a);', 'const e = 1; g(e);'],
  ['a declaration too many', 'let a = 1; g(a);', 'let e = 1, t; g(e);'],
  ['a call too few', 'g(); g();', 'g();'],
  ['another kind of call', 'g(q());', 'g(new q());'],
  ['an export too many', 'const a = 1; export { a };', 'const a = 1; export { a, a as b };'],
  ['the order of properties', 'g({ a: 1, b: 2 });', 'g({ b: 2, a: 1 });'],
  ['async', 'g(async () => q);', 'g(() => q);'],
  ['brackets', 'g((q, 1));', 'g(q, 1);'],
  ['a comma', 'g([1, 2, ]);', 'g([1, 2]);'],
  ['a line', 'g(1);\ng(2);', 'g(1); g(2);\n'],
  ['a name on another line', 'const a = 1; g(\na, 2);', 'const e = 1; g(e,\n2);'],
];

/** Programs that the proof cannot follow: not even an exact copy may pass. */
const NEVER = [
  ['eval', "const a = 1; eval('a');"],
  ['eval under another name', 'const a = eval; a();'],
  ['arguments', 'g(function () { return arguments[0]; });'],
  ['a sloppy script', 'function a() {} a();', 'script'],
  ['using', 'using a = g();'],
  ['var', 'var a = 1; g(a);'],
  ['a hook without a key', 'const m = g(); m.onBeforeCompile = (s) => g(s);'],
  ['a hook with the key of another material', 'const m = g(), n = g(); m.onBeforeCompile = (s) => g(s); n.customProgramCacheKey = () => 1;'],
  ['a hook with a key that comes only sometimes', "const m = g(); m['onBeforeCompile'] = (s) => g(s); if (q) { m.customProgramCacheKey = () => 1; }"],
  ['a hook among parameters', 'g({ onBeforeCompile: (s) => g(s) });'],
  ['a hook as a method', 'class A extends g { onBeforeCompile(s) { g(s); } }'],
];

/** What the proof gets wrong: one line each, none when all is well. parse: strip.cjs. */
function test(parse) {
  const wrong = [];
  const refuses = (source, copy, type = 'module') => {
    const [a, b] = [source, copy].map((src) => { const tokens = []; return { src, tree: parse(src, type, tokens), tokens }; });
    try { prove(a, b); } catch (e) { return e.message; }
    return null;
  };
  const check = (what, should, ...pair) => {
    let why; try { why = refuses(...pair); } catch (e) { wrong.push(`${what}: the case itself is no program (${e.message})`); return; }
    if (Boolean(why) !== should) wrong.push(`${what}: ${should ? 'a wrong copy is accepted' : `a right copy is refused (${why})`}`);
  };
  for (const [what, source, copy] of RIGHT) { check(what, false, source, copy); check(`${what} (the source itself)`, false, source, source); }
  for (const [what, source, copy, type] of WRONG) check(what, true, source, copy, type);
  for (const [what, source, type] of NEVER) check(what, true, source, source, type);
  return wrong;
}

module.exports = { test, RIGHT, WRONG, NEVER };

if (require.main === module) {
  const wrong = test(require('./strip.cjs').parse);
  for (const w of wrong) console.error('proof-test: ' + w);
  console.log(wrong.length ? `proof-test: FAIL (${wrong.length})` : `proof-test: OK (${RIGHT.length} right copies accepted, ${WRONG.length} wrong ones and ${NEVER.length} programs it cannot follow refused)`);
  process.exitCode = wrong.length ? 1 : 0;
}
