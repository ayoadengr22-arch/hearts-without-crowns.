import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ankara} from './textures';

export type Outfit = 'suit' | 'shirt' | 'agbada' | 'dress' | 'wrapper' | 'gown';
export type Hair = 'low' | 'puff' | 'bob' | 'gele' | 'fila';

export type Look = {
	skin: string;
	outfit: Outfit;
	hair: Hair;
	main: string;
	accent: string;
	pattern?: string[];
	hairColor?: string;
	height?: number;
	hunch?: number;
	earrings?: string;
	beard?: boolean;
};

export type Pose = {
	mouth: number; // 0..1 openness
	blink: boolean;
	talking: boolean;
	headYaw: number;
	frame: number;
	props?: {
		umbrella?: string;
		basket?: boolean;
		cheque?: boolean;
		watch?: boolean;
		holdHand?: 'left' | 'right';
		teacup?: boolean;
	};
};

const Mat: React.FC<{color?: string; map?: THREE.Texture; rough?: number; metal?: number; emissive?: string}> = ({
	color = '#ffffff',
	map,
	rough = 0.75,
	metal = 0,
	emissive,
}) => (
	<meshStandardMaterial
		color={color}
		map={map}
		roughness={rough}
		metalness={metal}
		emissive={emissive ?? '#000000'}
		emissiveIntensity={emissive ? 0.6 : 0}
	/>
);

const Arm: React.FC<{
	side: 1 | -1;
	sleeve: string;
	sleeveMap?: THREE.Texture;
	skin: string;
	rotZ: number;
	rotX: number;
	wide?: boolean;
	children?: React.ReactNode;
}> = ({side, sleeve, sleeveMap, skin, rotZ, rotX, wide, children}) => (
	<group position={[side * 0.235, 1.37, 0]} rotation={[rotX, 0, side * rotZ]}>
		<mesh position={[0, -0.17, 0]}>
			<capsuleGeometry args={[wide ? 0.085 : 0.06, 0.26, 4, 10]} />
			<Mat color={sleeve} map={sleeveMap} />
		</mesh>
		<mesh position={[0, -0.43, 0]}>
			<capsuleGeometry args={[0.048, 0.2, 4, 10]} />
			<Mat color={skin} rough={0.6} />
		</mesh>
		<mesh position={[0, -0.6, 0]}>
			<sphereGeometry args={[0.055, 12, 10]} />
			<Mat color={skin} rough={0.6} />
		</mesh>
		<group position={[0, -0.62, 0]}>{children}</group>
	</group>
);

