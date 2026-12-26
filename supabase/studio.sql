-- Migration à appliquer uniquement lors du passage en production.
begin;
create schema if not exists studio;
revoke all on schema studio from public, anon, authenticated;
create table if not exists studio.films (
  key text primary key,
  data jsonb not null,
  constraint consistent_key check (data->>'key'=key)
);
revoke all on table studio.films from public, anon, authenticated;
alter table studio.films enable row level security;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('tatwin-studio','tatwin-studio',false,12582912,array['image/png','image/jpeg','image/webp'])
on conflict(id) do nothing;
do $$ begin
  if exists(select 1 from storage.buckets where id='tatwin-studio' and public) then
    raise exception 'Le stockage de Studio doit rester privé';
  end if;
end $$;
create table if not exists studio.imported_images (
  id uuid primary key,
  mime text not null check (mime in ('image/png','image/jpeg','image/webp')),
  bytes bytea not null check(octet_length(bytes) between 1 and 12582912)
);
revoke all on table studio.imported_images from public, anon, authenticated;
alter table studio.imported_images enable row level security;
commit;
