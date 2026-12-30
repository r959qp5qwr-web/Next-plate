import { Composition } from 'remotion';
import { Film } from './Film';
import { FPS, SECONDS } from './copy';
export const Root = () => <Composition id="promo-r7" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={SECONDS * FPS} defaultProps={{ clip: 'clip1_clearing.mp4' as string | null, sound: true }} />;
