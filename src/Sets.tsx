import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ankara, cityWindows, gradient, ground, planks, rng, signText, stripes, tiles} from './textures';

const M: React.FC<{c?: string; map?: THREE.Texture; r?: number; m?: number; e?: string; ei?: number; side?: THREE.Side; o?: number}> = ({
	c = '#fff',
	map,
	r = 0.8,
	m = 0,
	e,
	ei = 1,
	side,
	o,
}) => (
	<meshStandardMaterial
		color={c}
		map={map}
		roughness={r}
		metalness={m}
		emissive={e ?? '#000'}
		emissiveIntensity={e ? ei : 0}
		side={side ?? THREE.FrontSide}
		transparent={o !== undefined}
		opacity={o ?? 1}
	/>
);

const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c?: string; map?: THREE.Texture; r?: number; m?: number; e?: string; rot?: [number, number, number]}> = ({
	p,
	s,
	rot,
	...mat
}) => (
	<mesh position={p} rotation={rot}>
		<boxGeometry args={s} />
		<M {...mat} />
	</mesh>
);

const Sky: React.FC<{stops: [number, string][]; k: string}> = ({stops, k}) => {
	const tex = useMemo(() => gradient(stops, k), [k]);
	return (
		<mesh>
			<sphereGeometry args={[150, 24, 16]} />
			<meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
		</mesh>
	);
};

const Skyline: React.FC<{seed: number; z: number; count: number; lit: number; base: string; spread?: number; minH?: number; maxH?: number; flat?: string}> = ({
	seed,
	z,
	count,
	lit,
	base,
	spread = 120,
	minH = 6,
	maxH = 30,
	flat,
}) => {
	const blds = useMemo(() => {
		const r = rng(seed);
		return Array.from({length: count}, (_, i) => ({
			x: -spread / 2 + (i + r() * 0.6) * (spread / count),
			w: 3 + r() * 5,
			h: minH + r() * (maxH - minH),
			d: 3 + r() * 4,
			zz: z - r() * 10,
			s: Math.floor(r() * 5),
		}));
	}, [seed, z, count]);
	return (
		<group>
			{blds.map((b, i) => (
				<mesh key={i} position={[b.x, b.h / 2 - 0.5, b.zz]}>
					<boxGeometry args={[b.w, b.h, b.d]} />
					{flat ? (
						<meshBasicMaterial color={flat} />
					) : (
						<meshStandardMaterial
							map={cityWindows(seed * 10 + b.s, lit, base)}
							emissiveMap={cityWindows(seed * 10 + b.s, lit, base)}
							emissive="#ffffff"
							emissiveIntensity={0.9}
							color="#333"
						/>
					)}
				</mesh>
			))}
		</group>
	);
};

export const Rain: React.FC<{frame: number; count?: number}> = ({frame, count = 700}) => {
	const seeds = useMemo(() => {
		const r = rng(99);
		return Array.from({length: count}, () => [r() * 16 - 8, r() * 8, r() * 12 - 9, 0.7 + r() * 0.6]);
	}, [count]);
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const pos = useMemo(() => new Float32Array(count * 6), [count]);
	seeds.forEach(([x, y0, z, sp], i) => {
		const y = 6 - ((y0 + frame * 0.33 * sp) % 7.5);
		pos.set([x, y, z, x + 0.03, y - 0.35, z], i * 6);
	});
	geo.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3));
	return (
		<lineSegments geometry={geo}>
			<lineBasicMaterial color="#cfe0f5" transparent opacity={0.55} />
		</lineSegments>
	);
};

const Produce: React.FC<{p: [number, number, number]; c: string; n?: number; r?: number; seed: number}> = ({p, c, n = 9, r = 0.07, seed}) => {
	const items = useMemo(() => {
		const rr = rng(seed);
		return Array.from({length: n}, (_, i) => [(i % 3) * r * 2 - r * 2 + rr() * 0.02, Math.floor(i / 3) * r * 0.9, rr() * r]);
	}, [n, r, seed]);
	return (
		<group position={p}>
			<mesh position={[0, -0.05, 0]}>
				<cylinderGeometry args={[r * 4, r * 3.5, 0.08, 14]} />
				<M c="#8b5a2b" />
			</mesh>
			{items.map((it, i) => (
				<mesh key={i} position={[it[0], it[1] + r, it[2] - r]}>
					<sphereGeometry args={[r, 10, 8]} />
					<M c={c} r={0.35} />
				</mesh>
			))}
		</group>
	);
};

