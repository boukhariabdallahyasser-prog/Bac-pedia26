import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const routes=[
  'student/index.html','login/index.html','library/index.html',
  'discover/index.html','admin/index.html','contributor/index.html'
];
for(const route of routes){
  assert.match(read(route),/product-ui-v5\.css/,
    route+' must use the shared product design system');
}
const student=read('student/index.html');
const home=student.slice(student.indexOf('id="page-home"'),student.indexOf('id="page-chapters"'));
for(const id of ['homeProgressValue','homeProgressFill','homeTasksValue','homeTasksSubtitle','homeBranchLabel','cdDays','yearProgress']){
  assert.ok(home.includes('id="'+id+'"'),'Student dashboard is missing '+id);
}
for(const marker of ['bp-home-hero','bp-home-stats','bp-home-shortcuts','كل مادة واضحة','وكل مورد في مكانه']){
  assert.ok(home.includes(marker),'Student dashboard is missing '+marker);
}
assert.doesNotMatch(home,/branchGrid|weeklyStudio|study-launcher-subject/,
  'The overview should not duplicate branch pickers or planning tools.');
const css=read('assets/product-ui-v5.css');
for(const selector of [
  '.bp-home-hero','.sidebar .nav-btn.active','.subject-ui-card',
  '.login-story','.portal-metrics','.discovery-card'
]){
  assert.ok(css.includes(selector),'Shared product system is missing '+selector);
}
const app=read('assets/legacy-app.js');
assert.match(app,/theme:'light'/,'New accounts should start in the light reading theme');
for(const group of ['الرئيسية','المكتبة والتدريب','المساعد والأدوات','التخطيط والمتابعة','مواردك']){
  assert.ok(app.includes(group),'Student navigation is missing '+group);
}
assert.match(app,/homeBranchLabel/,'Dashboard branch label must update from the active branch');
assert.match(app,/if\(!studentAuthUser\)\{openLoginGate\(\);return;\}/,
  'Redesign must preserve the signed-in navigation gate');
console.log('Bac-pedia v5 design system, student dashboard and role-route coverage checks passed.');
