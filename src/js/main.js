/**
 * Entry of the `global` library: loaded everywhere, Canvas previews included.
 *
 * - Styles (main.css).
 * - Component behaviors: components/<name>/<name>.behavior.js.
 *   NOT <name>.js: core SDC auto-loads that file raw, outside Vite.
 *   Animations (<name>.motion.js) belong to motion.js.
 */
import '../css/main.css';
import './lib/messages.js';

// Lets CSS style JS-only states without hiding content when JS is off.
document.documentElement.classList.add('js');

import.meta.glob('../../components/**/*.behavior.js', { eager: true });
