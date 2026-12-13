/* lessons/helpers-m3.js — 第三次段考公民、數學圖解教材共用的卡片組版與畫圖小工具（由 src/*.js require）。 */
"use strict";

/* 卡片：quiz = [題目, 正解代號, [[代號, 文字, 錯因]...]]；ctrl = [鍵, 標籤, 最小, 最大, 間距] */
function card(id, title, page, say, formula, ctrl, space, trap, quiz, tags) {
  return {
    id, title, page, tags: tags || ["src"], say, formula,
    widget: { id: "w-" + id, aria: title, rw: 0.55, rn: 0.95, controls: ctrl.map((c) => ({ k: c[0], label: c[1], min: c[2], max: c[3], step: c[4] })) },
    space, trap,
    quiz: { q: quiz[0], answer: quiz[1], options: quiz[2].map((o) => (o[2] ? { c: o[0], text: o[1], why: o[2] } : { c: o[0], text: o[1] })) },
    sol: { id: "s-" + id, aria: "逐步圖解：" + title }
  };
}

const HELP = String.raw`
var GREEN='#2e8b57', ORANGE='#d9822b', PURPLE='#7a4fb5';
function fsz(c){ return c.narrow?11:13; }
function arrow(g,x1,y1,x2,y2,c,w){ var a=Math.atan2(y2-y1,x2-x1), h=6+(w||2)*2; if(Math.hypot(x2-x1,y2-y1)<2) return; L(g,x1,y1,x2-Math.cos(a)*h*0.6,y2-Math.sin(a)*h*0.6,c,w||2); g.save(); g.fillStyle=c; g.beginPath(); g.moveTo(x2,y2); g.lineTo(x2-h*Math.cos(a-0.4),y2-h*Math.sin(a-0.4)); g.lineTo(x2-h*Math.cos(a+0.4),y2-h*Math.sin(a+0.4)); g.closePath(); g.fill(); g.restore(); }
function pane(c){ return frame(full(c),0,24,0,14,10,false); }
function rbox(g,G,x,y,w,h,col,lab,fs,sub){ box(g,G.X(x),G.Y(y+h),w*G.sx,h*G.sy,alpha(col,0.14),col,1.5); var cx=G.X(x+w/2), cy=G.Y(y+h/2); if(sub){ T(g,lab,cx,cy-9,col,fs,'center','700'); T(g,sub,cx,cy+9,col,fs-1,'center','500'); } else if(lab) T(g,lab,cx,cy,col,fs,'center','700'); }
/* 一排排方格：rows=[[文字, 副文字, 顏色]...]，n 之後的列先淡掉 */
function cards(g,c,title,rows,n){ var G=pane(c), fs=fsz(c), h=Math.min(2.6,12/rows.length-0.3); T(g,title,G.X(12),G.Y(13.3),c.C.ink,fs+2,'center','700');
  rows.forEach(function(r,i){ var y=12-(i+1)*(h+0.3); if(n!=null&&i>n){ rbox(g,G,1,y,22,h,c.C.muted,'？',fs); return; } rbox(g,G,1,y,22,h,r[2]||c.C.blue,r[0],fs,r[1]); }); }
/* 長條：items=[[標籤, 值, 顏色]...] */
function bars(g,c,title,items,max,unit){ var G=pane(c), fs=fsz(c), w=21/items.length; T(g,title,G.X(12),G.Y(13.3),c.C.ink,fs+2,'center','700'); L(g,G.X(1),G.Y(2),G.X(23),G.Y(2),c.C.ink,1.3);
  items.forEach(function(it,i){ var x=1.5+i*w, h=9.5*Math.max(0,it[1])/max; box(g,G.X(x),G.Y(2+h),(w-1)*G.sx,h*G.sy,alpha(it[2],0.35),it[2],1.5); T(g,String(+(+it[1]).toFixed(3))+(unit||''),G.X(x+(w-1)/2),G.Y(2+h+0.6),it[2],fs,'center','700'); T(g,it[0],G.X(x+(w-1)/2),G.Y(1.1),c.C.ink,fs-1,'center','500'); }); }
/* 情境切換卡：cases=[{t,rows,out}]，逐步圖解用 reveal 一列一列打開 */
function scen(id,cases){ widget(id,{state:{k:0},rw:0.55,rn:0.95,fmt:{k:function(v){ return (v+1)+' / '+cases.length; }},
  draw:function(g,c,s){ cards(g,c,cases[s.k].t,cases[s.k].rows); }, out:function(s){ return cases[s.k].out; } }); }
function reveal(id,title,rows,texts){ widget(id,{state:{},steps:texts.length,rw:0.55,rn:0.95,
  draw:function(g,c,s){ cards(g,c,title,rows,s.step); }, out:steps(texts) }); }
/* 斜投影空間座標：x 軸朝左下、y 軸朝右、z 軸朝上 */
function space(c,r){ r=r||6; return frame(full(c),-r*1.5,r*1.5,-r*0.85,r*1.15,8,true); }
function P(x,y,z){ return [y-0.55*x, z-0.4*x]; }
function line3(g,G,a,b,col,w,dash){ var p=P(a[0],a[1],a[2]), q=P(b[0],b[1],b[2]); L(g,G.X(p[0]),G.Y(p[1]),G.X(q[0]),G.Y(q[1]),col,w,dash); }
function vec3(g,G,a,b,col,w){ var p=P(a[0],a[1],a[2]), q=P(b[0],b[1],b[2]); arrow(g,G.X(p[0]),G.Y(p[1]),G.X(q[0]),G.Y(q[1]),col,w); }
function pt3(g,G,a,col,lab,fs){ var p=P(a[0],a[1],a[2]); dot(g,G.X(p[0]),G.Y(p[1]),5,col); if(lab) T(g,lab,G.X(p[0])+8,G.Y(p[1])-8,col,fs||12,'left','700'); }
function axes3(g,G,C,r){ r=r||6; vec3(g,G,[0,0,0],[r,0,0],C.muted,1.3); vec3(g,G,[0,0,0],[0,r,0],C.muted,1.3); vec3(g,G,[0,0,0],[0,0,r],C.muted,1.3);
  [['x',[r+0.6,0,0]],['y',[0,r+0.5,0]],['z',[0,0,r+0.5]]].forEach(function(a){ var p=P(a[1][0],a[1][1],a[1][2]); T(g,a[0],G.X(p[0]),G.Y(p[1]),C.muted,12,'center','700'); }); }
function patch(g,G,pts,col){ poly(g,G,pts.map(function(a){ return P(a[0],a[1],a[2]); }),alpha(col,0.18),col); }
`;

module.exports = { card, HELP };
