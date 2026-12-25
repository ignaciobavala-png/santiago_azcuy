-- Conteo propio y anonimo: totales por dia, sin datos de la persona. Alcanza
-- para saber que obras se miran, por donde llega la gente y cuantas veces se
-- toca WhatsApp. Solo escribe y lee el servidor.
create table if not exists public.metricas (
  dia date not null default (now() at time zone 'America/Argentina/Buenos_Aires')::date,
  tipo text not null check (tipo in ('visita', 'whatsapp', 'origen')),
  donde text not null check (length(donde) <= 160),
  cantidad integer not null default 0,
  primary key (dia, tipo, donde)
);
alter table public.metricas enable row level security;
revoke all on public.metricas from anon, authenticated;

create or replace function public.sumar_metrica(p_tipo text, p_donde text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_tipo <> 'origen' then
    if p_donde like '/galeria/%' then
      if not exists (select 1 from public.obras where slug = substr(p_donde, 10) and publicada) then return; end if;
    elsif p_donde like '/arquitectura/%' then
      if not exists (select 1 from public.proyectos where slug = substr(p_donde, 15)) then return; end if;
    elsif p_donde not in ('/', '/galeria', '/encargos', '/sobre', '/contacto', '/libro', '/libro/leer', '/musica', '/arquitectura') then
      return;
    end if;
  end if;
  insert into public.metricas (tipo, donde, cantidad) values (p_tipo, p_donde, 1)
  on conflict (dia, tipo, donde) do update set cantidad = public.metricas.cantidad + 1;
end $$;
revoke all on function public.sumar_metrica(text, text) from public, anon, authenticated;
grant execute on function public.sumar_metrica(text, text) to service_role;
grant select on public.metricas to service_role;

-- Totales ya sumados: leer la tabla cruda chocaria con el tope de 1000 filas.
create or replace function public.resumen_metricas(p_dias integer)
returns table (tipo text, donde text, cantidad bigint)
language sql stable security definer set search_path = '' as $$
  select m.tipo, m.donde, sum(m.cantidad) from public.metricas m
  where m.dia > (now() at time zone 'America/Argentina/Buenos_Aires')::date - p_dias
  group by 1, 2 order by 3 desc limit 900
$$;
revoke all on function public.resumen_metricas(integer) from public, anon, authenticated;
grant execute on function public.resumen_metricas(integer) to service_role;
