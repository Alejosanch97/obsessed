import { useState, useEffect, useRef, useCallback } from "react";
import { Car, WHEELS } from "../obs/Car";
import { Garment } from "../obs/Garment";
import { STICKERS, StickerArt, StickerOnCar } from "../obs/Stickers";
import "../Styles/home.css";

/* ════════════════════════════════════════════════════════════════
   OBSESSED — 執着 — Linktree de cultura callejera JDM
   ────────────────────────────────────────────────────────────────
   • Portada: semáforo de salida → el carro arranca con humo.
     Mantén presionado = burnout (vibra). Suelta = ¡sale disparado!
   • Al hacer scroll el tacómetro sube y la marcha cambia por sección.
   • Links como placas japonesas. Merch en carrusel 3D con mockups.
   • Stickers: tócalos y se pegan en el carro.
   • Wrap: cambia color, acabado y polarizado del carro en vivo.
   Todo lo editable está en DATA.
   ════════════════════════════════════════════════════════════════ */

/* ═══════════════ DATA ═══════════════ */
const IG_COMMUNITY = "https://www.instagram.com/nelsonsanchez_/";
// 👉 Cambia este link por el Instagram oficial de OBSESSED cuando lo tengas
const IG_OBSESSED = "https://www.instagram.com/nelsonsanchez_/";
const IG_HANDLE = "@obsessed";
const WHATSAPP = "573147836328";
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

const PLATES = [
	{ id: "boss", style: "black", top: "会長", num: "01", t: "Comunidad", s: "Nelson Sánchez · el jefe del garage", url: IG_COMMUNITY, ext: true },
	{ id: "ig", style: "white", top: "インスタ", num: "500", t: "Instagram", s: `${IG_HANDLE} · la cuenta oficial`, url: IG_OBSESSED, ext: true },
	{ id: "merch", style: "yellow", top: "グッズ", num: "580", t: "Merch", s: "Ropa deportiva del garage", url: "#merch" },
	{ id: "stickers", style: "green", top: "ステッカー", num: "88", t: "Stickers", s: "Arma tu combo y pídelo", url: "#stickers" },
	{ id: "wrap", style: "blue", top: "ラッピング", num: "35", t: "Wrap & polarizado", s: "Cotiza por WhatsApp", url: wa("Hola OBSESSED 🏁 quiero cotizar wrap / polarizado para mi carro. Mi carro es: "), ext: true },
];

const MERCH = [
	{ id: "touge", shape: "tee", name: "Touge Run", jp: "峠", type: "Camiseta oversize", fabric: "#141418", print: "#efe9df", accent: "#f4a340" },
	{ id: "shuchaku", shape: "hood", name: "執着 Hoodie", jp: "執着", type: "Buzo con capota", fabric: "#5a5d63", print: "#efe9df", accent: "#e63946" },
	{ id: "drift", shape: "long", name: "Drift Dept.", jp: "ドリフト", type: "Manga larga", fabric: "#ece8e0", print: "#141418", accent: "#e63946" },
	{ id: "stance", shape: "tee", name: "Low Lifestyle", jp: "低", type: "Camiseta", fabric: "#c9b99b", print: "#2a241c", accent: "#2a241c" },
];
const SIZES = ["S", "M", "L", "XL"];

/* Colores del carro (los eliges en Stickers y se guardan en el celular) */
const PAINTS = [
	{ id: "pearl", name: "Blanco perla", c: "#ece7dc", f: "gloss" },
	{ id: "sat-black", name: "Negro satín", c: "#1e1e22", f: "satin" },
	{ id: "midnight", name: "Morado medianoche", c: "#3c1f62", f: "gloss" },
	{ id: "cement", name: "Gris cemento", c: "#8a8d8c", f: "matte" },
	{ id: "electric", name: "Azul eléctrico", c: "#1d4fd0", f: "gloss" },
	{ id: "sodium", name: "Naranja sodio", c: "#e2702a", f: "gloss" },
	{ id: "tail", name: "Rojo stop", c: "#b3141f", f: "gloss" },
	{ id: "forest", name: "Verde touge", c: "#2f5a43", f: "satin" },
];
const FINISHES = [["gloss", "Brillante"], ["satin", "Satinado"], ["matte", "Mate"]];
const GARAGE_KEY = "obs-garage";
const DEFAULT_GARAGE = { paint: "pearl", finish: "gloss", vlt: 20, stickers: { banner: true } };
const loadGarage = () => {
	try { return { ...DEFAULT_GARAGE, ...JSON.parse(localStorage.getItem(GARAGE_KEY) || "{}") }; } catch { return DEFAULT_GARAGE; }
};
const tintOf = (vlt) => Math.min(0.97, 0.15 + ((70 - vlt) / 65) * 0.82);
const paintOf = (g) => PAINTS.find((p) => p.id === g.paint) || PAINTS[0];

