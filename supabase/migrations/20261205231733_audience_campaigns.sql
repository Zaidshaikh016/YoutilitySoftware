create table public.website_campaigns(id uuid primary key,draft jsonb not null,published jsonb,revision integer not null default 1,updated_at timestamptz not null default now());
alter table public.website_campaigns enable row level security;
revoke all on public.website_campaigns from public,anon,authenticated;
grant select,insert,update on public.website_campaigns to authenticated;
grant select on public.website_campaigns to service_role;
create policy campaign_admin on public.website_campaigns for all to authenticated using((select public.is_website_admin())) with check((select public.is_website_admin()));
create table public.website_audience_events(id uuid primary key,created_at timestamptz not null default now(),kind text not null check(kind in ('page_view','app_view','message_view','install_click')),path text not null,application_id text,message_id uuid references public.website_campaigns(id),country text check(country ~ '^[A-Z]{2}$'),visitor_id text);
alter table public.website_audience_events enable row level security;
revoke all on public.website_audience_events from public,anon,authenticated;
grant select on public.website_audience_events to authenticated;
grant select,insert on public.website_audience_events to service_role;
create policy audience_admin on public.website_audience_events for select to authenticated using((select public.is_website_admin()));
create index audience_time on public.website_audience_events(created_at);
create index audience_message on public.website_audience_events(message_id);
create function public.website_audience_summary() returns jsonb language sql stable security invoker set search_path=public as $$
with e as (select *,(created_at at time zone 'Europe/London')::date=(now() at time zone 'Europe/London')::date as today from website_audience_events),
h as (select date_trunc('hour',now())-interval '23 hours'+n*interval '1 hour' as hour from generate_series(0,23) n),
hours as(select h.hour,count(e.id) filter(where kind='page_view') as views,count(e.id) filter(where kind in ('app_view','install_click')) as interactions from h left join e on e.created_at>=h.hour and e.created_at<h.hour+interval '1 hour' group by h.hour order by h.hour),
apps as(select application_id as "appId",count(*) as "allTime",count(*) filter(where today) as today,count(distinct visitor_id) as visitors from e where kind='app_view' group by application_id),
countries as(select coalesce(country,'Unknown') as country,count(*) as views,count(distinct visitor_id) as visitors from e where kind='page_view' group by country),
messages as(select message_id as id,count(*) as views,count(distinct visitor_id) as visitors from e where kind='message_view' group by message_id)
select jsonb_build_object('hours',coalesce((select jsonb_agg(hours) from hours),'[]'),'appViews',coalesce((select jsonb_agg(apps) from apps),'[]'),'countries',coalesce((select jsonb_agg(countries) from countries),'[]'),'messages',coalesce((select jsonb_agg(messages) from messages),'[]'));
$$;
revoke all on function public.website_audience_summary() from public,anon;
grant execute on function public.website_audience_summary() to authenticated;
