import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Armario } from "@/components/novo/Armario";
import { BarraFixa } from "@/components/novo/BarraFixa";
import { ComoEFeito } from "@/components/novo/ComoEFeito";
import { Filme } from "@/components/novo/Filme";
import { EMAIL, INSTAGRAM, WHATSAPP_EXIBICAO, linkWhatsApp } from "@/components/novo/contato";
import { Credito } from "@/components/novo/Credito";
import { EXEMPLOS } from "@/components/novo/exemplos";
import { GALERIA, VISITA } from "@/components/novo/fotos";
import s from "@/components/novo/casa.module.css";

const MARCAR = "Olá! Vim pelo site da dLuxo e quero marcar uma conversa sobre um projeto.";

const PASSOS = [
  ["Diga onde é a obra", "Pelo CEP. Atendemos Salvador, Lauro de Freitas e o Litoral Norte."],
  ["Escolha um ambiente", "Envie a planta cotada, com os móveis detalhados e os acabamentos, em PDF ou imagem."],
  [
    "Veja as faixas de preço",
    "Na hora, na tela, com os materiais indicados. Fica salvo para você voltar.",
  ],
];

const DESTAQUES = [
  ["Acabamento fino", "Encaixe, borda e alinhamento conferidos peça por peça."],
  ["Móveis personalizados", "Cada peça é desenhada para o seu espaço e o seu uso."],
  ["Curvas e orgânicos", "Móveis e painéis que seguem o traço do projeto."],
  ["Painéis e forros", "Paredes e tetos inteiros em madeira, com portas e luz embutidas."],
];

const OBRA = "Olá! Vim pelo site da dLuxo e quero falar sobre uma obra.";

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
          <div>
            <h1>Móveis planejados em Salvador, feitos sob medida para o projeto do seu arquiteto.</h1>
            <p>
              Marcenaria especializada, com acabamento impecável. Móveis sob medida, painéis, forros e peças em
              curva, para casas, edifícios e shopping centers.
            </p>
          </div>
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
          <p>Toque nas marcações para ver cada móvel de perto. Tudo nas fotos foi feito por nós.</p>
        </div>
        <ComoEFeito paginas={EXEMPLOS.map(({ slug, titulo }) => ({ slug, titulo }))} />
      </section>

      <section id="obras" className={s.obras}>
        <div className={s.titulo}>
          <h2>Feito por nós.</h2>
          <Link href="/projetos">Ver todas as obras</Link>
        </div>
        {GALERIA.map((linha, i) => (
          <div key={i} className={s.fila}>
            {linha.map(({ foto, titulo, detalhe, credito }) => {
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
                      sizes={proporcao > 1 ? "(min-width: 821px) 70vw, 80vw" : "(min-width: 821px) 40vw, 80vw"}
                    />
                    <Credito nome={credito} />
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

      <section className={s.destaques}>
        <h2>O que fazemos de melhor.</h2>
        <ul>
          {DESTAQUES.map(([nome, texto]) => (
            <li key={nome}>
              <h3>{nome}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="construtoras" className={s.construtoras}>
        <h2>Para construtoras e áreas comuns.</h2>
        <div>
          <p>
            Somos especialistas em áreas comuns de edifícios: recepções, salões, lounges e salas de reunião.
            Trabalhamos com construtoras e temos obras de grande porte em shopping centers.
          </p>
          <a className={`${s.botao} ${s.claro}`} href={linkWhatsApp(OBRA)} target="_blank" rel="noopener noreferrer">
            Falar sobre uma obra
          </a>
        </div>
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
            src={VISITA.foto}
            alt={`${VISITA.titulo}. ${VISITA.detalhe}`}
            fill
            sizes="(min-width: 821px) 50vw, 80vw"
          />
          <Credito nome={VISITA.credito} />
        </div>
        <div className={s.texto}>
          <h2>Vamos conversar.</h2>
          <p className={s.agenda}>Atendemos com hora marcada, em Salvador e no Litoral Norte.</p>
          <a className={s.botao} href={linkWhatsApp(MARCAR)} target="_blank" rel="noopener noreferrer">
            Marcar pelo WhatsApp
          </a>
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