const GEARS = [
	{ g: "N", jp: "", label: "Salida" },
	{ g: "1", jp: "1速", label: "Ruta" },
	{ g: "2", jp: "2速", label: "Merch" },
	{ g: "3", jp: "3速", label: "Stickers" },
	{ g: "4", jp: "4速", label: "Comunidad" },
];

/* ═══════════════ HELPERS ═══════════════ */
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* ok */ } };
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Sprite de humo (se dibuja una vez y se reutiliza) */
const makeSmokeSprite = () => {
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const x = c.getContext("2d");
	const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
	g.addColorStop(0, "rgba(232,232,236,0.85)");
	g.addColorStop(0.45, "rgba(210,212,220,0.35)");
	g.addColorStop(1, "rgba(200,200,210,0)");
	x.fillStyle = g;
	x.fillRect(0, 0, 128, 128);
	return c;
};

/* Skyline de Tokio-Bogotá generado (con ventanas encendidas) */
const Skyline = () => {
	const blocks = [];
	let x = 0, seed = 7;
	const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
	while (x < 1200) {
		const w = 34 + rnd() * 60, h = 50 + rnd() * 150;
		blocks.push({ x, w, h });
		x += w + 4;
	}
	return (
		<svg className="ob-skyline" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
			{blocks.map((b, i) => (
				<g key={i}>
					<rect x={b.x} y={220 - b.h} width={b.w} height={b.h} fill="#141826" />
					{Array.from({ length: Math.floor(b.h / 14) }).map((_, r) =>
						Array.from({ length: Math.floor(b.w / 10) }).map((__, c) =>
							rnd() > 0.78 ? <rect key={`${r}-${c}`} x={b.x + 4 + c * 10} y={226 - b.h + r * 14} width="4" height="6" fill={rnd() > 0.5 ? "#f4a340" : "#cfd6ff"} opacity={0.35 + rnd() * 0.5} /> : null
						)
					)}
				</g>
			))}
			{/* letrero vertical estilo Shinjuku */}
			<rect x="852" y="36" width="22" height="120" fill="#2a1418" />
			<text x="863" y="60" fill="#ff4d5e" fontSize="16" textAnchor="middle" className="ob-neon">走</text>
			<text x="863" y="84" fill="#ff4d5e" fontSize="16" textAnchor="middle" className="ob-neon">り</text>
			<text x="863" y="108" fill="#ff4d5e" fontSize="16" textAnchor="middle" className="ob-neon">屋</text>
		</svg>
	);
};

/* ═══════════════ ICONS ═══════════════ */
const Icon = ({ name, size = 20 }) => {
	const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
	switch (name) {
		case "arrow": return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
		case "up": return <svg {...p}><path d="M7 17L17 7M9 7h8v8" /></svg>;
		case "whatsapp": return <svg {...p} strokeWidth="1.5"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.5z" /><path d="M9 8.6c.2-.5.9-.6 1.2-.1l.7 1.3c.2.3.1.7-.2.9l-.5.4c.5 1.1 1.4 2 2.5 2.5l.4-.5c.2-.3.6-.4.9-.2l1.3.7c.5.3.4 1-.1 1.2-2.9 1.3-7.5-3.3-6.2-6.2z" fill="currentColor" stroke="none" /></svg>;
		case "instagram": return <svg {...p} strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>;
		case "flip": return <svg {...p}><path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2" /><path d="M20 4v4h-4M4 20v-4h4" /></svg>;
		case "share": return <svg {...p}><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5" /><path d="M5 12v7h14v-7" /></svg>;
		default: return null;
	}
};

