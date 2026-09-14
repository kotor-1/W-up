import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("モバイルviewportとアプリの主要ファイルが設定されている", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /width=device-width, initial-scale=1, viewport-fit=cover/);
  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /src\/app\.js/);
});

test("320pxから利用でき、モバイル優先の固定操作領域がある", async () => {
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /min-width:\s*320px/);
  assert.match(css, /\.action-dock\s*\{/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media \(min-width: 640px\)/);
});

test("ローカル進捗とオフライン用アプリシェルを備える", async () => {
  const [storage, worker] = await Promise.all([
    readFile(new URL("../src/storage.js", import.meta.url), "utf8"),
    readFile(new URL("../sw.js", import.meta.url), "utf8"),
  ]);
  assert.match(storage, /localStorage\.setItem/);
  assert.match(storage, /completedIds/);
  assert.match(worker, /src\/exercises\.js/);
  assert.match(worker, /src\/dynamic-stretches\.js/);
  assert.match(worker, /src\/modes\.js/);
});

test("詳細画面の固定操作領域は自動完了する次へボタンだけを持つ", async () => {
  const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  assert.match(app, /id="next-exercise"/);
  assert.match(app, /class="next-position">\${exercise\.sequence} \/ \${total}/);
  assert.match(app, /next \? "次へ" : `\${total}種目を完了`/);
  assert.match(app, /markComplete\(exercise\.id\)/);
  assert.match(app, /routeTo\(next \? `\/\${mode\.slug}\/exercise\/\${next\.sequence}` : `\/\${mode\.slug}`\)/);
  assert.doesNotMatch(app, /id="toggle-complete"/);
  assert.doesNotMatch(app, /class="complete-button/);
});

test("次へボタンは片手操作向けに横幅と高さを確保する", async () => {
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /\.next-button\s*\{[^}]*width:\s*100%/s);
  assert.match(css, /\.next-button\s*\{[^}]*min-height:\s*60px/s);
  assert.doesNotMatch(css, /\.complete-button/);
});

test("一覧カードは完了状態に関係なく番号表示と通常スタイルを保つ", async () => {
  const [app, css] = await Promise.all([
    readFile(new URL("../src/app.js", import.meta.url), "utf8"),
    readFile(new URL("../styles.css", import.meta.url), "utf8"),
  ]);
  assert.match(app, /<span class="exercise-number">\$\{exercise\.sequence\}<\/span>/);
  assert.doesNotMatch(app, /exercise-number">\$\{completed \?/);
  assert.doesNotMatch(app, /exercise-card\$\{completed \? " is-complete"/);
  assert.doesNotMatch(app, /aria-label="\$\{exercise\.sequence\}番 \$\{escapeHtml\(exercise\.name\)\}\$\{completed/);
  assert.doesNotMatch(css, /\.exercise-card\.is-complete/);
});

test("モード画面は進捗UIを持たず、開始先は常に各モードの①", async () => {
  const [html, app, css, modeSource] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../src/app.js", import.meta.url), "utf8"),
    readFile(new URL("../styles.css", import.meta.url), "utf8"),
    readFile(new URL("../src/modes.js", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(html, /open-progress|進み具合を表示/);
  assert.match(app, /href="#\/\${mode\.slug}\/exercise\/1">①から始める/);
  assert.match(modeSource, /slug: "conditioning"/);
  assert.match(modeSource, /slug: "dynamic-stretch"/);
  assert.doesNotMatch(app, /renderProgress|\/progress|つづきから|今日の進み具合/);
  assert.doesNotMatch(css, /progress-hero|progress-ring|progress-track|progress-page|progress-actions/);
});

test("トップ画面は両モードを順番に行う案内になっている", async () => {
  const [app, css] = await Promise.all([
    readFile(new URL("../src/app.js", import.meta.url), "utf8"),
    readFile(new URL("../styles.css", import.meta.url), "utf8"),
  ]);
  assert.match(app, /class="landing-title"><span>今日のウォームアップを、<\/span><br>始めよう。/);
  assert.match(app, /順番にどちらも行います/);
  assert.match(app, /STEP \${mode\.step}/);
  assert.doesNotMatch(app, /今日の準備を、<br>選ぼう。/);
  assert.match(css, /\.landing-title span\s*\{\s*white-space:\s*nowrap/);
  assert.match(css, /\.landing-title\s*\{[^}]*clamp\(1\.35rem, 7vw, 3\.7rem\)/s);
});
