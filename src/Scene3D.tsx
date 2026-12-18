import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, Easing, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Character, Look, Pose} from './Character';
import {Market, Penthouse, Shop, Sunset} from './Sets';
import {HEIGHT, INTRO_FRAMES, ScheduledScene, WIDTH} from './timeline';

export const LOOKS: Record<string, Look> = {
	tunde: {skin: '#6b4226', outfit: 'shirt', hair: 'low', main: '#d8c7a0', accent: '#e6d8b6', height: 1.04},
	tundeSuit: {skin: '#6b4226', outfit: 'suit', hair: 'low', main: '#1d2a4a', accent: '#c9a227', height: 1.04},
	chief: {
		skin: '#5a3620',
		outfit: 'agbada',
		hair: 'fila',
		main: '#efe2c2',
		accent: '#7a1f2b',
		pattern: ['#efe2c2', '#c9a227', '#7a1f2b', '#d9c79c'],
		beard: true,
		height: 1.02,
	},
	amaka: {
		skin: '#7a4a2a',
		outfit: 'dress',
		hair: 'puff',
		main: '#f2a516',
		accent: '#c2185b',
		pattern: ['#f2a516', '#0f6b4f', '#c2185b', '#1b2a59'],
		earrings: '#e2b33c',
		height: 0.96,
	},
	victoria: {skin: '#8a5a3a', outfit: 'gown', hair: 'bob', main: '#b0122b', accent: '#c9a227', earrings: '#f1cf5a', height: 0.99},
	kemi: {
		skin: '#4e301c',
		outfit: 'wrapper',
		hair: 'gele',
		main: '#5b2a86',
		accent: '#f7c948',
		pattern: ['#5b2a86', '#f7c948', '#1f8a70', '#e65100'],
		hunch: 0.07,
		height: 0.92,
	},
};

// Scene-specific staging: who walks in or out, and props, keyed by "episode-scene".
type Staging = {
	enter?: Record<string, number>; // character -> line index when they arrive
	exit?: Record<string, number>; // character -> line index when they leave
	props?: (who: string, line: number) => Pose['props'];
	tea?: boolean;
	burning?: [number, number];
	holdHands?: number; // from this line on Tunde and Amaka hold hands
};

const STAGING: Record<string, Staging> = {
	'1-0': {props: (w, l) => (w === 'tunde' && l === 11 ? {watch: true} : {})},
	'1-1': {
		enter: {amaka: 4},
		props: (w, l) => {
			if (w === 'amaka') return {umbrella: '#c2185b'};
			if (w === 'kemi' && l < 1) return {basket: true};
			if (w === 'tunde' && l >= 1) return {basket: true};
			return {};
		},
	},
	'1-2': {tea: true, props: (w, l) => (w === 'kemi' && l >= 1 ? {teacup: true} : w === 'tunde' && l >= 1 && l < 9 ? {teacup: true} : {})},
	'2-1': {burning: [0, 2]},
	'3-0': {enter: {victoria: 0}, props: (w, l) => (w === 'victoria' && l >= 6 && l <= 10 ? {cheque: true} : {})},
	'3-1': {enter: {tunde: 3}, exit: {victoria: 10}},
	'3-2': {holdHands: 7},
};

const slotX = (n: number, i: number) => {
	const spacing = n <= 2 ? 1.25 : n === 3 ? 1.7 : 1.55;
	return (i - (n - 1) / 2) * spacing;
};

type Shot = {pos: THREE.Vector3; look: THREE.Vector3; fov: number};

