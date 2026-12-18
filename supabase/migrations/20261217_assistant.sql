-- Private data, accessed only through server-side RPCs.
create schema if not exists assistant_private;
revoke all on schema assistant_private from public, anon, authenticated;
create table assistant_private.counters (key text primary key, used int not null, expires timestamptz not null);
create table assistant_private.leases (id uuid primary key, expires timestamptz not null);
create table assistant_private.questions (
 id uuid primary key default gen_random_uuid(), fingerprint text unique not null, category text not null,
 question text not null, first_seen timestamptz not null default now(), last_seen timestamptz not null default now(),
 occurrences integer not null default 1
);
alter table assistant_private.counters enable row level security;
alter table assistant_private.leases enable row level security;
alter table assistant_private.questions enable row level security;

create function public.assistant_admit(buckets jsonb, lease_id uuid, concurrency_limit int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare b jsonb; n int;
begin
 perform pg_advisory_xact_lock(76120931);
 delete from assistant_private.counters where expires <= now();
 delete from assistant_private.leases where expires <= now();
 if lease_id is not null and (select count(*) from assistant_private.leases)>=concurrency_limit then return false; end if;
 for b in select value from jsonb_array_elements(buckets) loop
   select used into n from assistant_private.counters where key=b->>'key';
   if coalesce(n,0)>=(b->>'limit')::int then return false; end if;
 end loop;
 for b in select value from jsonb_array_elements(buckets) loop
   insert into assistant_private.counters values(b->>'key',1,now()+make_interval(secs=>(b->>'seconds')::int))
   on conflict(key) do update set used=assistant_private.counters.used+1;
 end loop;
 if lease_id is not null then insert into assistant_private.leases values(lease_id,now()+interval '45 seconds'); end if;
 return true;
end $$;
create function public.assistant_release(lease_id uuid) returns void language sql security definer set search_path='' as $$
 delete from assistant_private.leases where id=lease_id;
$$;
create function public.assistant_record(fp text, cat text, q text, retention_days int) returns void language plpgsql security definer set search_path='' as $$
begin
 delete from assistant_private.questions where last_seen < now()-make_interval(days=>retention_days);
 insert into assistant_private.questions(fingerprint,category,question) values(fp,cat,q)
 on conflict(fingerprint) do update set last_seen=now(), occurrences=assistant_private.questions.occurrences+1;
end $$;
create function public.assistant_export(after_id uuid, retention_days int) returns setof assistant_private.questions
language plpgsql security definer set search_path='' as $$
begin
 delete from assistant_private.questions where last_seen < now()-make_interval(days=>retention_days);
 return query select * from assistant_private.questions where after_id is null or id>after_id order by id limit 200;
end $$;
revoke all on function public.assistant_admit(jsonb,uuid,int), public.assistant_release(uuid), public.assistant_record(text,text,text,int), public.assistant_export(uuid,int) from public,anon,authenticated;
grant execute on function public.assistant_admit(jsonb,uuid,int), public.assistant_release(uuid), public.assistant_record(text,text,text,int), public.assistant_export(uuid,int) to service_role;
