/* Shared graphics: the light, the haze, and the ground and wall materials. All photo textures are CC0 (Poly Haven, ambientCG). */
import * as T from './three.module.min.js';
export {T};
export const here=new URL('./',import.meta.url).href;
export const J=f=>fetch(here+f).then(r=>{if(!r.ok)throw Error(f);return r.json()}),B=f=>fetch(here+f).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()});
export const bmp=f=>fetch(here+f).then(r=>{if(!r.ok)throw Error(f);return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}));
export const tex=(i,x={})=>{const t=new T.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=x.wrap||T.ClampToEdgeWrapping;t.anisotropy=x.an||4;t.generateMipmaps=x.mip!==false;t.minFilter=x.mip===false?T.LinearFilter:T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
/* haze that thickens with distance, on every material */
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogP;\n#endif';T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogP=mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogP;uniform float fogDensity;\n#endif';
T.ShaderChunk.fog_fragment='#ifdef USE_FOG\n{float fd=length(vFogP)*fogDensity;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-pow(fd,1.35)));}\n#endif';

{const k='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
 const a=T.ShaderChunk.lights_fragment_begin;if(!a.includes(k))console.warn('shadow hook missing');T.ShaderChunk.lights_fragment_begin=a.replace(k,k+'\n{vec2 e_=abs(vDirectionalShadowCoord[0].xy/vDirectionalShadowCoord[0].w-.5);float n_=1.-smoothstep(.40,.49,max(e_.x,e_.y));directLight.color*=UNROLLED_LOOP_INDEX==0?n_:1.-n_;}')}

/* many same-sized pictures stacked in one texture, so one draw call can blend any of them */
export function stack(R,w,h,n,o={}){const rt=new T.WebGLArrayRenderTarget(w,h,n,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:o.wrap??T.RepeatWrapping,wrapT:o.wrap??T.RepeatWrapping,anisotropy:o.an||8,colorSpace:T.NoColorSpace});Object.assign(rt.texture,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:false});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}',depthTest:false,depthWrite:false})),s=new T.Scene,c=new T.Camera;q.frustumCulled=false;s.add(q);
 return{tex:rt.texture,rt,put(i,img){const t=tex(img,{mip:false}),p=R.getRenderTarget(),tm=R.toneMapping,ac=R.autoClear;R.toneMapping=T.NoToneMapping;q.material.uniforms.t.value=t;R.setRenderTarget(rt,i);R.render(s,c);R.setRenderTarget(p);R.toneMapping=tm;t.dispose();img.close?.()},
 /* build the smaller copies used at a distance */
 mips(){const gl=R.getContext(),h=R.properties.get(rt.texture).__webglTexture;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,h);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameterf(gl.TEXTURE_2D_ARRAY,0x84FE,o.an||8);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);R.resetState()}}}

