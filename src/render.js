import { contact, content, download, profile, siteUrl } from './content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const icon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#07131A"/><path d="M14 4h4l8 24H6z" fill="#FFC36B"/></svg>')}`;

const head = (t, lang) => `<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="theme-color" content="#07131A">
<link rel="icon" href="${icon}">
<link rel="canonical" href="${siteUrl}${lang === 'en' ? 'en/' : ''}">
<link rel="alternate" hreflang="ar" href="${siteUrl}">
<link rel="alternate" hreflang="en" href="${siteUrl}en/">
<link rel="alternate" hreflang="x-default" href="${siteUrl}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'ar_SA'}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${siteUrl}${lang === 'en' ? 'en/' : ''}">
<meta property="og:image" content="${siteUrl}share-${lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;

const names = (list) => `<td><span class="names">${list.map((n) => `<span class="name">${esc(n)}</span>`).join(' ')}</span></td>`;

const sheet = (s) => `<div class="sheet-wrap">
<table class="sheet">
<caption>${esc(s.title)}</caption>
<thead><tr>${s.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
<tbody>${s.rows.map(([place, a, b]) => `<tr><th scope="row">${esc(place)}</th>${names(a)}${names(b)}</tr>`).join('')}</tbody>
</table>
<p class="sheet-note">${esc(s.note)} <button type="button" class="replay" hidden>${esc(s.replay)}</button></p>
</div>`;

const hero = (h) => `<section class="hero" aria-labelledby="hero-title">
<div class="light" aria-hidden="true"><div class="rays"></div></div>
<div class="hero-copy">
<h1 id="hero-title">${esc(h.heading)}</h1>
<p class="lead">${esc(h.lead)}</p>
<p class="actions"><a class="button primary" href="${esc(h.primary.href)}">${esc(h.primary.label)}</a> <a class="button secondary" href="${esc(h.secondary.href)}">${esc(h.secondary.label)}</a></p>
</div>
${sheet(h.sheet)}
</section>`;

const field = (f) => `<div class="field"><p>${esc(f.q)}</p>${
  f.options ? `<ul>${f.options.map((o, i) => `<li${i === f.picked ? ' class="picked"' : ''}>${esc(o)}</li>`).join('')}</ul>`
  : f.select ? `<span class="select">${esc(f.select)}</span>` : '<span class="line"></span>'}</div>`;

const samples = {
  form: (s) => `<div class="paper form"><p class="paper-title">${esc(s.title)}</p>${s.fields.map(field).join('')}</div>`,
  sheet: (s) => `<div class="paper workbook"><p class="paper-title">${esc(s.title)}</p>
<table><thead><tr>${s.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
<tbody>${s.rows.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<ul class="tabs">${s.tabs.map((x, i) => `<li${i === s.active ? ' class="active"' : ''}>${esc(x)}</li>`).join('')}</ul></div>`,
  lesson: (s) => `<div class="paper lesson"><p class="paper-title">${esc(s.title)}</p>
<img class="shot" src="${s.shot[0]}" alt="${esc(s.shot[1])}" width="1120" height="630" loading="lazy">
<div class="extras"><img src="${s.page[0]}" alt="${esc(s.page[1])}" width="560" height="792" loading="lazy"><ul>${s.parts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`,
};

const video = (v) => `<figure class="video"><video controls playsinline preload="none" width="1920" height="1080" poster="${v.poster}" aria-label="${esc(v.label)}"><source src="${v.src}" type="video/mp4">${
  v.captions ? `<track kind="captions" srclang="${v.captionsLang ?? 'en'}" label="${esc(v.captionsLabel ?? 'English')}" src="${v.captions}" default>` : ''}</video><figcaption>${esc(v.note)}</figcaption></figure>`;

const skillVideo = (s, v) => video({
  src: `/video/${s.id}.mp4`, poster: `/video/${s.id}.jpg`, captions: v.captions && `/video/${s.id}.en.vtt`,
  label: `${v.label} ${s.name}`, note: s.video + v.note, ...s.film,
});

