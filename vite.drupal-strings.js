/**
 * Keeps Drupal.t() and Drupal.formatPlural() readable by Drupal after the
 * build.
 *
 * Drupal finds the strings to translate by reading the JS files with a
 * regular expression: it wants the literal `Drupal.t(` and a single- or
 * double-quoted string. The minifier breaks both:
 * - it renames the `Drupal` parameter of the usual IIFE: fixed by
 *   `minify.mangle.reserved` in vite.config.js;
 * - it writes every string as a template literal (backticks), with no option
 *   to turn it off: fixed here, after minification, by rewriting the string
 *   arguments of those calls as double-quoted strings.
 *
 * Only template literals without `${…}` are rewritten: an interpolated
 * string cannot be translated anyway (use placeholders: Drupal.t('@n', …)).
 */

const CALL = /(?<![\w$.])Drupal\s*\.\s*(t|formatPlural)\s*\(/g;

// A template literal starting at `start` (a backtick): its end index, or -1
// if it contains an interpolation.
function templateEnd(code, start) {
  for (let i = start + 1; i < code.length; i += 1) {
    const char = code[i];
    if (char === '\\') {
      i += 1;
    } else if (char === '$' && code[i + 1] === '{') {
      return -1;
    } else if (char === '`') {
      return i;
    }
  }
  return -1;
}

// Template literal body → double-quoted string body.
function toDoubleQuoted(body) {
  let out = '';
  for (let i = 0; i < body.length; i += 1) {
    const char = body[i];
    if (char === '\\') {
      const next = body[i + 1];
      // \` and \$ are needed only in template literals.
      out += next === '`' || next === '$' ? next : char + next;
      i += 1;
    } else if (char === '"') {
      out += '\\"';
    } else if (char === '\n') {
      out += '\\n';
    } else if (char === '\r') {
      out += '\\r';
    } else {
      out += char;
    }
  }
  return `"${out}"`;
}

// Index after the argument that starts at `start` (at the next `,` or `)` of
// the same depth), skipping strings, template literals and brackets.
function argumentEnd(code, start) {
  let depth = 0;
  for (let i = start; i < code.length; i += 1) {
    const char = code[i];
    if (char === '"' || char === "'" || char === '`') {
      for (i += 1; i < code.length && code[i] !== char; i += 1) {
        if (code[i] === '\\') i += 1;
      }
    } else if ('([{'.includes(char)) {
      depth += 1;
    } else if (')]}'.includes(char)) {
      if (depth === 0) return i;
      depth -= 1;
    } else if (char === ',' && depth === 0) {
      return i;
    }
  }
  return code.length;
}

export function quoteDrupalStrings(code) {
  const edits = [];
  for (const match of code.matchAll(CALL)) {
    let pos = match.index + match[0].length;
    // formatPlural(count, singular, plural): skip the count.
    const strings = match[1] === 't' ? 1 : 2;
    if (match[1] === 'formatPlural') {
      pos = argumentEnd(code, pos) + 1;
    }
    for (let n = 0; n < strings; n += 1) {
      while (/\s/.test(code[pos])) pos += 1;
      if (code[pos] !== '`') break;
      const end = templateEnd(code, pos);
      if (end === -1) break;
      edits.push([pos, end + 1, toDoubleQuoted(code.slice(pos + 1, end))]);
      pos = end + 1;
      while (/\s/.test(code[pos])) pos += 1;
      if (code[pos] !== ',') break;
      pos += 1;
    }
  }
  // Apply from the end, so earlier indexes stay valid.
  let out = code;
  edits
    .sort((a, b) => b[0] - a[0])
    .forEach(([from, to, text]) => {
      out = out.slice(0, from) + text + out.slice(to);
    });
  return out;
}

export default function drupalStrings() {
  return {
    name: 'drupal-strings',
    apply: 'build',
    enforce: 'post',
    generateBundle(options, bundle) {
      Object.values(bundle).forEach((chunk) => {
        if (chunk.type === 'chunk') {
          chunk.code = quoteDrupalStrings(chunk.code);
        }
      });
    },
  };
}
