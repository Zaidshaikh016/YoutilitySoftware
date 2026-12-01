create or replace function public.publish_application(p_id text,p_revision integer) returns void language plpgsql security invoker set search_path=public as $$
declare content jsonb; begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 select draft into content from applications where id=p_id and revision=p_revision for update;
 if content is null then raise exception 'Revision conflict'; end if;
 if content->>'status'='hidden' then raise exception 'Hidden content cannot be published'; end if;
 content=jsonb_set(content,'{publicationStatus}','"published"');
 -- Strip private/unapproved reviews from the published document, not only UI.
 content=jsonb_set(content,'{reviews}',coalesce((select jsonb_agg(r) from jsonb_array_elements(coalesce(content->'reviews','[]')) r where r->>'applicationId'=p_id and r->>'publicationStatus'='published' and (r->>'permissionConfirmed')::boolean=true),'[]'));
 insert into published_applications(id,slug,document) values(p_id,content->>'slug',content) on conflict(id) do update set slug=excluded.slug,document=excluded.document,published_at=now();
 update applications set state='published',revision=revision+1,updated_at=now() where id=p_id;
 insert into application_versions(application_id,document,actor) values(p_id,content,auth.uid());
 insert into audit_events(actor,action,record_id) values(auth.uid(),'publish',p_id);
end $$;
create function public.replace_jobs(p_jobs jsonb) returns void language plpgsql security invoker set search_path=public as $$ begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 delete from job_listings;
 insert into job_listings(id,document,active) select j->>'id',j,(j->>'active')::boolean from jsonb_array_elements(p_jobs) j;
end $$;
create function public.delete_unused_media(p_id uuid) returns text language plpgsql security invoker set search_path=public as $$ declare object_path text; needle text; begin
 if not is_website_admin() then raise exception 'Forbidden'; end if;
 lock table applications,published_applications,website_settings in share mode;
 needle='%/media/'||p_id::text||'%';
 if exists(select 1 from applications where draft::text like needle) or exists(select 1 from published_applications where document::text like needle) or exists(select 1 from website_settings where draft::text like needle or published::text like needle) then raise exception 'Asset is referenced'; end if;
 delete from media_assets where id=p_id returning path into object_path;return object_path;
end $$;
revoke all on function public.replace_jobs(jsonb),public.delete_unused_media(uuid) from public;
grant execute on function public.replace_jobs(jsonb),public.delete_unused_media(uuid) to authenticated;
