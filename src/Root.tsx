import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {EPISODES, FPS, HEIGHT, scheduleEpisode, WIDTH} from './timeline';

export const Root: React.FC = () => (
	<>
		{EPISODES.map((ep) => (
			<Composition
				key={ep.id}
				id={`Episode${ep.id}`}
				component={Episode}
				durationInFrames={scheduleEpisode(ep).duration}
				fps={FPS}
				width={WIDTH}
				height={HEIGHT}
				defaultProps={{episode: ep.id}}
			/>
		))}
	</>
);
