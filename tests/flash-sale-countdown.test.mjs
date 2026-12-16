import assert from 'node:assert/strict';
import test from 'node:test';
import { flashSaleCountdown } from '../resources/js/lib/flash-sale.ts';

test('counts down to midnight WIB regardless of local time zone or skipped ticks', () => {
    for (const [instant, expected] of [
        ['2026-12-16T16:59:59.999Z', '00:00:01'],
        ['2026-12-16T17:00:00Z', '24:00:00'],
        ['2026-12-17T00:00:01+07:00', '23:59:59'],
        ['2026-12-17T12:00:00+07:00', '12:00:00'],
        ['2026-12-17T12:00:00-05:00', '24:00:00'],
    ]) {
        assert.equal(flashSaleCountdown(Date.parse(instant)).join(':'), expected);
    }
});
