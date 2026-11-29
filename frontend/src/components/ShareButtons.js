import React from 'react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { blogShareUrl, copyToClipboard } from '@/lib/blog';
import { cn } from '@/lib/utils';

// The site link is built from the post's *current* title every time, so it follows renames.
function ShareButtons({ post, size = 'sm', compact = false, className }) {
    const siteUrl = blogShareUrl(post);

    const copy = async (url, label) => {
        try {
            await copyToClipboard(url);
            toast.success(`${label} link copied`);
        } catch {
            toast.error('Could not copy link');
        }
    };

    const share = async () => {
        if (navigator.share) {
            try {
                await navigator.share({ title: post.title, text: post.description, url: siteUrl });
            } catch {
                // user dismissed the share sheet
            }
        } else {
            copy(siteUrl, 'Site');
        }
    };

    const actions = [
        { key: 'share', icon: 'fa-solid fa-share-nodes', label: 'Share', title: `Share ${siteUrl}`, onClick: share },
        { key: 'site', icon: 'fa-solid fa-link', label: 'Copy link', title: `Copy ${siteUrl}`, onClick: () => copy(siteUrl, 'Site') },
        { key: 'devto', icon: 'fa-brands fa-dev', label: 'Copy dev.to link', title: `Copy ${post.url}`, onClick: () => copy(post.url, 'dev.to') },
    ];

    if (compact) {
        return (
            <div className={cn('flex items-center gap-0.5', className)}>
                {actions.map((a) => (
                    <Button
                        key={a.key}
                        variant='ghost'
                        size='icon'
                        className='h-8 w-8 text-muted-foreground hover:text-foreground'
                        onClick={a.onClick}
                        title={a.title}
                        aria-label={a.label}
                    >
                        <i className={a.icon}></i>
                    </Button>
                ))}
            </div>
        );
    }

    return (
        <div className={cn('flex flex-wrap gap-2', className)}>
            {actions.map((a) => (
                <Button key={a.key} variant='outline' size={size} onClick={a.onClick} title={a.title}>
                    <i className={a.icon}></i> {a.label}
                </Button>
            ))}
        </div>
    );
}

export default ShareButtons;
