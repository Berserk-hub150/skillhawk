const fs=require('node:fs');
const owner='Berserk-hub150';
const names=['skillhawk','moodle-ai-skill-navigator','CircuitCraft'];
const path='community/history.json';
const url=n=>'https://github.com/'+owner+'/'+n;
function rank(authors){
  const count=new Map();
  for(const name of authors){
    if(!name||name===owner||!/^[-a-zA-Z0-9]+$/.test(name))continue;
    count.set(name,(count.get(name)||0)+1);
  }
  return [...count].sort(([a,x],[b,y])=>y-x||a.localeCompare(b));
}
function overlaps(files){
  const paths=new Map();
  for(const [number,items] of Object.entries(files)){
    for(const f of items){
      if(!/^community\/[\w./-]+\.json$/.test(f))continue;
      if(!paths.has(f))paths.set(f,[]);
      paths.get(f).push(+number);
    }
  }
  return [...paths].filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
}
function report(data,day){
  const history=fs.existsSync(path)?JSON.parse(fs.readFileSync(path,'utf8')):[];
  const cutoff=new Date(Date.parse(day)-7*86400000).toISOString().slice(0,10);
  const old=history.find(x=>x.day===cutoff);
  const today={day,projects:{}};
  const table=['# Open-source portfolio','',day+' UTC · Public GitHub activity · Target of 4,000 stars per project','',
    '| Project | Stars | 7d change | To goal | Forks | Open issues | Open PRs | Merged PRs | External authors |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  const boards=[],collisions=[];
  for(const {name,stars,forks,open,files,authors} of data){
    const people=rank(authors), waiting=Object.keys(files).length;
    const prev=old?.projects[name]?.stars;
    today.projects[name]={stars,forks,issues:open,prs:waiting,merged:authors.length,authors:people.length};
    table.push('| ['+name+']('+url(name)+') | '+[stars,prev==null?'—':stars-prev,Math.max(0,4000-stars),forks,open,waiting,authors.length,people.length].join(' | ')+' |');
    boards.push('### '+name,'',people.length?people.map(([u,n])=>'['+u+'](https://github.com/'+u+') × '+n).join(' · '):'No external PRs merged yet.','');
    for(const [file,nums] of overlaps(files)){
      collisions.push('| '+name+' | `'+file+'` | '+nums.map(n=>'[#'+n+']('+url(name)+'/pull/'+n+')').join(' · ')+' |');
    }
  }
  table.push('','The seven-day change appears once a snapshot exists for that date. Open issues exclude pull requests. [Daily data](history.json).',
    '','## Review overlapping submissions','',
    'These PRs touch the same community JSON file. Compare their contents before deciding which changes to keep. No PR is closed by this report.','',
    '| Project | Path | Open PRs |','| --- | --- | --- |',...collisions,'','## Contributors','',
    'Ranked by merged PRs in each project. Project owner and bot accounts are excluded from the author count.','',...boards);
  fs.writeFileSync(path,JSON.stringify([...history.filter(x=>x.day!==day),today].slice(-366),null,2)+'\n');
  fs.writeFileSync('community/DASHBOARD.md',table.join('\n').trimEnd()+'\n');
  const readme=fs.readFileSync('README.md','utf8');
  const line='<!-- portfolio:start -->\n'+data[0].stars+' stars · '+data[0].forks+' forks · '+rank(data[0].authors).length+' external PR authors · [Community dashboard](community/DASHBOARD.md)\n<!-- portfolio:end -->';
  fs.writeFileSync('README.md',readme.replace(/<!-- portfolio:start -->[\s\S]*?<!-- portfolio:end -->/,line));
}
async function collect(g){
  const data=[];
  for(const repo of names){
    const base={owner,repo}, all=(fn,args)=>g.paginate(fn,{...base,...args,per_page:100});
    const {data:r}=await g.rest.repos.get(base);
    const open=await all(g.rest.pulls.list,{state:'open'});
    const closed=await all(g.rest.pulls.list,{state:'closed'});
    const files={};
    for(const p of open){
      files[p.number]=(await all(g.rest.pulls.listFiles,{pull_number:p.number})).map(f=>f.filename);
    }
    data.push({name:repo,stars:r.stargazers_count,forks:r.forks_count,open:r.open_issues_count-open.length,
      files,authors:closed.filter(p=>p.merged_at).map(p=>p.user?.login)});
  }
  report(data,new Date().toISOString().slice(0,10));
}
module.exports={report,collect,overlaps,rank};
