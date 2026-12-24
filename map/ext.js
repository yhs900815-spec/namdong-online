// 남동온라인 맵 확장 파일. 자동 맵 작업은 이 파일만 고친다 (게임 파일 index.html은 건드리지 않음).
// 좌표: 미터, x 동쪽+, z 남쪽+. y는 땅 기준 높이. rb(중심x,중심z,폭,깊이,아래y,위y,벽무늬,색,{r:지붕색,p:난간높이,reg:1})
window.MAPEXT={
 // 지도에 칠할 구역: [2=건물까지 완성(초록) | 1=일부만(노랑), 이름, [x,z, x,z, ...]]
 zones:[[1,'가정역',[60,-1704,335,-1704,335,-1598,60,-1598]],[1,'가정로 남쪽',[8,76,43,76,50,114,58,138,103,138,106,325,106,331,37,331,33,205,-6,205,4,112]]],
 // 새로 지은 자리에서 빼야 할 기존 건물: buildings.json의 "[6],[7]" 값
 skip:['2389,-18722','421,752','376,1764','81,1135','165,1966'],
 // 중앙 울타리를 트는 곳(가정로): [z, 반폭]
 fenceGap:[[210.5,4.2]],
 // 땅 높이 고치기: GH.h 는 10m 격자(값 = 높이*10). 가정역 앞 인도는 차도와 같은 높이 (로드뷰 2026-08)
 land(GH){
  const id=(i,j)=>j*GH.w+i,I=x=>Math.floor((x-GH.x0)/GH.g),J=z=>Math.floor((z-GH.z0)/GH.g);
  for(let i=I(55);i<=I(335);i++)for(const[r,z1,d]of[[-1675,-1685,-1],[-1625,-1615,1]]){const h=GH.h[id(i,J(r))];[1,1,1,.75,.45,.2].forEach((k,n)=>{const q=id(i,J(z1+d*n*10));GH.h[q]=Math.round(GH.h[q]+(h-GH.h[q])*k)})}},
 // 가로수·차·전봇대 등: S.trees [x*10,z*10,...], S.cars/lamps/poles/hedge [x*10,z*10,각도,...]
 street(S){
  // 가정역: 인도와 공사 구간의 풀·생울타리, 역 구조물 자리의 나무를 뺌 (중앙 풀밭에는 나무가 없음)
  {const cut=(k,n,f)=>{const a=S[k],o=[];for(let i=0;i<a.length;i+=n)if(!f(a[i]/10,a[i+1]/10))for(let j=0;j<n;j++)o.push(a[i+j]);S[k]=o},
    side=(x,z)=>x>58&&x<336&&(z>-1704&&z<-1683||z>-1621.5&&z<-1597),med=(x,z)=>x>158&&x<306&&z>-1668&&z<-1638;
   cut('weed',2,(x,z)=>side(x,z)||x>58&&x<336&&(z>-1690&&z<-1676||z>-1628&&z<-1619));cut('hedge',3,(x,z)=>med(x,z)||side(x,z)&&(x>141||z>-1650&&x>99&&x<130));cut('trees',2,(x,z)=>med(x,z)||side(x,z)&&(x>206&&x<294||x>155&&x<171||x>111.5&&x<131||x>104&&x<111&&z>-1650||x>143&&x<160));cut('cars',3,(x,z)=>x>168&&x<212&&z>-1671.5&&z<-1660||x>106&&x<160&&z>-1641&&z<-1631||x>143&&x<163)}
  // 가정로 남쪽 가로수: 항공사진 자리
  const a=S.trees,o=[];for(let i=0;i<a.length;i+=2){const x=a[i]/10,z=a[i+1]/10;if(!(x>55&&x<82&&z>=134&&z<376))o.push(a[i],a[i+1])}
  for(const[s,l]of[[-1,[139.6,147.6,155.6,163.6,171.6,179.6,187.6,206,228,239,260,283,298,306,314.5,322.7,332,351,358.5,365]],[1,[135.5,151,167.7,183.6,192,209,222,333,344,351.3,358.7,366]]])for(const z of l)o.push(Math.round((64.3+.0195*z+s*8.7)*10),Math.round(z*10));S.trees=o;
  for(const[x,z,r]of[[45.3,115,4],[31,124,184],[38.2,125,4],[21.5,151,94],[22,158,94],[25,156,94],[26.3,183,4],[31.5,183,4]])S.cars.push(Math.round(x*10),Math.round(z*10),r)},
 // 신호등 불빛: 시계(Date.now)로 바뀌어서 모두에게 같은 신호가 보임. 한 바퀴 sum(초)
 SIG:[],
 tick(now){for(const g of this.SIG){const t=(now/1000+g.off)%g.cy,v=t<g.g?2:t<g.g+3?1:0,w=t>g.g+4&&t<g.cy-2,b=w&&t>g.cy-9&&(now/500|0)%2,k=v*4+(w?b?1:2:0);if(k===g.k)continue;g.k=k;const m=g.m;m.r.color.set(v===0?'#ff3b2a':'#3a1410');m.y.color.set(v===1?'#ffc21e':'#3a2d0c');m.g.color.set(v===2?'#2bf08a':'#0d3324');m.p.color.set(w?'#3a1410':'#ff3b2a');m.w.color.set(w&&!b?'#2bf08a':'#0d3324')}},
 build(A){const{T,V,SD,L,add,mat,box,cyl,sph,put,reg,HT,sg,win,row,shopf,aw,rib,pot,R,rr,pick,FJ,KA,rb,blk,sc,by}=A,SIG=this.SIG;
  // 신호등 만들기: const J=sig(차량 초록 초, 한 바퀴 초, 어긋남) → J.pole(기둥) J.arm(팔) J.car(차량 신호) J.ped(보행 신호) → J.end()
  // 방향 a: 등이 바라보는 쪽 (0=남, π/2=동, π=북, -π/2=서). 높이는 땅 기준
  const sig=(gr=30,cy=52,off=0)=>{const q={r:[],y:[],g:[],p:[],w:[]},D='#23282a',P='#7b8482',at=(x,z,a,u,f)=>[x+Math.cos(a)*u+Math.sin(a)*f,z-Math.sin(a)*u+Math.cos(a)*f],lens=(k,x,y,z,a,r)=>q[k].push(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),a),V(r,r,1)));
   return{pole(x,z,h,c=P){const g=HT(x,z);cyl(x,g+h/2,z,.24,h,.24,c);cyl(x,g+.3,z,.4,.6,.4,'#8d9492');reg(x-.15,x+.15,z-.15,z+.15,[x-.15,z+.15,x+.15,z+.15,x+.15,z-.15,x-.15,z-.15],0)},
    arm(x,z,x1,z1,h,c=P){const g=HT(x,z);put('box',(x+x1)/2,g+h,(z+z1)/2,Math.hypot(x1-x,z1-z),.13,.13,c,null,0,Math.atan2(z-z1,x1-x),0)},
    car(x,z,h,a,g0){const g=(g0??HT(x,z))+h;put('box',x,g,z,1.5,.46,.2,D,null,0,a,0);['r','y','x','g'].forEach((k,i)=>{const[X,Z]=at(x,z,a,(i-1.5)*.35,.115),[U,W]=at(x,z,a,(i-1.5)*.35,.2);if(k!=='x')lens(k,X,g,Z,a,.145);else put('cyl',X,g,Z,.27,.02,.27,'#0d2a20',null,Math.PI/2,0,a);put('box',U,g+.17,W,.31,.03,.2,D,null,0,a,0)})},
    ped(x,z,a,h=2.9){const g=HT(x,z)+h,[X,Z]=at(x,z,a,0,.24);put('box',X,g,Z,.4,.82,.2,D,null,0,a,0);[['p',.2],['w',-.2]].forEach(([k,y])=>{const[u,v]=at(x,z,a,0,.345);lens(k,u,g+y,v,a,.15)})},
    end(){const m={},C=new T.CircleGeometry(1,14);for(const k in q){m[k]=new T.MeshBasicMaterial({color:'#222',fog:true,toneMapped:false});if(!q[k].length)continue;const o=new T.InstancedMesh(C,m[k],q[k].length);q[k].forEach((M,i)=>o.setMatrixAt(i,M));o.frustumCulled=false;o.userData.t=1;sc.add(o)}SIG.push({g:gr,cy,off,m,k:-1})}}};
  // ===== 가정역 (봉오대로): 로드뷰 2026-08 (자리는 사진 각도로 계산). 4번은 유리 난간만 보여서 자리가 조금 불확실 =====
  {const gl=(c,o)=>new T.MeshLambertMaterial({color:c,transparent:true,opacity:o,side:2,depthWrite:false}),G1=gl('#2f9a86',.42),G2=gl('#a9d3c9',.34),W='#f3f5f4',ST='#9ba1a3',BB=new T.BoxGeometry(1,1,1),gb=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(BB,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.userData.t=1;sc.add(o)},
    // 땅을 따라 까는 바닥, 난간처럼 길게 이어지는 것 (동서 방향)
    run=(x0,x1,z,d,y,h,c,st=5)=>{for(let x=x0;x<x1-.01;x+=st){const e=Math.min(x1,x+st),a=HT(x,z),b=HT(e,z);put('box',(x+e)/2,(a+b)/2+y,z,Math.hypot(e-x,b-a)+.03,h,d,c,null,0,0,Math.atan2(b-a,e-x))}};
   by(0);
   // 인도: 다리 서쪽은 밝은 블록 포장, 동쪽은 공사 중인 흙바닥 (경계석은 새것)
   for(const[z0,s]of[[-1683.6,-1],[-1620.4,1]]){const zc=w=>z0+s*w;for(const[x0,x1,c]of[[60,212,'#cfcac0'],[212,335,'#c9ab7c']])for(const w of[2.6,7.6,12.6,17])run(x0,x1,zc(w),w===17?3.9:5.02,.01,.05,c);run(60,335,z0,.32,.06,.24,'#d3d4d1');run(60,212,zc(3.4),.6,.045,.05,'#d9b64a');
    // 인도 뒤 흰 울타리
    run(60,335,zc(19.3),.09,1.75,.09,W);run(60,335,zc(19.3),.07,1.05,.07,W);for(let x=60;x<=335;x+=3)box(x,HT(x,zc(19.3))+.9,zc(19.3),.13,1.9,.13,W)}
   // 차도 자료의 빈 틈을 아스팔트로 메움
   for(const[x0,x1,z,d]of[[60,335,-1683.4,1.9],[60,66,-1681,2.8],[256,275,-1681.1,5.4],[60,335,-1620.6,2.2],[120,140,-1624.2,6.6]])run(x0,x1,z<-1650?z+d/2-(z>-1682?.6:0):z-d/2+(z<-1621?2.6:0),d,-.017,.05,'#6e6d6a');
   // 공사 구간의 빨강·하양 플라스틱 방호벽
   for(const[z,x0,x1]of[[-1682.2,238,296],[-1621.9,226,292]])for(let i=0,x=x0;x<x1;x+=2.05,i++){const y=HT(x,z),c=(i>>1)%2?'#d8443a':'#eceae6';box(x,y+.3,z,1.98,.6,.5,c);box(x,y+.75,z,1.9,.35,.26,c);cyl(x,y+1,z,.1,.16,.1,'#c8281e')}
   // 파란 가설 울타리 (8번 출구 뒤)
   run(228,262,-1697,.08,.75,1.1,'#2c62b8',4);
   // 중앙 빗금 차로의 빨간 시선유도봉
   for(let x=214;x<=278;x+=2)box(x,HT(x,-1665.6)+.4,-1665.6,.1,.8,.1,'#d8382c'),box(x,HT(x,-1665.6)+.62,-1665.6,.115,.14,.115,'#f4f4f0');
   // 1·2번 출구: 흰 기둥과 흰 지붕. 서쪽이 낮고 동쪽으로 올라가 평평해짐
   const can=(x0,z0,z1,no)=>{const x1=x0+20,xm=x0+8,g=HT((x0+x1)/2,(z0+z1)/2),zc=(z0+z1)/2,d=z1-z0;for(const z of[z0,z1]){box((x0+x1)/2,g+.2,z,20,1.5,.3,'#dcdedd');box((x0+x1)/2,g+.97,z,20.1,.07,.42,'#eef0ef');for(let i=1;i<15;i++)box(x0+i*1.37,g+.45,z,.03,.98,.32,'#c3c6c5')}box(x0,g+.2,zc,.3,1.5,d,'#dcdedd');box((x0+x1)/2-1,g+.03,zc,17.6,.08,d-.4,'#1a1e20');for(let i=0;i<8;i++)box(x1-.4-i*.42,g+.05-i*.002,zc,.4,.12+(7-i)*.012,d-.5,i%2?'#8f908c':'#a7a8a3');
     const ry=x=>x<xm?2.05+(x-x0)/(xm-x0)*1.25:3.3;for(let x=x0+.5;x<x1;x+=1.37)for(const z of[z0,z1]){const h=ry(x)-1;box(x,g+1+h/2,z,.15,h,.15,W)}
     const L1=Math.hypot(xm-x0+.8,1.25),t=Math.atan2(1.25,xm-x0+.8);put('box',(x0-.8+xm)/2,g+2.05+.62+.2,zc,L1,.5,d+1.1,W,null,0,0,t);box((xm+x1+.6)/2,g+3.5,zc,x1+.6-xm,.5,d+1.1,W);
     by(g);const M=L(x1+.62,zc,Math.PI/2);sg(M,'가정역',-.3,3.27,2.2,.42,'#23262b','#f3f3ee',{z:.02,d:.04});sg(M,String(no),1.35,3.27,.5,.42,'#ed8b00','#fff',{z:.02,d:.04});by(0);reg(x0,x1-1.2,z0-.2,z1+.2,[x0,z1+.2,x1-1.2,z1+.2,x1-1.2,z0-.2,x0,z0-.2],0)};
   can(268,-1690.2,-1685.4,1);can(267.5,-1618.4,-1613.6,2);
   // 8·3번 출구: 지붕 없는 계단, 유리 난간
   const wel=(x0,x1,z0,z1)=>{const g=HT((x0+x1)/2,(z0+z1)/2),zc=(z0+z1)/2,xc=(x0+x1)/2,l=x1-x0;for(const z of[z0,z1]){box(xc,g+.1,z,l,.9,.32,'#c9c6bd');gb(xc,g+1.12,z,l,1,.05,G2);box(xc,g+1.66,z,l,.06,.09,ST);for(let x=x0;x<=x1+.01;x+=l/7)box(x,g+1.1,z,.09,1.15,.11,ST)}box(x0,g+.1,zc,.32,.9,z1-z0,'#c9c6bd');gb(x0,g+1.12,zc,.05,1,z1-z0,G2);box(x0,g+1.66,zc,.09,.06,z1-z0,ST);box(xc-.8,g+.03,zc,l-1.8,.08,z1-z0-.4,'#1a1e20');for(let i=0;i<6;i++)box(x1-.3-i*.42,g+.05,zc,.4,.1,z1-z0-.5,i%2?'#8f908c':'#a7a8a3');reg(x0-.2,x1-1.4,z0-.2,z1+.2,[x0-.2,z1+.2,x1-1.4,z1+.2,x1-1.4,z0-.2,x0-.2,z0-.2],0)};
   wel(229,240.5,-1690,-1686);wel(231,242,-1618.6,-1614.6);
   // 7·3번 엘리베이터 건물: 회색 판넬과 짙은 유리 띠
   const hs=(x0,x1,z0,z1,H,c,f)=>{const g=HT((x0+x1)/2,(z0+z1)/2),xc=(x0+x1)/2,zc=(z0+z1)/2,w=x1-x0,d=z1-z0;box(xc,g+H/2-.3,zc,w,H+.6,d,c);for(const[a,b]of[[.95,H*.46],[H*.66,H*.95]]){box(xc,g+(a+b)/2,zc,w+.06,b-a,d+.06,'#31504d');for(let x=x0+w/6;x<x1-.1;x+=w/6)box(x,g+(a+b)/2,zc,.07,b-a,d+.12,'#aab3b2');for(let z=z0+d/4;z<z1-.1;z+=d/4)box(xc,g+(a+b)/2,z,w+.12,b-a,.07,'#aab3b2')}box(xc,g+H+.06,zc,w+.3,.16,d+.3,'#c4c9c8');for(const X of[x0,x1])for(const Z of[z0,z1])box(X,g+H/2,Z,.32,H,.32,c);
     box(xc,g+H*.535,zc,w+.1,.34,d+.1,'#3b3a48');by(g);const[mx,mz,r]=f>0?[x1+.06,zc,Math.PI/2]:[x0-.06,zc,-Math.PI/2],M=L(mx,mz,r);box(0,1.2,.06,1.7,2.4,.08,'#22302f',M);box(0,1.2,.11,.06,2.4,.06,'#c9cfce',M);sg(M,'가정역',0,H*.535,2,.32,'#3b3a48','#fff',{z:.08,d:.03});const N=L(xc,zc<-1650?z1+.06:z0-.06,zc<-1650?0:Math.PI);sg(N,'가정역',-w*.18,H*.535,2,.32,'#3b3a48','#fff',{z:.06,d:.03});by(0);reg(x0,x1,z0,z1,[x0,z1,x1,z1,x1,z0,x0,z0],0)};
   hs(159.5,166.6,-1690.4,-1685.6,5.9,'#cfcbbf',1);hs(249.6,256.4,-1616,-1610.4,6.7,'#a9adab',-1);
   for(let i=0;i<9;i++)box(167.6+i*.9,HT(168,-1685.4)+.5,-1685.2,.05,1,.05,ST);box(171.2,HT(171,-1685.4)+1,-1685.2,7.3,.06,.06,ST);box(171.2,HT(171,-1685.4)+.5,-1685.2,7.3,.05,.05,ST);
   // 아치교 엘리베이터 탑: 초록 유리와 흰 틀
   const dy=Math.max(HT(203,-1690),HT(212,-1610))+6.2,tw=(x,z,top)=>{const g=HT(x,z),h=top-g,y=g+h/2,s=4.2;gb(x,y,z,s-.1,h,s-.1,G1);box(x,y,z,1.7,h-.4,1.7,'#3c5a55');for(const a of[-1,1])for(const b of[-1,1])box(x+a*s/2,y,z+b*s/2,.16,h,.16,'#dfe8e4');for(let k=g+.1;k<=top;k+=1.45){for(const a of[-1,1]){box(x+a*s/2,k,z,.08,.08,s,'#cfe0da');box(x,k,z+a*s/2,s,.08,.08,'#cfe0da')}}box(x,top+.1,z,s+.5,.22,s+.5,'#c9d4d0');reg(x-s/2,x+s/2,z-s/2,z+s/2,[x-s/2,z+s/2,x+s/2,z+s/2,x+s/2,z-s/2,x-s/2,z-s/2],0)};
   tw(216,-1650.5,dy+5);tw(204,-1700.5,dy+4.6);tw(225.5,-1601.5,dy+4.6);
   box(210.2,dy-.15,-1650.5,8,.3,2.6,'#c3c8c6');box(200.4,dy-.15,-1700.5,4,.3,2.6,'#c3c8c6');box(222.2,dy-.15,-1602.5,4,.3,2.6,'#c3c8c6');
   // 다리에서 북쪽 인도로 내려오는 계단
   {const x0=199.8,x1=212.6,z=-1688.2,g=HT(x1,z),n=30;for(let i=0;i<n;i++){const u=(i+.5)/n;box(x0+(x1-x0)*u,dy-.1-(dy-g)*u,z,(x1-x0)/n+.06,.22,2.2,i%2?'#d5d9d7':'#c6cbc9')}const l=Math.hypot(x1-x0,dy-g),t=-Math.atan2(dy-g,x1-x0);for(const s of[-1,1]){for(const h of[.55,1.1])put('box',(x0+x1)/2,(dy+g)/2+h,z+s*1.12,l,.06,.06,W,null,0,0,t);put('box',(x0+x1)/2,(dy+g)/2-.28,z+s*1.1,l,.4,.12,W,null,0,0,t)}box(203.5,(dy+g)/2-1.6,z,.35,dy-g-2.2,.35,'#d5d9d7')}
   // 중앙 버스정류장: 은빛 틀, 초록 유리에 나뭇가지 무늬, 군데군데 광고판. b=유리벽이 있는 쪽(차도 쪽)
   const she=(x0,x1,z,b)=>{const n=Math.round((x1-x0)/4.75),w=(x1-x0)/n,F='#d3d8da';for(let i=0;i<n;i++){const x=x0+(i+.5)*w,g=HT(x,z),zw=z+b*1.4;box(x,g+.17,z,w+.04,.36,3.6,'#bdbbb4');box(x,g+3.02,z+b*.1,w+.04,.24,3.5,F);box(x,g+2.86,z+b*.1,w+.04,.1,3.3,'#4a5355');box(x,g+.45,zw,w+.02,.22,.16,F);
      if(i%3===1){box(x-w/2+.75,g+1.65,zw,1.5,2.5,.2,'#e6e9ea');box(x-w/2+.75,g+1.7,zw+b*.11,1.15,1.95,.03,pick(['#e8c35a','#3f7fb8','#c9524a','#5fa57c']));box(x-w/2+.75,g+2.2,zw+b*.13,.8,.22,.02,'#fff');box(x-w/2+.75,g+1.2,zw+b*.13,.8,.5,.02,'#ffffff')}
      const a=i%3===1?1.5:0,W0=w-a,X=x-w/2+a+W0/2;gb(X,g+1.68,zw,W0,2.3,.05,G1);for(const[u,t]of[[-.34,.5],[-.12,-.62],[.12,.55],[.36,-.45]])put('box',X+u*W0,g+1.68,zw+b*.04,.07,2.3/Math.cos(t),.05,'#1f5a48',null,0,0,t);
      box(x-w/2+.06,g+1.6,zw,.14,2.7,.18,F);box(x-w/2+.06,g+1.6,z-b*1.3,.1,2.6,.1,F);box(x,g+.72,z+b*.8,2,.08,.42,'#8a6a48');for(const s of[-.8,.8])box(x+s,g+.53,z+b*.8,.08,.36,.36,'#6a7072')}
     const g=HT(x0,z);box(x0+.05,g+1.6,z+b*1.4,.18,2.7,.2,F);box(x1-.05,HT(x1,z)+1.6,z+b*1.4,.18,2.7,.2,F);for(const[X,r]of[[x0-.03,-Math.PI/2],[x1+.03,Math.PI/2]]){by(HT(X,z));sg(L(X,z,r),'가정역',0,3.02,1.7,.24,'#22509a','#fff',{z:.03,d:.04})}by(0);const q=z+b*1.4;reg(x0,x1,q-.2,q+.2,[x0,q+.2,x1,q+.2,x1,q-.2,x0,q-.2],0)};
   she(171,209,-1663.4,-1);she(110.5,146,-1635.7,1);
   // 5·6번 출구: 베이지 판과 유리가 번갈아 있는 둥근 터널. 서쪽 입구가 높고 동쪽 끝이 땅으로 내려감
   const tube=(x0,x1,zc,no)=>{const g=HT((x0+x1)/2,zc),l=x1-x0,H=u=>.25+3.95*Math.pow(Math.max(0,1-Math.pow(u,2.1)),.62),B=u=>1.35+1.05*Math.sqrt(Math.max(0,1-u*u*u)),n=12,N=32,P={c:[],g:[]},pt=(u,k)=>{const t=Math.PI*k/n,e=.8;return[x0+u*l-(1-u)*Math.sin(t)*.9,g+H(u)*Math.pow(Math.sin(t),e),zc-Math.cos(t)*B(u)]};
     for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,o=(i>>2)%2?P.g:P.c;for(let k=0;k<n;k++){const p=pt(a,k),q=pt(b,k),r=pt(b,k+1),s=pt(a,k+1);o.push(...p,...q,...r,...p,...r,...s)}}
     for(const k in P){const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(P[k],3));G.computeVertexNormals();const o=new T.Mesh(G,k==='c'?new T.MeshLambertMaterial({color:'#e2dccd',side:2}):gl('#7fa3a8',.55));o.castShadow=k==='c';o.receiveShadow=true;o.userData.t=1;sc.add(o)}
     // 판 이음매와 뼈대
     for(let i=0;i<=8;i++)for(let k=0;k<n;k++){const p=pt(i/8,k),q=pt(i/8,k+1),d=Math.hypot(q[1]-p[1],q[2]-p[2],q[0]-p[0]);const M=new T.Matrix4().lookAt(V(...p),V(...q),V(1,0,0));M.setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);put('box',0,0,0,i?.09:.34,i?.09:.3,d+.05,i?'#5d6463':'#d9d3c4',M)}
     for(const k of[3,6,9])for(let i=0;i<16;i++){const p=pt(i/16,k),q=pt((i+1)/16,k),d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),M=new T.Matrix4().lookAt(V(...p),V(...q),V(0,1,0));M.setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);put('box',0,0,0,.05,.05,d,'#8b9190',M)}
     box((x0+x1)/2+1.6,g+.03,zc,l-3.4,.07,3.6,'#171b1d');for(let i=0;i<8;i++)box(x0+.6+i*.42,g+.06-i*.002,zc,.4,.12+(7-i)*.012,3.9,i%2?'#8f908c':'#a7a8a3');box(x0+4.6,g+1.2,zc,.1,2.4,3.4,'#20272a');
     // 입구 앞 난간
     for(const s of[-1,1]){const z=zc+s*2.1;box(x0-2.2,g+.25,z,4.2,.5,.22,'#c9c6bd');box(x0-2.2,g+1.15,z,4.2,.06,.08,ST);box(x0-2.2,g+.8,z,4.2,.04,.05,ST);for(let i=0;i<5;i++)box(x0-4.2+i,g+.75,z,.06,.85,.06,ST);reg(x0-4.3,x0,z-.12,z+.12,[x0-4.3,z+.12,x0,z+.12,x0,z-.12,x0-4.3,z-.12],0)}
     by(g);sg(L(x0-1,zc,-Math.PI/2),'가정역 '+no,0,3.35,1.9,.42,'#23262b','#f3f3ee',{z:.1,d:.06});by(0);reg(x0+2.4,x1,zc-2.3,zc+2.3,[x0+2.4,zc+2.3,x1,zc+2.3,x1,zc-2.3,x0+2.4,zc-2.3],0)};
   tube(111.5,129,-1688,6);tube(108.5,127,-1615.9,5);
   {const x=106.6,z=-1685,g=HT(x,z);box(x,g+1.6,z,.42,3.2,.28,'#6f7577');box(x,g+3.4,z,.5,.42,.34,'#ed8b00');by(g);for(const a of[-1,1]){const M=L(x+a*.22,z,a*Math.PI/2);sg(M,'6',0,3.4,.3,.36,'#ed8b00','#fff',{z:.04,d:.02});sg(M,'가',0,2.8,.24,.3,'#3b3f42','#fff',{z:.02,d:.02});sg(M,'정',0,2.45,.24,.3,'#3b3f42','#fff',{z:.02,d:.02})}by(0)}
   // 4번 출구: 유리 난간 계단 (동쪽으로 열림)
   wel(166,177,-1612.4,-1608.4);
   // 6번 출구 옆 자전거 거치대
   for(const[x0,x1]of[[86,96],[98,108]]){const z=-1694,g=HT((x0+x1)/2,z);for(let x=x0;x<=x1;x+=(x1-x0)/3)box(x,g+1.1,z-.9,.09,2.2,.09,'#4b3a32');put('box',(x0+x1)/2,g+2.2,z-.1,x1-x0+.4,.07,2.1,x0<90?'#5fae92':'#5a4138',null,.1,0,0);
     for(let x=x0+.3;x<x1;x+=.55){const c=pick(['#d8342c','#1f1f22','#2f62b0','#e6c21f','#e8e8e6','#4a8a52']),h=HT(x,z);for(const s of[-.52,.52])put('cyl',x,h+.36,z+s,.64,.035,.64,'#26282a',null,0,0,Math.PI/2);put('box',x,h+.62,z,.05,.05,.75,c);put('box',x,h+.48,z+.22,.05,.05,.6,c,null,.7,0,0);put('box',x,h+.5,z-.2,.05,.5,.05,c,null,-.3,0,0);box(x,h+.95,z-.42,.46,.04,.04,'#202224');box(x,h+.86,z+.3,.12,.06,.24,'#202224')}reg(x0,x1,z-1,z+1,[x0,z+1,x1,z+1,x1,z-1,x0,z-1],0)}
   // 횡단보도와 빨간 정지 띠, 가운데 보행 광장
   for(const[a,b]of[[-1682.8,-1662.4],[-1639.6,-1621.2]]){for(let z=a;z<b;z+=1.05)box(148.9,HT(148.9,z)+.035,z,6.4,.025,.55,'#eeeee9');box(154.6,HT(154.6,(a+b)/2)+.03,(a+b)/2,1.5,.02,b-a,'#a8463c')}
   for(const z of[-1659.4,-1655,-1650.6,-1646.2,-1642])run(141,159,z,4.45,.05,.12,'#c7ab98',3);
   // 그늘막 (초록 파라솔)
   for(const[x,z]of[[153.5,-1650],[140.5,-1689]]){const g=HT(x,z);cyl(x,g+1.5,z,.1,3,.1,'#5a5f60');for(let i=0;i<5;i++)cyl(x,g+2.75+i*.13,z,4.4-i*1,.14,4.4-i*1,i%2?'#2c6a50':'#317458')}
   // 횡단보도 앞 난간
   for(const[x0,x1,z]of[[137,144,-1669],[153.4,157.4,-1634.4]]){for(const y of[.45,1.02])run(x0,x1,z,.06,y,.06,'#8d9496',2);for(let x=x0;x<=x1+.01;x+=1)box(x,HT(x,z)+.52,z,.07,1.04,.07,'#8d9496');reg(x0,x1,z-.1,z+.1,[x0,z+.1,x1,z+.1,x1,z-.1,x0,z-.1],0)}
   for(let x=126;x<137;x+=2)box(x,HT(x,-1669)+.4,-1669,.1,.8,.1,'#d8382c'),box(x,HT(x,-1669)+.62,-1669,.115,.14,.115,'#f4f4f0');
   // 신호등: 기둥·팔·등 자리는 로드뷰 두 곳에서 잰 값
   {const J=sig(32,54),E=Math.PI/2,g1=HT(147,-1684.6),g2=HT(145.4,-1660.6),g3=HT(158,-1618);
    J.pole(147,-1684.6,7.8);J.arm(147,-1684.6,147,-1673.2,6);J.car(147.05,-1677.6,6,E,g1);J.car(147.05,-1674,6,E,g1);J.ped(147,-1684.6,0);
    J.pole(145.4,-1660.6,7.2);J.arm(145.4,-1660.6,145.4,-1665.4,6);J.car(145.45,-1664.6,6,E,g2);J.ped(145.4,-1660.6,Math.PI);
    J.pole(158,-1618,7);J.arm(158,-1618,158,-1627.8,5.6);J.car(157.95,-1627,5.6,-E,g3);J.car(157.95,-1623.4,5.6,-E,g3);
    J.pole(152.9,-1618.8,3.6);J.ped(152.9,-1618.8,Math.PI);J.pole(153.2,-1640.6,6);J.ped(153.2,-1640.6,0);J.end()}
   // 서북쪽 모퉁이 파란 유리 상가 (11층). 서쪽 폭은 확인 못 해서 어림
   {const x0=-14,x1=26,z0=-1776,z1=-1691,g=HT(24,-1700);by(g);const b=blk(x0,x1,z0,z1,-6,57,'glass','#2466a8',{r:'#a9b2b6',p:.8,pc:'#d9dee0'});for(const k of['E','S'])for(let i=1;i<=11;i++){const w=b[k].w,e=k==='E',l=e?w*.64:w;box(e?w/2-l/2:0,i*5.05,.16,l,1.15,.24,'#eef1f2',b[k]);box(0,i*5.05-2.4,.1,w,.12,.14,'#7fa9cf',b[k])}
    const NM=[['눈밝은 안경 · 보청기','#f4f5f6','#2a5fb0',14],['스터디 독학학원','#f2dc2a','#1c1c1c',9],['바른 사주 카페','#e0569a','#fff',11],['튼튼 정형외과','#3f9a5a','#fff',10],['우리들 소아과','#f2f4f5','#e0702a',8],['하늘 이비인후과','#2d3d8a','#fff',10],['24시 스마트 스터디','#ffd91f','#c8281e',12],['온누리 한의원','#7a4a2a','#fff',9],['미소 치과','#e9f3f8','#1f7ab0',8],['영어 · 수학 학원','#f7f7f2','#c8281e',10],['필라테스','#e7c9d6','#5a2a48',7],['생생 약국','#2f9a4a','#fff',8]];
    NM.forEach(([t,c,f,w],i)=>{const u=-38+(i*23.7)%74,y=[54.4,49,43.8,38.8,33.6,28.6,23.6,18.4,13.4,44,28.4,7.6][i];sg(b.E,t,Math.max(-41+w/2,Math.min(41-w/2,u)),y,w,1.7,c,f,{z:.32,d:.16})});
    [['로드 학원','#f3f4f4','#2a3a8a',52],['밝은 의원','#f0d22a','#1c1c1c',44],['수학 전문','#3fa0c8','#fff',36],['이비인후과','#eceff0','#24356a',20]].forEach(([t,c,f,y],i)=>sg(b.S,t,-10+i*6.4,y,8.4,2.2,c,f,{z:.32,d:.16}));by(0);reg(x0,x1,z0,z1,[x0,z1,x1,z1,x1,z0,x0,z0],0)}
   // 도로 표지판
   {const x=216,z=-1684.6,g=HT(x,z);cyl(x,g+3.6,z,.36,7.4,.36,'#aeb4b6');for(const h of[5,6.6])box(x,g+h,z+1.6,.12,.12,3.2,'#aeb4b6');by(g);const M=L(x+.1,z+3.4,Math.PI/2);sg(M,'',0,5.8,4.6,2.7,'#1f5cb8','#fff',{z:.05,d:.08});sg(M,'청라국제도시',-1.05,6.75,2,.42,'#1d7a4a','#fff',{z:.12,d:.03});sg(M,'가정로',1.1,5.55,1.9,.7,'#1f5cb8','#fff',{z:.12,d:.03});box(-1.1,5.5,.12,.16,1.7,.03,'#fff',M);box(-.55,5.55,.12,1,.16,.03,'#fff',M);sg(M,'150m',-.6,4.8,.9,.36,'#1f5cb8','#fff',{z:.12,d:.03});by(0)}
   // 북쪽 파란 유리 청사(노란 조각)와 짙은 저층동
   {const g=HT(292,-1838);by(g);const b=blk(270,314,-1872,-1840,-3,57,'glass','#2f8fc0',{r:'#7f98a5',p:.4,pc:'#9fc0d0'});for(const k of['S','E','W','N'])for(let i=1;i<14;i++)box(0,i*4.07,.12,b[k].w,.5,.16,'#7cc0dc',b[k]);for(let i=0;i<7;i++)box(-13.2+(i*.02),55.6-i*2.2,.3,6.2-i*.86,2.25,.14,'#f0b232',b.S);
    const c=blk(239,270,-1880,-1846,-3,15.5,'glass','#27384c',{r:'#6d7a82',p:.3,pc:'#3a4a5c'});for(let i=0;i<14;i++)put('box',-14.4+i*2.2,8+Math.sin(i*1.7)*2,.12,.22,11,.12,i%3?'#4f8fa8':'#6cc0c8',c.S,0,0,.22*(i%2?1:-1));by(0);for(const q of[[270,314,-1872,-1840],[239,270,-1880,-1846]])reg(...q,[q[0],q[3],q[1],q[3],q[1],q[2],q[0],q[2]],0)}
  }
  // ===== 가정로 남쪽 차고지: 항공사진으로 자리와 지붕만 확인 (벽과 높이는 임시) =====
  {const B='#4f86b4',o={r:B,p:.12,pc:'#8fa3b0',reg:1};
   rb(12.6,94,11,35.9,-1,4.6,'rib','#c9cdcc',o);const a=rb(12.5,150.6,12.7,72.8,-1,4.8,'rib','#c9cdcc',o);rb(28.9,193.5,26.8,8.6,-1,4.2,'rib','#c9cdcc',o);
   for(const m of[a.E])for(let i=0;i<9;i++)box(-32+i*8,2,.05,6.6,3.6,.08,'#8d979c',m);
   rb(38.1,143.2,9.9,15.8,-1,4.4,'panel','#dfe1df',{r:'#3b4348',p:.3,pc:'#3b4348',reg:1});
   by(HT(38.8,165)+.03);const m=L(38.8,164.8,KA);for(let i=0;i<4;i++){const z=-10.2+i*6.8;box(0,4.3,z,6.3,.16,6.1,'#4f8fd0',m);for(const u of[-2.7,2.7])box(u,2.1,z,.18,4.3,.18,'#c9ccca',m)}
   const c=L(52.3,163.8,KA);box(0,2,0,2.45,2.7,11.4,'#f0f1ef',c);box(0,.75,0,2.3,.5,10.8,'#33383b',c);for(const z of[-4,3.2])for(const u of[-1.1,1.1]){const p=V(u,.5,z).applyMatrix4(c);put('cyl',p.x,p.y-by(),p.z,1,.3,1,'#1d1f21',null,0,0,Math.PI/2)}reg(51,53.6,158,169.6,[51,158,53.4,158,53.6,169.6,51.2,169.6],0);for(let i=0;i<13;i++){const x=68.4-6.3+i*1.05;by(HT(x,210.5));box(x,.055,210.5,.52,.02,3.6,'#eceae4',L(0,0,0))}}
 }};
