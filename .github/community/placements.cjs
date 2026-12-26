'use strict';
// Templates for collections whose documented submission routes have been reviewed.
const rules = new Map([
  ['Puliczek/awesome-mcp-security', ['### Scanners & auditing', 'top']],
  ['0xNyk/awesome-agent-cortex', ['## Agent Security and Robustness', 'alpha']],
  ['Mindar/awesome-pcb', ['EDA Software', 'end']]
]);
function draft(target,project,source,day) {
  const spec=rules.get(target);
  if(!spec)return null;
  const [heading,position]=spec;
  const lines=source.split('\n');
  const start=lines.findIndex(s=>s.trimEnd().endsWith(heading)&&s.startsWith('#'));
  if(start<0)return null;
  let index=start+1;
  if(position==='alpha')while(index<lines.length&&!lines[index].startsWith('- [')&&!lines[index].startsWith('#'))index++;
  while(index<lines.length&&!lines[index].trim())index++;
  if(!lines[index]?.startsWith('- [' ) && !lines[index]?.startsWith('- ('))return null;
  const link='https://github.com/Berserk-hub150/'+project.repo;
  let row='- ['+project.title+']('+link+') - '+project.description;
  if(position==='top'){
    row='- ('+day.split('-').reverse().join('.')+') [SkillHawk by Berserk-hub150]('+link+') - '+project.description;
  }else if(position==='end'){
    while(lines[index]?.startsWith('- '))index++;
    row='- [CircuitCraft]('+link+') '+project.description;
  }else{
    while(lines[index]?.startsWith('- [')){
      const title=lines[index].split(']')[0].slice(3);
      if(title.localeCompare(project.title,'en',{sensitivity:'base'})>0)break;
      index++;
    }
  }
  const first=index-3,last=index+3;
  if(first<0||last>=lines.length)return null;
  const context=arr=>arr.map(x=>' '+x);
  const patch=['diff --git a/README.md b/README.md','--- a/README.md','+++ b/README.md',
    '@@ -'+(first+1)+',6 +'+(first+1)+',7 @@',...context(lines.slice(first,index)),
    '+'+row+(source.includes('\r\n')?'\r':''),...context(lines.slice(index,last)),''].join('\n');
  return {patch,row,heading};
}
const form=[
  'Use [the author submission form](https://github.com/moosensei/awesome-moodle/issues/new?template=add-resource.yml).',
  '- Name — AI Skill Navigator',
  '- Link and source — https://github.com/Berserk-hub150/moodle-ai-skill-navigator',
  '- Section — Plugins › AI & Machine Learning',
  '- Pricing — Free. External AI providers may charge separately.',
  '- Description — Moodle plugin for course-based tutoring, quiz generation and flashcards with teacher-selected materials.',
  '- Relationship — Author or maintainer.',
  '- Notes — Teachers select course sources for student practice. The plugin declares Moodle 4.4 as its minimum and documents integration checks on 4.4 and 4.5. Generated answers require an administrator-configured AI provider.',
  'Check the current support matrix, duplicate status and license terms yourself before accepting any confirmations.'
];
module.exports={rules,draft,form};
