// The site's real pages, rendered once per build and kept, so the library (/library/) can cut its samples out of them and say which
// page uses what. Nothing in here is a copy: a change to a page is a change to the library.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parse, type HTMLElement } from 'node-html-parser';
import Home from '../views/Home.astro';
import Case from '../views/Case.astro';
import Writing from '../views/Writing.astro';
import About from '../views/About.astro';
import Post from '../views/Post.astro';
import NotFound from '../pages/404.astro';
import { getPosts, listed } from '../lib/posts';
import { UI, loc, type Lang } from '../i18n';

/** A page as built. draft: a piece that isn't listed yet. */
export interface Page { path: string; name: string; draft: boolean; root: HTMLElement }

const kept: Partial<Record<Lang, Promise<Page[]>>> = {};
export const pages = (lang: Lang) => (kept[lang] ??= render(lang));

async function render(lang: Lang): Promise<Page[]> {
  const site = import.meta.env.SITE, box = await AstroContainer.create({ astroConfig: { site } }), t = UI.en;
  const page = async (name: string, path: string, view: Parameters<typeof box.renderToString>[0], props = {}, draft = false): Promise<Page> => {
    const html = await box.renderToString(view, { props: { lang, ...props }, request: new Request(new URL(loc(path, lang), site)) });
    return { path: path === '/404.html' ? path : loc(path, lang), name, draft, root: parse(html) };
  };
  const out = [await page('Home', '/', Home), await page(t.baze, '/work/baze/', Case), await page(t.v2.writing, '/writing/', Writing), await page(t.v2.about, '/about/', About)];
  const titles = new Map((await getPosts('en', { all: true })).map((p) => [p.id, p.data.title]));
  for (const post of await getPosts(lang, { all: true })) out.push(await page(titles.get(post.id)!, `/writing/${post.id}/`, Post, { post }, !listed(post.en)));
  out.push(await page('404', '/404.html', NotFound));
  return out;
}
