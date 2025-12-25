-- 1. Cập nhật bảng PROFILES (Chỉ giữ lại các trường cần thiết)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  email text,
  updated_at timestamp with time zone
);

-- Thêm cột nếu chưa có
alter table profiles add column if not exists email text;
alter table profiles add column if not exists username text;

-- Xóa cột avatar_url và full_name nếu không dùng (theo yêu cầu của bạn)
alter table profiles drop column if exists avatar_url;
alter table profiles drop column if exists full_name;

-- Đảm bảo username là duy nhất
alter table profiles drop constraint if exists profiles_username_key;
alter table profiles add constraint profiles_username_key unique (username);

-- Bật bảo mật RLS
alter table profiles enable row level security;

-- Chính sách bảo mật (Policies)
drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);

drop policy if exists "Users can update own profile." on profiles;
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- 2. Cập nhật Trigger (Tự động tạo profile khi đăng ký)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, username)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'username'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Tạo lại Trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Hàm hỗ trợ tìm Email từ Username (Dùng cho lúc đăng nhập)
create or replace function get_email_by_username(username_input text)
returns text as $$
declare
  found_email text;
begin
  select email into found_email
  from profiles
  where username = username_input;
  
  return found_email;
end;
$$ language plpgsql security definer;
