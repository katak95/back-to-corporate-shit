# BACK TO CORPORATE SHIT — ESCAPE FROM EDF

*Executive Edition* — « L'entrée est libre. La sortie est soumise à validation. »

Jeu d'aventure point & click parodique (en français) offert à Éric Mevellec : quitter le siège social après sa première journée, en affrontant DSI, gouvernance, RH et CODIR. 6 chapitres, 7 fins, 33 succès, 20 à 40 minutes. Jouable sur ordinateur, tablette et mobile, sans serveur.

> Les visuels actuels sont des **placeholders procéduraux** (dessinés en code). Ils se remplacent en déposant les images définitives dans `public/assets/` — voir [docs/ASSET_GENERATION.md](docs/ASSET_GENERATION.md).

## Démarrer

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrir l'URL affichée. Options : `?debug=1` (panneau développeur, F2), `?test=1` (API de test `window.__EFE__`). La galerie des assets est sur `/gallery.html` en développement.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | vérification TypeScript + build statique dans `dist/` |
| `npm run preview` | sert `dist/` sur le port 4173 |
| `npm run typecheck` | TypeScript strict |
| `npm test` | tests unitaires (Vitest) |
| `npm run test:e2e` | tests Playwright ordinateur + mobile (lance `preview` ; faire `npm run build` avant) |
| `npm run docs` | régénère `docs/ASSET_GENERATION.md` et `docs/PUZZLE_GRAPH.md` |
| `npm run assets:brand` | régénère `public/og-image.png` et les icônes |

## Déploiement

Le build est un site statique (`dist/`), aucun serveur applicatif.

### GitHub Pages — https://back2corporate.zephyr1.fr (déploiement principal)

Le workflow `.github/workflows/pages.yml` teste, construit et publie le jeu à chaque push sur `main`.

Mise en place (une seule fois) :

1. Dépôt → *Settings* → *Pages* → *Build and deployment* → *Source* : **GitHub Actions**.
2. DNS : `back2corporate.zephyr1.fr` en **CNAME** vers `katak95.github.io.`. Le script le crée via l'API OVH (identifiants dans `.env.ovh`, à copier depuis `.env.ovh.example` qui explique comment créer les clés, ou variables d'environnement `OVH_APPLICATION_KEY`, `OVH_APPLICATION_SECRET`, `OVH_CONSUMER_KEY` ; droits nécessaires : `GET/POST /domain/zone/zephyr1.fr/*`). Sans `--apply`, il affiche seulement ce qu'il ferait ; il n'écrase jamais un enregistrement existant.

   ```bash
   npm run dns:ovh -- --apply
   ```

3. *Settings* → *Pages* → *Custom domain* : `back2corporate.zephyr1.fr`, puis cocher **Enforce HTTPS** une fois le certificat émis (quelques minutes à une heure). Le fichier `public/CNAME` porte le même domaine.
4. Facultatif mais recommandé : vérifier le domaine `zephyr1.fr` dans les paramètres du compte GitHub (*Settings* → *Pages* → *Verified domains*) pour empêcher sa prise de contrôle par un autre dépôt.

### Cloudflare Pages

1. Pages → *Create a project* → connecter le dépôt.
2. Framework : *None*. Commande de build : `npm run build`. Répertoire de sortie : `dist`.
3. Variable d'environnement : `NODE_VERSION=22`.

Les en-têtes de cache sont fournis par `public/_headers`. Ou en ligne de commande :

```bash
npm run build && npx wrangler pages deploy dist --project-name back-to-corporate-shit
```

### Docker + Nginx

```bash
docker build -t back-to-corporate-shit .
```

```bash
docker run --rm -p 8080:80 back-to-corporate-shit
```

Image multi-étapes (Node 22 pour le build, Nginx pour servir), configuration dans `nginx.conf` (gzip, cache long pour `static/`, contrôle de santé sur `/healthz`).

### Coolify

1. *New resource* → *Public/Private repository* → ce dépôt, branche `main`.
2. *Build pack* : **Dockerfile** (fichier à la racine). Port exposé : **80**.
3. Domaine au choix, HTTPS automatique. Health check : chemin `/healthz`.
4. Déployer. Chaque push sur `main` peut redéployer automatiquement (webhook).

## Documentation

- [CLAUDE.md](CLAUDE.md) — conventions pour travailler sur le code
- [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) · [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md) · [docs/PUZZLE_GRAPH.md](docs/PUZZLE_GRAPH.md)
- [docs/ASSET_GENERATION.md](docs/ASSET_GENERATION.md) · [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) · [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md) (spoilers)

## Avertissement

Parodie affectueuse et privée. Aucun logo réel n'est utilisé ; la satire vise les processus, pas les personnes. Les personnages autres qu'Éric sont fictifs.
