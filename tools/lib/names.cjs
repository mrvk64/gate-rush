// tools/lib/names.cjs — short names for everything that only one file sees (1.9.0: 11 % less js to download).
//
// strip.cjs calls read(tree) for the places where such names stand, cuts the shipped text there and gives the pieces to write(), which
// chooses the names and joins the text. Renamed are variables, parameters, functions, the local names of imports and top-level names
// that are not exported. Exports, classes, properties, labels and globals keep theirs. Nothing here has to be believed: proof.cjs
// compares every copy with its source and knows nothing of this file. The same source always gives the same names.
'use strict';

/** What a name is made of, the commonest letters of the rest of the text first. */
const LETTERS = 'etanrisoclduhmfpgvybwkxjqzETANRISOCLDUHMFPGVYBWKXJQZ$_', N = LETTERS.length;
const nameNo = (i) => (i < N ? '' : nameNo(Math.floor(i / N) - 1)) + LETTERS[i % N];
const RESERVED = new Set('do if in of as is for let new try var get set NaN'.split(' '));   // no name gets longer than three letters

/** An import that is used once or twice keeps its name: { word as e } costs more than it saves. */
const FEW = 2;

// ---- where the names stand

/**
 * { names, places }: names = the variables of the file, places = start of a token → { name, form } for every place where one of them stands. form says how the
 * place grows with a new name: '' not at all, ':' { a } → { a: e }, 'as' import { a } → { a as e }, 'to' export { a } → { e as a }.
 */
function read(tree, isPublic) {
  const names = [], found = [], beside = [];
  /** A scope: the names it declares, the outer names seen in it or deeper, the globals used in it or deeper. */
  const open = (outer) => ({ outer, own: new Map(), seen: new Set(), globals: new Set() });
  const declare = (scope, word, fixed) => {
    let n = scope.own.get(word);
    if (!n) { n = { word, to: null, home: scope, seenIn: new Set(), fixed: false, imported: false, at: [], rivals: null, letter: -1 }; scope.own.set(word, n); names.push(n); }
    if (fixed || word === '__proto__') n.fixed = true;                                  // { __proto__: a } sets a prototype, { __proto__ } does not
    return n;
  };
  const place = (id, scope, form = '') => { found.push({ id, scope, form }); };

  /** A pattern that declares: parameters, let, const, catch. */
  function bind(p, scope, fixed, form) {
    if (!p) return;
    switch (p.type) {
      case 'Identifier': declare(scope, p.name, fixed); place(p, scope, form); return;
      case 'AssignmentPattern': bind(p.left, scope, fixed, form); walk(p.right, scope); return;
      case 'RestElement': bind(p.argument, scope, fixed); return;
      case 'ArrayPattern': for (const e of p.elements) bind(e, scope, fixed); return;
      case 'Property': if (p.computed) walk(p.key, scope); bind(p.value, scope, fixed, p.shorthand ? ':' : ''); return;
      default: for (const q of p.properties) bind(q, scope, fixed);
    }
  }
  function walk(n, scope, fixed) {
    if (Array.isArray(n)) { for (const x of n) walk(x, scope); return; }
    if (n === null || typeof n !== 'object' || !n.type) return;
    const block = (outer, ...parts) => { const s = open(outer); for (const p of parts) walk(p, s); return s; };
    switch (n.type) {
      case 'Identifier': place(n, scope); return;
      case 'VariableDeclaration':                                                        // const A = class {}: a class named A
        for (const d of n.declarations) { bind(d.id, scope, fixed || d.init && d.init.type === 'ClassExpression' && !d.init.id); walk(d.init, scope); }
        return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
        let outer = scope;
        if (n.id) { if (n.type === 'FunctionExpression') outer = open(scope); declare(outer, n.id.name, fixed); place(n.id, outer); }
        const params = open(outer);
        for (const p of n.params) bind(p, params);
        if (n.body.type !== 'BlockStatement') walk(n.body, params); else beside.push(block(params, n.body.body));
        return;
      }
      case 'ClassDeclaration': case 'ClassExpression': {
        const s = n.type === 'ClassDeclaration' ? scope : open(scope);
        if (n.id) { declare(s, n.id.name, true); place(n.id, s); }                       // the names of classes stand in error reports
        walk(n.superClass, s); walk(n.body, s);
        return;
      }
      case 'BlockStatement': case 'StaticBlock': block(scope, n.body); return;
      case 'ForStatement': block(scope, n.init, n.test, n.update, n.body); return;
      case 'ForInStatement': case 'ForOfStatement': block(scope, n.left, n.right, n.body); return;   // the list, too: it stands in the scope of the loop's name
      case 'SwitchStatement': walk(n.discriminant, scope); block(scope, n.cases); return;
      case 'CatchClause': { const s = open(scope); bind(n.param, s); beside.push(block(s, n.body.body)); return; }
      case 'MemberExpression': walk(n.object, scope); if (n.computed) walk(n.property, scope); return;
      case 'Property':
        if (n.shorthand) { const v = n.value, id = v.type === 'AssignmentPattern' ? v.left : v; place(id, scope, ':'); if (id !== v) walk(v.right, scope); return; }
      // falls through
      case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) walk(n.key, scope); walk(n.value, scope); return;
      case 'LabeledStatement': walk(n.body, scope); return;
      case 'BreakStatement': case 'ContinueStatement': case 'MetaProperty': case 'ExportAllDeclaration': return;
      case 'ImportDeclaration':
        for (const s of n.specifiers) {
          const grows = Boolean(s.imported) && s.imported.start === s.local.start;
          declare(scope, s.local.name).imported = grows; place(s.local, scope, grows ? 'as' : '');
        }
        return;
      case 'ExportNamedDeclaration':
        walk(n.declaration, scope, true);
        if (!n.source) for (const s of n.specifiers) place(s.local, scope, s.exported.start === s.local.start ? 'to' : '');
        return;
      default: for (const k of Object.keys(n)) if (k !== 'loc') walk(n[k], scope);
    }
  }

  const top = open(null), places = new Map();
  walk(tree.body, top);
  for (const n of top.own.values()) if (isPublic(n.word)) n.fixed = true;
  for (const { id, scope, form } of found) {
    let s = scope; while (s && !s.own.has(id.name)) s = s.outer;
    if (!s) { for (s = scope; s; s = s.outer) s.globals.add(id.name); continue; }
    const name = s.own.get(id.name);
    for (s = scope; s !== name.home; s = s.outer) { s.seen.add(name); name.seenIn.add(s); }
    places.set(id.start, { name, form });
  }
  for (const body of beside) for (const n of body.outer.own.values()) { body.seen.add(n); n.seenIn.add(body); }   // f(a) { let a } and catch (a) { let a } are errors
  return { names, places };
}

