import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const path of ['assets/legacy-app.js','assets/subject-organizer.js','assets/weekly-planner.js','src/main.js','vite.config.js','service-worker.js']){
 const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});
 assert.equal(result.status,0,path+': '+result.stderr);
}
const home=read('index.html'),library=read('library/index.html'),discover=read('discover/index.html'),student=read('student/index.html');
assert.match(home,/id="authEntry"/);
assert.match(home,/location\.replace\('\/login\/'\+location\.search\+location\.hash\)/);
assert.match(home,/href="\/login\/"/);
assert.doesNotMatch(home,/id="publicLanding"|href="\/library\/"/,
 'The root entry must not expose feature browsing before authentication.');
assert.match(library,/data-public-branch="math"/);
assert.match(library,/data-portal="library"/);
assert.match(library,/id="publicBranchGrid"/);
assert.match(library,/id="publicExplorerDetail"/);
assert.match(library,/id="publicExplorerSearch"/);
assert.equal((library.match(/data-public-branch=/g)||[]).length,6,'One branch picker with six current branches');
assert.match(discover,/data-portal="discover"/);
assert.match(discover,/بعد تسجيل الدخول/);
assert.doesNotMatch(discover,/لا تحتاج إلى حساب/);
const sidebar=student.slice(student.indexOf('<aside class="sidebar"'),student.indexOf('</aside>'));
assert.doesNotMatch(sidebar,/branchGrid|subBranchRow|sidebarBranches|statTotal/,
 'The sidebar must be navigation only, not a repeated subject browser.');
const homePage=student.slice(student.indexOf('id="page-home"'),student.indexOf('id="page-chapters"'));
for(const id of ['homeWelcomeTitle','homeTasksList','homeSubjectsList','homeFocusDone'])assert.match(homePage,new RegExp('id="'+id+'"'));
assert.match(homePage,/bp-dashboard-layout/);
assert.match(homePage,/showPage\('chapters'\)/);
assert.doesNotMatch(homePage,/studyLaunchpad|study-launcher-subject|branchGrid|weeklyStudio|statTotal/);
const chapterPage=student.slice(student.indexOf('id="page-chapters"'),student.indexOf('id="page-files"'));
assert.match(chapterPage,/id="libraryBranchPicker"/);
assert.match(chapterPage,/id="branchGrid"/);
assert.match(chapterPage,/id="subBranchRow"/);
assert.match(chapterPage,/id="subjectOrganized"/);
const planner=student.slice(student.indexOf('id="page-planner"'),student.indexOf('id="page-practice"'));
assert.match(planner,/id="weeklyStudio"/);
assert.doesNotMatch(planner,/weeklyStudioDisclosure/);
const legacy=read('assets/legacy-app.js');
const community=read('assets/community.js');
const sessionRestore=legacy.slice(legacy.indexOf('async function initStudentAuth()'),legacy.indexOf('function enterAsGuest()'));
assert.match(sessionRestore,/withTimeout\(auth\.auth\.getSession\(\),12000/,
 'A slow Supabase session restore must have a finite timeout.');
assert.match(sessionRestore,/await applyStudentSession\(data\.session\)/,
 'A restored Supabase session must open the workspace without a second blocking identity request.');
assert.doesNotMatch(sessionRestore,/auth\.auth\.getUser\(\)/,
 'A redundant getUser request must not keep the whole workspace hidden.');
const sessionApply=legacy.slice(legacy.indexOf('async function applyStudentSession('),legacy.indexOf('async function initStudentAuth()'));
assert.match(sessionApply,/document\.body\.dataset\.portal==='student'[\s\S]{0,500}portal-authorized/,
 'A verified student session must reveal the ordinary student workspace immediately.');
const roleCheck=community.slice(community.indexOf('async function refreshPortalRole()'),community.indexOf('async function loadApprovedResources()'));
assert.match(roleCheck,/withTimeout\(Promise\.all\(/,
 'Role lookups must be time-bounded.');
assert.match(roleCheck,/currentPortal==='student'&&user\(\)\?\.id===id/,
 'A role lookup failure must not block an authenticated student workspace.');
assert.match(roleCheck,/Contributor\/admin pages remain fail-closed/,
 'Elevated contributor/admin pages must still fail closed when role verification fails.');
assert.match(legacy,/libraryAliases=\{files:'all',papers:'bac',exercises:'exercises'\}/);
assert.match(legacy,/function safePortalReturnPath\(candidate\)/);
assert.match(legacy,/const allowed=\['\/student\/','\/library\/','\/discover\/','\/contributor\/','\/admin\/'\]/);
assert.match(legacy,/target\.origin!==location\.origin/,'Return paths must stay on this origin.');
assert.match(legacy,/function redirectToLogin\(\)/);
assert.match(legacy,/function redirectAfterLogin\(\)/);
assert.match(legacy,/if\(redirectAfterLogin\(\)\)return/);
assert.match(legacy,/if\(portal!=='landing'\)initSession\(\)/,
 'Every feature route, including library and search, must initialize auth.');
assert.doesNotMatch(legacy,/if\(!\['library','discover'\]\.includes\(portal\)\)initSession\(\)/);
assert.match(legacy,/emailRedirectTo:location\.origin\+'\/login\/\?next='/);
assert.match(legacy,/redirectTo:location\.origin\+'\/login\/\?next='/);
assert.match(legacy,/location\.replace\('\/login\/\?signedout=1'\)/);
assert.match(legacy,/function openFilesAll\(\)\{\s*window\.BacSubjectOrganizer\?\.setPendingKind\?\.\('all'\);\s*showPage\('chapters'\)/);
assert.match(legacy,/function renderNavs/);
const nav=legacy.slice(legacy.indexOf('function renderNavs'),legacy.indexOf('function isMobileSidebar'));
assert.doesNotMatch(nav,/\['home','chapters','files'\]/);
assert.doesNotMatch(nav,/papers','exercises/);
const organizer=read('assets/subject-organizer.js');
assert.match(organizer,/pendingKind/);assert.match(organizer,/setPendingKind/);
const routes=['ai','planner','practice','grades','progress','collections','pdf','quiz','resources','coverage','help'];
for(const id of routes)assert.match(student,new RegExp('id="page-'+id+'"'),'Feature must have its own page: '+id);
const vite=read('vite.config.js');
assert.match(vite,/library:resolve\('library\/index\.html'\)/);
assert.match(read('src/main.js'),/assets\/public-explorer\.js/);
assert.match(read('assets/public-explorer.js'),/\['landing','library'\]/);
assert.match(read('service-worker.js'),/bacpedia-public-v2/);
assert.match(read('service-worker.js'),/p==='\/library\/'/);
assert.doesNotMatch(read('src/main.js'),/student-launchpad\.js/);
console.log('Auth-first entry, protected feature routing, safe post-login redirects and one branch-to-subject library checks passed.');