const HairPiece: React.FC<{look: Look}> = ({look}) => {
	const hc = look.hairColor ?? '#15100c';
	const pat = useMemo(() => (look.pattern ? ankara(look.pattern, 11, 1) : undefined), [look.pattern]);
	switch (look.hair) {
		case 'low':
			return (
				<mesh position={[0, 0.03, -0.01]} scale={[1.02, 1.08, 1.03]}>
					<sphereGeometry args={[0.152, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
					<Mat color={hc} rough={0.95} />
				</mesh>
			);
		case 'puff':
			return (
				<group>
					<mesh position={[0, 0.03, -0.01]} scale={[1.03, 1.08, 1.04]}>
						<sphereGeometry args={[0.152, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
						<Mat color={hc} rough={1} />
					</mesh>
					<mesh position={[0, 0.2, -0.06]}>
						<sphereGeometry args={[0.13, 16, 12]} />
						<Mat color={hc} rough={1} />
					</mesh>
					<mesh position={[0, 0.13, -0.02]} rotation={[0.3, 0, 0]}>
						<torusGeometry args={[0.1, 0.018, 8, 20]} />
						<Mat color={look.accent} />
					</mesh>
				</group>
			);
		case 'bob':
			return (
				<group>
					<mesh position={[0, 0.01, -0.015]} scale={[1.12, 1.12, 1.1]}>
						<sphereGeometry args={[0.155, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
						<Mat color={hc} rough={0.4} />
					</mesh>
					<mesh position={[0, -0.02, -0.01]}>
						<cylinderGeometry args={[0.172, 0.185, 0.2, 20, 1, true, Math.PI * 0.32, Math.PI * 1.36]} />
						<meshStandardMaterial color={hc} roughness={0.4} side={THREE.DoubleSide} />
					</mesh>
				</group>
			);
		case 'gele':
			return (
				<group position={[0, 0.06, -0.02]}>
					<mesh rotation={[-0.25, 0, 0]} position={[0, 0.05, 0]}>
						<cylinderGeometry args={[0.2, 0.16, 0.16, 18]} />
						<Mat color={look.accent} map={pat} />
					</mesh>
					<mesh rotation={[-0.5, 0, 0.3]} position={[0.05, 0.16, -0.04]}>
						<coneGeometry args={[0.17, 0.2, 14]} />
						<Mat color={look.accent} map={pat} />
					</mesh>
					<mesh rotation={[-0.4, 0, -0.5]} position={[-0.08, 0.13, -0.02]}>
						<coneGeometry args={[0.12, 0.18, 12]} />
						<Mat color={look.accent} map={pat} />
					</mesh>
				</group>
			);
		case 'fila':
			return (
				<group>
					<mesh position={[0, 0.03, -0.01]} scale={[1.02, 1.05, 1.03]}>
						<sphereGeometry args={[0.152, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
						<Mat color="#d9d9d9" rough={1} />
					</mesh>
					<mesh position={[0.03, 0.12, -0.01]} rotation={[0, 0, -0.35]}>
						<cylinderGeometry args={[0.15, 0.158, 0.16, 20]} />
						<Mat color={look.accent} map={pat} />
					</mesh>
					<mesh position={[0.1, 0.16, -0.01]} rotation={[0, 0, -1.0]}>
						<sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
						<Mat color={look.accent} map={pat} />
					</mesh>
				</group>
			);
	}
};

const Umbrella: React.FC<{color: string}> = ({color}) => {
	const tex = useMemo(() => {
		const t = ankara([color, '#ffffff', '#1d3b6e'], 5, 3);
		return t;
	}, [color]);
	return (
		<group>
			<mesh position={[0, 0.55, 0]}>
				<cylinderGeometry args={[0.012, 0.012, 1.25, 6]} />
				<Mat color="#333" metal={0.6} rough={0.3} />
			</mesh>
			<mesh position={[0, 1.22, 0]}>
				<coneGeometry args={[0.95, 0.32, 12, 1, true]} />
				<meshStandardMaterial color={color} map={tex} side={THREE.DoubleSide} roughness={0.6} />
			</mesh>
		</group>
	);
};

export const Character: React.FC<{look: Look; pose: Pose; position: [number, number, number]; rotY: number}> = ({
	look,
	pose,
	position,
	rotY,
}) => {
	const {frame, talking, mouth, blink, props = {}} = pose;
	const h = look.height ?? 1;
	const patTex = useMemo(() => (look.pattern ? ankara(look.pattern, 3, 2) : undefined), [look.pattern]);
	const long = look.outfit === 'dress' || look.outfit === 'wrapper' || look.outfit === 'gown' || look.outfit === 'agbada';

	const breathe = 1 + Math.sin(frame / 22 + position[0]) * 0.008;
	const gest = talking ? Math.abs(Math.sin(frame / 8.5)) : 0;
	const gest2 = talking ? Math.abs(Math.sin(frame / 11 + 1.3)) : 0;
	const nod = talking ? Math.sin(frame / 6) * 0.04 + mouth * 0.04 : Math.sin(frame / 40 + position[0]) * 0.015;

	// default arm angles
	let rZ = 0.12 + gest * 0.35;
	let rX = -gest * 0.5;
	let lZ = 0.12 + gest2 * 0.18;
	let lX = -gest2 * 0.25;
	if (props.umbrella) {
		rZ = 0.05;
		rX = -0.9;
	}
	if (props.basket) {
		rZ = 0.12;
		rX = -0.15;
	}
	if (props.cheque) {
		rZ = 0.1;
		rX = -1.25;
	}
	if (props.watch) {
		rZ = 0.05;
		rX = -1.35;
	}
	if (props.teacup) {
		rZ = 0.05;
		rX = -1.1 + Math.sin(frame / 30) * 0.05;
	}
	if (props.holdHand === 'right') {
		rZ = 0.4;
		rX = -0.1;
	}
	if (props.holdHand === 'left') {
		lZ = 0.4;
		lX = -0.1;
	}

	const sleeve = look.outfit === 'suit' ? look.main : look.outfit === 'agbada' ? look.main : look.outfit === 'gown' ? look.skin : look.main;
	const sleeveMap = look.outfit === 'agbada' || look.outfit === 'dress' || look.outfit === 'wrapper' ? patTex : undefined;

	return (
		<group position={position} rotation={[0, rotY, 0]} scale={[h, h, h]}>
			{/* lower body */}
			{long ? (
				<mesh position={[0, 0.5, 0]}>
					<cylinderGeometry
						args={[
							look.outfit === 'agbada' ? 0.24 : 0.2,
							look.outfit === 'agbada' ? 0.5 : look.outfit === 'gown' ? 0.28 : 0.32,
							1.0,
							20,
						]}
					/>
					<Mat color={look.main} map={look.outfit === 'gown' ? undefined : patTex} rough={look.outfit === 'gown' ? 0.35 : 0.8} />
				</mesh>
			) : (
				<>
					{[-1, 1].map((s) => (
						<mesh key={s} position={[s * 0.095, 0.47, 0]}>
							<cylinderGeometry args={[0.075, 0.065, 0.88, 12]} />
							<Mat color={look.outfit === 'suit' ? look.main : '#2b3a55'} />
						</mesh>
					))}
				</>
			)}
			{[-1, 1].map((s) => (
				<mesh key={`shoe${s}`} position={[s * 0.095, 0.035, 0.04]}>
					<boxGeometry args={[0.11, 0.07, 0.24]} />
					<Mat color={look.outfit === 'gown' ? '#c9a227' : '#2a1a10'} rough={0.4} />
				</mesh>
			))}
			{/* torso */}
			<group position={[0, 0, 0]} rotation={[look.hunch ?? 0, 0, 0]} scale={[1, breathe, 1]}>
				<mesh position={[0, 1.17, 0]}>
					<cylinderGeometry args={[0.21, 0.18, 0.5, 18]} />
					<Mat
						color={look.outfit === 'gown' ? look.main : look.outfit === 'shirt' ? look.accent : look.main}
						map={look.outfit === 'shirt' || look.outfit === 'suit' || look.outfit === 'gown' ? undefined : patTex}
						rough={look.outfit === 'gown' ? 0.35 : 0.8}
					/>
				</mesh>
				{look.outfit === 'suit' && (
					<>
						<mesh position={[0, 1.24, 0.17]} rotation={[-0.12, 0, 0]}>
							<boxGeometry args={[0.1, 0.3, 0.02]} />
							<Mat color="#f4f4f4" />
						</mesh>
						<mesh position={[0, 1.22, 0.185]} rotation={[-0.12, 0, 0]}>
							<boxGeometry args={[0.035, 0.24, 0.01]} />
							<Mat color={look.accent} />
						</mesh>
					</>
				)}
				{look.outfit === 'agbada' && (
					<mesh position={[0, 1.36, 0]}>
						<cylinderGeometry args={[0.12, 0.3, 0.14, 20]} />
						<Mat color={look.main} map={patTex} />
					</mesh>
				)}
				{look.outfit === 'shirt' && (
					<mesh position={[0, 1.12, 0.17]}>
						<boxGeometry args={[0.02, 0.4, 0.02]} />
						<Mat color="#e9e2d0" />
					</mesh>
				)}
				{/* neck */}
				<mesh position={[0, 1.46, 0]}>
					<cylinderGeometry args={[0.055, 0.065, 0.12, 12]} />
					<Mat color={look.skin} rough={0.6} />
				</mesh>
				{look.earrings && (
					<mesh position={[0, 1.42, 0.02]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
						<torusGeometry args={[0.075, 0.008, 6, 24]} />
						<Mat color={look.earrings} metal={0.9} rough={0.2} />
					</mesh>
				)}
				{/* head */}
				<group position={[0, 1.64, 0]} rotation={[nod, pose.headYaw, 0]}>
					<mesh scale={[0.95, 1.1, 1]}>
						<sphereGeometry args={[0.15, 24, 18]} />
						<Mat color={look.skin} rough={0.55} />
					</mesh>
					{[-1, 1].map((s) => (
						<mesh key={`ear${s}`} position={[s * 0.142, 0, -0.005]} scale={[0.5, 1, 0.8]}>
							<sphereGeometry args={[0.035, 10, 8]} />
							<Mat color={look.skin} rough={0.6} />
						</mesh>
					))}
					{look.earrings &&
						[-1, 1].map((s) => (
							<mesh key={`er${s}`} position={[s * 0.145, -0.05, 0]}>
								<sphereGeometry args={[0.018, 8, 8]} />
								<Mat color={look.earrings} metal={0.9} rough={0.2} />
							</mesh>
						))}
					{/* eyes */}
					{[-1, 1].map((s) => (
						<group key={`eye${s}`} position={[s * 0.052, 0.028, 0.128]} scale={[1, blink ? 0.12 : 1, 1]}>
							<mesh scale={[1.15, 1, 0.6]}>
								<sphereGeometry args={[0.026, 12, 10]} />
								<Mat color="#fbf8f2" rough={0.3} />
							</mesh>
							<mesh position={[0, 0, 0.014]}>
								<sphereGeometry args={[0.014, 10, 8]} />
								<Mat color="#1a0f08" rough={0.2} />
							</mesh>
							<mesh position={[0.005, 0.005, 0.026]}>
								<sphereGeometry args={[0.004, 6, 6]} />
								<Mat color="#ffffff" emissive="#ffffff" />
							</mesh>
						</group>
					))}
					{/* brows */}
					{[-1, 1].map((s) => (
						<mesh
							key={`brow${s}`}
							position={[s * 0.052, 0.072 + (talking ? gest * 0.006 : 0), 0.133]}
							rotation={[0, 0, s * -0.12]}
						>
							<boxGeometry args={[0.05, 0.009, 0.01]} />
							<Mat color="#120b07" />
						</mesh>
					))}
					{/* nose */}
					<mesh position={[0, -0.012, 0.15]} scale={[1.3, 0.9, 0.9]}>
						<sphereGeometry args={[0.022, 10, 8]} />
						<Mat color={look.skin} rough={0.55} />
					</mesh>
					{/* mouth: opens with the speech loudness */}
					<group position={[0, -0.068, 0.136]}>
						<mesh scale={[1, 0.18 + mouth * 1.25, 0.5]}>
							<sphereGeometry args={[0.032, 14, 10]} />
							<Mat color="#4a1414" rough={0.5} />
						</mesh>
						{mouth > 0.25 && (
							<mesh position={[0, 0.006 + mouth * 0.012, 0.008]}>
								<boxGeometry args={[0.035, 0.008, 0.01]} />
								<Mat color="#f6f1e6" />
							</mesh>
						)}
						<mesh position={[0, 0.006 + mouth * 0.02, 0.004]} scale={[1, 0.35, 0.6]}>
							<torusGeometry args={[0.03, 0.006, 6, 16, Math.PI]} />
							<Mat color={look.outfit === 'gown' ? '#9e1b32' : '#6b3426'} />
						</mesh>
					</group>
					{look.beard && (
						<mesh position={[0, -0.1, 0.09]} scale={[1, 0.6, 0.7]}>
							<sphereGeometry args={[0.085, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
							<Mat color="#d8d3cc" rough={1} />
						</mesh>
					)}
					<HairPiece look={look} />
				</group>
				{/* arms */}
				<Arm side={1} sleeve={sleeve} sleeveMap={sleeveMap} skin={look.skin} rotZ={rZ} rotX={rX} wide={look.outfit === 'agbada'}>
					{props.umbrella && (
						<group rotation={[0.9, 0, 0]} position={[0, 0, 0]}>
							<Umbrella color={props.umbrella} />
						</group>
					)}
					{props.basket && (
						<group position={[0, -0.12, 0.02]}>
							<mesh>
								<cylinderGeometry args={[0.16, 0.12, 0.18, 14]} />
								<Mat color="#a0703a" rough={1} />
							</mesh>
							{[0, 1, 2, 3, 4].map((i) => (
								<mesh key={i} position={[Math.cos(i * 1.3) * 0.08, 0.1, Math.sin(i * 1.3) * 0.08]}>
									<sphereGeometry args={[0.05, 10, 8]} />
									<Mat color={i % 2 ? '#d6281e' : '#e9471c'} rough={0.4} />
								</mesh>
							))}
						</group>
					)}
					{props.cheque && (
						<mesh position={[0, -0.03, 0.08]} rotation={[0.2, 0, 0]}>
							<boxGeometry args={[0.2, 0.004, 0.09]} />
							<Mat color="#f2f6ff" emissive="#9fb8ff" />
						</mesh>
					)}
					{props.watch && (
						<mesh position={[0, -0.02, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
							<torusGeometry args={[0.04, 0.012, 8, 20]} />
							<Mat color="#e2b33c" metal={1} rough={0.2} emissive="#7a5a10" />
						</mesh>
					)}
					{props.teacup && (
						<mesh position={[0, 0.0, 0.05]}>
							<cylinderGeometry args={[0.04, 0.03, 0.07, 12]} />
							<Mat color="#f5efe0" rough={0.3} />
						</mesh>
					)}
				</Arm>
				<Arm side={-1} sleeve={sleeve} sleeveMap={sleeveMap} skin={look.skin} rotZ={lZ} rotX={lX} wide={look.outfit === 'agbada'} />
			</group>
		</group>
	);
};
