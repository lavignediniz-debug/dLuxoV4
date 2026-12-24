"use client";

import { useEffect, useRef, useState } from "react";
import s from "./casa.module.css";

/** Vídeo mudo da oficina: toca só quando aparece na tela e respeita quem pediu menos movimento. */
export function Filme() {
  const ref = useRef<HTMLVideoElement>(null);
  const paradoPeloVisitante = useRef(false);
  const [tocando, setTocando] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    paradoPeloVisitante.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) video.pause();
        else if (!paradoPeloVisitante.current) video.play().catch(() => {});
      },
      { threshold: 0.3 }
    );
    observador.observe(video);
    return () => observador.disconnect();
  }, []);

  const alternar = () => {
    const video = ref.current;
    if (!video) return;
    paradoPeloVisitante.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={s.filme}>
      <video
        ref={ref}
        src="/obras/oficina.mp4"
        poster="/obras/oficina.jpg"
        muted
        loop
        playsInline
        preload="none"
        aria-label="Oficina da dLuxo: ripas sendo montadas, corte de chapa e um bar pronto"
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
      />
      <button type="button" onClick={alternar}>
        {tocando ? "Pausar vídeo" : "Ver vídeo"}
      </button>
    </div>
  );
}
