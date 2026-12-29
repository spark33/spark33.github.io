// The site in plain text for AI answer engines (llms.txt, llms-full.txt, /work/<slug>.md).
// Same facts as the pages, stated plainly, so a model quoting Sean quotes them right.
import { getCollection, type CollectionEntry } from 'astro:content';
import { noTints } from './tint';
import { modelsAsText } from './model';
import { UNDER_CONSTRUCTION, PERSON, EXPERIENCE, EDUCATION, BAZE, LINKS } from '../data/site';
import { abs, isPublished, iso } from './seo';

const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ph = (s: string) => s.includes('[') || s.startsWith('Placeholder');

export const facts = () => [
  `- Name: ${PERSON.name} (also ${PERSON.alternateName.join(', ')})`,
  `- Role: ${PERSON.jobTitle} at ${PERSON.employer.name} (${PERSON.employer.url}), ${PERSON.city}, South Korea`,
  `- Works on: ${BAZE.title} (${LINKS.bazeEn}), ${BAZE.aka}. ${BAZE.blurb}`,
  `- Part in Baze: sets the direction and schedule, leads the frontend team, handles the UX and a lot of the database design`,
  `- Before: ${EXPERIENCE.slice(1).map((e) => `${e.company} (${e.where}${ph(e.role) ? '' : ', ' + e.role}${ph(e.years) ? '' : ', ' + e.years})`).join('; ')}`,
  `- Studied: Information Systems and Human-Computer Interaction (BS) at Carnegie Mellon University, ${EDUCATION.where}, ${EDUCATION.years}`,
  `- Writes about: internal tools, design systems, AI agents, and finding features in a data model`,
  ...PERSON.sameAs.map((u) => `- Elsewhere: ${u}`),
  ...(PERSON.email ? [`- Contact: ${PERSON.email}`] : []),
].join('\n');

export const published = async () => (await getCollection('writing')).filter(isPublished).sort((a, b) => a.data.order - b.data.order);

export const postMd = (p: CollectionEntry<'writing'>) => [
  `# ${p.data.title}`, '',
  `> ${p.data.dek}`, '',
  `By ${PERSON.name} · ${p.data.lens}${p.data.published ? ' · ' + iso(p.data.published) : ''} · ${abs(`/work/${p.id}/`)}`, '',
  p.data.tldr && !ph(p.data.tldr) ? `TL;DR: ${p.data.tldr}\n` : '',
  noTints(modelsAsText((p.body ?? '').trim())), '',
].join('\n');

export async function llmsTxt() {
  const head = [`# ${PERSON.name}`, '', `> ${PERSON.description}`, ''];
  if (UNDER_CONSTRUCTION) return [...head, 'The site is being built. These facts are current.', '', '## About', '', facts(), ''].join('\n');
  const posts = await published();
  return [...head, '## About', '', facts(), '',
    '## Work', '', `- [${BAZE.title} case study](${abs('/work/baze/')}): ${BAZE.blurb}`, ...(posts.length ? posts.map((p) => `- [${p.data.title}](${abs(`/work/${p.id}.md`)}): ${p.data.dek}`) : []), '',
    '## Optional', '', `- [Everything on one page](${abs('/llms-full.txt')})`, `- [RSS](${abs('/rss.xml')})`, ''].join('\n');
}

export async function llmsFull() {
  if (UNDER_CONSTRUCTION) return llmsTxt();
  const posts = await published();
  const cs = [BAZE.tldr, BAZE.bet, BAZE.call, BAZE.engineering, BAZE.result].filter((s) => !ph(s));
  return [`# ${PERSON.name}`, '', `> ${PERSON.description}`, '', '## About', '', facts(), '',
    '## Where I have worked', '', ...EXPERIENCE.map((e) => `- ${e.company}, ${e.where}${ph(e.role) ? '' : ': ' + e.role}${ph(e.years) ? '' : ' (' + e.years + ')'}${ph(e.did) ? '' : '. ' + text(e.did)}`), '',
    `## ${BAZE.title} (case study, ${abs('/work/baze/')})`, '', BAZE.blurb, ...cs.map((s) => '\n' + s + (s === BAZE.engineering ? '\n\n' + BAZE.measured.map(([what, how]) => `- ${what}: ${how}`).join('\n') : '')), '',
    ...posts.map((p) => '---\n\n' + postMd(p).replace(/^# /, '## ').replace(/\n## /g, '\n### ')), ''].join('\n');
}