const shotFor = (scene: ScheduledScene, frame: number, xs: Record<string, number>): Shot => {
	const head = 1.62;
	if (frame < INTRO_FRAMES) {
		const t = Easing.inOut(Easing.cubic)(frame / INTRO_FRAMES);
		return {
			pos: new THREE.Vector3(interpolate(t, [0, 1], [-3.5, 0.3]), interpolate(t, [0, 1], [3.6, 2.2]), interpolate(t, [0, 1], [11, 8.2])),
			look: new THREE.Vector3(0, 1.2, -1),
			fov: 38,
		};
	}
	let idx = 0;
	for (const l of scene.lines) if (frame >= l.from) idx = l.index;
	const line = scene.lines[idx];
	const p = Math.min(1, Math.max(0, (frame - line.from) / Math.max(1, line.frames)));
	const sx = xs[line.speaker] ?? 0;
	const prev = scene.lines[idx - 1];
	const px = prev && prev.speaker !== line.speaker ? xs[prev.speaker] ?? 0 : sx > 0 ? sx - 1.5 : sx + 1.5;
	const kind = idx === 0 ? 'medium' : (['close', 'two', 'close', 'medium', 'wide', 'close', 'two'] as const)[idx % 7];
	const side = sx >= 0 ? -1 : 1; // camera sits slightly toward the middle for a 3/4 view
	switch (kind) {
		case 'close':
			return {
				pos: new THREE.Vector3(sx + side * 0.55, head + 0.05, 2.5 - p * 0.25),
				look: new THREE.Vector3(sx, head - 0.03, 0),
				fov: 30,
			};
		case 'medium':
			return {
				pos: new THREE.Vector3(sx + side * 0.9 + p * 0.2 * side, 1.75, 3.9 - p * 0.35),
				look: new THREE.Vector3(sx, 1.4, 0),
				fov: 34,
			};
		case 'two': {
			const mid = (sx + px) / 2;
			const dist = Math.abs(sx - px);
			return {
				pos: new THREE.Vector3(mid + (sx - px) * 0.25, 1.8, 3.4 + dist * 0.9 - p * 0.3),
				look: new THREE.Vector3(mid, 1.35, 0),
				fov: 36,
			};
		}
		default:
			return {
				pos: new THREE.Vector3(-1.2 + p * 2.4, 2.3, 7.8),
				look: new THREE.Vector3(0, 1.2, 0),
				fov: 38,
			};
	}
};

const CameraRig: React.FC<{shot: Shot}> = ({shot}) => {
	const {camera} = useThree();
	useLayoutEffect(() => {
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.copy(shot.pos);
		cam.fov = shot.fov;
		cam.near = 0.05;
		cam.far = 400;
		cam.lookAt(shot.look);
		cam.updateProjectionMatrix();
	}, [camera, shot]);
	return null;
};

const smoothMouth = (env: number[], i: number) => {
	if (i < 0 || i >= env.length) return 0;
	const a = env[Math.max(0, i - 1)];
	const b = env[i];
	const c = env[Math.min(env.length - 1, i + 1)];
	const v = (a + 2 * b + c) / 4;
	return v < 0.08 ? 0 : Math.min(1, v * 1.1);
};

