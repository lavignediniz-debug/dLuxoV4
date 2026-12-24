/** Crédito em cima da foto: o elemento de fora precisa ser `relative`. */
export function Credito({ nome, noTopo = false }: { nome: string | null; noTopo?: boolean }) {
  if (!nome) return null;
  return (
    <span
      className={`pointer-events-none absolute right-0 z-[2] whitespace-nowrap bg-black/60 px-2 py-1 text-sm leading-tight text-white ${
        noTopo ? "top-0" : "bottom-0"
      }`}
    >
      {nome}
    </span>
  );
}