// ---- which names

/**
 * What stands around a name: so many characters in front, so many behind, weight. gzip writes a piece of text that came before as "again", so a name is
 * best where the same letter has already stood between the same neighbours, as the i of for(let i=0;i< does. Weights found by trying (evidence/r15/names).
 */
const AROUND = [[1, 1, 1], [2, 2, 1], [3, 0, 1], [0, 3, 1], [0, 8, 1.5], [6, 1, 2], [1, 6, 2], [7, 3, 1.5]], Q = AROUND.length;
const ROUNDS = 4;                                                                       // 1: 532.6 KB, 2: 530.3, 3: 529.5, 4: 529.0, 6: 528.7, 10: 528.6; a round takes a quarter of a second

/** The shipped text: texts[0], the name at places[0], texts[1] … Chooses names[].to on the way. */
function write(texts, places, names) {
  places.forEach((p, i) => { p.name.at.push(i); });
  for (const n of names) {
    if (n.imported && n.at.length <= 1 + FEW) n.fixed = true;
    const rivals = new Set(n.home.own.values());                                      // who must not get the same name: whoever is seen where n is declared, and whoever is declared where n is seen
    for (const m of n.home.seen) rivals.add(m);
    for (const s of n.seenIn) for (const m of s.own.values()) rivals.add(m);
    rivals.delete(n); n.rivals = [...rivals];
  }
  // to begin with: the most used name takes the first letter that is free
  names = names.filter((n) => { if (n.fixed) n.to = n.word; return !n.fixed; }).sort((a, b) => b.at.length - a.at.length || a.at[0] - b.at[0]);
  for (const n of names) {
    const taken = new Set(n.rivals.map((m) => m.to));
    let i = 0; while (taken.has(nameNo(i)) || n.home.globals.has(nameNo(i)) || RESERVED.has(nameNo(i))) i++;
    n.to = nameNo(i).length < n.word.length || taken.has(n.word) ? nameNo(i) : n.word;
  }
  const at = new Int32Array(places.length);                                           // where in the text each name begins
  const join = () => {
    let s = '';
    places.forEach(({ name: { word, to }, form }, i) => {
      const grows = to !== word;
      s += texts[i] + (!grows ? '' : form === ':' ? word + ':' : form === 'as' ? word + ' as ' : '');
      at[i] = s.length; s += grows && form === 'to' ? to + ' as ' + word : to;
    });
    return s + texts[places.length];
  };
  for (let round = 0; round < ROUNDS; round++) improve(names, places, join(), at);
  return join();
}

