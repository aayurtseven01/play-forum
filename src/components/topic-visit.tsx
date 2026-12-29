'use client';

import { useEffect, useRef } from 'react';
import { visitTopicAction } from '@/lib/actions';

export default function TopicVisit({id}:{id:string}) {
  const last = useRef('');
  useEffect(()=>{
    if(last.current === id) return;
    last.current=id;
    const key='play-view:'+id;
    try {
      if(Date.now()-Number(sessionStorage.getItem(key))<300000) return;
      sessionStorage.setItem(key,String(Date.now()));
    } catch {}
    void visitTopicAction(id).catch(()=>{try {sessionStorage.removeItem(key);} catch {}});
  },[id]);
  return null;
}
