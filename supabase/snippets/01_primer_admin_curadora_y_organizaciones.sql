-- Inicialización de cuentas base en Supabase (ejecutar tras aplicar las migraciones).
-- Invitar previamente los usuarios desde Authentication > Users > Invite user.

insert into public.members (user_id, role)
select u.id, 'ADMIN' from auth.users u where u.email = 'admin@organizacion.org'
on conflict (user_id) do update set role = excluded.role, org_id = null;

insert into public.members (user_id, role)
select u.id, 'CURADOR' from auth.users u where u.email = 'curaduria@organizacion.org'
on conflict (user_id) do update set role = excluded.role, org_id = null;

select u.email, m.role from public.members m join auth.users u on u.id = m.user_id;
