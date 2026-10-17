-- CoachMyEnglish sync v1. Review on a DEV project first. No secrets or learner fixtures.
-- Every user's writes take one transaction-scoped advisory lock. Sequence allocation
-- therefore follows commit order per owner, even when different owners interleave.
create table if not exists public.learning_entities (
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(length(kind)<=80), entity_key text not null check(length(entity_key) between 1 and 1000),
 value jsonb, deleted boolean not null default false, revision bigint not null default 1,
 updated_at timestamptz not null default now(), primary key(user_id,kind,entity_key)
);
create table if not exists public.learning_mutations (
 user_id uuid not null references auth.users(id) on delete cascade, mutation_id uuid not null,
 result jsonb not null, created_at timestamptz not null default now(), primary key(user_id,mutation_id)
);
create table if not exists public.learning_changes (
 sequence bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null, entity_key text not null, value jsonb, deleted boolean not null, revision bigint not null
);
create index if not exists learning_changes_owner_sequence on public.learning_changes(user_id,sequence);
create table if not exists public.learning_sync_rate (
 user_id uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null, requests integer not null
);
alter table public.learning_entities enable row level security;
alter table public.learning_mutations enable row level security;
alter table public.learning_changes enable row level security;
alter table public.learning_sync_rate enable row level security;
drop policy if exists learning_entities_owner_read on public.learning_entities;
create policy learning_entities_owner_read on public.learning_entities for select to authenticated using ((select auth.uid())=user_id);
-- All mutation privileges go through fenced RPCs, never direct table writes.
revoke all on public.learning_entities,public.learning_mutations,public.learning_changes,public.learning_sync_rate from anon,authenticated;
grant select on public.learning_entities to authenticated;

