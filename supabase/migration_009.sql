begin;
alter policy "profiles: sahibi günceller" on public.profiles with check (id=auth.uid() and (is_admin,is_moderator)=(select p.is_admin,p.is_moderator from public.profiles p where p.id=auth.uid()));
alter policy "topics: uye okur" on public.topics using (auth.uid() is not null and (not is_private or author_id=auth.uid() or auth.uid()=any(participants)));
alter policy "posts: uye okur" on public.posts using (auth.uid() is not null and exists(select 1 from public.topics t where t.id=topic_id));
alter policy "posts: görebilen yazar" on public.posts with check (author_id=auth.uid() and not is_solution and exists(select 1 from public.topics t where t.id=topic_id and not t.is_locked));
alter policy "topics: görünür konular okunur" on public.topics using (auth.uid() is not null and (not is_private or author_id=auth.uid() or auth.uid()=any(participants)));
alter policy "topics: giriş yapan açar" on public.topics with check (author_id=auth.uid() and not is_locked and not is_pinned);
revoke update on public.topics,public.posts from authenticated, anon, public;
grant update(title,content,updated_at) on public.topics to authenticated;
grant update(content,updated_at) on public.posts to authenticated;
create or replace function public.forum_flags(target uuid,pinned boolean,locked boolean) returns void language plpgsql security definer set search_path='' as $$
begin
update public.topics set is_pinned=coalesce(pinned,is_pinned), is_locked=coalesce(locked,is_locked) where id=target and not is_private and exists(select 1 from public.profiles where id=auth.uid() and is_admin);
if not found then raise exception 'Not permitted'; end if;
end $$;
revoke all on function public.forum_flags(uuid,boolean,boolean) from public,anon;
grant execute on function public.forum_flags(uuid,boolean,boolean) to authenticated;
create or replace function public.forum_solution(target uuid,chosen boolean) returns void language plpgsql security definer set search_path='' as $$
declare tid uuid;
begin
select t.id into tid from public.topics t join public.posts p on p.topic_id=t.id where p.id=target and not t.is_private and (t.author_id=auth.uid() or exists(select 1 from public.profiles where id=auth.uid() and (is_admin or is_moderator))) for update of t;
if tid is null or chosen is null then raise exception 'Not permitted'; end if;
if chosen then update public.posts set is_solution=false where topic_id=tid and is_solution and id<>target; end if;
update public.posts set is_solution=chosen where topic_id=tid and id=target;
if not found then raise exception 'Not permitted'; end if;
end $$;
revoke all on function public.forum_solution(uuid,boolean) from public,anon;
grant execute on function public.forum_solution(uuid,boolean) to authenticated;
commit;
