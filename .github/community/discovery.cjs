'use strict';
// GET-only discovery. Do not send PRs, comment on issues or execute target content.
const fs=require('node:fs');
const {draft,form,rules}=require('./placements.cjs');
const owner='Berserk-hub150';
const catalog=[
  {repo:'skillhawk',title:'SkillHawk',queries:['awesome agent skills security','awesome mcp security'],
   seed:'LLMSecurity/awesome-agent-skills-security',fit:/agent skills?|skill\.md|mcp security|agent security/i,
   description:'Static scanner for agent skills and MCP configuration files. Checks instructions without executing them.'},
  {repo:'moodle-ai-skill-navigator',title:'AI Skill Navigator',queries:['awesome moodle','moodle plugins curated'],
   seed:'moosensei/awesome-moodle',fit:/moodle/i,
   description:'Moodle plugin for course-based tutoring, quiz generation and flashcards with teacher-selected materials.'},
  {repo:'CircuitCraft',title:'CircuitCraft',queries:['awesome EDA electronics','awesome PCB design'],
   seed:'clin99/awesome-eda',fit:/schematic|pcb design|spice|circuit simulat/i,
   description:'Rust desktop editor for schematic capture, ngspice simulation and two-layer PCB layouts.'}
];
function classify(project,readme,guide,prior){
  const rules=readme+'\n'+guide;
  if(!readme||!project.fit.test(readme))return 'No verified fit';
  if([project.repo,project.title].some(s=>readme.toLowerCase().includes(s.toLowerCase())))return 'Already listed';
  if(prior.length)return 'Previous proposal — check outcome';
  if(/no self[- ]?promotion|(?:avoid|forbid|ban|without|not|don.t|never|cannot).{0,55}(?:self[- ]?promot|your own|personally affiliated)|self[- ]?promot.{0,45}(?:prohibited|forbidden|not allowed)|no longer accept|not accepting|closed to submissions/i.test(rules))
    return 'Excluded by guidelines';
  if(/submission form|submit.{0,25}form|fill (out|in).{0,30}form|issue template/i.test(rules))return 'Review form';
  if(/pull requests?|submit a pr|open a pr/i.test(rules))return 'Review PR draft';
  return 'Check submission policy';
}
async function discover(g,core){
  fs.mkdirSync('review',{recursive:true});
  const day=new Date().toISOString().slice(0,10);
  const out=['# Collection review','','Generated '+new Date().toISOString().slice(0,10)+' UTC. Review each policy, prior proposals, placement and wording before sending anything. No external writes.',''];
  const read=async(route,params)=>{
    try{
      const {data}=await g.request('GET /repos/{owner}/{repo}/'+route,params);
      if(!data.content||data.encoding!=='base64')throw Error('Missing document text');
      return Buffer.from(data.content,'base64').toString('utf8');
    }catch(e){if(e.status===404)return ''; throw e;}
  };
  for(const p of catalog){
    out.push('## '+p.title,'');
    const targets=new Set([p.seed,...(p.repo==='skillhawk'?['Puliczek/awesome-mcp-security','0xNyk/awesome-agent-cortex']:p.repo==='CircuitCraft'?['Mindar/awesome-pcb']:[])]);
    for(const term of p.queries){
      try{
        const {data}=await g.rest.search.repos({q:term+' in:name,description archived:false fork:false stars:>1',per_page:6,sort:'stars'});
        for(const r of data.items)if(r.owner.login!==owner&&!r.disabled&&/awesome|curated|resources/i.test(r.name)
          && !/theme_|template|papers|keebio|video-skills|3d-skills/i.test(r.name))targets.add(r.full_name);
      }catch{core.warning('Repository search incomplete for '+p.title);}
    }
    let history;
    try{
      history=await g.paginate(g.rest.search.issuesAndPullRequests,{q:'author:'+owner+' -user:'+owner+' "'+p.repo+'" in:title,body',per_page:100});
    }catch{out.push('History lookup failed. Drafts paused.','');continue;}
    const seen=new Set();
    function log(item){
      if(seen.has(item.html_url))return;
      seen.add(item.html_url);
      out.push('- [Proposal #'+item.number+']('+item.html_url+') · '+(item.pull_request?.merged_at?'merged':item.state));
    }
    for(const target of targets){
      if(!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(target))continue;
      const [login,repo]=target.split('/'), params={owner:login,repo};
      const root='https://github.com/'+target;
      try{
        const readme=await read('readme',params);
        let guide='';
        for(const path of ['CONTRIBUTING.md','.github/CONTRIBUTING.md','docs/CONTRIBUTING.md','contributing.md']){
          guide=await read('contents/{path}',{...params,path});
          if(guide)break;
        }
        const prior=history.filter(h=>h.html_url.toLowerCase().startsWith(root.toLowerCase()+'/'));
        if(!prior.length && (rules.has(target)||target==='moosensei/awesome-moodle')){
          const {data:matches}=await g.rest.search.issuesAndPullRequests({q:'repo:'+target+' "'+p.title+'" in:title,body',per_page:10});
          prior.push(...matches.items);
        }
        const status=classify(p,readme,guide,prior);
        out.push('### ['+target+']('+root+') · '+status,'');
        prior.forEach(log);
        if(status.startsWith('Review ')){
          const href='https://github.com/'+owner+'/'+p.repo;
          if(target==='moosensei/awesome-moodle'){
            out.push(...form,'');
            continue;
          }
          const change=draft(target,p,readme,day);
          if(change && status==='Review PR draft'){
            const file=target.replace('/','--')+'.patch';
            fs.writeFileSync('review/'+file,change.patch);
            out.push('Section — '+change.heading+' · Preview file in the artifact — '+file,'');
          }
          out.push(guide?'Check the contribution guide and README.':'No separate guide found. Check the README and issue templates.',
            '','Suggested title — Add '+p.title,'','Proposed entry','','```markdown',change?.row||'- ['+p.title+']('+href+') - '+p.description,'```',
            '','Suggested message','','I maintain '+p.title+'. '+p.description+' I am proposing it for the relevant tools section. The project and examples are available at '+href+'.','');
        }
      }catch{out.push('['+target+']('+root+') — manual check required. Document lookup failed.','');}
    }
    out.push('### Other submissions found by project name','');
    history.forEach(log);
    out.push('');
  }
  fs.writeFileSync('review/collections.md',out.join('\n')+'\n');
  await core.summary.addRaw(out.join('\n').slice(0,120000)).write();
}
module.exports={discover,classify,catalog};
