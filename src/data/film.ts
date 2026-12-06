// The filmstrip hero's screens (src/components/FilmStrip.astro), in order. One line per thing to swap:
// - still: the poster, shown at once and all that reduced motion gets; clip: the take it plays (normal speed, 3:2,
//   1080×720 like the stills). No clip: the still stays a few seconds, then the strip moves on.
// - href: where the screen is written up, as a path on the site (Korean pages add /ko); a post is '/writing/<slug>/'.
// - alt: what's on the screen, for screen readers. caption: what the screen is, the start of the line under the strip.
// - part: Sean's part in it, in his words. Placeholders until he writes them (shown faint; nothing is made up).
// Screens from Baze's product walkthrough (Nov 2026), the same as the wall's (public/work/baze/reel/).
export type Both = { en: string; ko: string };
export interface FilmItem { key: string; still: string; clip?: string; href: string; alt: Both; caption: Both; part: Both }

const PART: Both = { en: 'Placeholder: my part in it, in one line.', ko: '작성 예정: 이 화면에서 제가 맡은 부분, 한 줄로.' };
const reel = (k: string) => ({ still: `/work/baze/reel/${k}.webp`, clip: `/work/baze/reel/${k}.mp4` });

export const FILM: FilmItem[] = [
  { key: 'picker', ...reel('picker'), href: '/work/baze/',
    alt: { en: 'Baze’s model picker: Super Agent, then models grouped by provider.', ko: '베이즈 모델 선택 메뉴. Super Agent 아래로 회사별 모델이 모여 있어요.' },
    caption: { en: 'The model picker in Baze.', ko: '베이즈 모델 선택 메뉴예요.' }, part: PART },
  { key: 'vibe-coding', ...reel('vibe-coding'), href: '/work/baze/',
    alt: { en: 'Vibe coding in Baze: the chat on the left, the dashboard it built previewed on the right.', ko: '베이즈 바이브 코딩. 왼쪽은 대화, 오른쪽은 그 대화로 만든 대시보드 미리보기.' },
    caption: { en: 'Vibe coding in Baze: a chat, and the dashboard it built.', ko: '베이즈 바이브 코딩이에요. 대화로 대시보드를 만들어요.' }, part: PART },
  { key: 'workflow', ...reel('workflow'), href: '/work/baze/',
    alt: { en: 'Baze’s agent workflow builder: a node list beside a canvas of connected nodes.', ko: '베이즈 에이전트 워크플로 화면. 노드 목록과 서로 이어진 노드가 보여요.' },
    caption: { en: 'Baze’s agent workflow builder.', ko: '베이즈 에이전트 워크플로 빌더예요.' }, part: PART },
  { key: 'studio', ...reel('studio'), href: '/work/baze/',
    alt: { en: 'Baze Studio: the form for building a chatbot, with a live preview of it beside the form.', ko: '베이즈 스튜디오. 챗봇을 만드는 입력 폼과 그 옆의 미리보기.' },
    caption: { en: 'Baze Studio: a chatbot’s form, with a live preview beside it.', ko: '베이즈 스튜디오예요. 챗봇 입력 폼 옆에서 바로 미리 볼 수 있어요.' }, part: PART },
  { key: 'connectors', ...reel('connectors'), href: '/work/baze/',
    alt: { en: 'Baze’s connector picker: a searchable grid of outside data sources to add to a chatbot.', ko: '베이즈 외부 데이터 연동 창. 챗봇에 붙일 서비스를 검색해서 고를 수 있어요.' },
    caption: { en: 'Baze’s connectors: outside data sources for a chatbot.', ko: '베이즈 외부 데이터 연동이에요. 챗봇에 붙일 서비스를 골라요.' }, part: PART },
];
