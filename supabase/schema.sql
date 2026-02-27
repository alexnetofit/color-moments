-- ==============================================
-- ColorMoments - Schema do Banco de Dados
-- Execute este SQL no SQL Editor do Supabase
-- ==============================================

-- Tabela de perfis (estende auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  avatar_url text,
  created_at timestamptz default now() not null
);

-- Tabela de páginas de colorir
create table public.coloring_pages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null default 'Sem título',
  original_url text,
  coloring_url text,
  status text not null default 'processing' check (status in ('processing', 'done', 'failed')),
  created_at timestamptz default now() not null
);

create index idx_coloring_pages_user_id on public.coloring_pages(user_id);

-- ========= RLS =========

alter table public.profiles enable row level security;
alter table public.coloring_pages enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can view their own coloring pages"
  on public.coloring_pages for select using (auth.uid() = user_id);

create policy "Users can insert their own coloring pages"
  on public.coloring_pages for insert with check (auth.uid() = user_id);

create policy "Users can update their own coloring pages"
  on public.coloring_pages for update using (auth.uid() = user_id);

create policy "Users can delete their own coloring pages"
  on public.coloring_pages for delete using (auth.uid() = user_id);

-- ========= Trigger: criar perfil ao cadastrar =========

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ========= Storage Buckets =========

insert into storage.buckets (id, name, public) values ('originals', 'originals', true);
insert into storage.buckets (id, name, public) values ('coloring-pages', 'coloring-pages', true);

create policy "Authenticated users can upload originals"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'originals');

create policy "Anyone can view originals"
  on storage.objects for select using (bucket_id = 'originals');

create policy "Authenticated users can upload coloring pages"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'coloring-pages');

create policy "Anyone can view coloring pages"
  on storage.objects for select using (bucket_id = 'coloring-pages');

create policy "Users can delete their own originals"
  on storage.objects for delete to authenticated
  using (bucket_id = 'originals' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete their own coloring pages"
  on storage.objects for delete to authenticated
  using (bucket_id = 'coloring-pages' and (storage.foldername(name))[1] = auth.uid()::text);
