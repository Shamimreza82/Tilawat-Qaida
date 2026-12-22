/// <reference types="jest" />
/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

/** Screens and components take their text from the dictionaries; a Bengali literal would stay Bengali in English. */
const SRC = path.resolve(__dirname, '..', '..');
const BENGALI = /[\u0980-\u09FF]/;

const files = ['app', 'components'].flatMap((dir) =>
  (fs.readdirSync(path.join(SRC, dir), { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !f.includes('__tests__') && path.basename(f) !== 'LanguageScreen.tsx')
    .map((f) => path.join(dir, f)),
);

function bengaliLiterals(file: string): string[] {
  const source = ts.createSourceFile(file, fs.readFileSync(path.join(SRC, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (n: ts.Node) => {
    if ((ts.isStringLiteralLike(n) || ts.isTemplateLiteralToken(n) || ts.isJsxText(n)) && BENGALI.test(n.text)) {
      found.push(`${file}:${source.getLineAndCharacterOfPosition(n.getStart()).line + 1} ${n.text.trim()}`);
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return found;
}

it('has no Bengali text written into screens or components', () => {
  expect(files.length).toBeGreaterThan(25);
  expect(files.flatMap(bengaliLiterals)).toEqual([]);
});
