import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const source = readFileSync(
    new URL(
        '../resources/js/pages/customer/products/detail-product.tsx',
        import.meta.url,
    ),
    'utf8',
);
const parsed = ts.createSourceFile(
    'detail-product.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
);
const component = parsed.statements.find(
    (statement) =>
        ts.isFunctionDeclaration(statement) &&
        statement.name?.text === 'ProductSpecs',
);
assert.ok(component);
const compiled = ts.transpileModule(component.getText(parsed), {
    compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
}).outputText;
const ProductSpecs = runInNewContext(compiled + '\nProductSpecs;', {
    React,
    FadeInOnScroll: ({ children }) => children,
    HTMLRender: ({ html }) =>
        React.createElement('div', {
            dangerouslySetInnerHTML: { __html: html },
        }),
});
const render = (description) =>
    renderToStaticMarkup(
        React.createElement(ProductSpecs, { productDescription: description }),
    );

for (const empty of [null, '', '   ']) {
    assert.equal(render(empty), '');
}
const complete = render('<p>Product details</p><ul><li>Feature</li></ul>');
assert.match(complete, /<p>Product details<\/p>/);
assert.match(complete, /<ul><li>Feature<\/li><\/ul>/);
assert.doesNotMatch(
    complete,
    /Product Line|Style Name|Weight|Width|Length|Height/,
);
console.log('Product description checks passed.');
