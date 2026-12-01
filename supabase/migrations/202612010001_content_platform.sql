-- Apply only to a newly approved website project. Do not run on product databases.
create extension if not exists pgcrypto;
create table public.website_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.website_admins enable row level security;
create policy own_membership on public.website_admins for select to authenticated using(user_id=auth.uid());
create function public.is_website_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from website_admins where user_id=auth.uid()) $$;
revoke all on function public.is_website_admin() from public;
grant execute on function public.is_website_admin() to authenticated;

create table public.applications(id text primary key, draft jsonb not null, revision integer not null default 1, state text not null default 'draft' check(state in ('draft','published','archived')), updated_at timestamptz not null default now(),created_at timestamptz not null default now());
create table public.published_applications(id text primary key references public.applications(id) on delete cascade,slug text unique not null,document jsonb not null,published_at timestamptz not null default now());
create table public.application_versions(id uuid primary key default gen_random_uuid(),application_id text references public.applications(id),document jsonb not null,actor uuid references auth.users(id),created_at timestamptz not null default now());
create table public.website_settings(id text primary key check(id='global'),draft jsonb not null,published jsonb,revision integer not null default 1,updated_at timestamptz not null default now());
create table public.media_assets(id uuid primary key default gen_random_uuid(),path text unique not null,mime text not null,width integer not null,height integer not null,alt text not null default '',original_name text not null,created_at timestamptz not null default now());
create table public.job_listings(id text primary key,document jsonb not null,active boolean not null default false,updated_at timestamptz not null default now());
create table public.audit_events(id uuid primary key default gen_random_uuid(),actor uuid,action text not null,record_id text,created_at timestamptz not null default now());
do $$ declare t text; begin foreach t in array array['applications','application_versions','website_settings','media_assets','job_listings','audit_events'] loop execute format('alter table public.%I enable row level security',t); execute format('create policy admin_access on public.%I for all to authenticated using(public.is_website_admin()) with check(public.is_website_admin())',t); end loop; end $$;
alter table public.published_applications enable row level security;
create policy published_read on public.published_applications for select to anon,authenticated using(true);
create policy admin_published on public.published_applications for all to authenticated using(public.is_website_admin()) with check(public.is_website_admin());
-- Public users can read only the published settings column, never the draft.
grant select(id,published) on public.website_settings to anon;
revoke select on public.website_settings from anon;
grant select(id,published) on public.website_settings to anon;
create policy published_settings on public.website_settings for select to anon using(published is not null);
create policy live_jobs on public.job_listings for select to anon using(active=true);

create function public.save_application(p_document jsonb,p_revision integer) returns integer language plpgsql security invoker set search_path=public as $$
declare next_revision integer; begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 if p_revision=0 then insert into applications(id,draft) values(p_document->>'id',p_document) returning revision into next_revision;
 else update applications set draft=p_document,revision=revision+1,updated_at=now() where id=p_document->>'id' and revision=p_revision returning revision into next_revision; if next_revision is null then raise exception 'Revision conflict'; end if; end if;
 insert into audit_events(actor,action,record_id) values(auth.uid(),'save_draft',p_document->>'id'); return next_revision;
end $$;
create function public.publish_application(p_id text,p_revision integer) returns void language plpgsql security invoker set search_path=public as $$
declare content jsonb; begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 select draft into content from applications where id=p_id and revision=p_revision for update;
 if content is null then raise exception 'Revision conflict'; end if;
 content=jsonb_set(content,'{publicationStatus}','"published"');
 insert into published_applications(id,slug,document) values(p_id,content->>'slug',content) on conflict(id) do update set slug=excluded.slug,document=excluded.document,published_at=now();
 update applications set state='published',draft=content,revision=revision+1,updated_at=now() where id=p_id;
 insert into application_versions(application_id,document,actor) values(p_id,content,auth.uid());
 insert into audit_events(actor,action,record_id) values(auth.uid(),'publish',p_id);
end $$;
create function public.withdraw_application(p_id text,p_state text) returns void language plpgsql security invoker set search_path=public as $$ begin
 if not is_website_admin() or p_state not in ('draft','archived') then raise exception 'Forbidden'; end if;
 delete from published_applications where id=p_id;
 update applications set state=p_state,draft=jsonb_set(draft,'{publicationStatus}',to_jsonb(p_state)),revision=revision+1,updated_at=now() where id=p_id;
 insert into audit_events(actor,action,record_id) values(auth.uid(),p_state,p_id);
end $$;
revoke all on function public.save_application(jsonb,integer),public.publish_application(text,integer),public.withdraw_application(text,text) from public;
grant execute on function public.save_application(jsonb,integer),public.publish_application(text,integer),public.withdraw_application(text,text) to authenticated;

create table public.submissions(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('contact','feedback','careers')),application_id text references public.applications(id),data jsonb not null,status text not null default 'new' check(status in ('new','under-review','planned','resolved','archived')),cv_path text,cv_scan_status text check(cv_scan_status in ('pending','clean','infected','error')),consent_at timestamptz not null default now(),retention_expires_at timestamptz,created_at timestamptz not null default now());
create table public.subscriptions(id uuid primary key default gen_random_uuid(),email text not null,scope text not null,status text not null default 'pending' check(status in ('pending','confirmed','unsubscribed')),confirmation_hash text,unsubscribe_hash text,token_expires_at timestamptz,consent_at timestamptz not null default now(),confirmed_at timestamptz,created_at timestamptz not null default now(),unique(email,scope));
create table public.email_outbox(id uuid primary key default gen_random_uuid(),submission_id uuid references public.submissions(id) on delete cascade,subscription_id uuid references public.subscriptions(id) on delete cascade,kind text not null,status text not null default 'pending',attempts integer not null default 0,created_at timestamptz not null default now());
create table public.rate_limits(key text primary key,count integer not null,expires_at timestamptz not null);
do $$ declare t text; begin foreach t in array array['submissions','subscriptions','email_outbox','rate_limits'] loop execute format('alter table public.%I enable row level security',t); end loop; end $$;
create policy admin_submissions on public.submissions for all to authenticated using(public.is_website_admin()) with check(public.is_website_admin());
create policy admin_subscriptions on public.subscriptions for all to authenticated using(public.is_website_admin()) with check(public.is_website_admin());
create policy admin_outbox on public.email_outbox for select to authenticated using(public.is_website_admin());
create index submissions_expiry on public.submissions(retention_expires_at);
create index submissions_application on public.submissions(application_id,created_at);
create function public.consume_rate_limit(p_key text,p_limit integer,p_seconds integer) returns boolean language plpgsql security definer set search_path=public as $$ declare n integer; begin
 insert into rate_limits(key,count,expires_at) values(p_key,1,now()+make_interval(secs=>p_seconds)) on conflict(key) do update set count=case when rate_limits.expires_at<now() then 1 else rate_limits.count+1 end,expires_at=case when rate_limits.expires_at<now() then now()+make_interval(secs=>p_seconds) else rate_limits.expires_at end returning count into n; return n<=p_limit; end $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('website-media','website-media',false,10485760,array['image/webp']),('recruitment-quarantine','recruitment-quarantine',false,5242880,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
-- Storage has no anonymous/authenticated policies: server routes authorize every operation.
-- Disable public signup in Supabase Auth. Add invited founder UUIDs to website_admins
-- via the SQL console. Never expose a self-enrolment or role-assignment endpoint.
