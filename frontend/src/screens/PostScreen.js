import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { JellyfishSpinner } from 'react-spinners-kit';
import { Heart, MessageCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import ShareButtons from '@/components/ShareButtons';
import { DEVTO_USERNAME, blogPath, fetchPosts } from '@/lib/blog';
import { cn } from '@/lib/utils';

const tagsOf = (post) => (Array.isArray(post.tag_list) ? post.tag_list : post.tags?.split(', ') || []);

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function Byline({ post }) {
    return (
        <div className='flex items-center gap-2 text-sm'>
            {post.user?.profile_image_90 && (
                <img src={post.user.profile_image_90} alt='' className='h-6 w-6 rounded-full object-cover' />
            )}
            <span className='font-medium'>{post.user?.name}</span>
            <span className='font-mono text-[0.8rem] text-muted-foreground'>· {formatDate(post.published_at)}</span>
        </div>
    );
}

function Stats({ post }) {
    return (
        <div className='flex items-center gap-4 font-mono text-[0.8rem] text-muted-foreground'>
            <span>{post.reading_time_minutes} min read</span>
            <span className='inline-flex items-center gap-1' title='Reactions'>
                <Heart className='size-3.5' /> {post.public_reactions_count}
            </span>
            <span className='inline-flex items-center gap-1' title='Comments'>
                <MessageCircle className='size-3.5' /> {post.comments_count}
            </span>
        </div>
    );
}

// Featured: the newest post, large, Medium-style.
function FeaturedPost({ post }) {
    return (
        <article className='group grid gap-6 border-b pb-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-10'>
            {post.cover_image && (
                <Link to={blogPath(post)} className='block overflow-hidden rounded-lg'>
                    <img
                        src={post.cover_image}
                        alt=''
                        className='aspect-[2/1] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]'
                    />
                </Link>
            )}
            <div className='space-y-3'>
                <p className='font-mono text-[0.8rem] uppercase tracking-wider text-muted-foreground'>Latest</p>
                <Byline post={post} />
                <Link to={blogPath(post)} className='block'>
                    <h2 className='text-[1.75rem] font-bold leading-tight tracking-tight group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-[2.25rem]'>
                        {post.title}
                    </h2>
                    <p className='mt-2 line-clamp-3 text-[1.125rem] leading-relaxed text-muted-foreground'>{post.description}</p>
                </Link>
                <div className='flex flex-wrap items-center justify-between gap-2 pt-1'>
                    <Stats post={post} />
                    <ShareButtons post={post} compact />
                </div>
            </div>
        </article>
    );
}

function PostRow({ post }) {
    return (
        <article className='group border-b py-8'>
            <Byline post={post} />
            <div className='mt-3 flex gap-6 sm:gap-10'>
                <Link to={blogPath(post)} className='min-w-0 flex-1'>
                    <h2 className='text-[1.25rem] font-bold leading-snug tracking-tight group-hover:underline group-hover:underline-offset-4 sm:text-[1.5rem]'>
                        {post.title}
                    </h2>
                    <p className='mt-1.5 line-clamp-2 text-[1rem] leading-relaxed text-muted-foreground sm:text-[1.0625rem]'>
                        {post.description}
                    </p>
                </Link>
                {post.cover_image && (
                    <Link to={blogPath(post)} className='shrink-0'>
                        <img
                            src={post.cover_image}
                            alt=''
                            loading='lazy'
                            className='aspect-[4/3] w-24 rounded object-cover sm:w-40'
                        />
                    </Link>
                )}
            </div>
            <div className='mt-4 flex flex-wrap items-center justify-between gap-3'>
                <div className='flex flex-wrap items-center gap-3'>
                    {tagsOf(post).slice(0, 2).map((tag) => (
                        <span key={tag} className='rounded-full bg-muted px-2.5 py-0.5 font-mono text-[0.8rem] font-medium'>
                            {tag}
                        </span>
                    ))}
                    <Stats post={post} />
                </div>
                <div className='flex items-center gap-1'>
                    <ShareButtons post={post} compact />
                    <Button asChild variant='ghost' size='sm' className='text-muted-foreground hover:text-foreground'>
                        <a href={post.url} target='_blank' rel='noopener noreferrer' title='Read on dev.to'>
                            <i className='fa-brands fa-dev'></i> dev.to
                        </a>
                    </Button>
                </div>
            </div>
        </article>
    );
}

function Sidebar({ posts, tags, activeTag, setActiveTag }) {
    const author = posts[0]?.user;
    const popular = [...posts].sort((a, b) => b.public_reactions_count - a.public_reactions_count).slice(0, 4);

    return (
        <aside className='space-y-10 lg:sticky lg:top-24'>
            {author && (
                <section className='space-y-3'>
                    {author.profile_image_90 && (
                        <img src={author.profile_image_90} alt='' className='h-16 w-16 rounded-full object-cover' />
                    )}
                    <div>
                        <p className='text-lg font-semibold'>{author.name}</p>
                        <p className='font-mono text-[0.8rem] text-muted-foreground'>{posts.length} stories</p>
                    </div>
                    <p className='text-[0.95rem] leading-relaxed text-muted-foreground'>
                        Data engineering, pipelines and the tools behind them. Read here, or follow along on dev.to to
                        like, comment and get new posts first.
                    </p>
                    <Button asChild size='sm' className='rounded-full'>
                        <a href={`https://dev.to/${DEVTO_USERNAME}`} target='_blank' rel='noopener noreferrer'>
                            <i className='fa-brands fa-dev'></i> Follow on dev.to
                        </a>
                    </Button>
                </section>
            )}

            <section>
                <h3 className='mb-3 font-mono text-[0.8rem] font-medium uppercase tracking-wider text-muted-foreground'>
                    Topics
                </h3>
                <div className='flex flex-wrap gap-2'>
                    {tags.map(([tag, count]) => (
                        <button
                            key={tag}
                            type='button'
                            onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                            className={cn(
                                'rounded-full px-3 py-1 font-mono text-[0.8rem] font-medium transition-colors',
                                activeTag === tag ? 'bg-foreground text-background' : 'bg-muted hover:bg-accent'
                            )}
                        >
                            {tag} <span className='opacity-60'>{count}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section>
                <h3 className='mb-3 font-mono text-[0.8rem] font-medium uppercase tracking-wider text-muted-foreground'>
                    Most liked
                </h3>
                <ol className='space-y-4'>
                    {popular.map((post, i) => (
                        <li key={post.id} className='flex gap-3'>
                            <span className='font-mono text-xl font-semibold text-muted-foreground/50'>
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <Link to={blogPath(post)} className='group min-w-0'>
                                <p className='line-clamp-2 font-semibold leading-snug group-hover:underline'>{post.title}</p>
                                <p className='mt-1 font-mono text-[0.75rem] text-muted-foreground'>
                                    {formatDate(post.published_at)} · {post.public_reactions_count} likes
                                </p>
                            </Link>
                        </li>
                    ))}
                </ol>
            </section>
        </aside>
    );
}

function PostScreen() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTag, setActiveTag] = useState(null);

    useEffect(() => {
        fetchPosts()
            .then((data) => {
                setPosts(data);
                setLoading(false);
            })
            .catch((error) => {
                toast.error('Failed to load posts, try reloading the page');
                console.error(error);
                setLoading(false);
            });
    }, []);

    const tags = useMemo(() => {
        const counts = {};
        posts.forEach((p) => tagsOf(p).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 14);
    }, [posts]);

    const visible = activeTag ? posts.filter((p) => tagsOf(p).includes(activeTag)) : posts;
    const [featured, ...rest] = visible;

    if (loading) {
        return (
            <div className='flex min-h-[60vh] items-center justify-center'>
                <JellyfishSpinner size={150} color='#4b4c56' loading={loading} />
            </div>
        );
    }

    return (
        <div className='w-full px-4 py-8 sm:px-8 lg:px-12'>
            <Toaster />
            <header className='mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6'>
                <div>
                    <h1 className='text-[2.5rem] font-bold leading-none tracking-tight sm:text-5xl'>Blog</h1>
                    <p className='mt-3 max-w-2xl text-[1.125rem] text-muted-foreground'>
                        Read any post right here, or over on dev.to to react, comment and follow.
                    </p>
                </div>
                <Button asChild variant='outline' size='sm' className='rounded-full'>
                    <a href={`https://dev.to/${DEVTO_USERNAME}`} target='_blank' rel='noopener noreferrer'>
                        <i className='fa-brands fa-dev'></i> Read on dev.to
                    </a>
                </Button>
            </header>

            <div className='grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-16'>
                <div>
                    {activeTag && (
                        <div className='mb-6 flex items-center gap-3 font-mono text-[0.875rem]'>
                            <span className='text-muted-foreground'>Topic:</span>
                            <span className='rounded-full bg-foreground px-3 py-1 text-background'>{activeTag}</span>
                            <button type='button' onClick={() => setActiveTag(null)} className='underline underline-offset-4'>
                                clear
                            </button>
                        </div>
                    )}
                    {featured ? <FeaturedPost post={featured} /> : <p className='text-muted-foreground'>No posts yet.</p>}
                    {rest.map((post) => (
                        <PostRow key={post.id} post={post} />
                    ))}
                </div>
                <div className='lg:border-l lg:pl-10 xl:pl-12'>
                    <Sidebar posts={posts} tags={tags} activeTag={activeTag} setActiveTag={setActiveTag} />
                </div>
            </div>
        </div>
    );
}

export default PostScreen;
