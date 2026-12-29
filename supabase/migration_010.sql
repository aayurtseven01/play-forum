begin;
alter table public.topics add constraint forum_category_required check (is_private or category_id is not null);
alter table public.topics alter column category_id drop not null;
commit;