create or replace function public.learning_has_secret(payload jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare k text; v jsonb;
begin
 if jsonb_typeof(payload)='object' then
  for k,v in select * from jsonb_each(payload) loop
   if k ~* '(api.?key|token|secret|password|credential)' or public.learning_has_secret(v) then return true; end if;
  end loop;
 elsif jsonb_typeof(payload)='array' then
  for v in select * from jsonb_array_elements(payload) loop if public.learning_has_secret(v) then return true; end if; end loop;
 end if;
 return false;
end $$;
revoke all on function public.learning_has_secret(jsonb) from public;

create or replace function public.learning_sync_push(mutations jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); m jsonb; prior public.learning_entities; result jsonb; results jsonb:='[]'; existing jsonb;
 k text; ek text; mid uuid; base bigint; is_deleted boolean; new_revision bigint; rate_row public.learning_sync_rate;
begin
 if owner_id is null or not exists(select 1 from auth.users where id=owner_id) then raise exception 'unauthenticated'; end if;
 if jsonb_typeof(mutations)<>'array' or jsonb_array_length(mutations) not between 1 and 20 or octet_length(mutations::text)>3000000 then raise exception 'invalid_batch'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
 select * into rate_row from public.learning_sync_rate where user_id=owner_id;
 if found and rate_row.window_start>now()-interval '1 minute' and rate_row.requests>=120 then raise exception 'rate_limited'; end if;
 insert into public.learning_sync_rate values(owner_id,now(),1) on conflict(user_id) do update set
 requests=case when learning_sync_rate.window_start>now()-interval '1 minute' then learning_sync_rate.requests+1 else 1 end,
 window_start=case when learning_sync_rate.window_start>now()-interval '1 minute' then learning_sync_rate.window_start else now() end;
 for m in select * from jsonb_array_elements(mutations) loop
  mid:=(m->>'id')::uuid; k:=m->>'kind'; ek:=m->>'key'; base:=(m->>'baseRevision')::bigint; is_deleted:=(m->>'deleted')::boolean;
  if k is null or ek is null or length(ek) not between 1 and 1000 or base is null or base<0 or is_deleted is null or k not in ('local','words','flashcards','settings','readingLearning','events','practice','news','skillAssessments','skillProfiles','skillRoadmaps','skillRoadmapRevisions','skillExercises','skillContents','skillAttempts','skillCheckpoints','skillActivity') then raise exception 'invalid_entity'; end if;
  if k='settings' and ek<>'app-settings' then raise exception 'invalid_settings'; end if;
  if k='local' and (ek !~ '^(reading_stories|reading_history|story_.+|reading_story_.+|roleplay_session(_.+)?|roleplay_history|speaking_deleted_.+|dictation_history|dictation_sessions_.+|dictation_deleted_.+|dictation_preferences|ipa-pronunciation-scores|word-pronunciation-scores|coach_skill_profile|coach_learning_roadmap|custom_news_sources)$') then raise exception 'invalid_learning_key'; end if;
  if octet_length(coalesce(m->'value','null')::text)>2000000 or public.learning_has_secret(m->'value') then raise exception 'invalid_payload'; end if;
  select lm.result into existing from public.learning_mutations lm where lm.user_id=owner_id and lm.mutation_id=mid;
  if found then results:=results||jsonb_build_array(existing); continue; end if;
  select * into prior from public.learning_entities where user_id=owner_id and kind=k and entity_key=ek;
  if coalesce(prior.revision,0)<>base then
   result:=jsonb_build_object('id',mid,'status','conflict','kind',k,'key',ek,'value',prior.value,'deleted',prior.deleted,'revision',prior.revision);
  else
   new_revision:=coalesce(prior.revision,0)+1;
   insert into public.learning_entities(user_id,kind,entity_key,value,deleted,revision) values(owner_id,k,ek,m->'value',is_deleted,new_revision)
    on conflict(user_id,kind,entity_key) do update set value=excluded.value,deleted=excluded.deleted,revision=excluded.revision,updated_at=now();
   insert into public.learning_changes(user_id,kind,entity_key,value,deleted,revision) values(owner_id,k,ek,m->'value',is_deleted,new_revision);
   result:=jsonb_build_object('id',mid,'status','accepted','revision',new_revision);
  end if;
  insert into public.learning_mutations(user_id,mutation_id,result) values(owner_id,mid,result);
  results:=results||jsonb_build_array(result);
 end loop;
 return results;
end $$;
revoke all on function public.learning_sync_push(jsonb) from public,anon;
grant execute on function public.learning_sync_push(jsonb) to authenticated;

create or replace function public.learning_sync_pull(after_cursor bigint default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); rows jsonb; next_cursor bigint; more boolean;
begin
 if owner_id is null or not exists(select 1 from auth.users where id=owner_id) then raise exception 'unauthenticated'; end if;
 if after_cursor<0 then raise exception 'invalid_cursor'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('sequence',sequence::text,'kind',kind,'key',entity_key,'value',value,'deleted',deleted,'revision',revision) order by sequence),'[]'),coalesce(max(sequence),after_cursor)
 into rows,next_cursor from (select * from public.learning_changes where user_id=owner_id and sequence>after_cursor order by sequence limit 100) batch;
 select exists(select 1 from public.learning_changes where user_id=owner_id and sequence>next_cursor) into more;
 return jsonb_build_object('changes',rows,'cursor',next_cursor::text,'hasMore',more);
end $$;
revoke all on function public.learning_sync_pull(bigint) from public,anon;
grant execute on function public.learning_sync_pull(bigint) to authenticated;

-- Deletes only the authenticated caller, including cloud learning data via cascade.
-- Old device JWTs cannot upload: every RPC additionally checks auth.users existence.
create or replace function public.learning_delete_data() returns void
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid();
begin
 if owner_id is null then raise exception 'unauthenticated'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
 delete from auth.users where id=owner_id;
end $$;
revoke all on function public.learning_delete_data() from public,anon;
grant execute on function public.learning_delete_data() to authenticated;
