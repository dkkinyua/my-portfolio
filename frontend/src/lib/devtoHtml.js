import { DEVTO_USERNAME, slugify } from '@/lib/blog';

const DEVTO = 'https://dev.to';

const LANG_LABELS = {
    plaintext: 'text',
    shell: 'shell',
    bash: 'bash',
    sh: 'shell',
    docker: 'dockerfile',
    js: 'javascript',
    ts: 'typescript',
    py: 'python',
};

const escapeHtml = (s = '') =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Links to my other dev.to posts open the on-site version instead.
function internalPath(href, slugMap) {
    try {
        const url = new URL(href, DEVTO);
        if (url.hostname !== 'dev.to') return null;
        const [user, devSlug] = url.pathname.split('/').filter(Boolean);
        if (user !== DEVTO_USERNAME || !devSlug) return null;
        const site = slugMap[devSlug];
        return site ? `/blogs/${site}${url.hash}` : null;
    } catch {
        return null;
    }
}

function embeddedCard(el, slugMap) {
    const titleLink = el.querySelector('.crayons-story__title a');
    if (!titleLink) return null;
    const href = titleLink.getAttribute('href');
    const title = titleLink.textContent.trim();
    const author = el.querySelector('.crayons-story__secondary')?.textContent.trim();
    const date = el.querySelector('time')?.textContent.trim();
    const avatar = el.querySelector('.crayons-avatar__image')?.getAttribute('src');
    const tags = [...el.querySelectorAll('.crayons-tag')].map((t) => t.textContent.replace('#', '').trim());
    const internal = internalPath(href, slugMap);

    const card = el.ownerDocument.createElement('a');
    card.className = 'devto-embed';
    // setAttribute, not .href: the property would resolve the path against the parser's base URL.
    card.setAttribute('href', internal || href);
    if (!internal) {
        card.setAttribute('target', '_blank');
        card.setAttribute('rel', 'noopener noreferrer');
    }
    card.innerHTML = `
        ${avatar ? `<img class="devto-embed__avatar" src="${escapeHtml(avatar)}" alt="" loading="lazy">` : ''}
        <span class="devto-embed__body">
            <span class="devto-embed__meta">${escapeHtml([author, date].filter(Boolean).join(' · '))}</span>
            <span class="devto-embed__title">${escapeHtml(title)}</span>
            ${tags.length ? `<span class="devto-embed__tags">${tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}</span>` : ''}
        </span>`;
    return card;
}

/**
 * Turns dev.to's article body_html into markup for the site:
 * removes dev.to-only widgets, adds a language label + copy button to code blocks,
 * simplifies embedded post cards, and fixes relative / cross-post links.
 */
export function transformDevtoHtml(html, posts = []) {
    if (!html || typeof DOMParser === 'undefined') return html || '';
    const slugMap = Object.fromEntries(posts.map((p) => [p.slug, slugify(p.title)]));
    const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
    const root = doc.getElementById('root');

    root.querySelectorAll('.highlight__panel, script, style').forEach((n) => n.remove());

    // Embedded post cards ({% link %} / {% embed %})
    root.querySelectorAll('.ltag__link--embedded').forEach((el) => {
        const card = embeddedCard(el, slugMap);
        if (card) el.replaceWith(card);
        else el.remove();
    });

    // Code blocks
    root.querySelectorAll('div.highlight').forEach((block) => {
        // dev.to puts the language on the inner <pre class="highlight python">
        const classes = [...block.classList, ...(block.querySelector('pre')?.classList || [])];
        const langClass = classes.find((c) => !['highlight', 'js-code-highlight', 'code-block'].includes(c));
        const lang = LANG_LABELS[langClass] || langClass || '';
        const header = doc.createElement('div');
        header.className = 'code-block__header';
        header.innerHTML = `<span class="code-block__lang">${escapeHtml(lang)}</span>
            <button type="button" class="code-block__copy" data-copy-code aria-label="Copy code">
                <i class="fa-regular fa-copy"></i><span>Copy</span>
            </button>`;
        block.classList.add('code-block');
        block.prepend(header);
    });

    // Links
    root.querySelectorAll('a[href]').forEach((a) => {
        const href = a.getAttribute('href');
        // Anchors, in-page links and the embed cards built above are already final.
        if (a.classList.contains('anchor') || a.classList.contains('devto-embed') || href.startsWith('#')) return;
        const internal = internalPath(href, slugMap);
        if (internal) {
            a.setAttribute('href', internal);
            return;
        }
        if (href.startsWith('/')) a.setAttribute('href', DEVTO + href);
        if (!a.classList.contains('article-body-image-wrapper')) {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // Wide tables scroll inside their wrapper, not the page
    root.querySelectorAll('table').forEach((table) => {
        if (table.parentElement?.classList.contains('table-wrapper-paragraph')) return;
        const wrap = doc.createElement('div');
        wrap.className = 'table-wrapper-paragraph';
        table.replaceWith(wrap);
        wrap.appendChild(table);
    });

    // Give headings ids so #links work
    root.querySelectorAll('h2, h3, h4').forEach((h) => {
        if (h.id) return;
        const anchor = h.querySelector('a[name]');
        h.id = anchor?.getAttribute('name') || slugify(h.textContent);
    });

    return root.innerHTML;
}
