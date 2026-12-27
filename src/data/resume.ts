// The resume: one source, two versions (2026-12-15). /resume/ is the engineering-led version, /resume/pm/ the
// PM-led one. Shared items have no `only`; an item with `only` shows in that version alone. The wording is Sean's
// approved draft (memory: notes/portfolio/resume/draft-v1.html), word for word: edit copy here, not in the page.
// Typographic marks: ’ not ', × not x, and no → (an arrow is decoration here). The fonts are cut to Latin and ₩
// (scripts/resume-fonts.py): any other symbol would print in a fallback font, so add it there first.
// What stays off the page is decided in Sean's notes, not here. The PDFs are printed from
// the built pages in CI (scripts/resume-pdf.sh), so they always match.
import { EMAIL } from './site';

export type Version = 'eng' | 'pm';
type Only = { only?: Version };
export type Line = Only & { text: string };
export type Skill = Only & { label: string; text: string };
export type Job = { org: string; role: string; where?: string; when: string; ctx?: string; items: Line[] };

export const RESUME = {
  name: 'Sean Park',
  line: {
    eng: 'Frontend lead for AI products and the design systems behind them',
    pm: 'Product and frontend lead for a multi-LLM AI platform, from data model to shipped UI',
  } as Record<Version, string>,
  // shown as plain text, so the address is readable on paper and by an ATS; links where there is one
  contact: [
    { text: 'Seoul' },
    { text: EMAIL, href: `mailto:${EMAIL}` },
    { text: 'seanpark.page', href: 'https://seanpark.page' },
    { text: 'github.com/spark33', href: 'https://github.com/spark33' },
    { text: 'linkedin.com/in/spark6', href: 'https://www.linkedin.com/in/spark6/' },
  ] as { text: string; href?: string }[],
  experience: [
    {
      org: 'Mindlogic', role: 'Product & Frontend Lead', where: 'Seoul', when: 'Apr 2024 – Present',
      ctx: 'Baze (formerly FactChat): one account for 80 AI models, licensed to 900K+ users at 594 institutions, including 120,000\u00a0high-school students through a Ministry of Education program. Company revenue grew 12× in a year.',
      items: [
        { only: 'eng', text: 'Built the FactChat web app from scratch (launched Feb 2025). Lead its frontend team of 5 engineers, 4 of whom I hired, and set direction and timelines for the ~15 people building the product.' },
        { only: 'eng', text: 'Moved the frontend team to agent-driven delivery: 80%+ of merged PRs are now opened by a coding agent, behind typecheck, lint, accessibility and AI-review gates I added (290 TypeScript errors and 1,236 lint errors to zero). My own output went from ~150 to ~500 merged PRs a quarter.' },
        { only: 'eng', text: 'Built the first version of logician-ui, the design system (Chakra UI v3) behind every Mindlogic web product. Shipped app-wide dark mode with 353 stories pixel-diffed and color contrast checked in CI.' },
        { only: 'eng', text: 'Led the design system and in-app rollout of the FactChat-to-Baze rebrand. The brand became per-tenant theme data instead of a fork, so one codebase serves both brands.' },
        { only: 'eng', text: 'Cut DOM nodes 92% and JS heap 8× on long AI chats (250 turns) with history windowing; cut each user’s translation payload ~60% and a 250\u00a0KB charting dependency to 30\u00a0KB.' },
        { only: 'eng', text: 'Designed Postgres schemas for 6+ features (courses and assessments, achievements, a chatbot store leaderboard, per-tenant theming). Oversaw our first-party product analytics, which teammates built: typed client SDK, batched ingest, partitioned Postgres.' },
        { only: 'eng', text: 'Built the first version of the team’s planning and release tool in a week and a half; by week three it had replaced Jira and our timeline spreadsheet. Now shipping the Baze desktop app (Electron, computer use).' },
        { only: 'pm', text: 'Set product direction and timelines for the ~15 people building Baze. Built the web app from scratch (launched Feb 2025) and lead its frontend team of 5, 4 of whom I hired.' },
        { only: 'pm', text: 'Set up how the team plans and ships: a 6-business-day release cycle and a planning, release and QA tool (first version built in a week and a half) that had replaced Jira and our timeline spreadsheet by week three. An agent turns Slack threads and meeting notes into tasks.' },
        { only: 'pm', text: 'Moved the frontend team to agent-driven delivery: 80%+ of merged PRs are now opened by a coding agent, behind typecheck, lint, accessibility and AI-review gates I added. My own output went from ~150 to ~500 merged PRs a quarter.' },
        { only: 'pm', text: 'Oversaw Baze’s first-party product analytics, which teammates built (typed event SDK, batched ingest, SQL-queryable storage, visitor-to-member identity), replacing a GA-only setup; 95 events in the catalog.' },
        { only: 'pm', text: 'Built tenant-, group- and plan-level feature gating, so a feature can go to one institution or brand before everyone else.' },
        { only: 'pm', text: 'Led the design system and in-app rollout of the FactChat-to-Baze rebrand: the brand became per-tenant theme data, so one codebase serves the institutional product and the ₩5,900/month consumer plan.' },
        { only: 'pm', text: 'Designed the data model for 6+ features, including courses and assessments, achievements and a chatbot store leaderboard. Now leading the Baze desktop app (computer use).' },
      ],
    },
    {
      org: 'MongoDB', role: 'UI Engineer (LeafyGreen design system)', where: 'New York', when: 'Feb 2022 – Jan 2024',
      items: [
        { text: 'Led lg-chat, MongoDB’s first AI chat UI component library. It now ships in MongoDB Compass and the docs AI chatbot (~1M npm downloads\u00a0a\u00a0year).' },
        { only: 'eng', text: '#6 all-time contributor to LeafyGreen (117 merged PRs): led the Table rewrite on TanStack (v10–v12, virtualized rows), built dark mode into LeafyGreenProvider for every component, and added Pagination, Skeleton, Loading and Empty State components.' },
        { only: 'pm', text: '#6 all-time contributor to LeafyGreen, MongoDB’s design system (117 merged PRs), including the Table rewrite and app-wide dark mode.' },
        { only: 'eng', text: 'Moved Storybook from knobs to controls with live examples on mongodb.design and automated publishing to the design site on each release. Built a Next.js docs site with Okta SSO through two CMS migrations.' },
      ],
    },
    {
      org: 'Deloitte Digital', role: 'Frontend Engineer', where: 'Chicago', when: 'Sep 2019 – Feb 2022',
      items: [
        { text: 'Frontend architect and lead developer for a telecom client; mentored 6 developers in India.' },
        { text: 'Ran a global virtual hackathon and was global relations lead for Deloitte’s work with Twilio.' },
      ],
    },
  ] as Job[],
  education: [
    { org: 'Carnegie Mellon University', role: 'B.S. Information Systems and Human-Computer Interaction (double major)', when: '2015 – 2019', items: [] },
  ] as Job[],
  skills: [
    { only: 'eng', label: 'Frontend', text: 'React, TypeScript, Next.js, Zustand, Chakra UI, Storybook, Electron' },
    { only: 'eng', label: 'Systems', text: 'design systems, accessibility (WCAG, contrast CI), frontend performance, streaming LLM chat UI, Postgres and data modeling' },
    { only: 'eng', label: 'AI-native delivery', text: 'Claude Code and Codex workflows, automated AI code review, CI quality gates' },
    { only: 'pm', label: 'Product', text: 'roadmaps and release planning, team leadership and hiring, B2B and institutional SaaS' },
    { only: 'pm', label: 'Data', text: 'SQL, data modeling, event tracking design, feature gating and staged rollouts' },
    { only: 'pm', label: 'Build', text: 'design systems and UX, prototyping with coding agents (Claude Code, Codex), React and TypeScript' },
    { label: 'Languages', text: 'English, Korean' },
  ] as Skill[],
};

// Each version's page and PDF. The PDF is saved under one friendly name whichever version you download.
export const VERSIONS: Record<Version, { path: string; pdf: string }> = {
  eng: { path: '/resume/', pdf: '/resume/sean-park-resume.pdf' },
  pm: { path: '/resume/pm/', pdf: '/resume/pm/sean-park-resume-pm.pdf' },
};
export const PDF_NAME = 'Sean-Park-Resume.pdf';

const keep = (v: Version) => (x: Only) => !x.only || x.only === v;
/** The resume as one version shows it. */
export function resumeFor(v: Version) {
  const jobs = (js: Job[]) => js.map((j) => ({ ...j, items: j.items.filter(keep(v)) }));
  return { name: RESUME.name, line: RESUME.line[v], contact: RESUME.contact, experience: jobs(RESUME.experience),
    education: jobs(RESUME.education), skills: RESUME.skills.filter(keep(v)), ...VERSIONS[v] };
}
