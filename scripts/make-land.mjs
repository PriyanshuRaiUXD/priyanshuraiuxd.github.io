/* Builds src/data/land.json: points on land, on a grid that keeps the same
   spacing at every latitude. The About page draws its globe from these
   points, so the site ships no map texture and calls no map service.
   Source: Natural Earth 1:110m land, via the world-atlas package. */
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)));
const land = feature(topo, topo.objects.land);
const STEP = 0.8;
const out = [];
for (let lat = -58; lat <= 84; lat += STEP) {
  const n = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / STEP));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (i / n) * 360 + (Math.round(lat / STEP) % 2 ? 180 / n : 0);
    if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 100), Math.round(lon * 100));
  }
}
writeFileSync(new URL('../src/data/land.json', import.meta.url), JSON.stringify(out));
console.log('points', out.length / 2);