const Stall: React.FC<{x: number; z: number; rotY?: number; a: string; b: string; seed: number}> = ({x, z, rotY = 0, a, b, seed}) => {
	const aw = useMemo(() => stripes(a, b), [a, b]);
	const goods = ['#d62d20', '#2e8b2e', '#f4a300', '#7b3f00', '#e94b1c', '#f6e27a'];
	return (
		<group position={[x, 0, z]} rotation={[0, rotY, 0]}>
			{[-1, 1].flatMap((sx) =>
				[-1, 1].map((sz) => <Box key={`${sx}${sz}`} p={[sx * 1.1, 1.1, sz * 0.6]} s={[0.07, 2.2, 0.07]} c="#5a3b22" />),
			)}
			<Box p={[0, 0.8, 0]} s={[2.3, 0.08, 1.3]} c="#7a5230" />
			<Box p={[0, 0.4, 0]} s={[2.2, 0.8, 1.2]} c="#5e3d22" />
			<mesh position={[0, 2.25, 0.1]} rotation={[0.25, 0, 0]}>
				<boxGeometry args={[2.6, 0.05, 1.7]} />
				<M map={aw} r={0.9} />
			</mesh>
			<Produce p={[-0.65, 0.9, 0]} c={goods[seed % 6]} seed={seed} />
			<Produce p={[0.05, 0.9, 0.05]} c={goods[(seed + 2) % 6]} seed={seed + 1} r={0.06} />
			<Produce p={[0.72, 0.9, 0]} c={goods[(seed + 4) % 6]} seed={seed + 2} r={0.08} n={6} />
		</group>
	);
};

export const Market: React.FC<{frame: number; rain?: boolean}> = ({frame, rain}) => {
	const g = useMemo(() => ground('#4a4c50', '#9aa0a8', 3, [10, 10]), []);
	const sign = useMemo(() => signText("Amaka's", '#1d4fa0', '#ffe9a8', 'Stitches & Loaves'), []);
	const wall = useMemo(() => ground('#c9b79a', '#8a7a62', 9, [3, 2]), []);
	return (
		<group>
			<Sky stops={[[0, '#6d7888'], [0.5, '#9aa6b5'], [1, '#c2c8cf']]} k="rainsky" />
			<fog attach="fog" args={['#8e98a6', 10, 45]} />
			<hemisphereLight args={['#c6d4e6', '#3b3a36', 1.3]} />
			<directionalLight position={[4, 8, 6]} intensity={0.9} color="#dfe8f5" />
			<ambientLight intensity={0.25} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[60, 60]} />
				<M map={g} r={0.35} m={0.25} />
			</mesh>
			{[[-1.5, 1.5, 0.9], [2.2, 2.2, 0.7], [0.4, 3.5, 1.1], [-3.2, -0.5, 0.6]].map(([x, z, s], i) => (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]} scale={[s, s * 0.6, 1]}>
					<circleGeometry args={[0.8, 20]} />
					<M c="#2c3440" r={0.05} m={0.6} />
				</mesh>
			))}
			<Stall x={-4} z={-3.2} a="#e63946" b="#f1faee" seed={1} />
			<Stall x={-1.2} z={-3.6} a="#2a9d8f" b="#e9c46a" seed={2} />
			<Stall x={1.6} z={-3.4} a="#f4a261" b="#264653" seed={3} />
			<Stall x={-6.2} z={-0.8} rotY={0.9} a="#8338ec" b="#ffbe0b" seed={4} />
			<Stall x={6.0} z={-0.5} rotY={-0.9} a="#06d6a0" b="#ef476f" seed={5} />
			{/* Amaka's blue shop at the end of the row */}
			<group position={[4.6, 0, -5.2]}>
				<Box p={[0, 1.7, 0]} s={[3.6, 3.4, 2]} c="#2f6fd0" map={wall} r={0.9} />
				<Box p={[0, 1.15, 1.01]} s={[1.0, 2.0, 0.04]} c="#5b3a1e" />
				<Box p={[-1.1, 1.5, 1.01]} s={[0.9, 0.8, 0.04]} c="#ffd98a" e="#ffb84d" r={0.3} />
				<mesh position={[0, 3.0, 1.03]}>
					<planeGeometry args={[2.6, 0.65]} />
					<M map={sign} e="#ffffff" ei={0.25} />
				</mesh>
			</group>
			<group position={[0, 0, -14]}>
				{[-12, -6, 0, 6, 12].map((x, i) => (
					<Box key={i} p={[x, 2.5 + (i % 2), 0]} s={[5, 5 + (i % 2) * 2, 3]} c={['#b5a58a', '#9fa7a0', '#c9b08c', '#a99b8b', '#b8ac94'][i]} map={wall} />
				))}
			</group>
			{rain && <Rain frame={frame} />}
		</group>
	);
};

