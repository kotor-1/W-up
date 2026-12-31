// 動画：見えている種目だけ読みこむ。YouTubeは音なしで自動で流し、動きの所だけをくり返す。Instagramは、押すとその場で流れる
{
const items = new Map(); let api = null, seq = 0;
const yt = () => api || (api = new Promise((ok) => { if (window.YT && window.YT.Player) return ok(window.YT); window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s); }));
const media = (v) => window.VIDEO[v.id][v.k];
function frame(v) { // 枠の形：YouTubeは横長、縦の動画とInstagramは縦長
  const m = media(v), ig = m[1] === 'i'; v.el.className = 'vd ' + (ig ? 'ig' : m[5] ? 'tall' : ''); v.el.style.backgroundImage = ig ? '' : `url(https://i.ytimg.com/vi/${m[2]}/hqdefault.jpg)`;
}
function clear(v) { clearTimeout(v.wait); if (v.p && v.p.destroy) { try { v.p.destroy(); } catch (e) {} } v.p = null; v.on = 0; v.el.replaceChildren(); }
function ig(v) { if (v.on) return; v.on = 1; const f = document.createElement('iframe'); f.src = `https://www.instagram.com/reel/${media(v)[2]}/embed/`; f.title = 'Instagramの動画'; f.scrolling = 'no'; f.allow = 'autoplay; encrypted-media; picture-in-picture; web-share'; f.allowFullscreen = true; v.el.replaceChildren(f); }
async function tube(v) {
  if (v.on) { if (v.p && v.p.playVideo && !v.hand) v.p.playVideo(); return; }
  v.on = 1; v.hand = v.free = 0; const no = v.no = ++seq, Y = await yt(); if (v.no !== no || !v.on) return;
  const [, , id, s, e] = media(v), d = document.createElement('div'); v.el.replaceChildren(d);
  v.p = new Y.Player(d, { videoId: id, width: '100%', height: '100%', playerVars: { autoplay: 1, mute: 1, playsinline: 1, rel: 0, start: Math.floor(s), iv_load_policy: 3 },
    events: { onReady(x) { x.target.mute(); if (v.see) x.target.playVideo(); }, onError() { v.el.insertAdjacentHTML('beforeend', `<a class="err" href="https://www.youtube.com/watch?v=${id}&t=${Math.floor(s)}s" target="_blank" rel="noopener">ここでは再生できません。YouTubeで開く</a>`); },
      onStateChange(x) { if (x.data === 0 && !v.free) { v.p.seekTo(s, true); v.p.playVideo(); } if (x.data === 2 && v.see) v.hand = 1; if (x.data === 1) v.hand = 0; } } });
}
setInterval(() => { for (const v of items.values()) { if (!v.p || v.free || !v.p.getCurrentTime || !v.see) continue; const [, , , s, e] = media(v), t = v.p.getCurrentTime(); if (t > e + 2.5 || (v.t0 && t < s - 2.5)) { v.free = 1; continue; } if (t >= e - .15) v.p.seekTo(s, true); if (t > s) v.t0 = 1; } }, 200); // 自分で別の所へ動かしたら、くり返しはやめる
const near = new IntersectionObserver((E) => { for (const x of E) { const v = items.get(x.target); if (!v) continue; v.near = x.isIntersecting; if (!v.near) clear(v); else if (media(v)[1] === 'i') { v.wait = setTimeout(() => v.near && ig(v), 250); } } }, { rootMargin: '500px 0px' });
const see = new IntersectionObserver((E) => { for (const x of E) { const v = items.get(x.target); if (!v) continue; v.see = x.intersectionRatio >= .55; if (media(v)[1] === 'i') continue; clearTimeout(v.wait); if (v.see) v.wait = setTimeout(() => tube(v), 200); else if (v.p && v.p.pauseVideo) v.p.pauseVideo(); } }, { threshold: [0, .55] });
window.videos = { items, scan() { near.disconnect(); see.disconnect(); for (const v of items.values()) clear(v); items.clear(); for (const el of document.querySelectorAll('.vd')) { const v = { id: el.dataset.v, el, k: +el.dataset.k || 0 }; items.set(el, v); frame(v); near.observe(el); see.observe(el); } },
  pick(el, k) { const v = items.get(el); if (!v || v.k === k) return; clear(v); v.k = k; frame(v); if (media(v)[1] === 'i') ig(v); else if (v.see || true) { v.see = true; tube(v); } } };
}