/** One round: every name, the most used first, takes the letter that fits best to its neighbours; it may swap letters with the one rival who has it. */
function improve(names, places, text, at) {
  // the places with the same neighbours are one group; a place that is alone with its neighbours says nothing about letters
  const group = new Int32Array(places.length * Q).fill(-1), weight = [];
  AROUND.forEach(([before, behind, w], q) => {
    const first = new Map();
    for (let i = 0; i < places.length; i++) {
      const end = at[i] + places[i].name.to.length;
      let hash = 0;                                                                     // two different neighbourhoods with one hash only cost a byte somewhere
      for (let k = Math.max(0, at[i] - before); k < at[i]; k++) hash = Math.imul(hash ^ text.charCodeAt(k), 0x01000193) + 1 | 0;
      for (let k = end; k < end + behind; k++) hash = Math.imul(hash ^ text.charCodeAt(k), 0x01000193) + 7 | 0;
      const f = first.get(hash);
      if (f === undefined) { first.set(hash, i); continue; }
      if (group[f * Q + q] < 0) { group[f * Q + q] = weight.length; weight.push(w); }
      group[i * Q + q] = group[f * Q + q];
    }
  });
  const count = new Uint16Array(weight.length * N), good = new Float64Array(places.length + 1).map((_, c) => c / (c + 1));   // count: how often a group has a letter; once is good, more often a little better
  const put = (n, l, d) => { for (const i of n.at) for (let q = i * Q; q < i * Q + Q; q++) if (group[q] >= 0) count[group[q] * N + l] += d; };
  const suits = (n, l) => { let s = 0; for (const i of n.at) for (let q = i * Q; q < i * Q + Q; q++) if (group[q] >= 0) s += weight[group[q]] * good[count[group[q] * N + l]]; return s; };
  const score = new Float64Array(N), holder = new Array(N);
  const all = new Set(places.map((p) => p.name));
  for (const n of all) { n.letter = n.to.length === 1 ? LETTERS.indexOf(n.to) : -1; if (n.letter >= 0) put(n, n.letter, 1); }
  for (const n of names) {
    const old = n.letter; if (old < 0) continue;
    put(n, old, -1);
    score.fill(0);
    for (const i of n.at) for (let q = i * Q; q < i * Q + Q; q++) {
      const g = group[q]; if (g < 0) continue;
      for (let l = 0, c = g * N; l < N; l++, c++) if (count[c]) score[l] += weight[g] * good[count[c]];
    }
    holder.fill(null);
    for (const m of n.rivals) if (m.letter >= 0) holder[m.letter] = holder[m.letter] === null && !m.fixed ? m : 'taken';
    for (const word of n.home.globals) if (word.length === 1) holder[LETTERS.indexOf(word)] = 'taken';
    let best = old, gain = 1e-9, partner = null;
    for (let l = 0; l < N; l++) {
      const m = holder[l]; let g = score[l] - score[old];
      if (g <= gain || m === 'taken') continue;
      if (m) {                                                                          // m would get n's letter: nobody else around m may have it
        if (m.home.globals.has(LETTERS[old]) || m.rivals.some((r) => r !== n && r.letter === old)) continue;
        put(m, l, -1); g += suits(m, old) - suits(m, l); put(m, l, 1);
        if (g <= gain) continue;
      }
      best = l; gain = g; partner = m;
    }
    if (partner) { put(partner, best, -1); put(partner, old, 1); partner.letter = old; }
    n.letter = best; put(n, best, 1);
  }
  for (const n of names) if (n.letter >= 0) n.to = LETTERS[n.letter];
}

module.exports = { read, write };