export const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
uniform sampler2D tNz;float vn(vec2 p){return texture2D(tNz,(p+.5)/512.).r;}float fbm(vec2 p){return texture2D(tNz,p/64.+.37).g;}`;
/* smooth random patterns, worked out once and kept in a picture: far quicker than computing them for every pixel */
export function noiseTex(){const n=512,N=n*n,v=new Float32Array(N);let s=9;for(let i=0;i<N;i++){s=(s*16807)%2147483647;v[i]=s/2147483647}const D=new Uint8Array(N*4),f=t=>t*t*(3-2*t);
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){let a=0,w=.5;for(let o=0;o<4;o++){const c=64<<o,g=n/c,u=x/g,q=y/g,i=u|0,j=q|0,fu=f(u-i),fq=f(q-j),i1=(i+1)%c,j1=(j+1)%c,off=o*131;const h=(p,r)=>v[((r+off)%n)*n+((p+off*3)%n)];a+=w*((h(i,j)*(1-fu)+h(i1,j)*fu)*(1-fq)+(h(i,j1)*(1-fu)+h(i1,j1)*fu)*fq);w/=2}D[k*4]=v[k]*255;D[k*4+1]=a*255;D[k*4+3]=255}
 const t=new T.DataTexture(D,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t}
export const SITEUV=`uniform vec4 uTh;vec2 siteUV(vec2 p){return vec2(616.+(uTh.x*p.x+uTh.y*p.y)/uTh.z,424.+(-uTh.y*p.x+uTh.x*p.y)/uTh.z)/vec2(1232.,848.);}`;
/* a standard, physically based material with our own code dropped in */
export function std(U,p,k){const m=new T.MeshStandardMaterial(p);patch(m,U,k);return m}
export function patch(m,U,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,k.u||{});
  let v=s.vertexShader,f=s.fragmentShader;v=v.replace('#include <common>','#include <common>\nvarying vec3 vW;'+(k.vp||''));
  if(k.vn)v=v.replace('#include <beginnormal_vertex>',k.vn);v=v.replace('#include <begin_vertex>',(k.vb||'vec3 transformed=position;')+'\n{vec4 q_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq_=instanceMatrix*q_;\n#endif\nvW=(modelMatrix*q_).xyz;}');
  f=f.replace('#include <common>','#include <common>\nvarying vec3 vW;'+(k.fp||''));if(k.fc)f=f.replace('#include <map_fragment>',k.fc);if(k.fr)f=f.replace('#include <roughnessmap_fragment>',k.fr);if(k.fm)f=f.replace('#include <metalnessmap_fragment>',k.fm);if(k.fn)f=f.replace('#include <normal_fragment_maps>',k.fn);if(k.sp!==undefined)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*='+k.sp+';');if(k.fa)f=f.replace('#include <aomap_fragment>',k.fa);
  if(k.fe)f=f.replace('#include <emissivemap_fragment>',k.fe);if(k.fd)f=f.replace('#include <alphatest_fragment>',k.fd);s.vertexShader=v;s.fragmentShader=f};m.customProgramCacheKey=()=>k.key;return m}

/* ---------- ground: nine photo-scanned surfaces, blended by where things really are ---------- */
const SC=[1/2.1,1/2.6,1/2.4,1/2.2,1/2.6,1/2.3,1/3.2,1/2.4,1/3.4];
const G=(...a)=>`vec3(${a.map(v=>v.toFixed(3)).join()})`;
export const GROUND_F=NOISE+SITEUV+`
precision highp sampler2DArray;uniform sampler2DArray tCol,tNor;uniform float uTime;
const float SC[9]=float[9](${SC.map(v=>v.toFixed(4)).join()});
/* the average colour of each picture, and the colour that surface has here */
const vec3 AV[9]=vec3[9](${[[.118,.154,.026],[.29,.248,.112],[.125,.083,.045],[.412,.391,.337],[.299,.221,.126],[.076,.075,.071],[.057,.054,.054],[.059,.035,.011],[.195,.17,.132]].map(a=>G(...a)).join()});
const vec3 TO[9]=vec3[9](${[[.072,.105,.028],[.135,.135,.056],[.135,.10,.066],[.27,.245,.205],[.56,.44,.30],[.040,.036,.033],[.085,.085,.088],[.062,.052,.026],[.17,.158,.142]].map(a=>G(...a)).join()});
const float RO[9]=float[9](.86,.92,.94,.9,.97,.74,.86,.94,.86);
struct Su{vec3 c;vec3 n;};
Su surf(int k,vec2 p,vec2 dx,vec2 dy,float m,float far){float s=SC[k],l=float(k);vec2 u=p*s;const mat2 r=mat2(.8,.6,-.6,.8);

#ifdef LOW
 m=step(.5,m);
#endif
 vec3 a=vec3(0.),na=a,b=a,nb=a;if(m<.99){a=textureGrad(tCol,vec3(u,l),dx*s,dy*s).rgb;na=textureGrad(tNor,vec3(u,l),dx*s,dy*s).rgb;}
 if(m>.01){vec2 v=r*(p*s*.63)+.37,ex=r*dx*s*.63,ey=r*dy*s*.63;b=textureGrad(tCol,vec3(v,l),ex,ey).rgb;nb=textureGrad(tNor,vec3(v,l),ex,ey).rgb;nb.xy=(r*(nb.xy*2.-1.))*.5+.5;}
 Su o;vec3 c=mix(a,b,m);c*=c;vec3 av=AV[k];c=TO[k]*mix(c/av,vec3(1.),far*.75);o.c=c;o.n=vec3(mix(na.xy,nb.xy,m)*2.-1.,mix(na.z,nb.z,m));return o;}
