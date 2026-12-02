import { personal } from './content.js';

/**
 * Pure-CSS 3D MacBook
 *
 * Builds the DOM for a CSS-only laptop with real thickness: a lid (front
 * bezel + screen, aluminium back, top edge) hinged onto a base (keyboard
 * deck, trackpad, front/side edges, bottom plate). All visuals live in
 * style.css under the `.mb*` classes.
 *
 * Transform layers (each owned by exactly one animator, so they never fight):
 *   .mb          — CSS only (perspective + responsive scale)
 *   .mb__float   — idle bob (GSAP, animations.js)
 *   .mb__tilt    — mouse parallax (GSAP, animations.js)
 *   .mb__inner   — scroll-driven rotation (GSAP, animations.js)
 *   .mb__lid     — open/close angle (GSAP, animations.js)
 */

// Keyboard layout: each row is a list of relative key widths.
const KEY_ROWS = [
    { fn: true, keys: Array(14).fill(1) },
    { keys: [...Array(13).fill(1), 1.5] },
    { keys: [1.5, ...Array(13).fill(1)] },
    { keys: [1.8, ...Array(11).fill(1), 1.8] },
    { keys: [2.3, ...Array(10).fill(1), 2.3] },
    { keys: [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1] },
];

const CODE_LINES = [
    [['kw', 'const '], ['var', 'developer'], ['op', ' = {']],
    [['ind', ''], ['prop', 'name'], ['op', ': '], ['str', `'${personal.name}'`], ['op', ',']],
    [['ind', ''], ['prop', 'role'], ['op', ': '], ['str', `'${personal.roles[0]}'`], ['op', ',']],
    [['ind', ''], ['prop', 'stack'], ['op', ': ['], ['str', "'React'"], ['op', ', '], ['str', "'Three.js'"], ['op', ', '], ['str', "'GSAP'"], ['op', '],']],
    [['ind', ''], ['prop', 'location'], ['op', ': '], ['str', `'${personal.location.split(',')[0]}'`], ['op', ',']],
    [['ind', ''], ['prop', 'available'], ['op', ': '], ['kw', 'true'], ['op', ',']],
    [['op', '};']],
    [],
    [['fn', 'build'], ['op', '('], ['var', 'developer'], ['op', ').'], ['fn', 'then'], ['op', '('], ['var', 'ship'], ['op', ');']],
];

/**
 * Creates the MacBook element. Mount it inside a positioned container.
 * @returns {HTMLDivElement}
 */
export function createMacbook() {
    const container = el('div', 'mb');
    const float = el('div', 'mb__float');
    const tilt = el('div', 'mb__tilt');
    const inner = el('div', 'mb__inner');

    // ---- Lid ----
    const lid = el('div', 'mb__lid');

    const lidFront = el('div', 'mb__lid-front');
    lidFront.appendChild(el('div', 'mb__notch'));
    const display = el('div', 'mb__display');
    display.appendChild(buildScreen());
    display.appendChild(el('div', 'mb__glare'));
    lidFront.appendChild(display);

    const lidBack = el('div', 'mb__lid-back');
    const logo = el('div', 'mb__logo');
    logo.textContent = personal.name.charAt(0);
    lidBack.appendChild(logo);

    lid.append(lidFront, lidBack, el('div', 'mb__lid-edge'));

    // ---- Base ----
    const base = el('div', 'mb__base');
    const deck = el('div', 'mb__deck');
    deck.appendChild(el('div', 'mb__speaker mb__speaker--l'));
    deck.appendChild(el('div', 'mb__speaker mb__speaker--r'));
    deck.appendChild(buildKeyboard());
    deck.appendChild(el('div', 'mb__trackpad'));

    base.append(
        deck,
        el('div', 'mb__edge mb__edge--front'),
        el('div', 'mb__edge mb__edge--left'),
        el('div', 'mb__edge mb__edge--right'),
        el('div', 'mb__bottom'),
    );

    inner.append(base, lid);
    tilt.appendChild(inner);
    float.appendChild(tilt);
    container.append(el('div', 'mb__shadow'), float);

    startTyping(container);

    return container;
}

function buildScreen() {
    const screen = el('div', 'mb__ui');

    const bar = el('div', 'mb__ui-bar');
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c) => {
        const dot = el('span', 'mb__ui-dot');
        dot.style.background = c;
        bar.appendChild(dot);
    });
    const tab = el('span', 'mb__ui-tab');
    tab.textContent = 'portfolio.js';
    bar.appendChild(tab);
    screen.appendChild(bar);

    const code = el('div', 'mb__code');
    CODE_LINES.forEach((tokens, i) => {
        const line = el('div', 'mb__line');
        line.style.setProperty('--i', i);
        const num = el('span', 'mb__ln');
        num.textContent = i + 1;
        line.appendChild(num);
        const text = el('span', 'mb__line-text');
        tokens.forEach(([type, value]) => {
            const tok = el('span', `tk-${type}`);
            tok.textContent = type === 'ind' ? '  ' : value;
            text.appendChild(tok);
        });
        line.appendChild(text);
        code.appendChild(line);
    });
    code.lastChild.appendChild(el('span', 'mb__caret'));
    screen.appendChild(code);

    return screen;
}

function buildKeyboard() {
    const keyboard = el('div', 'mb__keyboard');
    KEY_ROWS.forEach((row) => {
        const rowEl = el('div', `mb__row${row.fn ? ' mb__row--fn' : ''}`);
        row.keys.forEach((w) => {
            const key = el('div', 'mb__key');
            key.style.flexGrow = w;
            rowEl.appendChild(key);
        });
        keyboard.appendChild(rowEl);
    });
    return keyboard;
}

/** Randomly "presses" keys so the keyboard looks like someone is typing. */
function startTyping(container) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const keys = container.querySelectorAll('.mb__row:not(.mb__row--fn) .mb__key');
    const tick = () => {
        if (!document.hidden && container.isConnected) {
            const key = keys[Math.floor(Math.random() * keys.length)];
            key.classList.add('is-pressed');
            setTimeout(() => key.classList.remove('is-pressed'), 140);
        }
        setTimeout(tick, 90 + Math.random() * 160);
    };
    tick();
}

function el(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
}
