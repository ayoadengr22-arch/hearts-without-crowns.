import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Scene3D} from './Scene3D';
import {
	END_FRAMES,
	EPISODES,
	FPS,
	HEIGHT,
	INTRO_FRAMES,
	ScheduledScene,
	scheduleEpisode,
	TITLE_FRAMES,
	WIDTH,
} from './timeline';

const NAMES: Record<string, string> = {
	tunde: 'Tunde',
	chief: 'Chief Adeyemi',
	amaka: 'Amaka',
	victoria: 'Victoria',
	kemi: 'Mama Kemi',
};
const NAME_COLORS: Record<string, string> = {
	tunde: '#8fd3ff',
	chief: '#ffd479',
	amaka: '#ffb35c',
	victoria: '#ff8fa3',
	kemi: '#c7a6ff',
};

const font = "Georgia, 'Times New Roman', serif";

const Crown: React.FC<{frame: number}> = ({frame}) => (
	<ThreeCanvas width={WIDTH} height={HEIGHT} gl={{preserveDrawingBuffer: true}} camera={{fov: 30, position: [0, 0.4, 5]}}>
		<ambientLight intensity={0.6} />
		<directionalLight position={[3, 4, 5]} intensity={2.5} color="#fff2cc" />
		<pointLight position={[-3, -1, 3]} intensity={6} color="#ff9a6a" />
		<group position={[0, 0.55, 0]} rotation={[0.25, frame / 40, 0]}>
			<mesh>
				<cylinderGeometry args={[0.6, 0.6, 0.35, 32, 1, true]} />
				<meshStandardMaterial color="#e2b33c" metalness={1} roughness={0.25} side={2} />
			</mesh>
			{Array.from({length: 8}, (_, i) => (
				<group key={i} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
					<mesh position={[0.6, 0.32, 0]}>
						<coneGeometry args={[0.1, 0.3, 4]} />
						<meshStandardMaterial color="#e2b33c" metalness={1} roughness={0.25} />
					</mesh>
					<mesh position={[0.6, 0.5, 0]}>
						<sphereGeometry args={[0.05, 10, 8]} />
						<meshStandardMaterial color={i % 2 ? '#c2185b' : '#1f8a70'} roughness={0.1} metalness={0.3} />
					</mesh>
				</group>
			))}
		</group>
	</ThreeCanvas>
);