/* ═══════════════ PORTADA ═══════════════ */
const Hero = ({ shared, garage }) => {
	const heroRef = useRef(null);
	const carRef = useRef(null);
	const canvasRef = useRef(null);
	const [lights, setLights] = useState(0); // 0 apagado · 1-3 ámbar · 4 verde
	const [phase, setPhase] = useState("wait"); // wait | cruise | burn | launch
	const [carPos, setCarPos] = useState("off-left"); // off-left | home | off-right | snap-left
	const [titleIn, setTitleIn] = useState(false);
	const sim = useRef({ phase: "wait", speed: 0, road: 0, smoke: 0, rimRear: 0, rimFront: 0, parts: [] });
	const timers = useRef([]);
	const burnTimer = useRef(null);
	const buzzTimer = useRef(null);

	const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
	const setP = (p) => { sim.current.phase = p; setPhase(p); };

	/* Secuencia de salida: ámbar, ámbar, ámbar, ¡verde! */
	const startSequence = useCallback((fromHome) => {
		timers.current.forEach(clearTimeout);
		timers.current = [];
		setLights(0);
		[1, 2, 3].forEach((n) => later(() => { setLights(n); buzz(8); }, 60 + n * 170));
		later(() => {
			setLights(4);
			buzz([30, 20, 60]);
			if (fromHome) launch();
			else {
				setCarPos("home");
				setP("cruise");
				sim.current.speed = 2400;
				sim.current.smoke = 0.8;
				setTitleIn(true);
			}
		}, 60 + 4 * 170);
		later(() => setLights(0), 60 + 4 * 170 + 1100);
	}, []); // eslint-disable-line react-hooks/exhaustive-deps

	const launch = () => {
		setP("launch");
		sim.current.speed = 2800;
		sim.current.smoke = 0.6;
		setCarPos("off-right");
		later(() => setCarPos("snap-left"), 650);
		later(() => setCarPos("home"), 720);
		later(() => setP("cruise"), 1500);
	};

	useEffect(() => {
		later(() => startSequence(false), 60);
		return () => { timers.current.forEach(clearTimeout); clearInterval(buzzTimer.current); };
	}, [startSequence]);

	/* Mantener presionado = burnout; soltar = salida */
	const down = (e) => {
		if (e.target.closest("button, a")) return;
		if (sim.current.phase !== "cruise") return;
		clearTimeout(burnTimer.current);
		burnTimer.current = setTimeout(() => {
			setP("burn");
			buzz(40);
			buzzTimer.current = setInterval(() => buzz([25, 35, 25]), 380);
		}, 170);
	};
	const up = (cancelled) => {
		clearTimeout(burnTimer.current);
		clearInterval(buzzTimer.current);
		if (sim.current.phase === "burn") {
			if (cancelled) setP("cruise");
			else { buzz([60, 30, 90]); launch(); }
		}
	};

	/* Bucle: carretera, ruedas, humo y tacómetro */
	useEffect(() => {
		const hero = heroRef.current, cv = canvasRef.current, carEl = carRef.current;
		if (!hero || !cv || !carEl) return;
		const ctx = cv.getContext("2d");
		const sprite = makeSmokeSprite();
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		const size = () => { cv.width = hero.clientWidth * dpr; cv.height = hero.clientHeight * dpr; };
		size();
		window.addEventListener("resize", size);
		const rims = () => carEl.querySelectorAll(".ob-rim");
		const S = sim.current;
		const still = reduced();
		let raf, last = performance.now(), visible = true;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
		io.observe(hero);

		const frame = (now) => {
			raf = requestAnimationFrame(frame);
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const boost = Math.min(shared.current.scrollV * 0.9, 2200);
			let target = 0;
			if (S.phase === "cruise") target = still ? 0 : 300 + boost;
			if (S.phase === "launch") target = 2600;
			if (S.phase === "burn") target = 0;
			S.speed += (target - S.speed) * Math.min(1, dt * (S.phase === "launch" ? 3 : 1.6));
			S.road += S.speed * dt;

			// tacómetro (compartido con el tablero)
			const rpm = S.phase === "burn" ? 0.88 + Math.random() * 0.1 : Math.min(1, 0.1 + S.speed / 3000 + (S.phase === "wait" ? 0 : 0.02));
			shared.current.rpm += (rpm - shared.current.rpm) * 0.2;

			if (!visible) return;
			hero.style.setProperty("--road", `${-(S.road % 140)}px`);
			hero.style.setProperty("--rail", `${-((S.road * 0.8) % 48)}px`);
			hero.style.setProperty("--lamp", `${-((S.road * 0.45) % 230)}px`);
			hero.style.setProperty("--city", `${-((S.road * 0.06) % 600)}px`);

			// ruedas
			const cw = carEl.clientWidth || 300;
			const rpx = (35 * cw) / 600;
			const dRoad = (S.speed * dt) / rpx * 57.3;
			S.rimFront = (S.rimFront + dRoad) % 360;
			S.rimRear = (S.rimRear + (S.phase === "burn" ? 2400 * dt : dRoad)) % 360;
			const r = rims();
			if (r[0]) r[0].setAttribute("transform", `rotate(${S.rimRear})`);
			if (r[1]) r[1].setAttribute("transform", `rotate(${S.rimFront})`);

			// humo desde la rueda trasera
			const hb = hero.getBoundingClientRect(), cb = carEl.getBoundingClientRect();
			const ex = (cb.left - hb.left + (WHEELS.rear.x / 600) * cb.width) * dpr;
			const ey = (cb.top - hb.top + (186 / 210) * cb.height) * dpr;
			let rate = 0;
			if (S.phase === "burn") rate = 95;
			if (S.smoke > 0) { rate = Math.max(rate, 60); S.smoke -= dt; }
			if (!still) {
				const n = rate * dt + (Math.random() < (rate * dt) % 1 ? 1 : 0);
				for (let i = 0; i < Math.floor(n); i++) {
					S.parts.push({
						x: ex + (Math.random() - 0.5) * 20 * dpr, y: ey - Math.random() * 8 * dpr,
						vx: (-40 - Math.random() * 120) * dpr, vy: (-20 - Math.random() * 50) * dpr,
						r: (20 + Math.random() * 26) * dpr, g: (60 + Math.random() * 80) * dpr,
						life: 1.6 + Math.random() * 1.4, max: 3,
					});
				}
			}
			if (S.parts.length > 260) S.parts.splice(0, S.parts.length - 260);
			ctx.clearRect(0, 0, cv.width, cv.height);
			for (let i = S.parts.length - 1; i >= 0; i--) {
				const p = S.parts[i];
				p.life -= dt;
				if (p.life <= 0) { S.parts.splice(i, 1); continue; }
				p.x += (p.vx - S.speed * 0.7 * dpr) * dt;
				p.y += p.vy * dt;
				p.vx *= 0.985; p.vy *= 0.99;
				p.r += p.g * dt;
				ctx.globalAlpha = Math.min(0.62, (p.life / p.max) * 0.7);
				ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
			}
			ctx.globalAlpha = 1;
		};
		raf = requestAnimationFrame(frame);
		return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
	}, [shared]);

	const word = "OBSESSED".split("");

	return (
		<header
			className={`ob-hero ph-${phase}`}
			ref={heroRef}
			data-gear="0"
			onPointerDown={down}
			onPointerUp={() => up(false)}
			onPointerLeave={() => up(true)}
			onPointerCancel={() => up(true)}
			onContextMenu={(e) => e.preventDefault()}
		>
			<div className="ob-sky" aria-hidden="true" />
			<div className="ob-city" aria-hidden="true"><Skyline /><Skyline /></div>
			<div className="ob-lamps" aria-hidden="true" />
			<div className="ob-rail" aria-hidden="true" />
			<div className="ob-road" aria-hidden="true" />

			<div className="ob-top">
				<span className="ob-logo-s">OBSESSED<i>執着 · street culture</i></span>
				<button type="button" className={`ob-tree l${lights}`} onClick={() => sim.current.phase === "cruise" && startSequence(true)} aria-label="Semáforo de salida: tocar para arrancar">
					<i /><i /><i /><i className="go" />
					<small>Salida</small>
				</button>
			</div>

			<div className={`ob-title ${titleIn ? "in" : ""}`}>
				<p className="ob-kicker">Street culture · Colombia</p>
				<h1 aria-label="OBSESSED">
					{word.map((l, i) => <span key={i} style={{ "--i": i }}>{l}</span>)}
				</h1>
				<div className="ob-disciplines">
					<span><b>峠</b>Touge</span>
					<span><b>ドリフト</b>Drift</span>
					<span><b>スタンス</b>Stance</span>
				</div>
			</div>
			<span className={`ob-kanji ${titleIn ? "in" : ""}`} aria-hidden="true">執着</span>

			<div className={`ob-carwrap pos-${carPos}`} ref={carRef}>
				<Car
					paint={paintOf(garage).c}
					finish={garage.finish}
					tint={tintOf(garage.vlt)}
					stickers={STICKERS.filter((s) => garage.stickers[s.id]).map((s) => <StickerOnCar key={s.id} s={s} />)}
				/>
			</div>
			<canvas ref={canvasRef} className="ob-smoke" aria-hidden="true" />

			<p className={`ob-hint ${phase === "burn" ? "hot" : ""}`}>
				{phase === "burn" ? "¡Suelta para arrancar!" : "Mantén presionado · burnout"}
			</p>
		</header>
	);
};