export const Penthouse: React.FC<{frame: number}> = ({frame}) => {
	const floor = useMemo(() => tiles('#efe9df', '#e3dccd', [10, 10]), []);
	const rug = useMemo(() => ankara(['#3b1f2b', '#c9a227', '#8c2f39', '#f2e3c6'], 21, 3), []);
	return (
		<group>
			<Sky stops={[[0, '#05070f'], [0.55, '#111a35'], [1, '#2b2f55']]} k="night" />
			<ambientLight intensity={0.55} color="#ffe6c4" />
			<hemisphereLight args={['#ffe1b0', '#3a2a22', 0.6]} />
			<pointLight position={[0, 3.2, 1.5]} intensity={14} distance={12} color="#ffd59a" />
			<directionalLight position={[3, 5, 6]} intensity={1.1} color="#fff1dc" />
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[14, 12]} />
				<M map={floor} r={0.25} m={0.1} />
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.3]}>
				<planeGeometry args={[5.5, 3.2]} />
				<M map={rug} r={1} />
			</mesh>
			{/* glass wall with mullions */}
			<mesh position={[0, 2, -4]}>
				<planeGeometry args={[14, 4]} />
				<M c="#0b1328" r={0.1} m={0.3} o={0.25} />
			</mesh>
			{[-6, -4, -2, 0, 2, 4, 6].map((x) => (
				<Box key={x} p={[x, 2, -3.95]} s={[0.08, 4, 0.08]} c="#1c1c1c" m={0.8} r={0.3} />
			))}
			<Box p={[0, 4.05, -3.95]} s={[14, 0.12, 0.2]} c="#1c1c1c" m={0.8} />
			<Box p={[0, 4.1, 0]} s={[14, 0.1, 9]} c="#f3eee6" />
			<Box p={[-7, 2, 0]} s={[0.2, 4.2, 9]} c="#e8dfd2" />
			<Box p={[7, 2, 0]} s={[0.2, 4.2, 9]} c="#e8dfd2" />
			<Skyline seed={4} z={-45} count={22} lit={0.5} base="#10162b" />
			<Skyline seed={8} z={-80} count={30} lit={0.35} base="#0c1122" spread={200} minH={10} maxH={45} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -60]}>
				<planeGeometry args={[300, 80]} />
				<M c="#0a1430" r={0.15} m={0.6} />
			</mesh>
			{/* sofa */}
			<group position={[-3.6, 0, -1.6]} rotation={[0, 0.5, 0]}>
				<Box p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} c="#f3efe6" r={0.9} />
				<Box p={[0, 0.65, -0.38]} s={[2.4, 0.6, 0.18]} c="#f3efe6" r={0.9} />
				<Box p={[-1.15, 0.45, 0]} s={[0.15, 0.4, 0.9]} c="#f3efe6" />
				<Box p={[1.15, 0.45, 0]} s={[0.15, 0.4, 0.9]} c="#f3efe6" />
				<Box p={[-0.6, 0.62, -0.2]} s={[0.4, 0.35, 0.12]} c="#c9a227" rot={[0.2, 0, 0.1]} />
				<Box p={[0.5, 0.62, -0.2]} s={[0.4, 0.35, 0.12]} c="#8c2f39" rot={[0.2, 0, -0.1]} />
			</group>
			{/* coffee table with gold vase */}
			<group position={[-2.6, 0, 0.6]}>
				<Box p={[0, 0.4, 0]} s={[1.2, 0.05, 0.7]} c="#1b1b1b" r={0.1} m={0.4} />
				{[-1, 1].map((s) => (
					<Box key={s} p={[s * 0.5, 0.2, 0]} s={[0.05, 0.4, 0.6]} c="#c9a227" m={1} r={0.25} />
				))}
				<mesh position={[0.2, 0.55, 0]}>
					<cylinderGeometry args={[0.06, 0.09, 0.25, 14]} />
					<M c="#d4af37" m={1} r={0.2} />
				</mesh>
			</group>
			{/* sports car model / art on pedestal */}
			<group position={[3.8, 0, -2.2]}>
				<Box p={[0, 0.5, 0]} s={[0.6, 1, 0.6]} c="#222" r={0.2} m={0.3} />
				<mesh position={[0, 1.25, 0]} rotation={[0, frame / 90, 0]}>
					<torusKnotGeometry args={[0.18, 0.06, 64, 8]} />
					<M c="#d4af37" m={1} r={0.15} />
				</mesh>
			</group>
			{/* chandelier */}
			<group position={[0, 3.5, 0.5]}>
				{Array.from({length: 10}, (_, i) => (
					<mesh key={i} position={[Math.cos(i * 0.628) * 0.45, -0.1 - (i % 2) * 0.15, Math.sin(i * 0.628) * 0.45]}>
						<sphereGeometry args={[0.06, 10, 8]} />
						<M c="#fff6dc" e="#ffd27a" ei={1.5} />
					</mesh>
				))}
				<mesh>
					<torusGeometry args={[0.45, 0.02, 6, 30]} />
					<M c="#d4af37" m={1} r={0.2} />
				</mesh>
			</group>
			<Box p={[5.2, 1.2, -1]} s={[0.05, 2.4, 0.05]} c="#d4af37" m={1} r={0.2} />
			<mesh position={[5.2, 2.45, -1]}>
				<coneGeometry args={[0.3, 0.35, 16, 1, true]} />
				<M c="#fff3d6" e="#ffcf80" ei={1} side={THREE.DoubleSide} />
			</mesh>
		</group>
	);
};

