-- Fila de fotos do Instagram: guarda os caminhos das fotos (bucket dluxo-instagram-midia)
-- de cada post. Só acrescenta uma coluna; não mexe em nenhum dado existente.
alter table marketing.posts_instagram
  add column if not exists media_paths text[] not null default '{}';
