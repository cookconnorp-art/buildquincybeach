/* Old photographs along the boardwalk, on two-sided boards. One side is for the walk toward the lift bridge, the other for the walk back.
   Pictures: Library of Congress (Historic American Engineering Record MI-2, Detroit Publishing Company) and the Michigan Tech Archives blog */
import * as T from './three.module.min.js';
const K='L. G. Koepel collection, Library of Congress.',J='Photo by Jet Lowe, July 1978. Library of Congress.',D='Detroit Publishing Company, Library of Congress.',M='Michigan Tech Archives.';
export const OUT=[
['houghtonview','About 1905','From across the water','The Quincy smelter seen from the Houghton side of the Portage. You are standing on that shoreline now.','Houghton County Historical Society collection, Library of Congress.'],
['works1898','About 1898','A brand new smelter','The cupola building is on the left and the first furnace building is on the right, about the year the smelter opened.',K],
['winter1900','About 1900','Winter on the Portage','The smelter in the snow, seen from Houghton across the frozen Portage.',K],
['hill1900','Early 1900s','Under Quincy Hill','The smelter sits at the bottom of Quincy Hill, where its copper was mined. This was taken from Houghton.',K],
['cakes','Early 1900s','Copper cakes','Big slabs of finished copper, called cakes, ready to be shipped from the Quincy smelter.',K],
['stacks1900','About 1900','Copper for shipment','Stacks of copper ingots wait by the railroad cars in Houghton.',D],
['loading','About 1905','Loading a steamer','Men wheel copper onto a steamer at the dock in Houghton.',D],
['ship1906','About 1906','A dock covered in copper','Copper lined up in Houghton, between the trains and the water.',D],
['mullen','About 1906','The Martin Mullen','The steamer Martin Mullen at a coal dock in Houghton.',D],
['towns1900','About 1900','Two towns on one waterway','Portage Lake, Hancock and Houghton, seen from the west.',D],
['above1910','About 1910','From the hilltop','Looking down at the smelter and across the Portage to Houghton.',K],
['shelden','About 1906','Shelden Street','Downtown Houghton, just across the water from here.',D],
['iceroad','1922','A road made of ice','Every winter there was a road across the ice from Houghton to Hancock. This was taken during the ice harvest.',M],
['sleigh','1925','By sleigh to Houghton','A man drives his horses along the ice road from Hancock to Houghton. The smelter and Quincy Hill are behind him. Photo by J. T. Reeder.',M],
['newbridge','1959','First train on the lift bridge','The Milwaukee Road railroad uses the new lift bridge for the first time. What is left of the old bridge can still be seen.',M],
['rangerdock','The park\'s boat','Ranger III in Houghton','The Isle Royale boat at its home dock on the Houghton side of the Portage.',M]];
export const BACK=[
['twobridges','1959','The old bridge and the new one','Seen from Hancock. The lift bridge took the place of a swing bridge built in the 1890s. John T. Reeder collection.',M],
['ranger1958','1958','Ranger III before its launch','Workers stand under the new Isle Royale boat. It has carried people from Houghton to the island ever since.',M],
['icewagon','Date unknown','Hauling ice','Blocks of ice cut from the lake kept food cold long before most homes had refrigerators.',M],
['across1978','1978','Seven years after it closed','The smelter from the Houghton side. The cupola building is on the left and the furnace building is in the middle.',J],
['slagdump','1978','View from the slag','The smelter seen from its own slag dump, with railroad tracks still in the ground.',J],
['westend','1978','The west end','From left to right: the cooper shop, the lumber shed, the cooper stockhouse and the machine shop.',J],
['eastend','1978','The east end','The dockside warehouse, the 1898 furnace building and the 1920 casting plant.',J],
['embank','1978','The way up to the mineral house','Trains climbed this bank to drop off copper-rich sand from the stamp mill.',J],
['briquette','1978','The briquetting plant','Built in 1906. The wooden trestle runs along the front.',J],
['southside','1978','Boiler building and cupola','The boiler building is from 1919 and the cupola building is from 1898.',J],
['furnace78','1978','The first furnace building','Built in 1898. Its roof line was changed later on.',J],
['carts','1978','Carts left in the yard','Two furnace buildings and the casting plant, with old carts still sitting out front.',J],
['castwheel','1978','The casting wheel','This machine turned while melted copper was poured into its molds. It is inside the 1920 casting building.',J],
['castfloor','1978','Inside the casting building','The casting machinery, just as it was left.',J],
['steam','1978','An 1898 steam engine','This Allis-Chalmers engine sits at the back of the cupola building.',J],
['compressor','1978','The air compressor','A steam-driven Rand Drill Company compressor in the 1906 pump house.',J]];
export function boards(w,life,avoid,inB){
 const d=life.deckLine,n=d.length,N=OUT.length,L=[],post=[],bad=(x,z,r)=>[0,1,2,3,4,5,6,7].some(i=>inB(x+Math.cos(i*.785)*2.2,z+Math.sin(i*.785)*2.2))||avoid.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2]+r)||life.solids.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2]+r);
 const spot=i=>{const p=d[i];return[p[0]+p[3]*2.75*p[6],p[1]-p[2]*2.75*p[6]]};
 for(let k=0;k<N;k++){const c=n-24-(n-44)*k/(N-1);let best=Math.round(c);for(let o=0;o<26;o++){const i=Math.round(c+(o%2?-1:1)*Math.ceil(o/2));if(i>8&&i<n-8&&!bad(...spot(i),1.3)){best=i;break}}post.push(best)}
 const dark=[],B=[],sol=[];
 post.forEach((i,k)=>{const p=d[i],[x,z]=spot(i),y=Math.max(p[5]+.05,w.height(x,z,1)),lx=-p[3]*p[6],lz=p[2]*p[6];/* toward the walk */
  {const q=[x,z,.55];sol.push(q);life.solids.push(q)}for(const e of[0,1]){const q=e?BACK[N-1-k]:OUT[k],s=e?-1:1;/* the outward walk goes down the line, so its boards face up the line */
   let fx=p[2]*s*.9+lx*.44,fz=p[3]*s*.9+lz*.44;const a=Math.atan2(fx,fz),j=Math.max(6,Math.min(n-7,i+s*7)),t=d[j];
   B.push({brd:1,f:q[0],k:q[1],h:q[2],p:q[3],img:[[q[0],q[4]]],sx:x+p[2]*s*.56+Math.sin(a)*.1,sz:z+p[3]*s*.56+Math.cos(a)*.1,x:t[0],z:t[1],a:Math.atan2(x-t[0],z-t[1]),ra:a,y,i,side:e});
   const c=Math.cos(a),n2=Math.sin(a),ox=x+p[2]*s*.56+n2*.02,oz=z+p[3]*s*.56+c*.02;dark.push(w.bx(2.1,1.72,.07,'#2a2521',ox,y+1.62,oz,a));for(const h of[-.98,.98])dark.push(w.bx(.09,2.9,.09,'#2a2521',ox+c*h-n2*.02,y+1.05,oz-n2*h-c*.02,a))}});
 const G=new T.Group,m=new T.Mesh(w.merge(dark),w.vcol({roughness:.8}));m.castShadow=m.receiveShadow=true;G.add(m);
 const g=new T.PlaneGeometry(2.02,1.64);
 for(const b of B){const c=document.createElement('canvas');b.make=()=>{b.make=null;c.width=768;c.height=624;const q=c.getContext('2d'),t=new T.CanvasTexture(c),draw=im=>{q.fillStyle='#1b2723';q.fillRect(0,0,768,624);if(im){const s=Math.max(768/im.width,500/im.height),up=im.height>im.width?.62:.5;q.save();q.beginPath();q.rect(0,0,768,500);q.clip();q.drawImage(im,384-im.width*s/2,(500-im.height*s)*up,im.width*s,im.height*s);q.restore()}q.fillStyle='#f0c98d';q.font='700 27px "Libre Franklin",sans-serif';q.fillText(b.k,26,545);q.fillStyle='#fff';q.font='800 43px "Libre Franklin",sans-serif';q.fillText(b.h,26,595,716);t.needsUpdate=true};
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;draw();const im=new Image;im.onload=()=>{draw(im);b.ready=1};im.src='hist/'+b.f+'.webp';b.m.material=new T.MeshStandardMaterial({map:t,roughness:1,envMapIntensity:.25,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3})};
  b.m=new T.Mesh(g,m.material);b.m.visible=false;b.m.position.set(b.sx,b.y+1.62,b.sz);b.m.rotation.y=b.ra;G.add(b.m)}
 let L2=B.slice();return{G,on:1,show(v){this.on=v;G.visible=!!v;for(const q of sol){const i=life.solids.indexOf(q);if(v&&i<0)life.solids.push(q);if(!v&&i>=0)life.solids.splice(i,1)}},B:[...B.filter(b=>!b.side),...B.filter(b=>b.side).reverse()],tick(x,z){if(!L2.length)return;/* make a few at a time, nearest first */L2.sort((a,b)=>Math.hypot(a.sx-x,a.sz-z)-Math.hypot(b.sx-x,b.sz-z));const b=L2.shift();b.make();b.m.visible=true}}}
