const test=require('node:test');
const assert=require('node:assert/strict');
const {catalog,classify}=require('./discovery.cjs');
const {rank,overlaps}=require('./dashboard.cjs');
test('collection filters, proposal history and forms',()=>{
  const [skill,moodle,circuit]=catalog;
  assert.equal(classify(skill,'Agent skills and SkillHawk','',[]),'Already listed');
  assert.match(classify(skill,'Agent skills','Pull requests welcome',[{}]),/^Previous/);
  assert.match(classify(circuit,'PCB design','No self-promotion. Open a PR.',[]),/^Excluded/);
  assert.match(classify(circuit,'PCB design','Please do not submit your own tools.',[]),/^Excluded/);
  assert.equal(classify(circuit,'PCB design','Pull requests welcome',[]),'Review PR draft');
  assert.equal(classify(moodle,'Moodle plugins','Use our submission form',[]),'Review form');
  assert.equal(classify(moodle,'Other tools','Pull requests welcome',[]),'No verified fit');
});
test('overlaps only group shared community paths',()=>{
  const f='community/sample.json';
  assert.deepEqual(overlaps({2:[f,'README.md'],5:[f],9:['README.md']}),[[f,[2,5]]]);
});
test('ranking excludes bots, owner and deleted accounts',()=>{
  assert.deepEqual(rank(['user','user',null,'Berserk-hub150','app[bot]','alex']),[['user',2],['alex',1]]);
});
test('patches require an exact placement and preserve the original document',()=>{
  const {draft}=require('./placements.cjs');
  const target='Puliczek/awesome-mcp-security';
  const lines=['# Tools','','### Scanners & auditing','','- (01.12.2026) Existing','- another','','# Next',''];
  assert.equal(draft(target,catalog[0],'# Unknown','2026-12-26'),null);
  const d=draft(target,catalog[0],lines.join('\n'),'2026-12-26');
  assert.match(d.row,/26\.12\.2026/);
  assert.match(d.patch,/^\+\- \(26\.12\.2026\)/m);
});
