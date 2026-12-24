-- ============================================================
-- El panel escribe siempre desde el server con la service key, que no pasa por
-- RLS. Las policies "to authenticated" no las usa nadie del sitio, pero con el
-- registro de Supabase Auth abierto le daban a cualquier cuenta nueva lectura de
-- las consultas y escritura sobre todo el contenido.
--
-- Se quita tambien el listado del bucket publico: las imagenes se ven por su
-- URL publica, que no necesita policy de select.
-- ============================================================
begin;

drop policy if exists "medios: lectura publica" on storage.objects;
drop policy if exists "medios: subida solo autenticado" on storage.objects;
drop policy if exists "medios: update solo autenticado" on storage.objects;
drop policy if exists "medios: borrado solo autenticado" on storage.objects;

drop policy if exists "admin gestiona series" on public.series;
drop policy if exists "admin gestiona obras" on public.obras;
drop policy if exists "admin gestiona textos" on public.textos;
drop policy if exists "admin gestiona musica" on public.musica;
drop policy if exists "admin gestiona proyectos" on public.proyectos;
drop policy if exists "admin gestiona imagenes de proyectos" on public.proyecto_imagenes;
drop policy if exists "admin gestiona sobre_media" on public.sobre_media;
drop policy if exists "admin gestiona capitulos" on public.libro_capitulos;
drop policy if exists "admin lee los leads" on public.libro_leads;
drop policy if exists "admin borra leads" on public.libro_leads;
drop policy if exists "admin lee y gestiona consultas" on public.consultas;
drop policy if exists "admin actualiza consultas" on public.consultas;
drop policy if exists "admin borra consultas" on public.consultas;
drop policy if exists "admin gestiona archivos de consulta" on public.consulta_archivos;

commit;
