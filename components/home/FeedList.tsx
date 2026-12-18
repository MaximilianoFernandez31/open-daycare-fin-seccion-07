'use client';

import { useSyncExternalStore } from 'react';
import {
  getPostsSnapshot,
  getServerPostsSnapshot,
  subscribePosts,
} from '@/app/_data/posts-store';
import { PostCard } from '@/components/home/PostCard';

export function FeedList() {
  const posts = useSyncExternalStore(
    subscribePosts,
    getPostsSnapshot,
    getServerPostsSnapshot
  );

  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
