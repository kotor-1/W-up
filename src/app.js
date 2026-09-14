import { CATEGORY_LABELS, formatPrescription } from "./exercises.js";
import { getModeBySlug, getModeExercise, modes } from "./modes.js";
import { loadProgress, saveProgress } from "./storage.js";
import { icons } from "./icons.js";

const main = document.querySelector("#main");
let progress = loadProgress();

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const isComplete = (id) => progress.completedIds.includes(id);

function routeTo(path) {
  window.location.hash = path;
}

function modeCard(mode) {
  return `
    <a class="mode-card mode-card--${mode.id}" href="#/${mode.slug}">
      <span class="mode-card-kicker">STEP ${mode.step} · ${escapeHtml(mode.eyebrow)}</span>
      <strong>${escapeHtml(mode.name)}</strong>
      <span class="mode-card-footer">
        <span>全${mode.exercises.length}種目</span>
        <span class="mode-card-arrow">${icons.arrow}</span>
      </span>
    </a>`;
}

function exerciseCard(exercise, mode) {
  return `
    <a class="exercise-card" href="#/${mode.slug}/exercise/${exercise.sequence}" aria-label="${exercise.sequence}番 ${escapeHtml(exercise.name)}">
      <span class="exercise-number">${exercise.sequence}</span>
      <span class="exercise-copy">
        <h3>${escapeHtml(exercise.shortName ?? exercise.name)}</h3>
        <span class="meta-row">
          <span>${icons.timer}${escapeHtml(formatPrescription(exercise))}</span>
          ${exercise.category ? `<span>${escapeHtml(CATEGORY_LABELS[exercise.category])}</span>` : ""}
        </span>
      </span>
      <span class="card-arrow">${icons.arrow}</span>
    </a>`;
}

function renderLanding() {
  main.innerHTML = `
    <section class="home mode-landing">
      <p class="eyebrow">TODAY'S WARM-UP</p>
      <h1 class="landing-title"><span>今日のウォームアップを、</span><br>始めよう。</h1>
      <p class="lead">コンディショニングとダイナミックストレッチを、順番にどちらも行います。</p>
      <div class="mode-list">${modes.map(modeCard).join("")}</div>
    </section>`;
  document.title = "W-up";
}

function renderModeHome(mode) {
  const headline = escapeHtml(mode.headline).replace("\n", "<br>");
  main.innerHTML = `
    <section class="home">
      <a class="back-link mode-back" href="#/">${icons.back}モードを選ぶ</a>
      <p class="eyebrow">${escapeHtml(mode.eyebrow)}</p>
      <h1>${headline}</h1>
      <p class="lead">${escapeHtml(mode.description)}</p>
      <a class="primary-button home-start" href="#/${mode.slug}/exercise/1">①から始める${icons.arrow}</a>

      <div class="section-heading">
        <h2>全${mode.exercises.length}種目</h2>
        <span>タップして確認</span>
      </div>
      <div class="exercise-list">${mode.exercises.map((exercise) => exerciseCard(exercise, mode)).join("")}</div>
    </section>`;
  document.title = `${mode.name} | W-up`;
}

function renderVideo(exercise) {
  const thumbnail = `https://i.ytimg.com/vi/${exercise.videoId}/hqdefault.jpg`;
  return `
    <div class="video-shell" id="video-shell">
      <button class="video-poster" id="load-video" type="button" style="background-image:linear-gradient(180deg,rgba(7,19,15,.05),rgba(7,19,15,.15)),url('${thumbnail}')" aria-label="${exercise.sequence}番の指導動画を再生">
        <span class="video-play">${icons.play}</span>
        <span class="video-label"><span>指導動画を見る</span><span>#${String(exercise.sequence).padStart(2, "0")}</span></span>
      </button>
    </div>
    <a class="video-external" href="https://youtu.be/${exercise.videoId}" target="_blank" rel="noopener">動画が開かないときはYouTubeで見る ${icons.external}</a>`;
}

function disclosure(title, items, kind = "check") {
  if (!items?.length) return "";
  return `
    <details class="disclosure">
      <summary>${escapeHtml(title)}</summary>
      <div class="disclosure-body">
        <ul class="${kind === "mistake" ? "mistake-list" : "check-list"}">
          ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
    </details>`;
}

