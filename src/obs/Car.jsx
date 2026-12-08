import { useId } from "react";

/* ════════════════════════════════════════════════════════════════
   Carro de perfil (coupé estilo JDM). SVG propio, sin marcas reales.
   props:
   - paint:  color de la pintura
   - finish: "gloss" | "satin" | "matte"
   - tint:   0 (sin polarizado) … 1 (polarizado total)
   - stickers: array de componentes/elementos para pegar en la carrocería
   - lights: true = faros y stops encendidos
   El carro mira hacia la DERECHA (va hacia adelante →).
   ════════════════════════════════════════════════════════════════ */

// Silueta dibujada mirando a la izquierda; luego se espeja.
const BODY =
	"M24 150 L20 134 Q22 121 40 117 L124 109 Q166 105 208 101 Q240 83 274 75 Q322 67 368 70 Q418 77 476 97 L526 99 Q547 102 552 109 L555 138 Q554 150 541 152 L506 152 A41 41 0 0 0 424 152 L166 152 A41 41 0 0 0 84 152 Z";
const GLASS = "M220 99 Q246 85 276 78 Q320 71 362 74 Q398 80 430 95 Z";
const WING = "M484 74 L550 64 Q557 64 555 71 L492 82 Z";

export const WHEELS = { rear: { x: 135, y: 152 }, front: { x: 475, y: 152 }, w: 600, h: 210 };

const Wheel = ({ cx, cy, spinClass }) => (
	<g transform={`translate(${cx} ${cy})`}>
		<circle r="35" fill="#0b0b0d" />
		<circle r="33" fill="none" stroke="#1d1d21" strokeWidth="4" />
		<g className={`ob-rim ${spinClass || ""}`}>
			<circle r="24" fill="#c9c6bf" />
			<circle r="24" fill="url(#ob-rim-shade)" />
			{[0, 72, 144, 216, 288].map((a) => (
				<path key={a} d="M-3.2 -6 L-5.5 -22 L5.5 -22 L3.2 -6 Z" fill="#2a2a2e" transform={`rotate(${a})`} />
			))}
			<circle r="6.5" fill="#8e8b84" />
			<circle r="2.4" fill="#2a2a2e" />
		</g>
		{/* disco y caliper visibles detrás de los rayos */}
		<path d="M-14 -16 A21 21 0 0 1 8 -20" stroke="#d83a3a" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9" />
	</g>
);

export const Car = ({ paint = "#ece7dc", finish = "gloss", tint = 0.55, stickers = null, lights = true, spinClass = "", className = "" }) => {
	const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
	const id = (n) => `${n}-${raw}`;
	const shine = finish === "gloss" ? 0.55 : finish === "satin" ? 0.28 : 0.08;

	return (
		<svg className={`ob-car ${className}`} viewBox="0 0 600 210" overflow="visible" role="img" aria-label="Carro estilo JDM">
			<defs>
				<linearGradient id={id("paint")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={paint} />
					<stop offset="0.55" stopColor={paint} />
					<stop offset="1" stopColor="#000" stopOpacity="0.55" />
				</linearGradient>
				<linearGradient id={id("shine")} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#fff" stopOpacity="0" />
					<stop offset="0.35" stopColor="#fff" stopOpacity={shine} />
					<stop offset="0.5" stopColor="#fff" stopOpacity="0" />
					<stop offset="0.72" stopColor="#fff" stopOpacity={shine * 0.6} />
					<stop offset="1" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
				<linearGradient id={id("glass")} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#9fb3c8" />
					<stop offset="1" stopColor="#3d4a5a" />
				</linearGradient>
				<radialGradient id="ob-rim-shade" cx="0.35" cy="0.3" r="0.8">
					<stop offset="0" stopColor="#fff" stopOpacity="0.5" />
					<stop offset="1" stopColor="#000" stopOpacity="0.35" />
				</radialGradient>
				<radialGradient id={id("beam")} cx="0" cy="0.5" r="1">
					<stop offset="0" stopColor="#fff3d6" stopOpacity="0.55" />
					<stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
				</radialGradient>
				<clipPath id={id("bodyclip")}><path d={BODY} transform="translate(600 0) scale(-1 1)" /></clipPath>
			</defs>

			{/* sombra en el piso */}
			<ellipse cx="300" cy="190" rx="285" ry="11" fill="#000" opacity="0.55" />

			{/* haz de los faros */}
			{lights && <path d="M566 118 L760 96 L760 168 Z" fill={`url(#${id("beam")})`} className="ob-beam" />}

			<g transform="translate(600 0) scale(-1 1)">
				<path d={WING} fill={`url(#${id("paint")})`} stroke="#000" strokeOpacity="0.35" />
				<path d="M500 80 L506 100 M538 70 L541 102" stroke="#151519" strokeWidth="4" />
				<path d={BODY} fill={`url(#${id("paint")})`} />
				<path d={BODY} fill={`url(#${id("shine")})`} />
				{/* línea de hombro y faldón */}
				<path d="M60 120 Q300 106 548 112" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.4" fill="none" />
				<path d="M168 146 L424 146" stroke="#000" strokeOpacity="0.35" strokeWidth="5" />
				{/* ventanas con polarizado */}
				<path d={GLASS} fill={`url(#${id("glass")})`} />
				<path d={GLASS} fill="#06070a" opacity={0.15 + tint * 0.82} />
				<path d="M232 97 Q258 84 286 79" stroke="#fff" strokeOpacity={0.35 - tint * 0.25} strokeWidth="3" fill="none" />
				<path d="M334 72 L342 98" stroke="#15151a" strokeWidth="6" />
				{/* puertas y espejo */}
				<path d="M210 102 L204 146 M342 98 L346 146" stroke="#000" strokeOpacity="0.28" strokeWidth="1.3" fill="none" />
				<path d="M222 101 L208 97 L212 91 L228 95 Z" fill="#15151a" />
				<path d="M60 124 L150 116" stroke="#000" strokeOpacity="0.3" strokeWidth="1.2" />
				<path d="M20 146 L70 148" stroke="#111" strokeWidth="4" strokeLinecap="round" />
				<path d="M310 108 L326 108" stroke="#000" strokeOpacity="0.45" strokeWidth="2.4" strokeLinecap="round" />
				{/* faro (adelante) y stop (atrás) */}
				<path d="M30 118 L80 112 L82 118 L33 124 Z" fill={lights ? "#fff6dc" : "#cfcfcf"} className={lights ? "ob-headlight" : ""} />
				<path d="M540 102 L553 104 L553 116 L541 114 Z" fill={lights ? "#ff2b3d" : "#7a1f27"} className={lights ? "ob-taillight" : ""} />
				{/* escape */}
				<rect x="512" y="146" width="18" height="6" rx="3" fill="#2b2b30" />
			</g>

			{/* stickers (no espejados para que se lean bien) */}
			{stickers && <g clipPath={`url(#${id("bodyclip")})`}>{stickers}</g>}

			<Wheel cx={WHEELS.rear.x} cy={WHEELS.rear.y} spinClass={spinClass} />
			<Wheel cx={WHEELS.front.x} cy={WHEELS.front.y} spinClass={spinClass} />
		</svg>
	);
};
