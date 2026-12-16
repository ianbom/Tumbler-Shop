import assert from 'node:assert/strict';
import {
    products,
    productStatus,
} from '../resources/js/data/admin/products.ts';

assert.equal(new Set(products.map((p) => p.sku)).size, products.length);
assert.ok(products.every((p) => p.sku && Number.isFinite(p.created)));
assert.equal(productStatus({ stock: 0 }), 'Out of Stock');
assert.equal(productStatus({ stock: 1 }), 'Low Stock');
assert.equal(productStatus({ stock: 5 }), 'Low Stock');
assert.equal(productStatus({ stock: 6 }), 'In Stock');
assert.equal(productStatus({ stock: 5, publication: 'Archived' }), 'Archived');
