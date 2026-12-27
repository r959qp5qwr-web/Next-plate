import { Composition } from 'remotion';
import { Film, type FilmProps } from './Film';
import { FPS, SECONDS } from './copy';
const start: FilmProps = { clips: { act1: null, act2: null, act3: null }, sound: true };
export const Root = () => <Composition id="promo-combined-r5" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={SECONDS * FPS} defaultProps={start} />;
