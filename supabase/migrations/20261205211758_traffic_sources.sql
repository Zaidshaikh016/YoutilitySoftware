alter table public.website_analytics_events add column source text not null default 'unknown' check (source in ('direct','google','bing','duckduckgo','facebook','instagram','x','linkedin','tiktok','youtube','reddit','email','other_social','other_campaign','other_website','unknown'));
create or replace function public.website_analytics_summary() returns jsonb language sql stable security invoker set search_path=public as $$
 with bounds as (select (now() at time zone 'Europe/London')::date as today),
 events as (select *, (created_at at time zone 'Europe/London')::date as day from website_analytics_events),
 totals as (select min(created_at) as started,
 count(distinct visitor_id) filter(where kind='page_view') as visitors,
 count(distinct visitor_id) filter(where kind='page_view' and day=(select today from bounds)) as today_visitors,
 count(*) filter(where kind='page_view' and new_visit) as visits,
 count(*) filter(where kind='page_view') as views,
 count(*) filter(where kind='install_click') as clicks,
 count(*) filter(where kind='page_view' and new_visit and day=(select today from bounds)) as today_visits,
 count(*) filter(where kind='page_view' and day=(select today from bounds)) as today_views,
 count(*) filter(where kind='install_click' and day=(select today from bounds)) as today_clicks from events),
 daily as (select d::date as day, count(distinct e.visitor_id) filter(where kind='page_view') as visitors, count(e.id) filter(where kind='page_view' and new_visit) as visits, count(e.id) filter(where kind='page_view') as views,count(e.id) filter(where kind='install_click') as clicks from bounds, generate_series(today-29,today,interval '1 day') d left join events e on e.day=d::date group by d),
 apps as (select application_id as "appId", platform, count(*) filter(where day=(select today from bounds)) as today,count(*) as "allTime" from events where kind='install_click' group by application_id,platform order by count(*) desc,application_id,platform),
 sources as (select source, count(distinct visitor_id) filter(where kind='page_view' and day=(select today from bounds)) as "todayVisitors", count(distinct visitor_id) filter(where kind='page_view') as "allTimeVisitors", count(*) filter(where kind='page_view' and day=(select today from bounds)) as "todayViews", count(*) filter(where kind='page_view') as "allTimeViews", count(*) filter(where kind='install_click' and day=(select today from bounds)) as "todayClicks", count(*) filter(where kind='install_click') as "allTimeClicks" from events group by source order by count(*) desc,source),
 pages as (select path,count(*) filter(where day=(select today from bounds)) as today,count(*) as "allTime" from events where kind='page_view' group by path order by count(*) desc,path limit 20)
 select jsonb_build_object('sources',coalesce((select jsonb_agg(to_jsonb(sources)) from sources),'[]'::jsonb),'startedAt',started,'today',jsonb_build_object('visitors',today_visitors,'visits',today_visits,'views',today_views,'clicks',today_clicks),'allTime',jsonb_build_object('visitors',visitors,'visits',visits,'views',views,'clicks',clicks),'days',(select jsonb_agg(to_jsonb(daily) order by day desc) from daily),'apps',coalesce((select jsonb_agg(to_jsonb(apps)) from apps),'[]'::jsonb),'pages',coalesce((select jsonb_agg(to_jsonb(pages)) from pages),'[]'::jsonb)) from totals;
$$;
revoke all on function public.website_analytics_summary() from public,anon;
grant execute on function public.website_analytics_summary() to authenticated;
