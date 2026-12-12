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
for(const id of [
  'homeWelcomeTitle','homeWelcomeCopy','homeBranchLabel','cdDays',
  'homeTaskCaption','homeTasksList','homeSubjectsCaption','homeSubjectsList','homeFocusDone'
]){
  assert.ok(home.includes('id="'+id+'"'),'Student dashboard is missing '+id);
}
assert.doesNotMatch(home,/bp-home-hero|bp-study-sheet|bp-home-stats|bp-home-shortcuts/,
  'The student dashboard must not use a promotional hero, fake illustration or default KPI grid.');
assert.doesNotMatch(home,/homeProgressValue|homeProgressFill|homeTasksValue|yearProgress/,
  'The dashboard must not retain unused or misleading display-only metrics.');
assert.match(home,/bp-dashboard-layout/,'Dashboard content layout is missing.');
assert.match(home,/bp-task-list/,'Real tasks must be visible on the dashboard.');
assert.match(home,/bp-subject-progress-list/,'Real subject progress must be visible on the dashboard.');
assert.doesNotMatch(home,/branchGrid|weeklyStudio|study-launcher-subject/,
  'The overview should not duplicate branch pickers or planning tools.');
const css=read('assets/product-ui-v5.css');
for(const selector of [
  '.bp-dashboard-header','.bp-dashboard-layout','.bp-task-row',
  '.bp-subject-progress-row','.bp-focus-panel','.bp-quick-links',
  '.sidebar .nav-btn.active','.subject-ui-card','.login-story',
  '.portal-metrics','.discovery-card'
]){
  assert.ok(css.includes(selector),'Shared product system is missing '+selector);
}
assert.match(css,/--bp-primary:#6558d3/,'The chosen light palette must remain intact.');
assert.match(css,/--bp-bg:#111426/,'The chosen dark palette must remain intact.');
const app=read('assets/legacy-app.js');
assert.match(app,/theme:'light'/,'New accounts should start in the light reading theme');
for(const group of ['الرئيسية','المكتبة والتدريب','المساعد والأدوات','التخطيط والمتابعة','مواردك']){
  assert.ok(app.includes(group),'Student navigation is missing '+group);
}
assert.match(app,/homeTasksList/,'Dashboard task renderer is missing.');
assert.match(app,/homeSubjectsList/,'Dashboard subject progress renderer is missing.');
assert.match(app,/onchange="state\.tasks\['\+index\+'\]\.done=this\.checked/,'Dashboard task checkboxes must update real account state.');
assert.match(app,/getNormalSubjects\(\)\.map\(subject/,'Dashboard subjects must come from the selected branch.');
assert.match(app,/homeFocusDone/,'Dashboard focus sessions must use the saved focus counter.');
assert.match(app,/if\(!studentAuthUser\)\{openLoginGate\(\);return;\}/,
  'Redesign must preserve the signed-in navigation gate');
console.log('Bac-pedia premium dashboard, real-data states, shared UI system and role-route checks passed.');
