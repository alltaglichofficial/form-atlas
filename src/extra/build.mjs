// 조명·리액트 확장 번들: dist/extra.js (IIFE, window.AtlasExtra)
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const dir = path.join(here, 'src/react');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx')).sort();
const order = ['PhotoGallery', 'LineChart', 'HeatCalendar', 'WheelTimePicker', 'AudioPlayer', 'SortableList', 'ReactionBar', 'SignaturePad', 'SeatMap', 'ChatThread', 'DonutChart', 'DualRange', 'FlipCounter', 'PricingPlans', 'SwipeAction', 'HoldButton', 'MagneticButton', 'LikeButton', 'CopyButton', 'GlassToggle', 'StarRating', 'OTPInput', 'QuantityStepper', 'RangeSlider', 'SegmentedControl', 'CommandPalette', 'Accordion', 'TiltCard', 'ImageCompare', 'SkeletonCard', 'ToastStack', 'Tooltip', 'ProgressRing', 'AvatarStack',
  'DatePicker', 'TagInput', 'PasswordField', 'FileDrop', 'Combobox', 'ColorPicker', 'StepProgress', 'DockMenu', 'TreeView', 'Carousel', 'BottomSheet', 'KanbanBoard', 'DataTable', 'BarChart'];
files.sort((a, b) => order.indexOf(a.slice(0, -4)) - order.indexOf(b.slice(0, -4)));
let idx = '';
files.forEach((f, i) => { idx += `import C${i}, { meta as m${i} } from './react/${f}';\nimport s${i} from './react/${f}?raw';\n`; });
idx += `export default [${files.map((f, i) => `{ id: '${f.slice(0, -4)}', ...m${i}, Comp: C${i}, src: s${i} }`).join(',\n')}];\n`;
fs.writeFileSync(path.join(here, 'src/react-index.js'), idx);

const raw = { name: 'raw', setup(b) {
  b.onResolve({ filter: /\?raw$/ }, a => ({ path: path.join(a.resolveDir, a.path.replace(/\?raw$/, '')), namespace: 'raw' }));
  b.onLoad({ filter: /.*/, namespace: 'raw' }, a => ({ contents: fs.readFileSync(a.path, 'utf8'), loader: 'text' }));
} };
const r = await esbuild.build({ entryPoints: [path.join(here, 'src/host.jsx')], bundle: true, format: 'iife', globalName: 'AtlasExtra', minify: true, jsx: 'automatic',
  target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none', plugins: [raw], outfile: path.join(here, 'dist/extra.js'), metafile: true, logLevel: 'warning' });
console.log('extra.js', (fs.statSync(path.join(here, 'dist/extra.js')).size / 1024).toFixed(0) + 'KB', files.length + ' components');
