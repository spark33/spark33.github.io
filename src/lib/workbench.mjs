// @ts-check
// The workbench stays behind the gate. Once UNDER_CONSTRUCTION is false, a build leaves out /lab/, /ko/lab/ and the old /v6-preview/:
// they're there to compare against, not to publish. (Pieces with no body yet are left out where their pages are listed: src/pages/writing/[slug].astro.)
import { readFileSync, rmSync } from 'node:fs';
const gated = () => /UNDER_CONSTRUCTION = true/.test(readFileSync(new URL('../data/site.ts', import.meta.url), 'utf8'));
/** @returns {import('astro').AstroIntegration} */
export default () => ({
  name: 'no-workbench',
  hooks: { 'astro:build:done': ({ dir }) => { if (!gated()) for (const at of ['lab', 'ko/lab', 'v6-preview']) rmSync(new URL(at, dir), { recursive: true, force: true }); } },
});
