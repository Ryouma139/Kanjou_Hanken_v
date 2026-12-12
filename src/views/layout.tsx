/** 全画面共通の枠。Django版の base.html と _ads.html に相当。 */
import type { Child, FC } from "hono/jsx";
import type { Message } from "../auth.ts";
import type { AdPlacement } from "../emotions.ts";
import type { Ad, User } from "../models.ts";

export type Tab = "record" | "mine" | "share" | "calendar" | "recent" | "admin";

/** 画面を描くときに必ず渡すもの */
export interface PageCtx {
  user: User | null;
  messages: Message[];
  ads: (placement: AdPlacement) => Ad[];
  timeZone: string;
  /** ブラウザで写真を縮小するときの長辺 */
  photoMaxSide: number;
  tab?: Tab;
}

export const Ads: FC<{ ctx: PageCtx; placement: AdPlacement }> = ({ ctx, placement }) => {
  const ads = ctx.ads(placement);
  if (!ads.length) return null;
  return (
    <aside class="ads" aria-label="広告">
      {ads.map((ad) => (
        <div class="ad">
          <span class="pr">PR</span>
          <div class="ad-body" dangerouslySetInnerHTML={{ __html: ad.html }} />
        </div>
      ))}
    </aside>
  );
};

const TABS: [Tab, string, string][] = [
  ["record", "/", "記録する"],
  ["mine", "/mine/", "わたしの半券"],
  ["share", "/share/", "みんなの変化"],
  ["calendar", "/calendar/", "カレンダー"],
  ["recent", "/recent/", "最近の作品"],
];

/** 小枝の飾り（展示室の壁の植物・額の隅の葉） */
export const Sprig: FC<{ class?: string }> = (p) => (
  <svg class={p.class} viewBox="0 0 120 160" aria-hidden="true" focusable="false">
    <path d="M60 158C58 120 62 80 78 40S104 6 110 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    <g fill="currentColor">
      <path d="M61 130c-14-4-24-14-28-26 14 2 24 12 28 26z" />
      <path d="M62 118c10-10 24-14 36-12-6 12-20 16-36 12z" />
      <path d="M64 96c-12-6-18-18-18-30 12 6 18 16 18 30z" />
      <path d="M68 86c10-12 22-16 34-14-6 12-18 18-34 14z" />
      <path d="M74 62c-10-8-14-20-12-32 10 8 14 20 12 32z" />
      <path d="M80 52c10-10 22-12 30-8-6 10-18 12-30 8z" />
      <path d="M92 28c-6-8-6-18-2-26 6 8 6 18 2 26z" />
    </g>
  </svg>
);

export const Layout: FC<{ ctx: PageCtx; title?: string; children?: Child }> = ({ ctx, title, children }) => {
  const { user, tab } = ctx;
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <title>{title ? `${title}｜感情の半券` : "感情の半券"}</title>
        <link rel="icon" type="image/png" sizes="32x32" href="/static/hanken/icon-32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/static/hanken/icon-192.png" />
        <link rel="apple-touch-icon" href="/static/hanken/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@500;700;900&family=IBM+Plex+Mono:wght@500;600&family=Allura&display=swap"
        />
        <link rel="stylesheet" href="/static/hanken/style.css?v=20261212b" />
      </head>
      <body>
        <div class="room-light" aria-hidden="true"></div>
        <Sprig class="decor decor-l" />
        <Sprig class="decor decor-vase" />

        <header class="top">
          <div class="brand">
            <a href="/" class="brand-link">
              <img class="logo" src="/static/hanken/icon-192.png" alt="" width="36" height="36" />
              <span class="brand-name">感情の半券</span>
            </a>
            <span class="eyebrow">Before / After of a story</span>
          </div>
          <span class="top-rule" aria-hidden="true"></span>

          {user && (
            <nav class="tabs" aria-label="画面の切り替え">
              {TABS.map(([key, href, label]) => (
                <a href={href} aria-current={tab === key ? "page" : undefined}>{label}</a>
              ))}
              {user.isStaff && (
                <a href="/admin/" aria-current={tab === "admin" ? "page" : undefined}>管理画面</a>
              )}
            </nav>
          )}

          {user && (
            <details class="user-menu">
              <summary aria-label={`${user.username} さんのメニュー`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <circle cx="12" cy="8.5" r="3.6" fill="currentColor" />
                  <path d="M5 19.5c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4" fill="currentColor" />
                </svg>
              </summary>
              <form class="user-pop" method="post" action="/accounts/logout/">
                <span class="small">{user.username} さん</span>
                <button class="btn link" type="submit">ログアウト</button>
              </form>
            </details>
          )}
        </header>

        <div class="wrap">
          {ctx.messages.length > 0 && (
            <div class="messages" role="status">
              {ctx.messages.map((m) => <p class={`msg ${m.level}`}>{m.text}</p>)}
            </div>
          )}

          <main class="list">{children}</main>

          <p class="care">
            気持ちの記録は心の整理に役立ちますが、つらさが長く続くときは一人で抱えないでください。身近な人や、
            <a href="https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel" target="_blank" rel="noopener">厚生労働省「まもろうよ こころ」の電話相談窓口</a>
            に相談できます。
          </p>

          <Ads ctx={ctx} placement="footer" />
        </div>

        <footer class="foot" aria-hidden="true">
          <span class="eyebrow">Emotional archive</span>
          <span class="eyebrow">A moment of your life.</span>
        </footer>
        <script src="/static/hanken/app.js?v=20261212a"></script>
      </body>
    </html>
  );
};

/** フィールドのエラー一覧 */
export const Errs: FC<{ list?: string[] }> = ({ list }) =>
  list?.length ? <ul class="errorlist">{list.map((m) => <li>{m}</li>)}</ul> : null;