export const Shop: React.FC<{frame: number; rain?: boolean; tea?: boolean; burning?: boolean}> = ({frame, rain, tea, burning}) => {
	const floor = useMemo(() => planks('#8a5a34', '#7a4e2c', [6, 6]), []);
	const wall = useMemo(() => ground('#f0c99a', '#d9a56f', 12, [4, 2]), []);
	const sign = useMemo(() => signText("Amaka's", '#1d4fa0', '#ffe9a8', 'Stitches & Loaves'), []);
	const bolts = ['#c2185b', '#0f6b4f', '#f2a516', '#1b2a59', '#7b1fa2', '#e64a19'];
	const fabric = useMemo(() => bolts.map((c, i) => ankara([c, '#ffffff', '#111111', bolts[(i + 2) % 6]], 30 + i, 1)), []);
	const glow = 1.2 + Math.sin(frame / 7) * 0.25 + (burning ? 1.5 : 0);
	return (
		<group>
			<Sky stops={rain ? [[0, '#7f8a99'], [1, '#aab3bf']] : [[0, '#9fd2ff'], [1, '#fff4d6']]} k={rain ? 'shoprain' : 'shopsun'} />
			<ambientLight intensity={0.55} color="#ffe2bf" />
			<hemisphereLight args={['#fff0d8', '#5a3a20', 0.7]} />
			<directionalLight position={[2, 5, 6]} intensity={1.2} color="#fff0dc" />
			<pointLight position={[0, 2.8, 0.5]} intensity={8} distance={9} color="#ffcf8a" />
			<pointLight position={[3, 1.1, -2]} intensity={glow * 2} distance={4} color="#ff7a2a" />
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[12, 10]} />
				<M map={floor} r={0.8} />
			</mesh>
			<Box p={[0, 1.6, -3.2]} s={[10, 3.2, 0.2]} c="#f6d3a8" map={wall} />
			<Box p={[-4.5, 1.6, 0]} s={[0.2, 3.2, 8]} c="#f6d3a8" map={wall} />
			<Box p={[4.5, 1.6, 0]} s={[0.2, 3.2, 8]} c="#f6d3a8" map={wall} />
			<Box p={[0, 3.2, 0]} s={[10, 0.1, 8]} c="#f8efe2" />
			{/* window */}
			<Box p={[-1.0, 1.9, -3.08]} s={[1.6, 1.1, 0.04]} c={rain ? '#8794a6' : '#bfe4ff'} e={rain ? '#55606e' : '#bfe4ff'} r={0.2} />
			<Box p={[-1.0, 1.9, -3.05]} s={[0.05, 1.1, 0.05]} c="#5b3a1e" />
			<Box p={[-1.0, 1.9, -3.05]} s={[1.6, 0.05, 0.05]} c="#5b3a1e" />
			{rain &&
				Array.from({length: 14}, (_, i) => (
					<Box
						key={i}
						p={[-1.7 + (i % 7) * 0.22, 1.4 + ((i * 0.37 + frame * 0.05 * (1 + (i % 3) * 0.3)) % 1.0), -3.04]}
						s={[0.008, 0.12, 0.005]}
						c="#e8f0ff"
						e="#e8f0ff"
					/>
				))}
			<mesh position={[1.6, 2.65, -3.08]}>
				<planeGeometry args={[2.0, 0.5]} />
				<M map={sign} e="#ffffff" ei={0.2} />
			</mesh>
			{/* bread shelves */}
			{[0.9, 1.45, 2.0].map((y, row) => (
				<group key={y}>
					<Box p={[1.6, y, -2.9]} s={[2.4, 0.05, 0.45]} c="#6b4423" />
					{Array.from({length: 6}, (_, i) => (
						<mesh key={i} position={[0.65 + i * 0.38, y + 0.08, -2.85]} scale={[1.6, 0.8, 1]}>
							<sphereGeometry args={[0.1, 12, 8]} />
							<M c={row === 1 ? '#c98a3e' : '#d79a4a'} r={0.6} />
						</mesh>
					))}
				</group>
			))}
			{/* counter */}
			<group position={[1.3, 0, -1.7]}>
				<Box p={[0, 0.5, 0]} s={[2.8, 1.0, 0.7]} c="#7a4e2c" map={floor} />
				<Box p={[0, 1.02, 0]} s={[2.9, 0.05, 0.75]} c="#e9dcc5" r={0.3} />
				{tea &&
					[-0.5, 0.0, 0.5].map((x, i) => (
						<group key={i} position={[x, 1.08, 0.1]}>
							<mesh>
								<cylinderGeometry args={[0.045, 0.035, 0.08, 12]} />
								<M c="#f5efe0" r={0.3} />
							</mesh>
							<mesh position={[0, 0.06 + ((frame / 30 + i) % 1) * 0.12, 0]}>
								<sphereGeometry args={[0.02 + ((frame / 30 + i) % 1) * 0.02, 8, 6]} />
								<M c="#ffffff" o={0.35 * (1 - ((frame / 30 + i) % 1))} />
							</mesh>
						</group>
					))}
				<mesh position={[-1.0, 1.14, 0.0]}>
					<cylinderGeometry args={[0.1, 0.12, 0.18, 14]} />
					<M c="#b33a2a" r={0.4} />
				</mesh>
			</group>
			{/* sewing corner */}
			<group position={[-2.9, 0, -1.9]} rotation={[0, 0.4, 0]}>
				<Box p={[0, 0.4, 0]} s={[1.1, 0.8, 0.6]} c="#5b3a1e" />
				<Box p={[0, 0.92, 0]} s={[0.5, 0.22, 0.2]} c="#1b1b1b" r={0.3} m={0.4} />
				<Box p={[-0.2, 1.08, 0]} s={[0.1, 0.2, 0.18]} c="#1b1b1b" r={0.3} m={0.4} />
				<Box p={[0.05, 1.18, 0]} s={[0.5, 0.06, 0.16]} c="#1b1b1b" r={0.3} m={0.4} />
				<mesh position={[0.28, 0.98, 0]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.07, 0.07, 0.04, 14]} />
					<M c="#c9a227" m={0.9} r={0.3} />
				</mesh>
			</group>
			{/* fabric bolts */}
			{fabric.map((t, i) => (
				<mesh key={i} position={[-4.25, 0.6 + Math.floor(i / 3) * 0.55, -1.8 + (i % 3) * 0.5]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.18, 0.18, 0.4, 14]} />
					<M map={t} />
				</mesh>
			))}
			{/* mannequin with a dress */}
			<group position={[-3.6, 0, 0.4]}>
				<mesh position={[0, 0.95, 0]}>
					<cylinderGeometry args={[0.18, 0.35, 0.9, 16]} />
					<M map={fabric[0]} />
				</mesh>
				<mesh position={[0, 1.55, 0]}>
					<cylinderGeometry args={[0.16, 0.18, 0.4, 16]} />
					<M map={fabric[0]} />
				</mesh>
				<Box p={[0, 0.25, 0]} s={[0.04, 0.5, 0.04]} c="#333" />
			</group>
			{/* oven */}
			<group position={[3.5, 0, -2.4]}>
				<Box p={[0, 0.7, 0]} s={[1.1, 1.4, 0.8]} c="#3a3a3a" r={0.4} m={0.5} />
				<Box p={[0, 0.75, 0.41]} s={[0.7, 0.45, 0.02]} c="#ff8a3a" e="#ff5a00" r={0.3} />
				<Box p={[0, 1.55, 0]} s={[0.25, 0.3, 0.25]} c="#2a2a2a" />
				{burning &&
					Array.from({length: 6}, (_, i) => {
						const t = ((frame / 25 + i / 6) % 1);
						return (
							<mesh key={i} position={[Math.sin(i * 2 + frame / 20) * 0.15, 1.7 + t * 1.2, 0]}>
								<sphereGeometry args={[0.1 + t * 0.25, 10, 8]} />
								<M c="#3c3c3c" o={0.5 * (1 - t)} />
							</mesh>
						);
					})}
			</group>
			{/* pendant lamps */}
			{[-1.5, 1.5].map((x) => (
				<group key={x} position={[x, 2.75, 0]}>
					<Box p={[0, 0.25, 0]} s={[0.01, 0.4, 0.01]} c="#222" />
					<mesh>
						<coneGeometry args={[0.22, 0.2, 16, 1, true]} />
						<M c="#1d4fa0" side={THREE.DoubleSide} />
					</mesh>
					<mesh position={[0, -0.05, 0]}>
						<sphereGeometry args={[0.06, 10, 8]} />
						<M c="#fff6dc" e="#ffd27a" ei={2} />
					</mesh>
				</group>
			))}
		</group>
	);
};

