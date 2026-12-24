import { titulo } from "./estilo";

const ACEITAS = [
  {
    nome: "Planta baixa cotada",
    texto: "O ambiente visto de cima, com as medidas escritas.",
    desenho: (
      <>
        <path d="M40 34H280V176H40ZM48 42H272V168H48Z" />
        <path d="M48 42H272V76H82V168H48Z" fill="#dddcdd" />
        <path d="M116 42V76M184 42V76M228 42V76M48 122H82" />
        <path d="M190 50H222V69H190ZM126 48H174V70H126ZM138 59H138.1M162 59H162.1" />
        <path d="M200 176V168H244V176M244 168A44 44 0 0 0 200 124V168" strokeWidth="1" />
        <g strokeWidth="1">
          <path d="M48 18H272M48 12V24M116 12V24M184 12V24M228 12V24M272 12V24" />
          <path d="M20 42V168M14 42H26M14 122H26M14 168H26" />
        </g>
        <text x="82" y="10">110</text>
        <text x="150" y="10">110</text>
        <text x="206" y="10">70</text>
        <text x="250" y="10">70</text>
        <text x="10" y="82" transform="rotate(-90 10 82)">130</text>
        <text x="10" y="145" transform="rotate(-90 10 145)">75</text>
      </>
    ),
  },
  {
    nome: "Vista da marcenaria",
    texto: "Os móveis de frente, com largura, altura e o acabamento de cada um.",
    desenho: (
      <>
        <path d="M34 178H286" strokeWidth="3" />
        <path d="M50 34H98V172H50ZM50 84H98M50 124H98" />
        <path d="M98 34H270V78H98M141 34V78M184 34V78M227 34V78M270 34V78" />
        <path d="M98 114H270V120H98ZM98 120V172H270V120M156 120V172M212 120V172M156 137H212M156 154H212M241 120V172" />
        <g strokeWidth="1">
          <path d="M50 18H270M50 12V24M98 12V24M184 12V24M270 12V24" />
          <path d="M300 34V172M294 34H306M294 78H306M294 114H306M294 172H306" />
        </g>
        <text x="74" y="10">70</text>
        <text x="141" y="10">120</text>
        <text x="227" y="10">120</text>
        <text x="312" y="56" transform="rotate(-90 312 56)">60</text>
        <text x="312" y="96" transform="rotate(-90 312 96)">50</text>
        <text x="312" y="143" transform="rotate(-90 312 143)">85</text>
      </>
    ),
  },
  {
    nome: "Corte ou detalhe",
    texto: "O móvel de lado, com a profundidade. Ajuda, mas não é obrigatório.",
    desenho: (
      <>
        <path d="M70 24V178M62 24V178" />
        <path d="M34 178H286" strokeWidth="3" />
        <path d="M70 34H128V84H70M70 59H122" />
        <path d="M70 112H176V118H70M70 118H168V170H70M164 122V166M70 144H160" />
        <path d="M70 170H154V178" />
        <g strokeWidth="1">
          <path d="M70 18H128M70 12V24M128 12V24" />
          <path d="M70 98H168M70 92V104M168 92V104" />
        </g>
        <text x="99" y="10">36</text>
        <text x="184" y="102">60</text>
      </>
    ),
  },
];

const RECUSADAS = [
  {
    nome: "Planta sem medidas",
    texto: "Sem número escrito, não calculamos.",
    desenho: (
      <>
        <path d="M40 24H280V176H40ZM48 32H272V168H48Z" />
        <path d="M48 32H272V66H82V168H48Z" fill="#dddcdd" />
        <path d="M116 32V66M184 32V66M228 32V66M48 122H82" />
        <path d="M200 176V168H244V176M244 168A44 44 0 0 0 200 124V168" strokeWidth="1" />
      </>
    ),
  },
  {
    nome: "Só o 3D ou foto",
    texto: "É bonito, mas não traz as medidas.",
    desenho: (
      <>
        <path d="M30 20H290V180H30ZM30 20L96 56M290 20L224 56M30 180L96 140M290 180L224 140M96 56H224V140H96Z" />
        <path d="M30 104L96 100H224V140M30 104V180M52 103V167M74 102V154M128 100V140M160 100V140M192 100V140" />
        <path d="M96 56V78H224V56M138 56V78M182 56V78" />
      </>
    ),
  },
  {
    nome: "Rascunho à mão",
    texto: "Precisa ser o desenho técnico do projeto.",
    desenho: (
      <>
        <path d="M44 36Q120 28 196 35T278 32Q283 100 276 168Q190 176 118 169T42 172Q48 100 44 36Z" />
        <path d="M46 74Q130 68 208 75T278 71M112 34Q108 54 114 73M190 34Q194 52 187 74" />
        <path d="M80 118Q104 104 128 118T122 146Q98 156 82 142T80 118M196 112Q214 108 236 113Q240 130 234 146Q214 150 198 145Q194 128 196 112" />
        <path d="M60 92Q74 88 88 93M146 92Q158 88 172 93" strokeWidth="1" />
      </>
    ),
  },
];

function Exemplo({ nome, texto, desenho, aceita }: (typeof ACEITAS)[number] & { aceita: boolean }) {
  return (
    <li>
      <svg
        viewBox="0 -8 320 200"
        aria-hidden="true"
        className={`w-full border bg-white ${aceita ? "border-[#0e0e0f]" : "border-[#a9a7a9] opacity-60"}`}
        fill="none"
        stroke="#0e0e0f"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="[&_text]:fill-[#0e0e0f] [&_text]:stroke-none [&_text]:text-[12px] [&_text]:[text-anchor:middle]">
          {desenho}
        </g>
      </svg>
      <p className="mt-3 text-lg">{nome}</p>
      <p className="mt-1 text-base leading-relaxed text-[#5b5a5c]">{texto}</p>
    </li>
  );
}

/** Desenhos do que serve e do que não serve para o orçamento grátis. */
export function ExemplosPlanta() {
  return (
    <div className="mt-8 space-y-12">
      {(
        [
          ["O que aceitamos", ACEITAS, true],
          ["O que não dá para calcular", RECUSADAS, false],
        ] as const
      ).map(([nome, exemplos, aceita]) => (
        <div key={nome}>
          <h3 className="text-2xl" style={titulo}>
            {nome}
          </h3>
          <ul className="mt-5 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
            {exemplos.map((e) => (
              <Exemplo key={e.nome} {...e} aceita={aceita} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