/* ═══════════════ PLACA (link) ═══════════════ */
const Plate = ({ p }) => {
	const ref = useRef(null);
	const tilt = (e) => {
		const el = ref.current;
		if (!el) return;
		const r = el.getBoundingClientRect();
		const x = (e.clientX - r.left) / r.width - 0.5;
		const y = (e.clientY - r.top) / r.height - 0.5;
		el.style.setProperty("--rx", `${(-y * 14).toFixed(1)}deg`);
		el.style.setProperty("--ry", `${(x * 18).toFixed(1)}deg`);
		el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
	};
	const reset = () => {
		const el = ref.current;
		if (!el) return;
		el.style.setProperty("--rx", "0deg");
		el.style.setProperty("--ry", "0deg");
	};
	return (
		<a
			ref={ref}
			href={p.url}
			{...(p.ext ? { target: "_blank", rel: "noreferrer" } : {})}
			className={`ob-plate pl-${p.style}`}
			onPointerMove={tilt}
			onPointerDown={(e) => { tilt(e); buzz(10); }}
			onPointerLeave={reset}
			onPointerUp={reset}
		>
			<span className="ob-plate-in">
				<i className="ob-bolt l" /><i className="ob-bolt r" />
				<span className="ob-plate-top"><b>{p.top}</b><em>{p.num}</em></span>
				<span className="ob-plate-main"><b>{p.t}</b></span>
				<small>{p.s}</small>
				<span className="ob-plate-go"><Icon name={p.ext ? "up" : "arrow"} size={18} /></span>
				<span className="ob-plate-glare" />
			</span>
		</a>
	);
};

