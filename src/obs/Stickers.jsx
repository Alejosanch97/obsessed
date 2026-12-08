/* ════════════════════════════════════════════════════════════════
   Stickers (pegatinas troqueladas). Cada uno tiene:
   - vb: viewBox del dibujo
   - slot: dónde se pega en el carro (coordenadas del SVG del carro 600×210)
   ════════════════════════════════════════════════════════════════ */

const W = "#fbf8f2"; // borde blanco del troquel

export const STICKERS = [
	{
		id: "banner", name: "Banner OBSESSED", vb: "0 0 300 44",
		slot: { x: 178, y: 128, w: 236, h: 20 },
		art: (
			<g>
				<path d="M14 4 H296 L286 40 H4 Z" fill="#141418" stroke={W} strokeWidth="5" strokeLinejoin="round" />
				<text x="150" y="31" textAnchor="middle" className="s-wide s-it" fontSize="25" fill="#f4a340">OBSESSED</text>
			</g>
		),
	},
	{
		id: "touge", name: "峠 Touge", vb: "0 0 100 100",
		slot: { x: 300, y: 96, w: 30, h: 30 },
		art: (
			<g>
				<circle cx="50" cy="50" r="45" fill="#141418" stroke={W} strokeWidth="6" />
				<circle cx="50" cy="50" r="35" fill="none" stroke="#f4a340" strokeWidth="2" />
				<text x="50" y="66" textAnchor="middle" className="s-jp" fontSize="44" fill={W}>峠</text>
			</g>
		),
	},
	{
		id: "wakaba", name: "Wakaba", vb: "0 0 100 100",
		slot: { x: 60, y: 112, w: 24, h: 24 },
		art: (
			<g stroke={W} strokeWidth="6" strokeLinejoin="round">
				<path d="M50 30 L50 94 L18 72 L18 8 Z" fill="#f2cf1d" />
				<path d="M50 30 L50 94 L82 72 L82 8 Z" fill="#23a455" />
			</g>
		),
	},
	{
		id: "low", name: "低 Low", vb: "0 0 100 100",
		slot: { x: 392, y: 114, w: 24, h: 24 },
		art: (
			<g>
				<rect x="6" y="6" width="88" height="88" rx="10" fill="#e63946" stroke={W} strokeWidth="6" />
				<text x="50" y="72" textAnchor="middle" className="s-jp" fontSize="58" fill={W}>低</text>
			</g>
		),
	},
	{
		id: "drift", name: "Drift", vb: "0 0 120 80",
		slot: { x: 200, y: 98, w: 46, h: 30 },
		art: (
			<g>
				<path d="M20 58 Q4 58 6 44 Q4 28 22 28 Q24 10 46 12 Q60 2 76 12 Q100 8 104 28 Q118 32 114 48 Q116 64 96 64 Q84 76 64 70 Q42 78 32 66 Q20 70 20 58 Z" fill={W} />
				<text x="60" y="52" textAnchor="middle" className="s-wide s-it" fontSize="22" fill="#141418">DRIFT</text>
			</g>
		),
	},
	{
		id: "kaicho", name: "会長 Hanko", vb: "0 0 100 100",
		slot: { x: 524, y: 120, w: 20, h: 20 },
		art: (
			<g>
				<rect x="6" y="6" width="88" height="88" rx="6" fill={W} />
				<rect x="14" y="14" width="72" height="72" rx="4" fill="none" stroke="#c8202f" strokeWidth="6" />
				<text x="50" y="47" textAnchor="middle" className="s-jp" fontSize="28" fill="#c8202f">会</text>
				<text x="50" y="78" textAnchor="middle" className="s-jp" fontSize="28" fill="#c8202f">長</text>
			</g>
		),
	},
];

export const StickerArt = ({ s, className = "" }) => (
	<svg className={`ob-sticker-art ${className}`} viewBox={s.vb} aria-hidden="true">{s.art}</svg>
);

/* Para pegar dentro del SVG del carro */
export const StickerOnCar = ({ s }) => (
	<svg x={s.slot.x} y={s.slot.y} width={s.slot.w} height={s.slot.h} viewBox={s.vb} className="ob-slap" overflow="visible">
		{s.art}
	</svg>
);
