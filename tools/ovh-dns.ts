/**
 * Crée (ou vérifie) l'enregistrement DNS qui pointe le sous-domaine du jeu
 * vers GitHub Pages, via l'API OVH.
 *
 *   OVH_APPLICATION_KEY, OVH_APPLICATION_SECRET, OVH_CONSUMER_KEY  (obligatoires)
 *   OVH_ENDPOINT (défaut https://eu.api.ovh.com/1.0)
 * Lues dans l'environnement ou, à défaut, dans le fichier .env.ovh (modèle : .env.ovh.example).
 *
 * Usage : node tools/ovh-dns.ts [--apply]
 *   sans --apply : affiche seulement ce qui serait fait (lecture seule).
 * N'écrase jamais un enregistrement existant différent : il faut le supprimer à la main.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Fichier local .env.ovh (voir .env.ovh.example) ; l'environnement reste prioritaire.
const envFile = resolve(import.meta.dirname, '..', '.env.ovh');
if (existsSync(envFile)) {
  for (const raw of readFileSync(envFile, 'utf8').split('\n')) {
    const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(raw);
    if (m && m[2] && !process.env[m[1]!]) process.env[m[1]!] = m[2];
  }
}

const ZONE = 'zephyr1.fr';
const SUB = 'back2corporate';
const TARGET = 'katak95.github.io.';
const apply = process.argv.includes('--apply');

const endpoint = process.env.OVH_ENDPOINT ?? 'https://eu.api.ovh.com/1.0';
const AK = need('OVH_APPLICATION_KEY');
const AS = need('OVH_APPLICATION_SECRET');
const CK = need('OVH_CONSUMER_KEY');

function need(k: string): string {
  const v = process.env[k];
  if (!v) {
    console.error(`Variable d'environnement manquante : ${k}`);
    process.exit(2);
  }
  return v;
}

const delta = Number(await (await fetch(`${endpoint}/auth/time`)).text()) - Math.floor(Date.now() / 1000);

async function ovh<T>(method: string, path: string, body?: unknown): Promise<T> {
  const url = `${endpoint}${path}`;
  const payload = body === undefined ? '' : JSON.stringify(body);
  const ts = String(Math.floor(Date.now() / 1000) + delta);
  const sig = '$1$' + createHash('sha1').update([AS, CK, method, url, payload, ts].join('+')).digest('hex');
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Ovh-Application': AK,
      'X-Ovh-Consumer': CK,
      'X-Ovh-Timestamp': ts,
      'X-Ovh-Signature': sig,
    },
    body: payload || undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

interface Rec { id: number; fieldType: string; subDomain: string; target: string; ttl: number }

const ids = await ovh<number[]>('GET', `/domain/zone/${ZONE}/record?subDomain=${SUB}`);
const recs = await Promise.all(ids.map((id) => ovh<Rec>('GET', `/domain/zone/${ZONE}/record/${id}`)));
for (const r of recs) console.log(`Existant : ${r.subDomain}.${ZONE} ${r.fieldType} ${r.target} (id ${r.id})`);

const ok = recs.find((r) => r.fieldType === 'CNAME' && r.target.replace(/\.?$/, '.') === TARGET);
if (ok) {
  console.log(`Déjà en place : ${SUB}.${ZONE} CNAME ${TARGET}`);
  process.exit(0);
}
if (recs.length) {
  console.error(`Un enregistrement différent existe déjà pour ${SUB}.${ZONE} : rien n'est modifié.`);
  process.exit(1);
}
console.log(`À créer : ${SUB}.${ZONE} CNAME ${TARGET}`);
if (!apply) {
  console.log('Mode lecture seule. Relancer avec --apply pour créer l’enregistrement.');
  process.exit(0);
}
const created = await ovh<Rec>('POST', `/domain/zone/${ZONE}/record`, { fieldType: 'CNAME', subDomain: SUB, target: TARGET, ttl: 3600 });
await ovh('POST', `/domain/zone/${ZONE}/refresh`);
console.log(`Créé (id ${created.id}) et zone rafraîchie. Propagation : quelques minutes.`);
