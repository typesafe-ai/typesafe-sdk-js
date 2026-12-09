import { readFileSync, writeFileSync } from "node:fs";

// Backport https://github.com/TypeStrong/typedoc/pull/3151 until it ships.
const sourceFile = new URL("./node_modules/typedoc/dist/node-utils.js", import.meta.url);
const original = readFileSync(sourceFile, "utf8");
const matchOne = /return mini\.set\.some\(\(row\) => mini\.matchOne\(\s*childPath,\s*row,\s*\/\* partial \*\/\s*true\s*\)\);/;
const matcher = '  const mini = new Minimatch2(pattern);\n  const shouldIncludeNodeModules';
const replacement = 'return recurseMini.match(childPath.join("/"), true);';

if (!original.includes(replacement)) {
  if (!original.includes(matcher) || !matchOne.test(original)) {
    throw new Error("TypeDoc's glob implementation changed. Recheck the minimatch patch.");
  }
  const patched = original
    .replace(matcher, '  const mini = new Minimatch2(pattern);\n  const recurseMini = new Minimatch2(pattern, { flipNegate: true });\n  const shouldIncludeNodeModules')
    .replace(matchOne, replacement);
  writeFileSync(sourceFile, patched);
}
