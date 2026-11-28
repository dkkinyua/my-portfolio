import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { JellyfishSpinner } from 'react-spinners-kit';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ShareButtons from '@/components/ShareButtons';
import { fetchPostBySlug } from '@/lib/blog';

const DEFAULT_TITLE = 'Denzel Kanyeki Kinyua';

function BlogPostScreen() {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    const [status, setStatus] = useState('loading'); // loading | ready | notfound | error

    useEffect(() => {
        let cancelled = false;
        setStatus('loading');
        fetchPostBySlug(slug)
            .then((data) => {
                if (cancelled) return;
                if (!data) return setStatus('notfound');
                setPost(data);
                setStatus('ready');
            })
            .catch((err) => {
                console.error(err);
                if (!cancelled) setStatus('error');
            });
        return () => { cancelled = true; };
    }, [slug]);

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

            <h1 className='mb-3 text-[2.5rem] font-bold leading-tight tracking-tight lg:text-5xl'>{post.title}</h1>
            <div className='mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.875rem] text-muted-foreground'>
                <span>{published}</span>
                {post.reading_time_minutes ? <span>· {post.reading_time_minutes} min read</span> : null}
                {(post.tags || []).map((tag) => (
                    <Badge key={tag} variant='secondary' className='font-normal'>#{tag}</Badge>
                ))}
            </div>
            <div className='mb-8'>
                <ShareButtons post={post} />
            </div>

            <div className='blog-content' dangerouslySetInnerHTML={{ __html: post.body_html }} />

            <div className='mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6'>
                <ShareButtons post={post} />
                <Button asChild variant='outline' size='sm'>
                    <a href={post.url} target='_blank' rel='noopener noreferrer'>
                        <i className='fa-brands fa-dev'></i> Comment on dev.to
                    </a>
                </Button>
            </div>
        </article>
    );
}

export default BlogPostScreen;
