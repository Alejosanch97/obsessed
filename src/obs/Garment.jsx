import { useId } from "react";

/* ════════════════════════════════════════════════════════════════
   Mockups de ropa (SVG propio): camiseta, buzo con capota y manga larga.
   Cada diseño tiene frente y espalda.
   ════════════════════════════════════════════════════════════════ */

const SHAPES = {
	tee: {
		body: "M96 22 Q150 40 204 22 L262 46 L296 112 L250 132 L236 106 L236 326 Q150 334 64 326 L64 106 L50 132 L4 112 L38 46 Z",
		neckFront: "M112 26 Q150 62 188 26",
		neckBack: "M112 26 Q150 40 188 26",
		folds: "M70 140 Q90 200 76 300 M230 150 Q214 220 226 300 M44 70 L58 118 M256 70 L242 118",
	},
	long: {
		body: "M96 22 Q150 40 204 22 L258 44 Q286 120 294 252 L262 258 Q252 176 236 122 L236 326 Q150 334 64 326 L64 122 Q48 176 38 258 L6 252 Q14 120 42 44 Z",
		neckFront: "M112 26 Q150 62 188 26",
		neckBack: "M112 26 Q150 40 188 26",
		folds: "M70 150 Q88 210 76 300 M230 150 Q214 220 226 300 M28 140 Q34 200 30 240 M272 140 Q266 200 270 240",
		cuffs: "M8 240 L38 245 M292 240 L262 245",
	},
	hood: {
		body: "M90 30 Q150 50 210 30 L262 52 Q290 128 296 256 L262 262 Q252 180 238 126 L240 330 Q150 340 60 330 L62 126 Q48 180 38 262 L4 256 Q10 128 38 52 Z",
		neckFront: "M104 34 Q150 -14 196 34 Q192 84 150 92 Q108 84 104 34 Z",
		neckBack: "M100 36 Q150 -6 200 36 Q200 96 150 104 Q100 96 100 36 Z",
		folds: "M70 150 Q88 210 78 300 M230 150 Q214 220 224 300 M26 150 Q32 210 28 246 M274 150 Q268 210 272 246",
		cuffs: "M6 244 L38 250 M294 244 L262 250 M62 316 Q150 326 240 316",
		pocket: "M98 236 L202 236 L216 300 L84 300 Z",
	},
};

/* Arte de cada diseño. `ink` = color de la tela, `print` = color principal de la estampa */
const ART = {
	touge: {
		front: ({ p, s }) => (
			<g>
				<text x="196" y="94" className="g-wide" fontSize="11" fill={p} textAnchor="end">OBSESSED</text>
				<text x="196" y="116" className="g-jp" fontSize="18" fill={s} textAnchor="end">峠</text>
			</g>
		),
		back: ({ p, s }) => (
			<g>
				<text x="150" y="160" className="g-jp" fontSize="104" fill={s} textAnchor="middle">峠</text>
				<path d="M92 252 C120 196 150 268 176 212 S214 214 210 176" fill="none" stroke={p} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 12" />
				<path d="M92 252 C120 196 150 268 176 212 S214 214 210 176" fill="none" stroke={p} strokeWidth="2" opacity="0.5" />
				<text x="150" y="282" className="g-wide" fontSize="19" fill={p} textAnchor="middle">TOUGE RUN</text>
				<text x="150" y="300" className="g-cond" fontSize="10" fill={p} textAnchor="middle" opacity="0.7">3:00 AM · OBSESSED · 執着</text>
			</g>
		),
	},
	shuchaku: {
		front: ({ p }) => (
			<g>
				<text x="150" y="150" className="g-wide" fontSize="22" fill={p} textAnchor="middle">OBSESSED</text>
				<text x="150" y="166" className="g-cond" fontSize="8.5" fill={p} textAnchor="middle" opacity="0.7">STREET CULTURE · 執着</text>
			</g>
		),
		back: ({ p, s }) => (
			<g>
				<text x="132" y="190" className="g-jp" fontSize="74" fill={s} textAnchor="middle">執</text>
				<text x="132" y="268" className="g-jp" fontSize="74" fill={s} textAnchor="middle">着</text>
				<text className="g-wide" fontSize="15" fill={p} transform="translate(190 126) rotate(90)">OBSESSED</text>
				<text x="150" y="304" className="g-cond" fontSize="9" fill={p} textAnchor="middle" opacity="0.75">NO ES UN HOBBY · ES UNA OBSESIÓN</text>
			</g>
		),
	},
	drift: {
		front: ({ s }) => (
			<g>
				<text x="198" y="104" className="g-jp" fontSize="12" fill={s} textAnchor="end">ドリフト部</text>
			</g>
		),
		back: ({ p, s }) => (
			<g>
				{[0, 1, 2, 3].map((i) => (
					<circle key={i} cx={104 + i * 30} cy={150 - i * 6} r={22 + i * 6} fill={p} opacity={0.07 + i * 0.02} />
				))}
				<text x="150" y="210" className="g-wide g-it" fontSize="40" fill={p} textAnchor="middle">DRIFT</text>
				<text x="150" y="238" className="g-wide g-it" fontSize="20" fill={s} textAnchor="middle">DEPT.</text>
				<text x="150" y="272" className="g-jp" fontSize="16" fill={p} textAnchor="middle">ドリフト部</text>
				<text x="150" y="296" className="g-cond" fontSize="9" fill={p} textAnchor="middle" opacity="0.6">SIDEWAYS SINCE DAY ONE · OBSESSED</text>
			</g>
		),
	},
	stance: {
		front: ({ s }) => (
			<g>
				<rect x="166" y="92" width="36" height="40" rx="3" fill="none" stroke={s} strokeWidth="2" />
				<text x="184" y="122" className="g-jp" fontSize="22" fill={s} textAnchor="middle">低</text>
			</g>
		),
		back: ({ p, s }) => (
			<g>
				<text x="150" y="196" className="g-jp g-outline" fontSize="120" fill="none" stroke={s} strokeWidth="2.5" textAnchor="middle">低</text>
				<text x="150" y="124" className="g-wide" fontSize="17" fill={p} textAnchor="middle">LOW IS A</text>
				<text x="150" y="226" className="g-wide" fontSize="21" fill={p} textAnchor="middle">LIFESTYLE</text>
				<path d="M98 270 L118 258 L152 254 L188 262 L204 270 Z" fill={p} />
				<circle cx="117" cy="271" r="7" fill={p} /><circle cx="187" cy="271" r="7" fill={p} />
				<path d="M80 280 L220 280" stroke={p} strokeWidth="1.5" opacity="0.5" />
				<text x="150" y="300" className="g-cond" fontSize="9" fill={p} textAnchor="middle" opacity="0.7">OBSESSED · STANCE CLUB</text>
			</g>
		),
	},
};