const skill = (s, t) => `<li class="skill" id="${s.id}">
<div class="skill-text">
<h3>${esc(s.name)}</h3>
<p class="instead">${esc(s.instead)}</p>
<p>${esc(s.gives)}</p>
<div class="ask"><span class="ask-label">${esc(t.askLabel)}</span> <q ${s.promptLang === 'en' ? 'lang="en" dir="ltr"' : 'lang="ar" dir="rtl"'}>${esc(s.prompt)}</q>
<button type="button" class="copy" data-copy="${esc(s.prompt)}" data-copied="${esc(t.copied)}" data-failed="${esc(t.copyFailed)}" hidden><span aria-live="polite">${esc(t.copy)}</span></button>${
  s.promptMeaning ? `<span class="meaning">${esc(s.promptMeaning)}</span>` : ''}</div>
<a class="button download" href="${esc(download(s))}" aria-label="${esc(`${t.download}: ${s.name}`)}">${esc(t.download)}</a>
</div>
<figure class="sample"><figcaption>${esc(s.sampleLabel ?? t.sampleLabel)}</figcaption>${samples[s.sample.kind](s.sample)}</figure>
${s.video || s.film ? skillVideo(s, t.video) : ''}
</li>`;

const skills = (t) => `<section class="band" id="skills" aria-labelledby="skills-title">
<h2 id="skills-title">${esc(t.heading)}</h2>
<p class="intro">${esc(t.intro)}</p>
<ul class="skill-list">${t.list.map((s) => skill(s, t)).join('\n')}</ul>
</section>`;

const install = (t) => `<section class="band" id="install" aria-labelledby="install-title">
<h2 id="install-title">${esc(t.heading)}</h2>
<p class="intro">${t.intro}</p>
${t.video ? video(t.video) : ''}
<ol class="steps">${t.steps.map(([title, text]) => `<li><h3>${esc(title)}</h3><p>${text}</p></li>`).join('')}</ol>
<p class="aside">${t.note}</p>
</section>`;

const use = (t) => `<section class="band" id="use" aria-labelledby="use-title">
<h2 id="use-title">${esc(t.heading)}</h2>
<p class="intro">${esc(t.intro)}</p>
<div class="use-grid">
<figure class="chat"><figcaption>${esc(t.chatLabel)}</figcaption>${t.chat.map(([who, text]) => `<p class="${who}"><b>${esc(t[who])}</b> ${esc(text)}</p>`).join('')}</figure>
<div class="run"><h3>${esc(t.codeHeading)}</h3><p>${esc(t.codeIntro)}</p><ol>${t.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div>
</div>
</section>`;

const faq = (t) => `<section class="band" id="faq" aria-labelledby="faq-title">
<h2 id="faq-title">${esc(t.heading)}</h2>
<div class="faq">${t.list.map(([q, answer]) => `<details><summary>${esc(q)}</summary><p>${answer}</p></details>`).join('')}</div>
</section>`;

const footer = (t) => `<footer>
<div class="invite"><h2>${esc(t.heading)}</h2><p>${esc(t.text)}</p><a class="button secondary" href="${contact}">${esc(t.contact)}</a></div>
<div class="credits"><p>${esc(t.by)}</p><p><a href="${profile}">${esc(t.source)}</a> <a href="https://creativecommons.org/licenses/by-nc/4.0/">${esc(t.license)}</a></p><p>${esc(t.legal)}</p></div>
</footer>`;

const body = (t) => `<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top"><nav aria-label="${esc(t.navLabel)}">${t.nav.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join('')}</nav><a class="lang" lang="${t.switchLang.lang}" hreflang="${t.switchLang.lang}" href="${t.switchLang.href}">${esc(t.switchLang.label)}</a></header>
<main id="main">
${hero(t.hero)}
${skills(t.skills)}
${install(t.install)}
${use(t.use)}
${faq(t.faq)}
</main>
${footer(t.footer)}`;

export function renderPage(html, lang) {
  const t = content[lang];
  return html.replace('<!--head-->', () => head(t, lang)).replace('<!--body-->', () => body(t));
}
