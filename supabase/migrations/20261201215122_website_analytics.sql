create table public.website_analytics_events (
 id uuid primary key,
 created_at timestamptz not null default now(),
 kind text not null check (kind in ('page_view','install_click')),
 path text not null check (length(path)<=160 and path ~ '^/([a-z0-9-]+/?)*$'),
 new_visit boolean not null default false,
 application_id text,
 platform text check (platform in ('android','ios','web')),
 check ((kind='page_view' and application_id is null and platform is null) or (kind='install_click' and application_id is not null and platform is not null and not new_visit))
);
alter table public.website_analytics_events enable row level security;
revoke all on public.website_analytics_events from public,anon,authenticated;
grant select on public.website_analytics_events to authenticated;
grant select,insert on public.website_analytics_events to service_role;
create policy analytics_admin_read on public.website_analytics_events for select to authenticated using ((select public.is_website_admin()));
create index website_analytics_created on public.website_analytics_events(created_at);
create function public.website_analytics_summary() returns jsonb language sql stable security invoker set search_path=public as $$
 with bounds as (select (now() at time zone 'Europe/London')::date as today),
 events as (select *, (created_at at time zone 'Europe/London')::date as day from website_analytics_events),
 totals as (select min(created_at) as started,
 count(*) filter(where kind='page_view' and new_visit) as visits,
 count(*) filter(where kind='page_view') as views,
 count(*) filter(where kind='install_click') as clicks,
 count(*) filter(where kind='page_view' and new_visit and day=(select today from bounds)) as today_visits,
 count(*) filter(where kind='page_view' and day=(select today from bounds)) as today_views,
 count(*) filter(where kind='install_click' and day=(select today from bounds)) as today_clicks from events),
 daily as (select d::date as day, count(e.id) filter(where kind='page_view' and new_visit) as visits, count(e.id) filter(where kind='page_view') as views,count(e.id) filter(where kind='install_click') as clicks from bounds, generate_series(today-29,today,interval '1 day') d left join events e on e.day=d::date group by d),
 apps as (select application_id as "appId", platform, count(*) filter(where day=(select today from bounds)) as today,count(*) as "allTime" from events where kind='install_click' group by application_id,platform order by count(*) desc,application_id,platform),
 pages as (select path,count(*) filter(where day=(select today from bounds)) as today,count(*) as "allTime" from events where kind='page_view' group by path order by count(*) desc,path limit 20)
 select jsonb_build_object('startedAt',started,'today',jsonb_build_object('visits',today_visits,'views',today_views,'clicks',today_clicks),'allTime',jsonb_build_object('visits',visits,'views',views,'clicks',clicks),'days',(select jsonb_agg(to_jsonb(daily) order by day desc) from daily),'apps',coalesce((select jsonb_agg(to_jsonb(apps)) from apps),'[]'::jsonb),'pages',coalesce((select jsonb_agg(to_jsonb(pages)) from pages),'[]'::jsonb)) from totals;
$$;
revoke all on function public.website_analytics_summary() from public,anon;
grant execute on function public.website_analytics_summary() to authenticated;
