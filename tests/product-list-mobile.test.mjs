import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(
    new URL(
        '../resources/js/pages/customer/products/list-product.tsx',
        import.meta.url,
    ),
    'utf8',
);
const css = readFileSync(
    new URL('../resources/css/app.css', import.meta.url),
    'utf8',
);

assert.match(page, /<Dialog\.Trigger className="shop-filter-trigger"/);
assert.match(page, /<Dialog\.Title>Filter<\/Dialog\.Title>/);
assert.deepEqual(
    [...page.matchAll(/<legend>([^<]+)<\/legend>/g)].map(([, label]) => label),
    ['Cari', 'Ketersediaan', 'Urutkan', 'Kategori', 'Harga'],
);
assert.match(page, /<legend>Urutkan<\/legend>\s*<select\b/);
assert.match(page, /<legend>Kategori<\/legend>\s*<nav\b/);
assert.doesNotMatch(page, /className="shop-sort"/);
assert.match(page, /<Pagination\b/);
assert.doesNotMatch(page, /InfiniteScroll/);
assert.match(
    css,
    /\.shop-product-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
);
assert.match(
    css,
    /@media \(min-width: 640px\)\s*\{\s*\.shop-product-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/,
);
assert.match(
    css,
    /\.shop-product-media\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1\.22/,
);
assert.match(css, /\.shop-catalog-sidebar\s*\{\s*display:\s*none/);

console.log('Catalog mobile layout checks passed.');
