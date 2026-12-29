'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deletePostAction, deleteTopicAction } from '@/lib/actions';

export default function DeleteButtons({
  topicId,
  postId
}: {
  topicId?: string;
  postId?: string;
}) {
  const [failed,setFailed] = useState(false);
  const router = useRouter();
  const [pending, start] = useTransition();

  function removeTopic() {
    if (!topicId) return;
    if (!confirm('Bu konu ve tüm cevapları silinsin mi?')) return;
    start(async () => {
      if (!(await deleteTopicAction(topicId)).ok) { setFailed(true); return; }
      router.push('/');
      router.refresh();
    });
  }

  function removePost() {
    if (!postId || !topicId) return;
    if (!confirm('Bu cevap silinsin mi?')) return;
    start(async () => {
      if (!(await deletePostAction(postId, topicId)).ok) { setFailed(true); return; }
      router.refresh();
    });
  }

  return (
    <>{failed && <span role="alert">Silme işlemi başarısız.</span>}
    <button
      type="button"
      className="btn btn-sm btn-danger"
      disabled={pending}
      onClick={postId ? removePost : removeTopic}
    >
      Sil
    </button></>
  );
}
