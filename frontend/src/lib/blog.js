export const DEVTO_USERNAME = 'dkkinyua';
export const SITE_URL = 'https://denzel-kinyua.vercel.app';

// "My Post: Kafka & Spark!" -> "my-post-kafka-spark"
export function slugify(title = '') {
    return title
        .toString()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export const blogPath = (post) => `/blogs/${slugify(post.title)}`;
export const blogShareUrl = (post) => `${SITE_URL}${blogPath(post)}`;

export async function fetchPosts() {
    const res = await fetch(`https://dev.to/api/articles?username=${DEVTO_USERNAME}&per_page=1000`);
    if (!res.ok) throw new Error(`dev.to responded ${res.status}`);
    return res.json();
}

// dev.to slugs are fixed at publish time ("my-title-1iji"); strip the random suffix.
const baseDevtoSlug = (p) => (p.slug || '').replace(/-[a-z0-9]{4,5}$/, '');

const words = (s) => new Set(s.split('-').filter((w) => w.length > 1));

// Share links are built from the *current* title, so they change when a title is edited.
// Older links (made from a previous title) still have to resolve, so we try, in order:
// the current title, dev.to's own slug, dev.to's slug without its suffix (= the title at
// publish time), and finally the post whose title shares the most words with the link.
export function findPostBySlug(posts, slug) {
    const target = slugify(decodeURIComponent(slug || ''));
    if (!target) return null;

    const exact =
        posts.find((p) => slugify(p.title) === target) ||
        posts.find((p) => p.slug === target) ||
        posts.find((p) => baseDevtoSlug(p) === target);
    if (exact) return exact;

    const wanted = words(target);
    let best = null;
    let bestScore = 0;
    for (const p of posts) {
        const have = new Set([...words(slugify(p.title)), ...words(baseDevtoSlug(p))]);
        const shared = [...wanted].filter((w) => have.has(w)).length;
        const score = shared / Math.max(wanted.size, 1);
        if (score > bestScore) {
            best = p;
            bestScore = score;
        }
    }
    return bestScore >= 0.6 ? best : null;
}

// Resolve a site slug to the full dev.to article (including body_html).
// Also returns the post list so links between posts can point back to the site.
export async function fetchPostBySlug(slug) {
    const posts = await fetchPosts();
    const match = findPostBySlug(posts, slug);
    if (!match) return { post: null, posts };
    const res = await fetch(`https://dev.to/api/articles/${match.id}`);
    if (!res.ok) throw new Error(`dev.to responded ${res.status}`);
    return { post: await res.json(), posts };
}

// Comment threads are public and CORS-enabled; posting needs a dev.to account, so that happens on dev.to.
export async function fetchComments(articleId) {
    const res = await fetch(`https://dev.to/api/comments?a_id=${articleId}`);
    if (!res.ok) throw new Error(`dev.to responded ${res.status}`);
    return res.json();
}

export async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
}
