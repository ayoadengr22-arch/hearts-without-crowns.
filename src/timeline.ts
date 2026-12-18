import ep1 from './data/ep1.json';
import ep2 from './data/ep2.json';
import ep3 from './data/ep3.json';

export const FPS = 30;
export const WIDTH = 1280;
export const HEIGHT = 720;
export const TITLE_FRAMES = 120;
export const INTRO_FRAMES = 45; // establishing shot before the first line of a scene
export const GAP_FRAMES = 6; // breath between lines
export const OUTRO_FRAMES = 24; // hold after the last line of a scene
export const END_FRAMES = 120;

export type Line = {
	speaker: string;
	text: string;
	audio: string;
	seconds: number;
	frames: number;
	sentences: {start: number; end: number; text: string}[];
	mouth: number[];
};

export type SceneData = {
	setting: 'penthouse' | 'market' | 'shop' | 'sunset';
	caption: string;
	cast: string[];
	rain?: boolean;
	lines: Line[];
};

export type EpisodeData = {id: number; title: string; fps: number; scenes: SceneData[]};

export const EPISODES: EpisodeData[] = [ep1, ep2, ep3] as EpisodeData[];

export type ScheduledLine = Line & {index: number; from: number}; // from = frame within scene
export type ScheduledScene = SceneData & {index: number; from: number; duration: number; lines: ScheduledLine[]};

export const scheduleScene = (scene: SceneData, index: number, from: number): ScheduledScene => {
	let t = INTRO_FRAMES;
	const lines = scene.lines.map((l, i) => {
		const s = {...l, index: i, from: t};
		t += l.frames + GAP_FRAMES;
		return s;
	});
	return {...scene, index, from, duration: t - GAP_FRAMES + OUTRO_FRAMES, lines};
};

export const scheduleEpisode = (ep: EpisodeData) => {
	let t = TITLE_FRAMES;
	const scenes = ep.scenes.map((s, i) => {
		const sc = scheduleScene(s, i, t);
		t += sc.duration;
		return sc;
	});
	return {scenes, endFrom: t, duration: t + END_FRAMES};
};
