/** Page de développement : affiche chaque asset du manifeste (définitif ou placeholder). */
import { ASSETS } from '../art/manifest';
import { assetUrl, hasFinal } from '../art/registry';

const root = document.getElementById('root')!;
const kinds = [...new Set(ASSETS.map((a) => a.kind))];
const only = new URLSearchParams(location.search).get('kind');

for (const kind of kinds) {
  if (only && only !== kind) continue;
  const h = document.createElement('h2');
  h.textContent = kind;
  root.appendChild(h);
  const grid = document.createElement('div');
  grid.className = 'grid';
  root.appendChild(grid);
  for (const a of ASSETS.filter((x) => x.kind === kind)) {
    const fig = document.createElement('figure');
    const img = document.createElement('img');
    const scale = Math.min(1, 480 / a.width, 360 / a.height);
    img.width = Math.round(a.width * scale);
    img.height = Math.round(a.height * scale);
    void assetUrl(a.key).then((u) => (img.src = u));
    const cap = document.createElement('figcaption');
    cap.innerHTML = `<b>${a.key}</b> <span class="${hasFinal(a.key) ? 'final' : 'ph'}">${hasFinal(a.key) ? 'définitif' : 'placeholder'}</span><br>${a.file} — ${a.width}×${a.height}`;
    fig.append(img, cap);
    grid.appendChild(fig);
  }
}
document.body.dataset.ready = '1';
