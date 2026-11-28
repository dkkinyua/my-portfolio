import React from 'react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { blogShareUrl, copyToClipboard } from '@/lib/blog';

function ShareButtons({ post, size = 'sm' }) {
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

    return (
        <div className='flex flex-wrap gap-2'>
            <Button variant='outline' size={size} onClick={share} title={siteUrl}>
                <i className='fa-solid fa-share-nodes'></i> Share
            </Button>
            <Button variant='outline' size={size} onClick={() => copy(siteUrl, 'Site')} title={siteUrl}>
                <i className='fa-solid fa-link'></i> Copy link
            </Button>
            <Button variant='outline' size={size} onClick={() => copy(post.url, 'dev.to')} title={post.url}>
                <i className='fa-brands fa-dev'></i> Copy dev.to link
            </Button>
        </div>
    );
}

export default ShareButtons;
