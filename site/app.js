import { validateCatalog, modulePath, guideUrl, selectGuide, matches, timeLabel } from './catalog.js';

const list = document.querySelector('#catalog'), search = document.querySelector('#search'), city = document.querySelector('#city'), count = document.querySelector('#count'), message = document.querySelector('#message');
let museums = [];
function el(tag, text, cls) { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; }
function add(node, ...children) { node.append(...children.filter(Boolean)); return node; }
async function read(url) { const response = await fetch(url); if (!response.ok) throw Error('가이드 정보를 불러오지 못했어요.'); return response.json(); }
function external(text, value) {
  try {
    const url = new URL(value); if (url.protocol !== 'https:') return null;
    const a = el('a',text); a.href = url.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  } catch { return null; }
}
async function loadMuseum(config) {
  const m = { ...config, url: guideUrl(config.slug) };
  try {
    const e = selectGuide(config, await read(modulePath(config.slug, 'guides.json')));
    m.entry = e;
    m.cover = modulePath(config.slug, `${e.base}/${e.manifest.coverImageLocalPath}`);
    try {
      const attribution = await read(modulePath(config.slug, `${e.base}/${e.manifest.attributionFile}`));
      if (attribution.guideId === config.slug) m.credit = attribution.assets.find(a => a.localPath === e.manifest.coverImageLocalPath);
    } catch { /* The guide itself still contains complete source information. */ }
  } catch { m.unavailable = true; }
  return m;
}
function card(m) {
  const article = el('article',null,'museum-card'), a = el('a',null,'card-link'); a.href = m.url;
  const imageBox = el('div',null,'cover');
  if (m.cover) {
    const image = el('img'); image.src = m.cover; image.alt = `${m.title} 가이드의 대표 작품`; image.loading = 'lazy'; image.decoding = 'async';
    image.addEventListener('error', () => image.replaceWith(el('span','사진은 가이드에서 확인해 주세요.','placeholder')));
    imageBox.append(image);
  } else imageBox.append(el('span',m.title,'placeholder'));
  const body = el('div',null,'card-body');
  add(body,el('p',`${m.city} · ${m.country}`,'location'),el('h3',m.title),el('p',m.titleEn || '', 'english'));
  const details = [];
  if (m.entry) {
    const time = timeLabel(m.entry.recommendedMinutes);
    if (time) details.push(`추천 ${time}`);
    if (Number.isInteger(m.entry.manifest.stats?.stopCount)) details.push(`${m.entry.manifest.stats.stopCount}개 관람 지점`);
  }
  if (details.length) body.append(el('p',details.join(' · '),'facts'));
  if (m.unavailable) body.append(el('p','상세 정보는 가이드에서 확인해 주세요.','facts'));
  add(body, el('span','가이드 고르기 →','choose'));
  add(article,add(a,imageBox,body));
  const credit = el('details',null,'credit'); add(credit,el('summary','대표 사진 출처'));
  if (m.credit) add(credit,el('p',m.credit.credit),el('p',m.credit.rights),external('작품 · 이미지 출처',m.credit.sourcePage),document.createTextNode(' · '),external('이용 조건',m.credit.licenseUrl));
  else { const source = el('a','사진 출처와 권리 확인'); source.href = m.url; credit.append(source); }
  article.append(credit); return article;
}
function render() {
  const found = museums.filter(m => matches(m,search.value,city.value));
  list.replaceChildren(...found.map(card)); count.textContent = `${found.length}곳`;
  message.hidden = !!found.length; message.textContent = '찾는 박물관이 없어요. 다른 이름이나 지역으로 찾아보세요.';
}
try {
  const configs = validateCatalog(await read('catalog.json'));
  museums = await Promise.all(configs.map(loadMuseum));
  for (const name of [...new Set(museums.map(m => m.city))].sort()) { const option = el('option',name); option.value=name; city.append(option); }
  render(); search.addEventListener('input',render); city.addEventListener('change',render);
} catch {
  count.textContent='목록을 불러오지 못했어요.'; message.hidden=false;
  const retry=el('button','다시 불러오기'); retry.type='button'; retry.addEventListener('click',()=>location.reload());
  const met=el('a','Met 가이드 바로 열기'); met.href=guideUrl('metropolitan-museum-of-art-new-york');
  message.replaceChildren(retry,document.createTextNode(' '),met);
}
