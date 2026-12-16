export function flashSaleCountdown(now: number) {
    const wibSeconds = Math.floor(now / 1000) + 7 * 3600;
    const remaining = 86400 - (wibSeconds % 86400);

    return [
        Math.floor(remaining / 3600),
        Math.floor((remaining % 3600) / 60),
        remaining % 60,
    ].map((unit) => String(unit).padStart(2, '0'));
}
