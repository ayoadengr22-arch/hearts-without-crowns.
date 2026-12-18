import * as THREE from 'three';

// Deterministic PRNG so every render of a frame is identical.
export const rng = (seed: number) => {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return ((s >>> 0) % 100000) / 100000;
	};
};

const cache = new Map<string, THREE.Texture>();

const make = (
	key: string,
	w: number,
	h: number,
	draw: (ctx: CanvasRenderingContext2D) => void,
	repeat: [number, number] = [1, 1],
) => {
	const hit = cache.get(key);
	if (hit) return hit;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = c.getContext('2d')!;
	draw(ctx);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = THREE.RepeatWrapping;
	t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(repeat[0], repeat[1]);
	t.anisotropy = 4;
	cache.set(key, t);
	return t;
};

// Ankara-style wax print: bold circles, diamonds and dots.
export const ankara = (colors: string[], seed: number, rep = 2) =>
	make(`ankara-${colors.join()}-${seed}-${rep}`, 256, 256, (ctx) => {
		const r = rng(seed);
		ctx.fillStyle = colors[0];
		ctx.fillRect(0, 0, 256, 256);
		for (let y = 0; y < 4; y++) {
			for (let x = 0; x < 4; x++) {
				const cx = x * 64 + 32 + (y % 2) * 32;
				const cy = y * 64 + 32;
				ctx.fillStyle = colors[1 + ((x + y) % (colors.length - 1))];
				ctx.beginPath();
				ctx.arc(cx % 256, cy, 22, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = colors[0];
				ctx.beginPath();
				ctx.arc(cx % 256, cy, 12, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = colors[colors.length - 1];
				ctx.beginPath();
				ctx.moveTo(x * 64, y * 64 + 4);
				ctx.lineTo(x * 64 + 6, y * 64 + 12);
				ctx.lineTo(x * 64, y * 64 + 20);
				ctx.lineTo(x * 64 - 6, y * 64 + 12);
				ctx.fill();
				if (r() > 0.5) {
					ctx.fillStyle = colors[1];
					ctx.fillRect(cx % 256 - 3, cy - 3, 6, 6);
				}
			}
		}
	}, [rep, rep]);

export const stripes = (a: string, b: string, n = 8) =>
	make(`stripes-${a}-${b}-${n}`, 256, 64, (ctx) => {
		for (let i = 0; i < n; i++) {
			ctx.fillStyle = i % 2 ? b : a;
			ctx.fillRect((i * 256) / n, 0, 256 / n + 1, 64);
		}
	});

export const cityWindows = (seed: number, lit = 0.45, base = '#141a2e') =>
	make(`win-${seed}-${lit}-${base}`, 128, 256, (ctx) => {
		const r = rng(seed);
		ctx.fillStyle = base;
		ctx.fillRect(0, 0, 128, 256);
		for (let y = 6; y < 256; y += 14) {
			for (let x = 6; x < 128; x += 14) {
				const on = r() < lit;
				ctx.fillStyle = on ? (r() > 0.3 ? '#ffd98a' : '#fff3c4') : '#22293f';
				ctx.fillRect(x, y, 8, 9);
			}
		}
	});

export const signText = (text: string, bg: string, fg: string, sub?: string) =>
	make(`sign-${text}-${bg}-${fg}-${sub}`, 512, 128, (ctx) => {
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, 512, 128);
		ctx.strokeStyle = fg;
		ctx.lineWidth = 6;
		ctx.strokeRect(8, 8, 496, 112);
		ctx.fillStyle = fg;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = 'bold 46px Georgia, serif';
		ctx.fillText(text, 256, sub ? 52 : 64);
		if (sub) {
			ctx.font = 'italic 24px Georgia, serif';
			ctx.fillText(sub, 256, 96);
		}
	});

export const gradient = (stops: [number, string][], key: string) =>
	make(`grad-${key}`, 4, 256, (ctx) => {
		const g = ctx.createLinearGradient(0, 0, 0, 256);
		stops.forEach(([o, c]) => g.addColorStop(o, c));
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 4, 256);
	});

export const planks = (a: string, b: string, rep: [number, number] = [4, 4]) =>
	make(`planks-${a}-${b}-${rep}`, 256, 256, (ctx) => {
		const r = rng(7);
		for (let i = 0; i < 8; i++) {
			ctx.fillStyle = i % 2 ? a : b;
			ctx.fillRect(0, i * 32, 256, 32);
			ctx.fillStyle = 'rgba(0,0,0,0.25)';
			ctx.fillRect(0, i * 32, 256, 2);
			ctx.fillRect(Math.floor(r() * 256), i * 32, 2, 32);
		}
	}, rep);

export const tiles = (a: string, b: string, rep: [number, number] = [6, 6]) =>
	make(`tiles-${a}-${b}-${rep}`, 128, 128, (ctx) => {
		ctx.fillStyle = a;
		ctx.fillRect(0, 0, 128, 128);
		ctx.fillStyle = b;
		ctx.fillRect(0, 0, 64, 64);
		ctx.fillRect(64, 64, 64, 64);
		ctx.strokeStyle = 'rgba(255,255,255,0.35)';
		ctx.lineWidth = 2;
		ctx.strokeRect(0, 0, 128, 128);
		ctx.beginPath();
		ctx.moveTo(64, 0);
		ctx.lineTo(64, 128);
		ctx.moveTo(0, 64);
		ctx.lineTo(128, 64);
		ctx.stroke();
	}, rep);

export const ground = (base: string, speck: string, seed: number, rep: [number, number] = [8, 8]) =>
	make(`ground-${base}-${speck}-${seed}`, 256, 256, (ctx) => {
		const r = rng(seed);
		ctx.fillStyle = base;
		ctx.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 900; i++) {
			ctx.fillStyle = speck;
			ctx.globalAlpha = 0.1 + r() * 0.25;
			ctx.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
		}
		ctx.globalAlpha = 1;
	}, rep);
