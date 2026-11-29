import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { JellyfishSpinner } from 'react-spinners-kit';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ShareButtons from '@/components/ShareButtons';
import { EngagementBar, CommentsSection } from '@/components/BlogEngagement';
import { blogPath, copyToClipboard, fetchPostBySlug, slugify } from '@/lib/blog';
import { transformDevtoHtml } from '@/lib/devtoHtml';

const DEFAULT_TITLE = 'Denzel Kanyeki Kinyua';

function BlogPostScreen() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [posts, setPosts] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | ready | notfound | error
    const [commentCount, setCommentCount] = useState(null);
    const postRef = useRef(null);
    postRef.current = post;

    useEffect(() => {
        // Already showing this post (we just swapped the URL to its current title): no refetch.
        if (postRef.current && slugify(postRef.current.title) === slug) return;
        let cancelled = false;
        setStatus('loading');
        setCommentCount(null);
        fetchPostBySlug(slug)
            .then(({ post: data, posts: all }) => {
                if (cancelled) return;
                if (!data) return setStatus('notfound');
                setPost(data);
                setPosts(all);
                window.scrollTo(0, 0);
                setStatus('ready');
                // Old link (made from an earlier title)? Show the URL for the current title.
                if (slugify(data.title) !== slug) navigate(blogPath(data) + window.location.hash, { replace: true });
            })
            .catch((err) => {
                console.error(err);
                if (!cancelled) setStatus('error');
            });
        return () => { cancelled = true; };
    }, [slug, navigate]);

    const bodyHtml = useMemo(() => transformDevtoHtml(post?.body_html, posts), [post, posts]);

    // Event delegation for the injected article HTML: copy buttons + on-site links.
    const onContentClick = useCallback((e) => {
        const copyBtn = e.target.closest('[data-copy-code]');
        if (copyBtn) {
            const code = copyBtn.closest('.code-block')?.querySelector('pre')?.innerText ?? '';
            copyToClipboard(code.replace(/\n$/, ''))
                .then(() => {
                    toast.success('Code copied');
                    const label = copyBtn.querySelector('span');
                    if (label) {
                        label.textContent = 'Copied';
                        setTimeout(() => { label.textContent = 'Copy'; }, 1500);
                    }
                })
                .catch(() => toast.error('Could not copy code'));
            return;
        }
        const link = e.target.closest('a[href^="/"]');
        if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
            e.preventDefault();
            navigate(link.getAttribute('href'));
        }
    }, [navigate]);

    useEffect(() => {
        if (post) document.title = `${post.title} | ${DEFAULT_TITLE}`;
        return () => { document.title = DEFAULT_TITLE; };
    }, [post]);

    if (status === 'loading') {
        return (
            <div className='flex min-h-[60vh] items-center justify-center'>
                <JellyfishSpinner size={150} color='#4b4c56' loading />
            </div>
        );
    }

    if (status !== 'ready') {
        return (
            <div className='mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-4 px-4 text-center'>
                <h1 className='text-2xl font-bold'>
                    {status === 'notfound' ? 'Post not found' : 'Failed to load post'}
                </h1>
                <p className='text-muted-foreground'>
                    {status === 'notfound'
                        ? "That blog post doesn't exist or may have been renamed."
                        : 'Something went wrong, try reloading the page.'}
                </p>
                <Button asChild><Link to='/posts'>Back to Blog</Link></Button>
            </div>
        );
    }

    const published = new Date(post.published_at).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <article className='mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-8 lg:px-12'>
            <Toaster />
            <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
                <Button asChild variant='ghost' size='sm'>
                    <Link to='/posts'><i className='fa-solid fa-arrow-left'></i> All posts</Link>
                </Button>
                <Button asChild variant='outline' size='sm'>
                    <a href={post.url} target='_blank' rel='noopener noreferrer'>
                        <i className='fa-brands fa-dev'></i> Read on dev.to
                    </a>
                </Button>
            </div>

            {post.cover_image && (
                <img src={post.cover_image} alt={post.title} className='mb-6 aspect-video max-h-[32rem] w-full rounded-lg object-cover' />
            )}

            {post.user && (
                <div className='mb-5 flex items-center gap-3'>
                    {post.user.profile_image_90 && (
                        <img src={post.user.profile_image_90} alt='' className='h-10 w-10 rounded-full object-cover' />
                    )}
                    <div className='leading-tight'>
                        <p className='font-semibold'>{post.user.name}</p>
                        <p className='font-mono text-[0.875rem] text-muted-foreground'>
                            Posted on {published}
                            {post.reading_time_minutes ? ` · ${post.reading_time_minutes} min read` : ''}
                        </p>
                    </div>
                </div>
            )}

            <h1 className='mb-3 text-[2.5rem] font-bold leading-tight tracking-tight lg:text-5xl'>{post.title}</h1>
            <div className='mb-4 flex flex-wrap items-center gap-2'>
                {(post.tags || []).map((tag) => (
                    <Badge key={tag} variant='outline' className='border-transparent bg-muted/60 hover:border-border'>
                        <span className='mr-0.5 text-muted-foreground'>#</span>{tag}
                    </Badge>
                ))}
            </div>
            <EngagementBar post={post} commentCount={commentCount} className='mb-4' />
            <div className='mb-8'>
                <ShareButtons post={post} />
            </div>

            <div className='blog-content' onClick={onContentClick} dangerouslySetInnerHTML={{ __html: bodyHtml }} />

            <EngagementBar post={post} commentCount={commentCount} className='mt-12' />
            <div className='mt-4'>
                <ShareButtons post={post} />
            </div>

            <div className='mt-12'>
                <CommentsSection post={post} onCount={setCommentCount} />
            </div>
        </article>
    );
}

export default BlogPostScreen;
