-- Roda no banco do JÚNIOR (LEOIABOTTELEGRAM), não no dluxo-central.
-- Quando chega uma mensagem com código DLX-XXXXXXXX, avisa o site de qual número
-- ela veio. As outras mensagens não saem do banco. Não muda o código do Júnior.
--
-- Antes: guardar no Vault, com o nome site_webhook_secret, o mesmo valor do
-- segredo dluxo-whatsapp-webhook-secret do Google Cloud.
create extension if not exists pg_net;

create or replace function public.jr_avisar_site_confirmacao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  segredo text;
begin
  select decrypted_secret into segredo from vault.decrypted_secrets where name = 'site_webhook_secret';
  if segredo is not null then
    perform net.http_post(
      url := 'https://dluxoplanejados.com.br/api/webhooks/whatsapp-confirmacao',
      headers := jsonb_build_object('content-type', 'application/json', 'x-webhook-secret', segredo),
      body := jsonb_build_object(
        'telefone', new.telefone,
        'codigo', substring(upper(new.conteudo) from 'DLX-[0-9A-F]{8}')
      )
    );
  end if;
  return null;
exception when others then
  -- O aviso ao site nunca pode impedir o Júnior de gravar a mensagem.
  return null;
end;
$$;

revoke execute on function public.jr_avisar_site_confirmacao() from public, anon, authenticated;

drop trigger if exists jr_avisar_site_confirmacao on public.mensagens_whatsapp;
create trigger jr_avisar_site_confirmacao
  after insert on public.mensagens_whatsapp
  for each row
  when (new.direcao = 'entrada' and new.conteudo ~* 'DLX-[0-9A-F]{8}')
  execute function public.jr_avisar_site_confirmacao();

-- Para desfazer:
--   drop trigger jr_avisar_site_confirmacao on public.mensagens_whatsapp;
--   drop function public.jr_avisar_site_confirmacao();