function renderDetail(mode, sequence) {
  const exercise = getModeExercise(mode, sequence);
  if (!exercise) {
    routeTo(`/${mode.slug}`);
    return;
  }

  progress = saveProgress({
    ...progress,
    lastMode: mode.id,
    lastSequence: exercise.sequence,
    lastSequenceByMode: { ...progress.lastSequenceByMode, [mode.id]: exercise.sequence },
  });

  const next = getModeExercise(mode, exercise.sequence + 1);
  const total = mode.exercises.length;
  const tags = [
    exercise.purpose && `目的：${exercise.purpose}`,
    exercise.targetMuscle && `意識する筋肉：${exercise.targetMuscle}`,
    exercise.equipment?.length && `使用器具：${exercise.equipment.join("・")}`,
    exercise.difficulty && `難易度 ${"●".repeat(exercise.difficulty)}${"○".repeat(3 - exercise.difficulty)}`,
  ].filter(Boolean);

  const detailNotes = [
    exercise.why && `<p class="detail-note"><b>なぜ行う？</b><br>${escapeHtml(exercise.why)}</p>`,
    ...(exercise.details ?? []).map((detail) => `<p class="detail-note"><b>${escapeHtml(detail.label)}</b><br>${escapeHtml(detail.text)}</p>`),
  ].filter(Boolean).join("");

  main.innerHTML = `
    <article class="detail-page">
      <div class="detail-topline">
        <a class="back-link" href="#/${mode.slug}">${icons.back}一覧</a>
        <span class="position-pill" aria-label="${exercise.sequence}番目、全${total}種目">${exercise.sequence} / ${total}</span>
      </div>
      ${renderVideo(exercise)}
      <header class="detail-title-row">
        <p class="eyebrow">${escapeHtml(mode.eyebrow)} ${String(exercise.sequence).padStart(2, "0")}</p>
        <h1>${escapeHtml(exercise.name)}</h1>
      </header>
      <div class="priority-grid">
        <section class="priority-card focus-card">
          <span class="priority-label">${icons.focus}ここを意識</span>
          <strong>${escapeHtml(exercise.focus)}</strong>
        </section>
        <section class="priority-card">
          <span class="priority-label">${icons.timer}回数・時間</span>
          <strong class="prescription-value">${escapeHtml(formatPrescription(exercise))}</strong>
        </section>
        <section class="priority-card">
          <span class="priority-label">${icons.method}実施方法</span>
          <p>${escapeHtml(exercise.instruction)}</p>
        </section>
      </div>
      <div class="quick-tags">${tags.map((tag) => `<span class="quick-tag">${escapeHtml(tag)}</span>`).join("")}</div>
      <div class="disclosures">
        ${disclosure("ポイントをすべて見る", exercise.points)}
        ${disclosure("ありがちな失敗", exercise.mistakes, "mistake")}
        ${detailNotes ? `<details class="disclosure"><summary>詳しい解説</summary><div class="disclosure-body">${detailNotes}</div></details>` : ""}
        ${disclosure("パートナー補助", exercise.partnerSupport)}
      </div>
    </article>
    <nav class="action-dock" aria-label="種目の操作">
      <button class="next-button" id="next-exercise" type="button">
        <span class="next-position">${exercise.sequence} / ${total}</span>
        <span class="next-label">${next ? "次へ" : `${total}種目を完了`}</span>
        ${next ? icons.arrow : icons.check}
      </button>
    </nav>`;

  document.title = `${exercise.sequence} / ${total} ${exercise.name} | W-up`;
  bindDetailEvents(mode, exercise, next);
}

function bindDetailEvents(mode, exercise, next) {
  document.querySelector("#load-video")?.addEventListener("click", () => loadVideo(exercise));
  document.querySelector("#next-exercise")?.addEventListener("click", () => {
    markComplete(exercise.id);
    routeTo(next ? `/${mode.slug}/exercise/${next.sequence}` : `/${mode.slug}`);
  });
}

function loadVideo(exercise) {
  const shell = document.querySelector("#video-shell");
  if (!shell) return;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${exercise.videoId}?autoplay=1&rel=0&playsinline=1`;
  shell.innerHTML = `<iframe src="${embedUrl}" title="${escapeHtml(exercise.sequence)}番 ${escapeHtml(exercise.name)} 指導動画" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

  const fallbackTimer = setTimeout(() => {
    if (!shell.querySelector("iframe")) return;
    const fallback = document.createElement("div");
    fallback.className = "video-fallback-link";
    fallback.innerHTML = `<a href="https://youtu.be/${exercise.videoId}" target="_blank" rel="noopener">YouTubeで開く ${icons.external}</a>`;
    shell.append(fallback);
  }, 3500);
  shell.querySelector("iframe")?.addEventListener("load", () => clearTimeout(fallbackTimer), { once: true });
}

function markComplete(id) {
  if (isComplete(id)) return;
  progress = saveProgress({ ...progress, completedIds: [...progress.completedIds, id] });
}

function renderRoute() {
  const hash = window.location.hash.slice(1) || "/";
  const detailMatch = hash.match(/^\/([^/]+)\/exercise\/(\d+)$/);
  const legacyDetailMatch = hash.match(/^\/exercise\/(\d+)$/);

  if (detailMatch) {
    const mode = getModeBySlug(detailMatch[1]);
    if (mode) renderDetail(mode, Number(detailMatch[2]));
    else renderLanding();
  } else if (legacyDetailMatch) {
    renderDetail(getModeBySlug("conditioning"), Number(legacyDetailMatch[1]));
  } else if (hash !== "/") {
    const mode = getModeBySlug(hash.slice(1));
    if (mode) renderModeHome(mode);
    else renderLanding();
  } else {
    renderLanding();
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", renderRoute);
renderRoute();

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
