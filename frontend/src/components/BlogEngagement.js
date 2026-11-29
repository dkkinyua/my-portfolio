import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { fetchComments } from '@/lib/blog';

const DEVTO = 'https://dev.to';

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

// Likes and comments live on dev.to. Anyone can read them, but adding one needs a
// dev.to account, so the action buttons open the post on dev.to, where it counts
// toward the same totals shown here.
export function EngagementBar({ post, commentCount, className = '' }) {
    const likes = post.public_reactions_count ?? post.positive_reactions_count ?? 0;
    const comments = commentCount ?? post.comments_count ?? 0;
    return (
        <div className={`flex flex-wrap items-center justify-between gap-3 border-y py-3 ${className}`}>
            <div className='flex items-center gap-5 font-mono text-[0.875rem] text-muted-foreground'>
                <span className='inline-flex items-center gap-1.5' title='Reactions on dev.to'>
                    <Heart className='size-4' /> {likes}
                </span>
                <a href='#comments' className='inline-flex items-center gap-1.5 hover:text-foreground' title='Comments'>
                    <MessageCircle className='size-4' /> {comments}
                </a>
            </div>
            <div className='flex flex-wrap gap-2'>
                <Button asChild variant='outline' size='sm'>
                    <a href={post.url} target='_blank' rel='noopener noreferrer'>
                        <Heart /> Like on dev.to
                    </a>
                </Button>
                <Button asChild variant='outline' size='sm'>
                    <a href={`${post.url}#comments`} target='_blank' rel='noopener noreferrer'>
                        <MessageCircle /> Comment
                    </a>
                </Button>
            </div>
        </div>
    );
}

function Comment({ comment, depth = 0 }) {
    const { user } = comment;
    return (
        <li className={depth ? 'mt-4 border-l pl-4 sm:pl-6' : 'mt-6'}>
            <div className='flex items-center gap-3'>
                {user?.profile_image_90 ? (
                    <img src={user.profile_image_90} alt='' className='h-8 w-8 rounded-full object-cover' loading='lazy' />
                ) : (
                    <span className='h-8 w-8 rounded-full bg-muted' />
                )}
                <div className='leading-tight'>
                    <a
                        href={`${DEVTO}/${user?.username}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-sm font-semibold hover:underline'
                    >
                        {user?.name || user?.username}
                    </a>
                    <a
                        href={`${DEVTO}/${user?.username}/comment/${comment.id_code}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='block font-mono text-xs text-muted-foreground hover:underline'
                    >
                        {formatDate(comment.created_at)}
                    </a>
                </div>
            </div>
            <div
                className='blog-comment mt-2 text-[1rem] leading-relaxed'
                dangerouslySetInnerHTML={{ __html: comment.body_html }}
            />
            {comment.children?.length > 0 && (
                <ul>
                    {comment.children.map((child) => (
                        <Comment key={child.id_code} comment={child} depth={depth + 1} />
                    ))}
                </ul>
            )}
        </li>
    );
}

const countAll = (list) => list.reduce((n, c) => n + 1 + countAll(c.children || []), 0);

export function CommentsSection({ post, onCount }) {
    const [comments, setComments] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setComments(null);
        setError(false);
        fetchComments(post.id)
            .then((data) => {
                if (cancelled) return;
                setComments(data);
                onCount?.(countAll(data));
            })
            .catch(() => !cancelled && setError(true));
        return () => { cancelled = true; };
    }, [post.id, onCount]);

    return (
        <section id='comments' className='scroll-mt-24'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
                <h2 className='text-[1.75rem] font-semibold tracking-tight'>
                    Comments{comments ? ` (${countAll(comments)})` : ''}
                </h2>
                <Button asChild size='sm'>
                    <a href={`${post.url}#comments`} target='_blank' rel='noopener noreferrer'>
                        <i className='fa-brands fa-dev'></i> Join the discussion
                    </a>
                </Button>
            </div>
            <p className='mt-1 text-sm text-muted-foreground'>
                Comments and likes are shared with dev.to: anything posted there shows up here too.
            </p>

            {error && <p className='mt-6 text-sm text-muted-foreground'>Couldn't load comments right now.</p>}
            {!error && comments === null && <p className='mt-6 font-mono text-sm text-muted-foreground'>Loading comments…</p>}
            {comments?.length === 0 && (
                <p className='mt-6 text-muted-foreground'>No comments yet. Be the first to start the conversation on dev.to.</p>
            )}
            {comments?.length > 0 && (
                <ul>
                    {comments.map((c) => (
                        <Comment key={c.id_code} comment={c} />
                    ))}
                </ul>
            )}
        </section>
    );
}
