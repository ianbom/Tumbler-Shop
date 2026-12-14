import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import React from 'react';
import ts from 'typescript';

const source = ts.createSourceFile(
    'welcome.tsx',
    readFileSync(
        new URL('../resources/js/pages/welcome.tsx', import.meta.url),
        'utf8',
    ),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
);
const heroSource = source.statements
    .filter((node) =>
        ['defaultBanner', 'extraHeroPhotos', 'function Hero'].some((name) =>
            node
                .getText(source)
                .startsWith(name === 'function Hero' ? name : 'const ' + name),
        ),
    )
    .map((node) => node.getText(source))
    .join('\n');
const { outputText } = ts.transpileModule(heroSource, {
    compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
});

function renderHero(banners, index = 0, reducedMotion = false) {
    let stateCalls = 0;
    let nextIndex = index;
    let tick;
    const Hero = runInNewContext(outputText + '\nHero;', {
        React,
        useState: (initial) =>
            ++stateCalls === 1
                ? [
                      index,
                      (update) => {
                          nextIndex = update(index);
                      },
                  ]
                : [initial, () => {}],
        useEffect: (effect) => effect(),
        window: {
            matchMedia: () => ({ matches: reducedMotion }),
            setInterval: (handler, duration) => {
                assert.equal(duration, 5000);
                tick = handler;
            },
        },
        HomeLink: 'a',
        Link: 'a',
        MessageCircle: 'svg',
        ChevronLeft: 'svg',
        ChevronRight: 'svg',
        Pause: 'svg',
        Play: 'svg',
        list: { url: () => '/list' },
    });
    const result = Hero({
        banners,
        contactHref: '/contact',
        filters: { sizes: [], colors: [] },
    });
    const media = result.props.children[1];
    const photo =
        media.props.children[0].props.children.props.children[1].props.src;
    const controls = media.props.children[1].props.children;
    return { photo, controls, tick, nextIndex: () => nextIndex };
}

const primary = {
    title: 'Banner utama',
    image_desktop_url: '/img/tumbler/hero.webp',
};
for (const banners of [[], [null, primary]]) {
    const initial = renderHero(banners);
    initial.tick();
    assert.equal(initial.nextIndex(), 1);
    initial.controls[0].props.onClick();
    assert.equal(initial.nextIndex(), 2);
    const images = [0, 1, 2].map((index) => renderHero(banners, index).photo);
    assert.equal(new Set(images).size, 3);
    for (const url of images) {
        assert.ok(existsSync(new URL('../public' + url, import.meta.url)));
    }
}

const managed = [
    primary,
    { title: 'Banner kedua', image_mobile_url: '/img/tumbler/site/about.webp' },
];
assert.equal(renderHero(managed, 1).photo, managed[1].image_mobile_url);
assert.equal(renderHero(managed, 2).photo, primary.image_desktop_url);
assert.equal(renderHero(managed, 0, true).tick, undefined);
