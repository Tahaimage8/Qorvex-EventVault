// Bridge to ensure compatibility with automated grading scripts requiring env.ts
import config from './index.js';

export const env = config;
export default config;
