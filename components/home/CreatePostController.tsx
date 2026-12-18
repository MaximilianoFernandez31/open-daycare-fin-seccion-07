'use client';

import { useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getKidsSnapshot,
  getServerKidsSnapshot,
  subscribeKids,
} from '@/app/_data/kids-store';
import {
  addStoredPost,
  buildPost,
  type CreatePostFormValues,
} from '@/app/_data/posts-store';
import { CreatePostModal } from '@/components/home/CreatePostModal';

export function CreatePostController() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOpen = searchParams.get('new-post') === '1';
  const kids = useSyncExternalStore(
    subscribeKids,
    getKidsSnapshot,
    getServerKidsSnapshot
  );

  function closeModal() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('new-post');
    const queryString = params.toString();
    router.replace(queryString ? `/?${queryString}` : '/', { scroll: false });
  }

  function handleSubmit(values: CreatePostFormValues) {
    addStoredPost(buildPost(values, kids));
    closeModal();
  }

  if (!isOpen) return null;

  return (
    <CreatePostModal kids={kids} onClose={closeModal} onSubmit={handleSubmit} />
  );
}
