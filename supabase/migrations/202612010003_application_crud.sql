-- Complete application CRUD and make initial content import atomic.
create function public.delete_archived_application(p_id text,p_revision integer) returns void
language plpgsql security invoker set search_path=public as $$
declare current_state text; current_revision integer;
begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 select state,revision into current_state,current_revision from applications where id=p_id for update;
 if current_revision is null or current_revision<>p_revision then raise exception 'Revision conflict'; end if;
 if current_state<>'archived' or exists(select 1 from published_applications where id=p_id) then raise exception 'Archive before deleting'; end if;
 if exists(select 1 from submissions where application_id=p_id) or exists(select 1 from subscriptions where scope=p_id) then raise exception 'Application has private records; retain the archive'; end if;
 delete from application_versions where application_id=p_id;
 delete from applications where id=p_id;
 insert into audit_events(actor,action,record_id) values(auth.uid(),'delete-application',p_id);
end $$;
revoke all on function public.delete_archived_application(text,integer) from public,anon;
grant execute on function public.delete_archived_application(text,integer) to authenticated;

create function public.bootstrap_website(p_apps jsonb,p_settings jsonb) returns void
language plpgsql security invoker set search_path=public as $$
begin
 lock table applications,website_settings in exclusive mode;
 if exists(select 1 from applications) or exists(select 1 from website_settings) then raise exception 'Website content already exists'; end if;
 if jsonb_typeof(p_apps)<>'array' or jsonb_typeof(p_settings)<>'object' then raise exception 'Invalid bootstrap content'; end if;
 insert into applications(id,draft,state,revision)
 select a->>'id',jsonb_set(a,'{publicationStatus}','"draft"'),'draft',1 from jsonb_array_elements(p_apps) a;
 insert into website_settings(id,draft,published) values('global',p_settings,p_settings);
end $$;
revoke all on function public.bootstrap_website(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.bootstrap_website(jsonb,jsonb) to service_role;
-- Explicit grants avoid depending on project-specific default privileges. RLS
-- still enforces membership and published-only visibility for browser roles.
grant select on public.published_applications,public.job_listings to anon;
grant select(id,published) on public.website_settings to anon;
grant select on public.website_admins to authenticated;
grant select,insert,update,delete on public.applications,public.published_applications,public.application_versions,public.website_settings,public.media_assets,public.job_listings,public.audit_events,public.submissions,public.subscriptions to authenticated;
grant select on public.email_outbox to authenticated;
grant all on public.applications,public.published_applications,public.application_versions,public.website_settings,public.media_assets,public.job_listings,public.audit_events,public.submissions,public.subscriptions,public.email_outbox,public.rate_limits to service_role;
