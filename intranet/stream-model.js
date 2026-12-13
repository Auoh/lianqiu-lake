 const now=performance.now();
 const near=studio||seat||distance<25;
 const detail=close&&(arrival.active||studio||tier>=2||(journal.shooting&&near)||seat&&tier>=2);
 if(!detail)v.focus=0;else if(!v.focus)v.focus=now;
 const wantHQ=detail&&v.full&&now-v.focus>450;
 const roadReady=v.levels[1].length>0;
 if(s9Loaded&&near&&!roadReady&&!v.tasks[1]&&!(now<v.retryAt[1]))v.ensure(1);
 if(wantHQ&&!v.levels[2].length&&!v.tasks[2]&&!v.tasks[1]&&!(now<v.retryAt[2]))v.ensureHigh();
 v.lod=close&&v.levels[2].length?2:roadReady&&(!v.levels[0].length||distance<=(v.lod===0?20:24)||studio)?1:0;
 if(studio){
  const label=v.lod===2?'高清细节':v.tasks[2]?'正在加载高清细节…':v.errors[2]?'高清资源暂不可用 · 使用当前模型':v.tasks[1]?'正在加载车身细节…':v.lod===1?'行驶模型':'轻量模型';
  if($('meshInfo').textContent!==label)$('meshInfo').textContent=label
 }

