 // Network mode starts with the two compact meshes. Retry transient failures
 // with a cooldown and leave the last usable mesh visible throughout.
 const tasks=[],retryAt=[],errors=[];
 function ensure(i){
  if(levels[i].length)return Promise.resolve(true);
  if(!pack[i]||performance.now()<retryAt[i])return Promise.resolve(false);
  if(tasks[i])return tasks[i];
  const start=lamps.length;
  tasks[i]=decodeLOD(i).then(()=>{errors[i]=false;return true}).catch(e=>{
   for(const {mesh} of levels[i]){
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()
   }
   levels[i]=[];lamps.length=start;
   errors[i]=true;retryAt[i]=performance.now()+20000;
   console.warn('车模加载失败',slot,i,e.message);return false
  }).finally(()=>tasks[i]=null);
  return tasks[i]
 }
 if(!await ensure(0)&&!await ensure(1))throw Error('请确认模型文件可从当前网址访问。');
 const ensureHigh=()=>ensure(2);
 root.visible=false;
 modelCache.set(slot,{shell:root,body,occupant,wheels:rims,helm,nodes,bodyMat:{color},brakeMat:brake,lamps,levels,ensureHigh,lod:levels[0].length?0:1,
   ensure,errors,retryAt,tasks,full:!!pack[2],focus:0});