export const Scene3D: React.FC<{scene: ScheduledScene; episode: number}> = ({scene, episode}) => {
	const frame = useCurrentFrame();
	const st = STAGING[`${episode}-${scene.index}`] ?? {};

	let active = scene.lines[0];
	for (const l of scene.lines) if (frame >= l.from - 3) active = l;
	const lineIdx = frame < INTRO_FRAMES ? -1 : active.index;

	const n = scene.cast.length;
	const xs: Record<string, number> = {};
	scene.cast.forEach((c, i) => (xs[c] = slotX(n, i)));
	const holding = st.holdHands !== undefined && lineIdx >= st.holdHands;
	if (holding) {
		const t = Math.min(1, (frame - scene.lines[st.holdHands!].from) / 30);
		xs.amaka = interpolate(t, [0, 1], [xs.amaka, 0.15]);
		xs.tunde = interpolate(t, [0, 1], [xs.tunde, 1.1]);
		xs.chief = interpolate(t, [0, 1], [xs.chief, -1.7]);
	}

	const shot = shotFor(scene, frame, xs);
	const speaker = lineIdx >= 0 ? active.speaker : null;
	const burning = st.burning && lineIdx >= st.burning[0] && lineIdx <= st.burning[1];

	const set =
		scene.setting === 'penthouse' ? (
			<Penthouse frame={frame} />
		) : scene.setting === 'market' ? (
			<Market frame={frame} rain={scene.rain} />
		) : scene.setting === 'shop' ? (
			<Shop frame={frame} rain={scene.rain} tea={st.tea} burning={!!burning} />
		) : (
			<Sunset frame={frame} />
		);

	return (
		<ThreeCanvas width={WIDTH} height={HEIGHT} gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 35, position: [0, 2, 8]}}>
			<CameraRig shot={shot} />
			{set}
			{scene.cast.map((who, i) => {
				// entrance / exit offsets
				let x = xs[who];
				let visible = true;
				let walking = 0;
				const enterLine = st.enter?.[who];
				if (enterLine !== undefined && enterLine > 0) {
					const arrive = scene.lines[enterLine].from;
					const t = Math.min(1, Math.max(0, (frame - (arrive - 40)) / 40));
					x = interpolate(t, [0, 1], [x + (x >= 0 ? 5 : -5), x], {easing: Easing.out(Easing.quad)});
					walking = t > 0 && t < 1 ? 1 : 0;
				}
				const exitLine = st.exit?.[who];
				if (exitLine !== undefined && lineIdx > exitLine) {
					const leave = scene.lines[exitLine + 1].from;
					const t = Math.min(1, Math.max(0, (frame - leave) / 45));
					x = interpolate(t, [0, 1], [x, x + (x >= 0 ? 6 : -6)], {easing: Easing.in(Easing.quad)});
					walking = t > 0 && t < 1 ? 1 : 0;
					if (t >= 1) visible = false;
				}
				if (!visible) return null;
				const isSpeaker = speaker === who;
				const local = isSpeaker ? frame - active.from : -1;
				const mouth = isSpeaker ? smoothMouth(active.mouth, local) : 0;
				const blink = (frame + i * 37) % 113 < 4;
				// face the speaker; the speaker faces the others
				let rotY = 0;
				if (speaker && !isSpeaker && xs[speaker] !== undefined) {
					rotY = Math.atan2(xs[speaker] - x, 2.2) * 0.75;
				} else if (isSpeaker) {
					const others = scene.cast.filter((c) => c !== who);
					const avg = others.reduce((s, c) => s + xs[c], 0) / Math.max(1, others.length);
					rotY = others.length ? Math.atan2(avg - x, 3.5) * 0.55 : 0;
				}
				if (walking) rotY = x > xs[who] ? -1.2 : 1.2;
				const holdHand: Pose['props'] =
					holding && who === 'amaka' ? {holdHand: 'right'} : holding && who === 'tunde' ? {holdHand: 'left'} : {};
				if (holding && (who === 'amaka' || who === 'tunde')) rotY = 0;
				const look =
					who === 'tunde' && scene.setting === 'penthouse' && episode === 1 ? LOOKS.tundeSuit : LOOKS[who];
				const bob = walking ? Math.abs(Math.sin(frame / 4)) * 0.04 : 0;
				return (
					<group key={who}>
						<mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, 0]}>
							<circleGeometry args={[0.38, 20]} />
							<meshBasicMaterial color="#000" transparent opacity={0.28} />
						</mesh>
						<Character
							look={look}
							position={[x, bob, 0]}
							rotY={rotY}
							pose={{
								mouth,
								blink,
								talking: isSpeaker && mouth > 0,
								headYaw: isSpeaker ? Math.sin(frame / 50) * 0.08 : 0,
								frame,
								props: {...(st.props ? st.props(who, Math.max(0, lineIdx)) : {}), ...holdHand},
							}}
						/>
					</group>
				);
			})}
		</ThreeCanvas>
	);
};