const TitleCard: React.FC<{episode: number; title: string}> = ({episode, title}) => {
	const f = useCurrentFrame();
	const fade = interpolate(f, [0, 20, TITLE_FRAMES - 20, TITLE_FRAMES], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
	const rise = interpolate(f, [0, 40], [30, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #3a1f4f 0%, #12081f 70%)', opacity: fade}}>
			<Crown frame={f} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 150, fontFamily: font}}>
				<div style={{color: '#f6d77a', fontSize: 84, fontWeight: 'bold', letterSpacing: 2, transform: `translateY(${rise}px)`, textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>
					Hearts Without Crowns
				</div>
				<div style={{color: '#ffffff', fontSize: 38, marginTop: 14, opacity: interpolate(f, [25, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
					Episode {episode}: {title}
				</div>
				<div style={{color: '#cdb8e6', fontSize: 22, marginTop: 18, letterSpacing: 4, opacity: 0.85}}>A NOLLYWOOD ANIMATED FAMILY STORY</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const EndCard: React.FC<{episode: number}> = ({episode}) => {
	const f = useCurrentFrame();
	const fade = interpolate(f, [0, 20, END_FRAMES - 15, END_FRAMES], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
	const last = episode === EPISODES.length;
	return (
		<AbsoluteFill
			style={{
				background: 'linear-gradient(180deg, #12081f 0%, #3a1f4f 100%)',
				opacity: fade,
				alignItems: 'center',
				justifyContent: 'center',
				fontFamily: font,
				color: 'white',
			}}
		>
			<div style={{fontSize: 70, color: '#f6d77a'}}>{last ? 'The End' : 'To be continued...'}</div>
			<div style={{fontSize: 30, marginTop: 20, opacity: 0.9}}>
				{last ? 'Love is the only crown worth wearing.' : `Next: Episode ${episode + 1}, ${EPISODES[episode].title}`}
			</div>
			<div style={{fontSize: 20, marginTop: 40, opacity: 0.7, letterSpacing: 2}}>Voices: Microsoft Edge neural TTS (en-NG Abeo, Ezinne)</div>
		</AbsoluteFill>
	);
};

const Subtitle: React.FC<{scene: ScheduledScene}> = ({scene}) => {
	const f = useCurrentFrame();
	const line = scene.lines.find((l) => f >= l.from && f < l.from + l.frames + 4);
	if (!line) return null;
	const t = (f - line.from) / FPS;
	const sent =
		line.sentences.find((s, i) => t >= s.start - 0.05 && (t < (line.sentences[i + 1]?.start ?? Infinity) - 0.05)) ?? line.sentences[0];
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40}}>
			<div
				style={{
					maxWidth: 1080,
					background: 'rgba(0,0,0,0.62)',
					borderRadius: 12,
					padding: '10px 24px',
					fontFamily: 'Arial, Helvetica, sans-serif',
					fontSize: 34,
					lineHeight: 1.3,
					color: 'white',
					textAlign: 'center',
				}}
			>
				<span style={{color: NAME_COLORS[line.speaker], fontWeight: 'bold'}}>{NAMES[line.speaker]}: </span>
				{sent.text}
			</div>
		</AbsoluteFill>
	);
};

const Caption: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [5, 18, INTRO_FRAMES + 40, INTRO_FRAMES + 60], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{padding: 40}}>
			<div
				style={{
					alignSelf: 'flex-start',
					opacity: o,
					background: 'rgba(18,8,31,0.7)',
					borderLeft: '6px solid #f6d77a',
					color: 'white',
					fontFamily: font,
					fontStyle: 'italic',
					fontSize: 30,
					padding: '10px 20px',
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

const SceneBlock: React.FC<{scene: ScheduledScene; episode: number}> = ({scene, episode}) => {
	const f = useCurrentFrame();
	const fade = interpolate(f, [0, 10, scene.duration - 10, scene.duration], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{backgroundColor: 'black'}}>
			<AbsoluteFill style={{opacity: fade}}>
				<Scene3D scene={scene} episode={episode} />
			</AbsoluteFill>
			<Caption text={scene.caption} />
			<Subtitle scene={scene} />
			{scene.lines.map((l) => (
				<Sequence key={l.index} from={l.from} durationInFrames={l.frames + 2} layout="none">
					<Audio src={staticFile(l.audio)} />
				</Sequence>
			))}
			{scene.rain && <Audio src={staticFile('sfx/rain.mp3')} volume={scene.setting === 'market' ? 0.35 : 0.15} loop />}
			{scene.setting === 'sunset' && <Audio src={staticFile('sfx/pad.mp3')} volume={0.12} loop />}
		</AbsoluteFill>
	);
};

export const Episode: React.FC<{episode: number}> = ({episode}) => {
	const ep = EPISODES[episode - 1];
	const sched = scheduleEpisode(ep);
	return (
		<AbsoluteFill style={{backgroundColor: 'black'}}>
			<Sequence durationInFrames={TITLE_FRAMES}>
				<TitleCard episode={episode} title={ep.title} />
				<Audio src={staticFile('sfx/pad.mp3')} volume={(f) => interpolate(f, [0, 20, TITLE_FRAMES - 20, TITLE_FRAMES], [0, 0.3, 0.3, 0])} />
			</Sequence>
			{sched.scenes.map((s) => (
				<Sequence key={s.index} from={s.from} durationInFrames={s.duration}>
					<SceneBlock scene={s} episode={episode} />
				</Sequence>
			))}
			<Sequence from={sched.endFrom} durationInFrames={END_FRAMES}>
				<EndCard episode={episode} />
				<Audio src={staticFile('sfx/pad.mp3')} volume={(f) => interpolate(f, [0, 20, END_FRAMES - 20, END_FRAMES], [0, 0.3, 0.3, 0])} />
			</Sequence>
		</AbsoluteFill>
	);
};
