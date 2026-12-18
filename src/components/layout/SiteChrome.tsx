"use client";

import { usePathname } from "next/navigation";

/**
 * Esconde o menu e o rodapé do site atual nas páginas do visual novo (/novo),
 * que têm cabeçalho e rodapé próprios. Some quando o visual novo virar o principal.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/novo")) return null;
  return <>{children}</>;
}
