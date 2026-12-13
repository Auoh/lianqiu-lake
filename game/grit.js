const gritMap=(()=>{
 const s=atob(/*GRIT*/),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 const v=new DataView(u.buffer),w=v.getUint32(20,true),data=u.subarray(v.getUint32(80,true));
 let map;
 if(renderer.extensions?.has('WEBGL_compressed_texture_s3tc')){
  map=new T.CompressedTexture([{width:w,height:w,data}],w,w,T.RGB_S3TC_DXT1_Format)
 }else{
  const a=new Uint8Array(w*w);
  for(let i=0;i<data.length;i+=8){
   const hi=data[i]&31,lo=data[i+2]&31,values=[hi,lo,(hi*2+lo)/3,(hi+lo*2)/3],x=i/2%w,y=Math.floor(i/2/w)*4;
   for(let k=0;k<16;k++)a[(y+(k>>2))*w+x+(k%4)]=values[data[i+4+(k>>2)]>>(2*(k%4))&3]*255/31
  }
  map=new T.DataTexture(a,w,w,T.RedFormat)
 }
 map.generateMipmaps=false;map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;return map
})();
