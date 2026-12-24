-- WhatsApp de Santiago para que el comprador le avise del pedido. Vive en
-- market_config (sin acceso anon) y se carga desde /admin/market. Se guarda
-- normalizado: solo digitos, con codigo de pais. Vacio = no se muestra el boton.
alter table public.market_config
  add column if not exists whatsapp text not null default ''
  check (whatsapp = '' or whatsapp ~ '^[1-9][0-9]{7,14}$');
