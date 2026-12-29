'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { deleteCategoryAction, deletePostAction, deleteTopicAction } from '@/lib/actions';

type Props = {
  topicId?: string;
  postId?: string;
  categoryId?: string;
  label?: string;
  disabled?: boolean;
  inPanel?: boolean;
};

export default function DeleteButtons({topicId,postId,categoryId,label,disabled,inPanel}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed,setFailed] = useState(false);
  const router = useRouter();
  const [pending,start] = useTransition();
  const subject = categoryId ? 'Kategori' : postId ? 'Yanıt' : 'Konu ve tüm yanıtları';

  function remove() {
    start(async () => {
      try {
        const fd = new FormData();
        if (categoryId) fd.set('category_id',categoryId);
        const result = categoryId ? await deleteCategoryAction(fd)
          : !topicId ? {ok:false}
          : postId ? await deletePostAction(postId,topicId)
          : await deleteTopicAction(topicId);
        if (!result.ok) { setFailed(true); return; }
        dialog.current?.close();
        if (!inPanel && !postId) router.replace('/');
        else router.refresh();
      } catch { setFailed(true); }
    });
  }

  return <>
    <button type="button" className="btn btn-sm btn-danger" disabled={disabled}
      onClick={()=>{setFailed(false); dialog.current?.showModal();}}>Sil</button>
    <dialog ref={dialog} aria-label={subject+' silinsin mi?'} className="delete-dialog"
      onCancel={e=>{if(pending)e.preventDefault();}}>
      <h3>{subject} silinsin mi?</h3>
      {label && <p>{label}</p>}
      <p>Bu işlem geri alınamaz.</p>
      {failed && <p role="alert">Silinemedi. Sayfayı yenileyip tekrar dene.</p>}
      <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
        <button type="button" className="btn" disabled={pending} onClick={()=>dialog.current?.close()}>Vazgeç</button>
        <button type="button" className="btn btn-danger" disabled={pending} onClick={remove}>
          {pending?'Siliniyor…':'Kalıcı olarak sil'}
        </button>
      </div>
    </dialog>
  </>;
}
