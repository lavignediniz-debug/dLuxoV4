import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Armario } from "@/components/novo/Armario";
import { BarraFixa } from "@/components/novo/BarraFixa";
import { ComoEFeito } from "@/components/novo/ComoEFeito";
import { Filme } from "@/components/novo/Filme";
import { EMAIL, ENDERECO, INSTAGRAM, LINK_MAPA, WHATSAPP_EXIBICAO, linkWhatsApp } from "@/components/novo/contato";
import { FOTO_VISITA, GALERIA } from "@/components/novo/fotos";
import s from "@/components/novo/casa.module.css";

const PASSOS = [
  ["Diga onde é a obra", "Pelo CEP. Atendemos Salvador, Lauro de Freitas e o Litoral Norte."],
  ["Envie a planta ou o 3D", "Quantos ambientes quiser, em PDF ou imagem. Orçamos com o que você tiver."],
  [
    "Veja as faixas de preço",
    "Ambiente por ambiente, na tela, com os materiais indicados. Fica salvo para você voltar.",
  ],
];

const ETAPAS = [
  ["Projeto", "Lemos o projeto do arquiteto e devolvemos o caderno técnico para aprovação."],
  ["Medição", "Com piso, forro e pedras já instalados. A medida é a real."],
  ["Produção", "Corte, usinagem e fita nos quatro topos de cada peça."],
  ["Montagem", "Montamos, regulamos e entregamos limpo. Você acompanha pelo WhatsApp."],
];

export default function Inicio() {
  return (
    <main className={s.casa}>
      <div className={s.abertura}>
        <Armario />
        <div className={s.base}>
          <h1>Móveis planejados em Salvador, feitos sob medida para o projeto do seu arquiteto.</h1>
          <Link href="/orcamento" className={s.botao}>
            Fazer orçamento grátis
          </Link>
        </div>
      </div>

      <section id="orcamento" className={s.orcamento}>
        <div>
          <h2>Saiba quanto custa antes de falar com a gente.</h2>
          <Link href="/orcamento" className={`${s.botao} ${s.claro}`}>
            Fazer orçamento grátis
          </Link>
          <p className={s.nota}>Sem CPF e sem ligação de vendedor.</p>
        </div>
        <ol>
          {PASSOS.map(([nome, texto]) => (
            <li key={nome}>
              <strong>{nome}</strong>
              {texto}
            </li>
          ))}
        </ol>
      </section>

      <section id="feito" className={s.feito}>
        <div className={s.cabeca}>
          <h2>Abra e veja como é feito.</h2>
          <p>O que faz um móvel durar em Salvador quase nunca aparece na foto. Toque nos pontos do desenho.</p>
        </div>
        <ComoEFeito />
      </section>

      <section id="obras" className={s.obras}>
        <div className={s.titulo}>
          <h2>Feito por nós.</h2>
          <Link href="/projetos">Ver todas as obras</Link>
        </div>
        {GALERIA.map((linha, i) => (
          <div key={i} className={s.fila}>
            {linha.map(({ foto, titulo, detalhe }) => {
              const proporcao = foto.width / foto.height;
              return (
                <figure
                  key={titulo}
                  className={proporcao > 1 ? s.larga : undefined}
                  style={{ "--r": proporcao } as CSSProperties}
                >
                  <div className={s.quadro}>
                    <Image
                      src={foto}
                      alt={`${titulo}. ${detalhe}`}
                      fill
                      sizes={proporcao > 1 ? "(min-width: 821px) 70vw, 100vw" : "(min-width: 821px) 40vw, 100vw"}
                    />
                  </div>
                  <figcaption>
                    {titulo}
                    <span>{detalhe}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ))}
      </section>

      <section id="etapas" className={s.etapas}>
        <div className={s.oficina}>
          <h2>Um só responsável, do desenho à montagem.</h2>
          <Filme />
        </div>
        <ol>
          {ETAPAS.map(([nome, texto]) => (
            <li key={nome}>
              <b>{nome}</b>
              {texto}
            </li>
          ))}
        </ol>
      </section>

      <section id="contato" className={s.contato}>
        <div className={s.foto}>
          <Image
            src={FOTO_VISITA}
            alt="Mão abrindo uma porta com puxador usinado na própria chapa"
            fill
            sizes="(min-width: 821px) 50vw, 100vw"
          />
        </div>
        <div className={s.texto}>
          <h2>Venha conversar.</h2>
          <address>
            {ENDERECO.map((linha) => (
              <span key={linha}>{linha}</span>
            ))}
          </address>
          <div className={s.acoes}>
            <a className={s.botao} href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              Chamar no WhatsApp
            </a>
            <a className={s.botao} href={LINK_MAPA} target="_blank" rel="noopener noreferrer">
              Como chegar
            </a>
          </div>
          <dl>
            <div>
              <dt>WhatsApp</dt>
              <dd>{WHATSAPP_EXIBICAO}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </dd>
            </div>
            <div>
              <dt>Instagram</dt>
              <dd>
                <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer">
                  @{INSTAGRAM}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <BarraFixa />
    </main>
  );
}
