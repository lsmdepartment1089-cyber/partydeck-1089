-- PartyDeck, dedicated Supabase project. Safe to run again.
-- One private topic per signed-in account and six-digit room.
begin;
drop policy if exists "partydeck_receive" on realtime.messages;
drop policy if exists "partydeck_send" on realtime.messages;
create policy "partydeck_receive" on realtime.messages
for select to authenticated
using (
 extension = 'broadcast'
 and (select realtime.topic()) ~ ('^partydeck:' || (select auth.uid())::text || ':[0-9]{6}$')
);
create policy "partydeck_send" on realtime.messages
for insert to authenticated
with check (
 extension = 'broadcast'
 and (select realtime.topic()) ~ ('^partydeck:' || (select auth.uid())::text || ':[0-9]{6}$')
);
commit;
select policyname,cmd from pg_policies where schemaname='realtime' and tablename='messages' and policyname like 'partydeck_%';
