interface Copo {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  soloEscritorio?: boolean;
}

// Coordenadas determinísticas para evitar diferencias de hidratación SSR/CSR
// y mantener un número reducido de nodos (12 en móvil, 24 en escritorio).
const COPOS: Copo[] = [
  { left: "4%", size: 5, duration: "15s", delay: "-2s", opacity: 0.55, drift: "18px" },
  { left: "11%", size: 3, duration: "19s", delay: "-9s", opacity: 0.4, drift: "-14px", soloEscritorio: true },
  { left: "18%", size: 6, duration: "17s", delay: "-5s", opacity: 0.6, drift: "22px" },
  { left: "24%", size: 4, duration: "21s", delay: "-13s", opacity: 0.45, drift: "-18px", soloEscritorio: true },
  { left: "31%", size: 5, duration: "16s", delay: "-7s", opacity: 0.5, drift: "16px" },
  { left: "37%", size: 3, duration: "22s", delay: "-15s", opacity: 0.4, drift: "-12px", soloEscritorio: true },
  { left: "43%", size: 6, duration: "18s", delay: "-3s", opacity: 0.55, drift: "20px" },
  { left: "49%", size: 4, duration: "20s", delay: "-11s", opacity: 0.45, drift: "-16px", soloEscritorio: true },
  { left: "55%", size: 5, duration: "16s", delay: "-8s", opacity: 0.55, drift: "15px" },
  { left: "61%", size: 3, duration: "23s", delay: "-17s", opacity: 0.4, drift: "-20px", soloEscritorio: true },
  { left: "67%", size: 6, duration: "17s", delay: "-4s", opacity: 0.6, drift: "18px" },
  { left: "73%", size: 4, duration: "20s", delay: "-12s", opacity: 0.45, drift: "-14px", soloEscritorio: true },
  { left: "79%", size: 5, duration: "15s", delay: "-6s", opacity: 0.5, drift: "20px" },
  { left: "85%", size: 3, duration: "21s", delay: "-14s", opacity: 0.4, drift: "-18px", soloEscritorio: true },
  { left: "91%", size: 6, duration: "18s", delay: "-1s", opacity: 0.55, drift: "16px" },
  { left: "96%", size: 4, duration: "19s", delay: "-10s", opacity: 0.45, drift: "-15px", soloEscritorio: true },
  { left: "8%", size: 4, duration: "22s", delay: "-16s", opacity: 0.45, drift: "12px" },
  { left: "27%", size: 5, duration: "19s", delay: "-4s", opacity: 0.5, drift: "-16px" },
  { left: "46%", size: 4, duration: "21s", delay: "-14s", opacity: 0.45, drift: "14px" },
  { left: "64%", size: 5, duration: "18s", delay: "-9s", opacity: 0.5, drift: "-18px" },
  { left: "82%", size: 4, duration: "20s", delay: "-3s", opacity: 0.45, drift: "15px" },
  { left: "14%", size: 5, duration: "24s", delay: "-18s", opacity: 0.4, drift: "-12px", soloEscritorio: true },
  { left: "52%", size: 6, duration: "22s", delay: "-6s", opacity: 0.5, drift: "18px", soloEscritorio: true },
  { left: "88%", size: 5, duration: "23s", delay: "-12s", opacity: 0.45, drift: "-16px", soloEscritorio: true },
];

export function NieveFondo() {
  return (
    <div
      aria-hidden="true"
      className="nieve-contenedor pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {COPOS.map((copo, indice) => (
        <span
          key={indice}
          className={`copo-nieve ${copo.soloEscritorio ? "hidden sm:block" : "block"}`}
          style={
            {
              left: copo.left,
              width: `${copo.size}px`,
              height: `${copo.size}px`,
              opacity: copo.opacity,
              animationDuration: copo.duration,
              animationDelay: copo.delay,
              "--nieve-drift": copo.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
