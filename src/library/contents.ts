// What's in the library, in the page's order. The list at the top, the bar that stays on screen and the full list it opens all come from here.
import { GROUPS } from '../annotate/variants';
import { UNDER_CONSTRUCTION } from '../data/site';
import { parts, TRIED } from './parts';
import type { Lang } from '../i18n';

export interface Entry { id: string; name: string }
/** id: its heading. A group with no parts is one stop of its own. */
export interface Group extends Entry { parts: Entry[] }

export const BASICS: Entry[] = [['colors', 'Colors'], ['type', 'Type'], ['spacing', 'Spacing'], ['grid', 'Grid'], ['corners', 'Corners'], ['motion', 'Motion']].map(([id, name]) => ({ id, name }));
export const OWN: Entry[] = [...(UNDER_CONSTRUCTION ? [{ id: 'holding', name: 'Holding page' }] : []), { id: 'resume', name: 'Resume' }];
export const triedId = (src: string) => `tried-${src.toLowerCase()}`;
export const groupId = (name: string) => `g-${name.toLowerCase().replace(/\W+/g, '-')}`;
export const GONE = 'Not on the site now';

export const contents = (lang: Lang): Group[] => {
  const groups = parts(lang), last = groups.at(-1)![0];
  return [
    { id: 'basics', name: 'Basics', parts: BASICS },
    ...groups.map(([name, ps]) => ({ id: groupId(name), name, parts: [...ps.map(({ id, name }) => ({ id, name })), ...(name === last ? OWN : [])] })),
    { id: groupId(GONE), name: GONE, parts: TRIED.map((x) => ({ id: triedId(x.src), name: x.name })) },
    { id: 'pens', name: 'Annotations', parts: [...GROUPS.map((g) => ({ id: `pen-${g.id}`, name: g.name })), { id: 'pen-together', name: 'Together' }, { id: 'pen-today', name: 'On the site today' }] },
    { id: 'used', name: 'Where it’s used', parts: [] },
  ];
};
