-- Trava do orçamento grátis: consumo da IA por pessoa, por internet e por dia.
-- Só cria uma tabela nova; não mexe em nenhum dado existente.
create table if not exists comercial.uso_orcamento (
  id text primary key default gen_random_uuid()::text,
  tipo text not null,
  chave text not null,
  criado_em timestamptz not null default now()
);
create index if not exists uso_orcamento_tipo_chave_criado_em_idx
  on comercial.uso_orcamento (tipo, chave, criado_em);
alter table comercial.uso_orcamento enable row level security;