export const Sunset: React.FC<{frame: number}> = ({frame}) => {
	const concrete = useMemo(() => ground('#a59a8e', '#6e665e', 21, [6, 6]), []);
	const sea = useMemo(() => gradient([[0, '#f6a25d'], [0.4, '#c8607a'], [1, '#3a2b5e']], 'sea'), []);
	return (
		<group>
			<Sky stops={[[0, '#2c2357'], [0.28, '#8c3f78'], [0.45, '#f07a5a'], [0.52, '#ffc46b'], [0.6, '#ffd994'], [1, '#ffd994']]} k="sunset" />
			<fog attach="fog" args={['#e8906a', 30, 140]} />
			<ambientLight intensity={0.5} color="#ffd2b0" />
			<hemisphereLight args={['#ffb38a', '#4b2e4f', 0.8]} />
			<directionalLight position={[2, 3, 8]} intensity={1.4} color="#ffc29a" />
			<directionalLight position={[0, 4, -20]} intensity={1.2} color="#ff9a4a" />
			{/* sun */}
			<mesh position={[6, 4.5 - frame * 0.0008, -110]}>
				<circleGeometry args={[7, 40]} />
				<meshBasicMaterial color="#fff0b8" fog={false} />
			</mesh>
			<mesh position={[6, 4.5 - frame * 0.0008, -111]}>
				<circleGeometry args={[12, 40]} />
				<meshBasicMaterial color="#ffc26b" transparent opacity={0.45} fog={false} />
			</mesh>
			{/* lagoon */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, -60]}>
				<planeGeometry args={[400, 120]} />
				<meshStandardMaterial map={sea} roughness={0.1} metalness={0.7} color="#ffffff" />
			</mesh>
			{Array.from({length: 18}, (_, i) => (
				<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[6 + Math.sin(i * 3.1) * 3, -5.95, -30 - i * 4]}>
					<planeGeometry args={[2 + (i % 4), 0.12]} />
					<meshBasicMaterial color="#ffe1a0" transparent opacity={0.4 + 0.3 * Math.sin(frame / 15 + i)} />
				</mesh>
			))}
			<group position={[0, -9, 0]}>
				<Skyline seed={31} z={-70} count={26} lit={0.1} base="#3a2440" flat="#3b2546" minH={4} maxH={13} spread={180} />
			</group>
			{/* rooftop */}
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[16, 10]} />
				<M map={concrete} r={0.95} />
			</mesh>
			<Box p={[0, 0.45, -2.6]} s={[12, 0.9, 0.2]} c="#c9b8a6" map={concrete} />
			<Box p={[-6, 0.45, 0]} s={[0.2, 0.9, 5.4]} c="#c9b8a6" map={concrete} />
			<Box p={[6, 0.45, 0]} s={[0.2, 0.9, 5.4]} c="#c9b8a6" map={concrete} />
			{/* water tank */}
			<group position={[-4.3, 0, -1.6]}>
				<mesh position={[0, 1.6, 0]}>
					<cylinderGeometry args={[0.6, 0.6, 1.2, 18]} />
					<M c="#2b2b2b" r={0.6} />
				</mesh>
				{[-1, 1].map((s) => (
					<Box key={s} p={[s * 0.4, 0.5, 0]} s={[0.08, 1, 0.08]} c="#555" m={0.6} />
				))}
				<Box p={[0, 1.0, 0]} s={[1.0, 0.06, 1.0]} c="#555" m={0.6} />
			</group>
			{/* potted plants + bench */}
			{[[3.8, -2.0], [-2.4, -2.1], [4.8, -0.6]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<mesh position={[0, 0.2, 0]}>
						<cylinderGeometry args={[0.22, 0.17, 0.4, 12]} />
						<M c="#b5562f" />
					</mesh>
					<mesh position={[0, 0.6, 0]}>
						<sphereGeometry args={[0.32, 12, 10]} />
						<M c="#2f6b2f" />
					</mesh>
				</group>
			))}
			<group position={[2.6, 0, -1.9]}>
				<Box p={[0, 0.42, 0]} s={[1.6, 0.08, 0.45]} c="#7a4e2c" />
				{[-0.7, 0.7].map((x) => (
					<Box key={x} p={[x, 0.2, 0]} s={[0.08, 0.4, 0.4]} c="#5b3a1e" />
				))}
			</group>
			{/* string lights */}
			{Array.from({length: 16}, (_, i) => (
				<mesh key={i} position={[-5.5 + i * 0.73, 2.4 - Math.sin((i / 15) * Math.PI) * 0.35, -2.5]}>
					<sphereGeometry args={[0.04, 8, 6]} />
					<M c="#fff3c4" e="#ffd27a" ei={2} />
				</mesh>
			))}
			{/* birds */}
			{Array.from({length: 5}, (_, i) => {
				const x = -20 + ((frame * 0.05 + i * 7) % 45);
				const flap = Math.sin(frame / 5 + i) * 0.4;
				return (
					<group key={i} position={[x, 9 + i * 0.8, -40 - i * 3]}>
						<mesh rotation={[0, 0, 0.3 + flap]} position={[-0.25, 0, 0]}>
							<boxGeometry args={[0.5, 0.05, 0.05]} />
							<meshBasicMaterial color="#2c1d33" />
						</mesh>
						<mesh rotation={[0, 0, -0.3 - flap]} position={[0.25, 0, 0]}>
							<boxGeometry args={[0.5, 0.05, 0.05]} />
							<meshBasicMaterial color="#2c1d33" />
						</mesh>
					</group>
				);
			})}
		</group>
	);
};