export const Garment = ({ shape = "tee", design = "touge", fabric = "#16161a", print = "#efe9df", accent = "#f4a340", side = "back" }) => {
	const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
	const S = SHAPES[shape];
	const Art = ART[design][side];
	const light = parseInt(fabric.slice(1, 3), 16) > 140;
	return (
		<svg className="ob-garment" viewBox="0 0 300 340" role="img" aria-label={`${shape} ${design} ${side}`}>
			<defs>
				<radialGradient id={`fab-${raw}`} cx="0.5" cy="0.35" r="0.75">
					<stop offset="0" stopColor="#fff" stopOpacity={light ? 0.18 : 0.1} />
					<stop offset="1" stopColor="#000" stopOpacity={light ? 0.18 : 0.35} />
				</radialGradient>
				<clipPath id={`clip-${raw}`}><path d={S.body} /></clipPath>
			</defs>
			<path d={S.body} fill={fabric} />
			<path d={S.body} fill={`url(#fab-${raw})`} />
			<g clipPath={`url(#clip-${raw})`}>
				<Art p={print} s={accent} />
				<path d={S.folds} fill="none" stroke={light ? "#000" : "#fff"} strokeOpacity="0.07" strokeWidth="6" strokeLinecap="round" />
			</g>
			{side === "front" ? (
				<path d={S.neckFront} fill={shape === "hood" ? fabric : "none"} stroke={light ? "#000" : "#fff"} strokeOpacity="0.22" strokeWidth={shape === "hood" ? 2 : 5} />
			) : (
				<path d={S.neckBack} fill={shape === "hood" ? fabric : "none"} stroke={light ? "#000" : "#fff"} strokeOpacity="0.18" strokeWidth={shape === "hood" ? 2 : 4} />
			)}
			{shape === "hood" && side === "front" && (
				<>
					<path d={S.pocket} fill="none" stroke={light ? "#000" : "#fff"} strokeOpacity="0.18" strokeWidth="2" />
					<path d="M136 90 L132 134 M164 90 L168 134" stroke={print} strokeWidth="2" strokeLinecap="round" />
				</>
			)}
			{S.cuffs && <path d={S.cuffs} fill="none" stroke={light ? "#000" : "#fff"} strokeOpacity="0.2" strokeWidth="3" />}
			<path d={S.body} fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="1" />
		</svg>
	);
};
