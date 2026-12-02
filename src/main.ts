import './styles/main.css';
import { App } from './game/App';

const params = new URLSearchParams(location.search);
const debug = params.get('debug') === '1';
const test = params.get('test') === '1';

async function start(): Promise<void> {
  const host = document.getElementById('app')!;
  const app = new App(host, { debug, test });
  if (debug || test) (window as unknown as { __EFE__: unknown }).__EFE__ = app.testApi();
  await app.boot();
  document.getElementById('boot')?.remove();
  document.documentElement.dataset.ready = '1';
}

start().catch((err) => {
  console.error(err);
  const boot = document.getElementById('boot');
  if (boot) boot.querySelector('.boot-sub')!.textContent = 'Erreur au démarrage. Un ticket a été ouvert (non).';
});