/* ═══════════════ MERCH (carrusel 3D) ═══════════════ */
const Merch = () => {
	const track = useRef(null);
	const [active, setActive] = useState(0);
	const [sides, setSides] = useState(() => MERCH.map(() => "back"));
	const [sizes, setSizes] = useState(() => MERCH.map(() => "M"));

	useEffect(() => {
		const t = track.current;
		if (!t) return;
		let raf = 0;
		const update = () => {
			raf = 0;
			const mid = t.scrollLeft + t.clientWidth / 2;
			let best = 0, bd = Infinity;
			[...t.children].forEach((c, i) => {
				const center = c.offsetLeft + c.clientWidth / 2;
				const off = (center - mid) / c.clientWidth;
				const a = Math.max(-1.4, Math.min(1.4, off));
				c.style.setProperty("--off", a.toFixed(3));
				c.style.setProperty("--abs", Math.abs(a).toFixed(3));
				if (Math.abs(off) < bd) { bd = Math.abs(off); best = i; }
			});
			setActive(best);
		};
		const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
		update();
		t.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => { t.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
	}, []);

	const go = (i) => {
		const t = track.current;
		const c = t?.children[i];
		if (c) t.scrollTo({ left: c.offsetLeft - (t.clientWidth - c.clientWidth) / 2, behavior: "smooth" });
	};
	const flip = (i) => { buzz(10); setSides((s) => s.map((v, k) => (k === i ? (v === "back" ? "front" : "back") : v))); };
	const pickSize = (i, z) => { buzz(6); setSizes((s) => s.map((v, k) => (k === i ? z : v))); };

	return (
		<section className="ob-sec ob-merch" id="merch" data-gear="2">
			<SectionHead gear="2速" jp="グッズ" title="Merch" sub="Ropa deportiva para la vida de garage. Toca la prenda para verla por delante y por detrás." />
			<div className="ob-coverflow" ref={track}>
				{MERCH.map((m, i) => (
					<article key={m.id} className={`ob-card ${active === i ? "on" : ""}`} onClick={() => active !== i && go(i)}>
						<div className="ob-card-stage">
							<span className="ob-card-jp" aria-hidden="true">{m.jp}</span>
							<button type="button" className={`ob-flip ${sides[i]}`} onClick={() => active === i && flip(i)} aria-label={`Ver ${sides[i] === "back" ? "frente" : "espalda"} de ${m.name}`}>
								<span className="ob-flip-face f"><Garment shape={m.shape} design={m.id} fabric={m.fabric} print={m.print} accent={m.accent} side="front" /></span>
								<span className="ob-flip-face b"><Garment shape={m.shape} design={m.id} fabric={m.fabric} print={m.print} accent={m.accent} side="back" /></span>
							</button>
							<span className="ob-card-side"><Icon name="flip" size={14} /> {sides[i] === "back" ? "Espalda" : "Frente"}</span>
						</div>
						<div className="ob-card-info">
							<div>
								<small>{m.type}</small>
								<h3>{m.name}</h3>
							</div>
							<div className="ob-sizes" role="radiogroup" aria-label="Talla">
								{SIZES.map((z) => (
									<button key={z} type="button" role="radio" aria-checked={sizes[i] === z} className={sizes[i] === z ? "on" : ""} onClick={(e) => { e.stopPropagation(); pickSize(i, z); }}>{z}</button>
								))}
							</div>
							<a className="ob-btn" href={wa(`Hola OBSESSED 🏁 quiero la prenda "${m.name}" (${m.type}) en talla ${sizes[i]}. ¿Precio y disponibilidad?`)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
								<Icon name="whatsapp" size={18} /> Pedir talla {sizes[i]}
							</a>
						</div>
					</article>
				))}
			</div>
			<div className="ob-dots">
				{MERCH.map((m, i) => <button key={m.id} type="button" className={active === i ? "on" : ""} onClick={() => go(i)} aria-label={m.name} />)}
			</div>
		</section>
	);
};

/* ═══════════════ STICKERS ═══════════════ */
const StickerLab = ({ garage, setGarage }) => {
	const [last, setLast] = useState(null);
	const on = garage.stickers;
	const paint = paintOf(garage);
	const set = (patch) => setGarage((g) => ({ ...g, ...patch }));
	const toggle = (id) => {
		buzz(on[id] ? 8 : [12, 30, 18]);
		setLast(on[id] ? null : id);
		set({ stickers: { ...on, [id]: !on[id] } });
	};
	const pickPaint = (p) => { buzz(10); set({ paint: p.id, finish: p.f }); };
	const chosen = STICKERS.filter((s) => on[s.id]);
	const finishName = FINISHES.find((f) => f[0] === garage.finish)?.[1] || "";
	return (
		<section className="ob-sec ob-stickers" id="stickers" data-gear="3">
			<SectionHead gear="3速" jp="ステッカー" title="Stickers" sub="Arma tu carro: elige el color y pega tus stickers. Se guarda y lo verás también en la portada." />
			<div className="ob-lab-car">
				<div className="ob-lab-paint" key={paint.id + garage.finish}>
					<Car paint={paint.c} finish={garage.finish} tint={tintOf(garage.vlt)} lights={false} stickers={chosen.map((s) => <StickerOnCar key={s.id + (last === s.id ? "-n" : "")} s={s} />)} />
				</div>
				<span className="ob-lab-count"><b>{chosen.length}</b>/{STICKERS.length} pegados</span>
				<p className="ob-lab-name">{paint.name} · {finishName}</p>
			</div>

			<div className="ob-ctrl">
				<span className="ob-ctrl-k">Color del carro</span>
				<div className="ob-swatches">
					{PAINTS.map((p) => (
						<button key={p.id} type="button" className={paint.id === p.id ? "on" : ""} style={{ "--c": p.c }} onClick={() => pickPaint(p)} aria-label={p.name} aria-pressed={paint.id === p.id} />
					))}
				</div>
			</div>
			<div className="ob-ctrl">
				<span className="ob-ctrl-k">Acabado</span>
				<div className="ob-seg">
					{FINISHES.map(([k, l]) => (
						<button key={k} type="button" className={garage.finish === k ? "on" : ""} onClick={() => { buzz(6); set({ finish: k }); }}>{l}</button>
					))}
				</div>
			</div>
			<label className="ob-ctrl">
				<span className="ob-ctrl-k">Polarizado <b>{garage.vlt}% VLT</b></span>
				<input className="ob-range" type="range" min="5" max="70" step="5" value={garage.vlt} onChange={(e) => { set({ vlt: +e.target.value }); buzz(4); }} />
				<span className="ob-range-l"><small>Claro 70%</small><small>Limo 5%</small></span>
			</label>

			<span className="ob-ctrl-k ob-sheet-k">Stickers</span>
			<div className="ob-sheet">
				{STICKERS.map((s) => (
					<button key={s.id} type="button" className={`ob-stk ${on[s.id] ? "peeled" : ""}`} onClick={() => toggle(s.id)} aria-pressed={!!on[s.id]}>
						<span className="ob-stk-ghost" aria-hidden="true" />
						<StickerArt s={s} />
						<small>{s.name}</small>
					</button>
				))}
			</div>
			<a className="ob-btn wide" href={wa(`Hola OBSESSED 🏁 quiero estos stickers: ${chosen.map((s) => s.name).join(", ") || "(quiero ver el catálogo)"}. Mi carro es ${paint.name.toLowerCase()} ${finishName.toLowerCase()}. ¿Precio?`)} target="_blank" rel="noreferrer">
				<Icon name="whatsapp" size={18} /> Pedir por WhatsApp
			</a>
		</section>
	);
};

/* ═══════════════ PIEZAS ═══════════════ */
const SectionHead = ({ gear, jp, title, sub }) => (
	<header className="ob-sh">
		<div className="ob-sh-row"><span className="ob-sh-gear">{gear}</span><span className="ob-sh-jp">{jp}</span></div>
		<h2>{title}</h2>
		{sub && <p>{sub}</p>}
	</header>
);

/* Tablero: tacómetro + marcha según la sección */
const Dash = ({ shared, gear, show }) => {
	const needle = useRef(null);
	const num = useRef(null);
	const lights = useRef(null);
	useEffect(() => {
		let raf;
		const loop = () => {
			raf = requestAnimationFrame(loop);
			const r = shared.current.rpm;
			if (needle.current) needle.current.style.transform = `rotate(${-120 + r * 240}deg)`;
			if (num.current) num.current.textContent = Math.round(800 + r * 8200).toLocaleString("es-CO");
			if (lights.current) lights.current.style.setProperty("--lit", Math.floor(r * 6));
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [shared]);
	const g = GEARS[gear];
	return (
		<div className={`ob-dash ${show ? "on" : ""}`}>
			<div className="ob-tach" aria-hidden="true">
				<svg viewBox="0 0 60 60">
					<path d="M10 44 A24 24 0 1 1 50 44" fill="none" stroke="rgba(239,233,223,.2)" strokeWidth="4" strokeLinecap="round" />
					<path d="M44 14 A24 24 0 0 1 50 44" fill="none" stroke="#e63946" strokeWidth="4" strokeLinecap="round" />
				</svg>
				<i ref={needle} />
			</div>
			<div className="ob-dash-mid">
				<div className="ob-shift" ref={lights} aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
				<span><b ref={num}>800</b> rpm</span>
			</div>
			<div className="ob-gear" key={g.g}>
				<b>{g.g}</b><small>{g.label}</small>
			</div>
			<a className="ob-dash-cta" href={IG_COMMUNITY} target="_blank" rel="noreferrer">Únete</a>
		</div>
	);
};

/* ═══════════════ HOME ═══════════════ */
export const Home = () => {
	const shared = useRef({ scrollV: 0, rpm: 0 });
	const [garage, setGarage] = useState(loadGarage);
	useEffect(() => {
		try { localStorage.setItem(GARAGE_KEY, JSON.stringify(garage)); } catch { /* sin storage */ }
	}, [garage]);
	const [gear, setGear] = useState(0);
	const [dash, setDash] = useState(false);
	const [toast, setToast] = useState("");

	// velocidad de scroll → acelerador
	useEffect(() => {
		let lastY = window.scrollY, lastT = performance.now(), raf;
		const onScroll = () => {
			const now = performance.now();
			const v = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastT) * 1000;
			shared.current.scrollV = Math.max(shared.current.scrollV, v);
			lastY = window.scrollY; lastT = now;
			setDash(window.scrollY > window.innerHeight * 0.5);
		};
		const decay = () => { raf = requestAnimationFrame(decay); shared.current.scrollV *= 0.92; };
		raf = requestAnimationFrame(decay);
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
	}, []);

	// marcha según la sección visible
	useEffect(() => {
		const els = document.querySelectorAll("[data-gear]");
		const io = new IntersectionObserver((es) => {
			es.forEach((e) => {
				if (e.isIntersecting) {
					const g = +e.target.dataset.gear;
					setGear((old) => { if (old !== g) buzz(14); return g; });
				}
			});
		}, { rootMargin: "-45% 0px -45% 0px" });
		els.forEach((e) => io.observe(e));
		return () => io.disconnect();
	}, []);

	const share = async () => {
		const data = { title: "OBSESSED 執着", text: "No es un hobby. Es una obsesión. 🏁", url: window.location.href };
		try {
			if (navigator.share) return await navigator.share(data);
			await navigator.clipboard.writeText(data.url);
			setToast("Link copiado");
			setTimeout(() => setToast(""), 2000);
		} catch { /* cancelado */ }
	};

	return (
		<div className="ob">
			<Hero shared={shared} garage={garage} />

			<main className="ob-page">
				<div className="ob-tape" aria-hidden="true">
					<div>{Array.from({ length: 3 }).map((_, k) => <span key={k}>峠 TOUGE <i>◆</i> ドリフト DRIFT <i>◆</i> スタンス STANCE <i>◆</i> 執着 OBSESSED <i>◆</i> </span>)}</div>
				</div>

				<section className="ob-sec" data-gear="1">
					<SectionHead gear="1速" jp="ルート" title="Tu ruta" sub="Elige a dónde vas. Cada placa es un link." />
					<div className="ob-plates">
						{PLATES.map((p) => <Plate key={p.id} p={p} />)}
					</div>
				</section>

				<Merch />
				<StickerLab garage={garage} setGarage={setGarage} />

				<section className="ob-final" data-gear="4">
					<span className="ob-final-jp" aria-hidden="true">走り続けろ</span>
					<p className="ob-final-k">Sigue rodando</p>
					<h2>No es un hobby.<br /><em>Es una obsesión.</em></h2>
					<a className="ob-boss" href={IG_COMMUNITY} target="_blank" rel="noreferrer">
						<span className="ob-boss-seal" aria-hidden="true"><b>会長</b><small>BOSS</small></span>
						<span className="ob-boss-t"><small>Comunidad OBSESSED</small><b>Habla con el jefe</b><em>@nelsonsanchez_</em></span>
						<span className="ob-boss-a"><Icon name="instagram" size={20} /></span>
					</a>
					<div className="ob-final-row">
						<a href={IG_OBSESSED} target="_blank" rel="noreferrer"><Icon name="instagram" size={16} /> {IG_HANDLE}</a>
						<a href={wa("Hola OBSESSED 🏁")} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> WhatsApp</a>
						<button type="button" onClick={share}><Icon name="share" size={16} /> Compartir</button>
					</div>
					<footer className="ob-foot">
						<b>OBSESSED</b><span>執着 · Street culture · {new Date().getFullYear()}</span>
					</footer>
				</section>
			</main>

			<Dash shared={shared} gear={gear} show={dash} />
			{toast && <div className="ob-toast">{toast}</div>}
		</div>
	);
};