Su ground(float w[9],vec2 p,float dist){vec2 dx=dFdx(p),dy=dFdy(p);int a=0,b=1;float wa=-1.,wb=-1.;for(int i=0;i<9;i++){if(w[i]>wa){wb=wa;b=a;wa=w[i];a=i;}else if(w[i]>wb){wb=w[i];b=i;}}
 float m=smoothstep(.35,.65,vn(p*.23)),far=smoothstep(60.,700.,dist);Su A=surf(a,p,dx,dy,m,far);
#ifdef LOW
 return A;
#endif
 if(wb<.04){return A;}Su B=surf(b,p,dx,dy,m,far);
 float ha=A.n.z*.6+wa*1.5,hb=B.n.z*.6+wb*1.5,t=max(ha,hb)-.22;float ka=max(ha-t,0.),kb=max(hb-t,0.);float q=kb/(ka+kb+1e-4);A.c=mix(A.c,B.c,q);A.n=mix(A.n,B.n,q);return A;}
float ln(float d,float w,float f){return smoothstep(w+f,w-f,d);}
`;
/* turn painted maps into the nine weights. a = pavement, gravel, forest. b = slag, sand, rock */
export const WEIGHTS=`
 void lay(inout float w[9],int k,float m){for(int i=0;i<9;i++)w[i]*=1.-m;w[k]+=m;}
 float edge(float v,float n){return smoothstep(.5-.32,.5+.32,v+(n-.5)*.55);}
 void weigh(out float w[9],vec3 a,vec3 b,float g,vec3 rd,vec2 p,float lawn){for(int i=0;i<9;i++)w[i]=0.;float n1=fbm(p*.45),n2=fbm(p*1.7+9.),n3=vn(p*.05);
  float gr=edge(g,n1);w[2]=1.-gr;w[0]=gr*mix(smoothstep(.25,.6,n1*.6+n3*.5),1.,lawn);w[1]=gr-w[0]+w[2]*.45;w[2]*=.55;
  lay(w,7,edge(a.b,n2)*.92);lay(w,8,edge(b.b,n2));lay(w,5,edge(b.r,n2));lay(w,3,edge(a.g,n2));lay(w,4,smoothstep(.3,.7,b.g+(n2-.5)*.35));}
