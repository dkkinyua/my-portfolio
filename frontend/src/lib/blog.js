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

// Resolve a site slug to the full dev.to article (including body_html).
export async function fetchPostBySlug(slug) {
    const posts = await fetchPosts();
    const match = posts.find((p) => slugify(p.title) === slug || p.slug === slug);
    if (!match) return null;
    const res = await fetch(`https://dev.to/api/articles/${match.id}`);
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
