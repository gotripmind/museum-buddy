export const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
export function validateCatalog(data) {
  if (data.version !== 1 || !Array.isArray(data.museums) || !data.museums.length) throw Error('박물관 목록 형식을 확인해 주세요.');
  const seen = new Set();
  for (const m of data.museums) {
    if (!validSlug(m.slug) || seen.has(m.slug) || !['title','city','country'].every(key => typeof m[key] === 'string' && m[key].trim())) throw Error('박물관 이름과 주소를 확인해 주세요.');
    seen.add(m.slug);
  }
  return data.museums;
}
export function modulePath(slug, path) {
  if (!validSlug(slug) || typeof path !== 'string' || !path || path.includes('\\') || /[%?#:]/.test(path) || path.split('/').some(x => !x || x === '.' || x === '..')) throw Error('잘못된 가이드 경로입니다.');
  return `/${slug}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
export const guideUrl = slug => { if (!validSlug(slug)) throw Error('잘못된 박물관 주소입니다.'); return `/${slug}/#/guides/${slug}`; };
export function selectGuide(config, entries) {
  if (!Array.isArray(entries)) throw Error('가이드 정보를 확인해 주세요.');
  const entry = entries.find(e => e.slug === config.slug);
  if (!entry || entry.base !== `content/guides/${config.slug}` || entry.manifest?.guideId !== config.slug || entry.manifest?.slug !== config.slug) throw Error('가이드 식별자를 확인해 주세요.');
  return entry;
}
export function matches(m, query, city) {
  return (!city || city === m.city) && [m.title,m.titleEn,m.city,m.country].filter(Boolean).join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}
export function timeLabel(minutes) {
  if (!Number.isInteger(minutes) || minutes <= 0) return null;
  return `${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}시간` : ''}${minutes % 60 ? ` ${minutes % 60}분` : ''}`.trim();
}