`;
/* photo-scanned walls and roofs, with windows, stains and weathering added */
export const WALL_F=NOISE+`
precision highp sampler2DArray;uniform sampler2DArray tWC,tWN;varying vec2 vQ;varying vec3 vTint;varying vec4 vS;float gGlass,gRough,gMetal;vec3 gN;
const float WS[10]=float[10](1.7,2.6,1.9,3.2,2.4,2.4,2.2,2.6,3.,2.4);const float WR[10]=float[10](.86,.92,.86,.85,.72,.42,.7,.9,.92,.88);
const vec3 WA[10]=vec3[10](vec3(.121,.041,.0097),vec3(.1685,.0588,.0228),vec3(.389,.263,.157),vec3(.107,.081,.058),vec3(.0955,.0185,.0059),vec3(.41,.457,.434),vec3(.218,.232,.243),vec3(.078,.054,.04),vec3(.243,.202,.134),vec3(.289,.246,.185));
const vec3 WT[10]=vec3[10](vec3(.29,.118,.075),vec3(.35,.155,.10),vec3(.40,.335,.26),vec3(.36,.34,.31),vec3(.15,.066,.048),vec3(.42,.42,.41),vec3(.42,.42,.41),vec3(.13,.105,.085),vec3(.27,.25,.215),vec3(.16,.15,.145));
float bx(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*smoothstep(b+f,b-f,x);}
vec3 wall(){int k=int(vS.x+.5);int st=int(vS.y+.5);float s=1./WS[k];vec2 u=vec2(vQ.x,-vQ.y)*s;vec3 c=texture(tWC,vec3(u,float(k))).rgb;c*=c;vec3 n=texture(tWN,vec3(u,float(k))).rgb;float d=length(vW-cameraPosition);
 float fl=smoothstep(40.,320.,d);c=WT[k]*mix(c/WA[k],vec3(1.),fl*.8)*vTint;gN=vec3((n.xy*2.-1.)*(1.-fl),0.);gRough=WR[k];gMetal=k==5?.18:k==4?.25:0.;gGlass=0.;
 float up=vQ.y;c*=.82+.36*fbm(vec2(vQ.x*.35,vQ.y*.16)+vS.z*31.);
 if(st<7){float st1=smoothstep(.55,.9,vn(vec2(vQ.x*1.7+vS.z*9.,vQ.y*.12)));c*=1.-.22*st1;c*=mix(.62,1.,smoothstep(-.2,1.6,up));
  float bay=3.1,ww=1.15,fh=3.5,sh=1.0,wh=1.65;if(st==1){bay=5.6;ww=4.7;sh=1.05;wh=1.7;fh=3.9;}else if(st==2){bay=2.7;ww=1.05;sh=.55;wh=2.7;fh=4.1;}else if(st==3){bay=1.6;ww=1.46;sh=.18;wh=3.3;fh=3.7;}else if(st==4){bay=8.5;ww=1.5;sh=1.;wh=1.8;fh=4.1;}else if(st==5){bay=4.1;ww=1.25;sh=1.2;wh=2.;fh=4.3;}else if(st==6)ww=0.;
  vec2 g=vec2(vQ.x/bay,up/fh),id=floor(g),f=(fract(g)-vec2(.5,0.))*vec2(bay,fh);float top=vS.w-.5;
  if(ww>0.&&up>0.&&(id.y+1.)*fh-.4<top+1.){float px=max(fwidth(vQ.x),fwidth(vQ.y));float fx=clamp(px,.012,.6);float hw=ww*.5,y=f.y-sh;float arch=st==5?.35*pow(abs(f.x)/hw,2.):0.;float win=bx(f.x,-hw,hw,fx)*bx(y,0.,wh-arch,fx),out_=bx(f.x,-hw-.12,hw+.12,fx)*bx(y,-.14,wh-arch+.14,fx);
   float mu=1.-smoothstep(.03,.03+fx,abs(f.x))*(st==1?smoothstep(.03,.03+fx,abs(fract(f.x/1.55+.5)-.5)*1.55):1.)*smoothstep(.025,.025+fx,abs(y-wh*.5));if(st==1||st==3)mu=1.-smoothstep(.03,.03+fx,abs(fract(f.x/1.55+.5)-.5)*1.55);
   float cov=ww*wh/(bay*fh),vis=1.-smoothstep(.35,1.1,px);float r=h21(id+floor(vS.z*97.));vec3 fr=st==0&&k==6?vec3(.62,.62,.59):st==5?vec3(.14,.09,.07):vec3(.20,.19,.18);
   vec3 gc=mix(vec3(.012,.017,.021),vec3(.10,.095,.08),step(.72,r)*step(wh*(.35+.4*h21(id+3.)),y));if(st==5&&r>.72){gc=vec3(.12,.09,.065)*(.7+.6*vn(vec2(vQ.x*.6,vQ.y*9.)));}
   vec3 wn=mix(gc,fr,mu*.9);float W=win*vis+cov*(1.-vis),O=out_*vis+cov*(1.-vis);c=mix(c,fr*1.05,(O-W)*vis);c*=1.-.3*bx(f.x,-hw,hw,fx*2.)*bx(y,-1.1,-.14,.25)*vis*vn(vec2(vQ.x*9.,1.));c=mix(c,wn,W);gGlass=(W*(1.-mu*.9*vis))*(st==5&&r>.72?0.:1.);gRough=mix(gRough,.06,gGlass);gMetal*=1.-W;gN*=1.-W;
   c*=1.-.45*win*vis*smoothstep(wh-arch-.22,wh-arch,y);}}
 else{c*=.86+.3*fbm(vW.xz*.22+vS.z*7.);if(k==5||k==4)c=mix(c,vec3(.17,.075,.04),smoothstep(.56,.8,fbm(vW.xz*.5+vS.z*13.))*(k==5?.42:.2));if(k==9)c*=.9+.2*vn(vQ*3.);}
 return c;}
mat3 cot(vec3 N,vec3 p,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 e=cross(b,N),f=cross(N,a),t=e*c.x+f*d.x,q=e*c.y+f*d.y;float i=inversesqrt(max(max(dot(t,t),dot(q,q)),1e-9));return mat3(t*i,q*i,N);}
`;
