begin;
create table public.tatwin_portal (
 id integer primary key check (id=1),
 rev integer not null default 0,
 nodes jsonb not null default '[]',
 sessions jsonb not null default '[]'
);
alter table public.tatwin_portal enable row level security;
revoke all on public.tatwin_portal from public, anon, authenticated;
grant select,update on public.tatwin_portal to service_role;
insert into public.tatwin_portal(id) values(1);
insert into storage.buckets(id,name,public,file_size_limit)
values ('tatwin-documents','tatwin-documents',false,50000000);
commit;
