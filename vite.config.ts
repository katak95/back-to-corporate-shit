import { defineConfig, type Plugin } from 'vite';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/**
 * Plugin "available-assets" : scanne public/assets et expose la liste des
 * fichiers réellement présents via le module virtuel `virtual:available-assets`.
 * Le chargeur d'assets utilise cette liste pour préférer l'asset définitif
 * (PNG/WebP/MP3…) lorsqu'il existe, et sinon générer un placeholder procédural.
 * => Remplacer un asset = déposer le fichier au bon chemin. Aucune autre modification.
 */
function availableAssets(): Plugin {
  const VIRTUAL = 'virtual:available-assets';
  const RESOLVED = '\0' + VIRTUAL;
  const root = join(process.cwd(), 'public', 'assets');
  const scan = (dir: string): string[] => {
    if (!existsSync(dir)) return [];
    const out: string[] = [];
    for (const name of readdirSync(dir)) {
      if (name.startsWith('.')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) out.push(...scan(full));
      else out.push('assets/' + relative(root, full).split(sep).join('/'));
    }
    return out.sort();
  };
  return {
    name: 'available-assets',
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : null;
    },
    load(id) {
      if (id !== RESOLVED) return null;
      return `export default ${JSON.stringify(scan(root))};`;
    },
    configureServer(server) {
      server.watcher.add(root);
      const invalidate = (file: string) => {
        if (!file.startsWith(root)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [availableAssets()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: { manualChunks: { phaser: ['phaser'] } },
    },
  },
  server: { host: true },
});
