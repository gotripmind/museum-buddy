import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {validateCatalog,modulePath,guideUrl,selectGuide,matches,timeLabel} from '../../apps/home/catalog.js';
const config=JSON.parse(readFileSync(new URL('../../apps/home/catalog.json',import.meta.url)));
test('catalog registers real guides and supports more museums without UI changes',()=>{
  const entries=validateCatalog(config); assert.equal(entries[0].slug,'metropolitan-museum-of-art-new-york');
  const other={slug:'another-museum-city',title:'다른 박물관',city:'다른 도시',country:'다른 나라'};
  assert.equal(validateCatalog({version:1,museums:[...entries,other]}).length,entries.length+1);
  assert.equal(guideUrl(other.slug),'/another-museum-city/#/guides/another-museum-city');
  assert.throws(()=>validateCatalog({version:1,museums:[...entries,entries[0]]}));
});
test('search by museum and city, and filter cities',()=>{
  const m=config.museums[0]; assert.ok(matches(m,'met','')); assert.ok(matches(m,'뉴욕','뉴욕')); assert.equal(matches(m,'','파리'),false);
});
test('module paths cannot escape or open executable URLs',()=>{
  for(const path of ['../secret','/secret','https://bad/a','assets/%2e%2e/a','a\\b','a#b','a?b']) assert.throws(()=>modulePath(config.museums[0].slug,path));
  assert.throws(()=>guideUrl('../a'));
  assert.equal(modulePath('test-museum','assets/images/cover.jpg'),'/test-museum/assets/images/cover.jpg');
});
test('only the matching published guide provides metadata',()=>{
  const slug=config.museums[0].slug, entry={slug,base:`content/guides/${slug}`,manifest:{slug,guideId:slug}};
  assert.equal(selectGuide(config.museums[0],[entry]),entry);
  assert.throws(()=>selectGuide(config.museums[0],[{...entry,base:'../secret'}]));
  assert.equal(timeLabel(330),'5시간 30분'); assert.equal(timeLabel(0),null);
});
