create table public.ku_portfolio_notes (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 kind text not null check (kind in ('private','guest')),
 state text not null default 'new' check (state in ('new','published','archived')),
 name text not null check (length(trim(name)) between 1 and 60),
 email text,
 body text not null check (length(trim(body)) between 1 and 2000),
 check (kind = 'guest' or state <> 'published'),
 check ((kind='private' and email is not null and length(email) between 3 and 254)
     or (kind='guest' and email is null and length(body)<=350))
);
create index ku_notes_feed on public.ku_portfolio_notes(state,created_at desc);
alter table public.ku_portfolio_notes enable row level security;
revoke all on public.ku_portfolio_notes from public,anon,authenticated;
grant select,insert,delete on public.ku_portfolio_notes to service_role;

create table public.ku_portfolio_limits (
 bucket text primary key, window_start timestamptz not null, attempts int not null
);
alter table public.ku_portfolio_limits enable row level security;
revoke all on public.ku_portfolio_limits from public,anon,authenticated;
grant select,insert,update,delete on public.ku_portfolio_limits to service_role;

create function public.ku_submit_note(p_bucket text, p_kind text, p_name text, p_email text, p_body text)
returns text language plpgsql security invoker set search_path='' as $$
declare hits int;
begin
 delete from public.ku_portfolio_limits where window_start < now()-interval '10 minutes';
 insert into public.ku_portfolio_limits as limits values(p_bucket,now(),1)
 on conflict(bucket) do update set
  attempts=case when limits.window_start<=now()-interval '1 minute' then 1 else limits.attempts+1 end,
  window_start=case when limits.window_start<=now()-interval '1 minute' then now() else limits.window_start end
 returning attempts into hits;
 if hits>6 then return 'limited'; end if;
 if exists(select 1 from public.ku_portfolio_notes where created_at>now()-interval '1 minute'
  and kind=p_kind and name=p_name and body=p_body and email is not distinct from p_email)
 then return 'duplicate'; end if;
 insert into public.ku_portfolio_notes(kind,name,email,body) values(p_kind,p_name,p_email,p_body);
 return 'saved';
end $$;
revoke all on function public.ku_submit_note(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.ku_submit_note(text,text,text,text,text) to service_role;
