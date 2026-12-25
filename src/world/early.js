/* The first town's drawings are sent to the graphics card at once, so they are prepared while the town is being built */
import {warmer} from './warm.js';
export const EARLY=warmer(false);
