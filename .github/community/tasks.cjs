const {buildTasks}=require('../../scripts/community/catalog.cjs');
const tasks=buildTasks().map(t=>({
  ...t,time:'5–10 minutes',
  prompt:(t.prompt||'Explain '+t.topic.toLowerCase()+' to a first-time contributor with a concrete, harmless example.')+' Write one original tip (40–320 characters).',
  sample:{...(t.generated?{category:t.category}:{}),topic:t.topic,tip:'REPLACE_ME'}
}));
module.exports={tasks,project:'SkillHawk',repoName:'skillhawk',ci:'ci.yml'};
