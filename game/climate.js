const climate=(()=>{
 let hour=10,dayMode=0,weather=0,age=0,wet=0,night=0,prior=-1;
 let rainGeo=new T.BufferGeometry(),streaks=new Float32Array(6*1600),cloud=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd5efff,transparent:true,opacity:.28,depthWrite:false}));
 rainGeo.setAttribute('position',new T.BufferAttribute(streaks,3).setUsage(T.DynamicDrawUsage));cloud.frustumCulled=false;scene.add(cloud);
 for(let i=0;i<streaks.length;i+=6){streaks[i]=Math.random()*40-20;streaks[i+1]=Math.random()*19-3;streaks[i+2]=Math.random()*40-20}
 const arms=[];
 for(let x of [-.33,.34]){
  const pivot=group(car,x,.898,.934);pivot.rotation.x=-.96;
  const arm=group(pivot);part(arm,0,.24,0,.012,.53,.013,charcoal);part(arm,0,.49,0,.022,.41,.021,charcoal);arms.push(arm);
 }
 const dayLabels=['自动','日间','黄昏','夜间'],rainLabels=['晴朗','下雨','自动'];
 function day(k){dayMode=k;if(k)hour=[0,10,17.8,21][k];prior=-1;sync()}
 function rain(k){weather=k;sync()}
 function sync(){for(let [tag,n,v] of [['sky',4,dayMode],['wet',3,weather]])for(let i=0;i<n;i++)$(tag+i).classList.toggle('sel',v===i)}
 for(let [tag,labels,parent,fn] of [['sky',dayLabels,'dayPicks',day],['wet',rainLabels,'rainPicks',rain]]){
  labels.forEach((s,k)=>{let b=document.createElement('button');b.id=tag+k;b.className='pick';b.textContent=s;b.onclick=()=>fn(k);$(parent).append(b)})
 }
 sync();$('light').onclick=()=>journal.show(1);
 const backdrop=C(0xc4d6df),warm=C(0xf6c398),dark=C(0x182f48),gray=C(0x82959d),moon=C(0x709bda),daySun=C(0xffefda),evening=C(0xff9857);
 function tick(dt){
  age+=dt;if(dayMode===0)hour=(hour+dt/30)%24;
  const elevation=cos((hour-12)*pi/12),dusk=clamp(1-abs(elevation-.03)*3.1,0,1);
  night=clamp((.07-elevation)*3,0,1);
  wet+=((weather===2?Number(sin(age*.046)>.3):weather)-wet)*(1-Math.exp(-dt*1.36));
  sky.material.uniforms.sunVector.value.copy(sunOffset).normalize();worldRain.value=wet;worldNight.value=night;gold.value=dusk;lightMode=dusk+night>.48?1:0;
  scene.fog.color.copy(backdrop).lerp(warm,dusk).lerp(gray,wet*.81).lerp(dark,night);
  scene.fog.density*=1+.45*wet+.13*night;
  sun.color.copy(daySun).lerp(evening,dusk).lerp(moon,night);
  sun.intensity=(2.66+.03*dusk-1.57*night)*(1-.73*wet);
  hemi.intensity=(1.41-.30*dusk-1.23*night)*(1-.35*wet);
  if(prior!==Math.floor(hour*6)){
   prior=Math.floor(hour*6);sunOffset.set(-74*cos((hour-6)*pi/12),28+66*max(0,elevation),-41-18*cos((hour-10)*pi/12));sun.position.copy(sun.target.position).add(sunOffset);renderer.shadowMap.needsUpdate=true;lastProbe.set(5000,1,1)
  }
  let minutes=Math.floor(hour*60);
  $('timeTag').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')+' · '+(wet>.3?'雨':night>.5?'夜色':dusk>.5?'晚霞':'晴')+(crew.room?' · '+crew.count+'人':'');
  globalThis.scenicTick?.(age,night,wet);
  const eye=cam.position;
  cloud.visible=wet>.02&&!(eye.y<G+3.4&&inHall(eye.x,eye.z))&&!(eye.x>55.63&&eye.x<70&&abs(eye.z)<8.7&&eye.y<6.2||eye.x< -52.8&&eye.x> -61&&abs(eye.z+35)<8&&eye.y<G+3.4);
  if(cloud.visible){
   let n=[380,800,1200,1600][tier];rainGeo.setDrawRange(0,n*2);cloud.position.copy(cam.position);cloud.material.opacity=.3*wet;
   for(let i=0;i<n*6;i+=6){
    let y=streaks[i+1]-dt*16;if(y< -3)y+=19;
    streaks[i+1]=y;streaks[i+3]=streaks[i]-.046;streaks[i+4]=y+.52;streaks[i+5]=streaks[i+2]+.021
   }
   rainGeo.attributes.position.needsUpdate=true
  }
  for(let o of arms){o.visible=wet>.04&&mode==='car'&&executive(playCar)&&cockpit&&!aerial&&!drive.active();o.rotation.z=-.32+cos(age*5.4)*.96}
 }
 function preset(h,r){dayMode=1;hour=h;weather=wet=r;prior=-1}
 function snapshot(){return {dayMode,hour,weather,wet,age}}
 function restore(s){({dayMode,hour,weather,wet,age}=s);prior=-1;sync()}
 return {tick,day,rain,preset,snapshot,restore,setHour(t){hour=t},get hour(){return hour},get wet(){return wet},get night(){return night}}
})();
