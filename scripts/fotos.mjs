// Gera, antes do build, as versões menores das fotos do site em public/fotos.
// O Firebase App Hosting desliga a redução automática do Next: sem isto, o
// celular baixa a mesma foto grande do computador.
import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { LARGURAS } from "../src/lib/larguras-fotos.mjs";

const ORIGEM = "src/fotos";
const DESTINO = "public/fotos";
const QUALIDADE = 74;

const arquivos = (await readdir(ORIGEM, { recursive: true })).filter((f) => f.endsWith(".jpg"));
const nomes = arquivos.map((f) => path.basename(f, ".jpg"));
const repetido = nomes.find((n, i) => nomes.indexOf(n) !== i);
if (repetido) throw new Error(`Duas fotos com o mesmo nome: ${repetido}.jpg. Renomeie uma delas.`);

await rm(DESTINO, { recursive: true, force: true });
await mkdir(DESTINO, { recursive: true });
for (const [i, arquivo] of arquivos.entries()) {
  await Promise.all(
    LARGURAS.map((largura) =>
      sharp(path.join(ORIGEM, arquivo))
        .rotate()
        .resize({ width: largura, withoutEnlargement: true })
        .webp({ quality: QUALIDADE, smartSubsample: true })
        .toFile(path.join(DESTINO, `${nomes[i]}-${largura}.webp`))
    )
  );
}
console.log(`${arquivos.length} fotos em ${LARGURAS.length} tamanhos.`);
