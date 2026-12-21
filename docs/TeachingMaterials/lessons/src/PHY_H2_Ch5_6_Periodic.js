/* lessons/src/PHY_H2_Ch5_6_Periodic.js — 高二物理 第5章週期運動、第6章萬有引力（第三次月考，教材包 tm_172、tm_173）。
   內容依長榮課本 p.142～189；範例數字自擬並已驗算。 */
"use strict";
const { card, HELP } = require("../helpers-m3");
const K = (label, n) => [["k", label, 0, n - 1, 1]];

const F1 = card("F1", "角速度、週期與切線速率", "p.144～146",
  "繞圈的東西，用「每秒轉幾弧度」來描述最方便，這就是<b>角速度 ω</b>。同一個轉盤上每一點 ω 都一樣，但越外圈走的路越長，<b>速率 v = Rω</b> 越大。",
  "<i>ω</i> = <span class=\"fr\"><span>Δθ</span><span>Δt</span></span> = <span class=\"fr\"><span>2π</span><span>T</span></span> = 2π<i>f</i>　　<i>v</i> = <span class=\"fr\"><span>2πR</span><span>T</span></span> = <i>Rω</i>",
  [["t", "時間", 0, 100, 1], ["r", "半徑 (m)", 1, 4, 0.5]],
  "拉大半徑：轉一圈的時間沒變，但弧線變長，速度箭頭跟著變長。",
  "速率不變就以為速度不變。方向一直在改，所以有加速度。",
  ["唱盤上兩枚硬幣，甲距軸心 5 cm、乙距軸心 10 cm，兩者都不滑動。下列何者正確？", "b", [["a", "乙的角速度是甲的 2 倍", "同一轉盤角速度相同。"], ["b", "乙的速率是甲的 2 倍"], ["c", "甲的週期較短", "週期相同。"], ["d", "兩者速率相同", "v = Rω，半徑不同。"]]]);

const F2 = card("F2", "向心加速度與向心力", "p.146～147",
  "速度方向要一直往圓心「拐」，拐的量就是<b>向心加速度</b>。向心力<b>不是新的一種力</b>，是拉力、摩擦力、正向力、重力這些真實的力指向圓心的合力。",
  "<i>a</i><sub>c</sub> = <span class=\"fr\"><span><i>v</i><sup>2</sup></span><span>R</span></span> = <i>Rω</i><sup>2</sup> = <span class=\"fr\"><span>4π<sup>2</sup>R</span><span><i>T</i><sup>2</sup></span></span>　　<i>F</i><sub>c</sub> = <i>ma</i><sub>c</sub>",
  [["v", "速率 (m/s)", 1, 8, 0.5], ["r", "半徑 (m)", 1, 4, 0.5]],
  "速率加倍，向心力變 4 倍；半徑加倍（速率固定），向心力減半。",
  "受力圖上多畫一個「向心力」。只畫真實的力。",
  ["質量 0.50 kg 的小球以 4.0 m/s 作半徑 2.0 m 的等速圓周運動，向心力量值為？", "c", [["a", "1.0 N", "速率要平方。"], ["b", "8.0 N", "這是向心加速度，還要乘質量。"], ["c", "4.0 N"], ["d", "16 N", "忘了除以半徑、乘質量。"]]]);

const F3 = card("F3", "圓周運動的應用：傾斜路面與圓錐擺", "p.148～151",
  "先畫受力圖，再分成兩個方向：<b>鉛直方向合力為零</b>，<b>水平方向合力指向圓心</b>。傾斜路面、圓錐擺、光滑碗裡的小球，解法都一樣。",
  "<i>N</i> cos θ = <i>mg</i>、<i>N</i> sin θ = <span class=\"fr\"><span><i>mv</i><sup>2</sup></span><span>R</span></span> → tan θ = <span class=\"fr\"><span><i>v</i><sup>2</sup></span><span>gR</span></span><br>圓錐擺週期 <i>T</i> = 2π<span class=\"rt\">√(h/g)</span>（h：懸點到圓心的高度）",
  K("三種情境", 3),
  "兩式相除質量就消掉，所以安全過彎速率和車子多重無關。",
  "把斜面上的 N = mg cos θ 直接套過來。轉彎時是鉛直方向平衡。",
  ["光滑傾斜彎道，傾角 θ、轉彎半徑 R。不靠摩擦力安全過彎的速率為？", "a", [["a", "√(gR tan θ)"], ["b", "√(gR cos θ)", "兩式相除得到的是 tan θ。"], ["c", "√(gR sin θ)", "N 不等於 mg。"], ["d", "gR tan θ", "這是速率的平方。"]]]);

const F4 = card("F4", "參考圓：圓周運動的影子", "p.152～154",
  "彈簧上的物體受力 <b>F = −kx</b>：離中心越遠，拉回來的力越大，這種往復就叫<b>簡諧運動（SHM）</b>。它剛好等於等速圓周運動在直徑上的<b>影子</b>。",
  "<i>F</i> = −<i>kx</i>　　<i>x</i> = <i>R</i> cos ωt　　<i>a</i> = −ω<sup>2</sup><i>x</i>　　（R：振幅）",
  [["t", "相位 (°)", 0, 360, 5]],
  "圓上的點等速轉，影子在兩端走得慢、經過中間走得快。",
  "以為走「半個振幅」用的時間是走完一個振幅的一半。要用參考圓的角度算。",
  ["振幅 R、週期 T 的簡諧運動，從端點走到 x = R/2 最少需時？", "b", [["a", "T/8", "R/2 對應 60°，不是 45°。"], ["b", "T/6"], ["c", "T/4", "這是走到平衡點。"], ["d", "T/12", "這是從平衡點走到 R/2。"]]]);

const F5 = card("F5", "位移、速度、加速度的變化", "p.154～157",
  "<b>端點</b>：停一下（v = 0），被拉得最用力（a 最大）。<b>平衡點</b>：跑最快（v 最大），不受力（a = 0）。加速度永遠和位移反向。",
  "<i>v</i> = −ω<i>R</i> sin ωt　　<i>v</i><sub>max</sub> = ω<i>R</i>　　<i>a</i><sub>max</sub> = ω<sup>2</sup><i>R</i>",
  [["t", "相位 (°)", 0, 360, 5]],
  "三條曲線錯開看：x 到頂時 v 過零、a 到谷底。",
  "把「速度最大」和「加速度最大」放在同一個位置。",
  ["簡諧運動的物體通過平衡點時，下列何者正確？", "d", [["a", "速度為零", "端點速度才是零。"], ["b", "加速度量值最大", "平衡點加速度為零。"], ["c", "受力量值最大", "x = 0 時 F = 0。"], ["d", "速率最大"]]]);

const F6 = card("F6", "彈簧振子的週期", "p.156、160",
  "彈簧越硬，拉回越快，週期越短；物體越重，越慢，週期越長。<b>和振幅無關</b>。",
  "ω = <span class=\"rt\">√(k/m)</span>　　<i>T</i> = 2π<span class=\"rt\">√(m/k)</span>",
  [["m", "質量 (kg)", 1, 16, 1]],
  "質量變 4 倍，週期只變 2 倍（開根號）。",
  "把振幅大小當成影響週期的因素。",
  ["彈簧振子的質量改為原來的 4 倍、振幅改為 2 倍，週期變為原來的？", "a", [["a", "2 倍"], ["b", "4 倍", "質量要開根號。"], ["c", "1/2 倍", "質量越大週期越長。"], ["d", "8 倍", "振幅不影響週期。"]]]);

const F7 = card("F7", "小角度單擺", "p.158、161",
  "擺角很小時，回復力和位移近似成正比，所以單擺也是簡諧運動。週期只看<b>擺長和重力加速度</b>。",
  "<i>T</i> = 2π<span class=\"rt\">√(ℓ/g)</span>　　（與擺錘質量、小角度下的振幅無關）",
  [["l", "擺長 (m)", 0.25, 4, 0.25]],
  "拿到月球上 g 變小，擺得比較慢，週期變長；彈簧振子的週期則不變。",
  "加重擺錘想讓週期變長，沒有用。",
  ["單擺擺長變為 4 倍、擺錘質量變為 4 倍，週期變為原來的？", "b", [["a", "4 倍", "擺長要開根號。"], ["b", "2 倍"], ["c", "1 倍", "擺長改變了。"], ["d", "1/2 倍", "擺越長週期越長。"]]]);

const F8 = card("F8", "萬有引力定律", "p.168～173",
  "任何兩個有質量的東西都互相吸引。力和<b>兩質量的乘積成正比</b>，和<b>距離平方成反比</b>。兩邊受的力一樣大、方向相反。",
  "<i>F</i> = <span class=\"fr\"><span><i>Gm</i><sub>1</sub><i>m</i><sub>2</sub></span><span><i>r</i><sup>2</sup></span></span>　　<i>G</i> = 6.67×10<sup>−11</sup> N·m²/kg²（卡文迪西用扭秤測得）",
  [["r", "距離（倍）", 1, 5, 1]],
  "距離 2 倍，力剩 1/4；3 倍剩 1/9。均勻球體的 r 從球心量起。",
  "r 用「離地高度」代入。要加上星球半徑。",
  ["兩質點間引力為 F。若兩質量都變 2 倍、距離也變 2 倍，引力為？", "c", [["a", "4F", "忘了距離平方。"], ["b", "2F", "分母是 4。"], ["c", "F"], ["d", "F/4", "質量乘積是 4 倍。"]]]);

const F9 = card("F9", "地表與高空的重力加速度", "p.174～176",
  "重量就是地球對你的引力，所以 g 可以由 G、地球質量、到地心的距離算出來。爬得越高，離地心越遠，g 越小。",
  "<i>g</i><sub>0</sub> = <span class=\"fr\"><span><i>GM</i></span><span><i>R</i><sup>2</sup></span></span> ≈ 9.8 m/s²　　高度 h：<i>g</i> = <span class=\"fr\"><span><i>GM</i></span><span>(<i>R</i>+<i>h</i>)<sup>2</sup></span></span>",
  [["h", "離地高度（地球半徑倍數）", 0, 3, 1]],
  "高度 = R 時到地心 2R，g 剩 1/4；高度 2R 時剩 1/9。",
  "高度 2R 就除以 4。到地心的距離是 3R。",
  ["地表重量 90 kgw 的人，在離地高度 2R（R 為地球半徑）處受地球引力約為？", "a", [["a", "10 kgw"], ["b", "22.5 kgw", "到地心是 3R，不是 2R。"], ["c", "45 kgw", "平方反比。"], ["d", "0", "仍受引力，只是變小。"]]]);

const F10 = card("F10", "重力場與其他星球", "p.176～179",
  "重力場強度就是「每公斤受多大的重力」。比較星球時抓住 <b>g ∝ M/R²</b>；給密度時用 <b>g ∝ ρR</b>。",
  "<i>g</i> = <span class=\"fr\"><span>W</span><span>m</span></span> = <span class=\"fr\"><span><i>GM</i></span><span><i>r</i><sup>2</sup></span></span>　（N/kg）　　均勻球體：<i>g</i> = <span class=\"fr\"><span>4</span><span>3</span></span>πGρR",
  K("星球", 3),
  "同樣的初速往上跳，高度和 g 成反比：g 小的星球跳得高。",
  "只看質量大小，忘了半徑平方。",
  ["某行星質量為地球 5 倍、半徑為地球 1.6 倍，表面重力加速度約為地球的？", "b", [["a", "3.1 倍", "半徑要平方。"], ["b", "1.95 倍"], ["c", "8 倍", "半徑大，g 要除。"], ["d", "0.5 倍", "5 ÷ 2.56 ≈ 1.95。"]]]);

const F11 = card("F11", "克卜勒三大定律", "p.180～181",
  "行星繞日走<b>橢圓</b>，太陽在焦點上；近日點快、遠日點慢（<b>面積速率</b>固定）；離得越遠，公轉一圈越久。",
  "① 軌道為橢圓　② 等時間掃過等面積　③ <span class=\"fr\"><span><i>R</i><sup>3</sup></span><span><i>T</i><sup>2</sup></span></span> = 定值（同一中心天體；R：平均軌道半徑）",
  [["a", "軌道半徑（AU）", 1, 9, 1]],
  "半徑 4 倍 → 週期 8 倍。",
  "把繞不同中心天體的衛星拿來用同一個 R³/T²。",
  ["某小行星繞日軌道平均半徑為 4 AU，公轉週期約為？", "c", [["a", "4 年", "不是成正比。"], ["b", "16 年", "T² = 64。"], ["c", "8 年"], ["d", "64 年", "要開根號。"]]]);

const F12 = card("F12", "衛星的速率與週期", "p.182、185",
  "繞圈的向心力<b>就是重力</b>。列一條式子就解得出速率和週期：軌道越高，速率越慢、週期越長。",
  "<span class=\"fr\"><span><i>GMm</i></span><span><i>r</i><sup>2</sup></span></span> = <span class=\"fr\"><span><i>mv</i><sup>2</sup></span><span>r</span></span> → <i>v</i> = <span class=\"rt\">√(GM/r)</span>、<i>T</i> = 2π<span class=\"rt\">√(r³/GM)</span>（與衛星質量無關）",
  [["r", "軌道半徑（倍）", 1, 9, 1]],
  "半徑變 4 倍：速率剩 1/2，週期變 8 倍。",
  "以為越重的衛星要飛越快。衛星質量兩邊消掉了。",
  ["兩衛星繞地球，乙的軌道半徑是甲的 4 倍。甲、乙速率比為？", "a", [["a", "2 : 1"], ["b", "4 : 1", "速率和根號半徑成反比。"], ["c", "1 : 2", "軌道低的比較快。"], ["d", "1 : 4", "方向反了，也忘了開根號。"]]]);

const F13 = card("F13", "同步衛星與失重", "p.183～184",
  "<b>同步衛星</b>在赤道正上方、由西向東、週期 1 天，看起來停在空中。太空站裡「失重」不是沒有重力，而是人和太空站一起以相同加速度自由落下。",
  "同步衛星：<i>T</i> = 地球自轉週期，軌道半徑約 4.2×10<sup>4</sup> km（約 6.6 R）",
  K("觀念", 3),
  "牛頓大砲：水平射得夠快，地面彎下去的速度追得上砲彈掉落的速度，就繞地球了。",
  "把失重說成不受地球引力。",
  ["有關地球同步衛星，下列何者正確？", "d", [["a", "可以停在臺北正上方", "軌道必須在赤道平面。"], ["b", "不受地球引力", "引力正好提供向心力。"], ["c", "質量越大軌道要越高", "軌道半徑與衛星質量無關。"], ["d", "所有同步衛星的軌道半徑相同"]]]);

const SCRIPT = HELP + String.raw`
function circle(g,c,R,th,vl,al){ var G=frame(full(c),-7,7,-5,5,14,true), C=c.C, x=R*Math.cos(th), y=R*Math.sin(th);
  g.save(); g.strokeStyle=C.muted; g.lineWidth=1.5; g.beginPath(); g.arc(G.X(0),G.Y(0),R*G.sx,0,TAU); g.stroke(); g.restore();
  L(g,G.X(0),G.Y(0),G.X(x),G.Y(y),C.ink,1.5); dot(g,G.X(x),G.Y(y),7,C.red);
  if(vl){ arrow(g,G.X(x),G.Y(y),G.X(x-Math.sin(th)*vl),G.Y(y+Math.cos(th)*vl),C.blue,3); T(g,'v',G.X(x-Math.sin(th)*vl),G.Y(y+Math.cos(th)*vl)-10,C.blue,13,'center','700'); }
  if(al){ arrow(g,G.X(x),G.Y(y),G.X(x-Math.cos(th)*al),G.Y(y-Math.sin(th)*al),ORANGE,3); T(g,'a',G.X(x-Math.cos(th)*al),G.Y(y-Math.sin(th)*al)-10,ORANGE,13,'center','700'); } }
widget('w-F1',{state:{t:12,r:2.5},rw:0.55,rn:0.95,fmt:{t:function(v){ return (v/25).toFixed(2)+' s'; },r:function(v){ return v+' m'; }},
  draw:function(g,c,s){ circle(g,c,s.r,TAU*s.t/100,s.r*0.6,0); },
  out:function(s){ return '週期 4 s：ω = 2π/4 = 1.57 rad/s，v = Rω = '+s.r+' × 1.57 = <b>'+(s.r*1.5708).toFixed(2)+' m/s</b>'; } });
reveal('s-F1','由頻率求速率',[['f = 0.5 Hz → T = 2 s'],['ω = 2πf = π rad/s'],['R = 2 m：v = Rω = 2π m/s']],['先換週期。','再算角速度。','最後乘半徑。']);
widget('w-F2',{state:{v:4,r:2},rw:0.55,rn:0.95,fmt:{v:function(v){ return v+' m/s'; },r:function(v){ return v+' m'; }},
  draw:function(g,c,s){ circle(g,c,s.r,PI/5,s.v*0.45,Math.min(s.v*s.v/s.r*0.18,s.r)); },
  out:function(s){ return 'a = v²/R = '+s.v+'² ÷ '+s.r+' = <b>'+(s.v*s.v/s.r).toFixed(1)+' m/s²</b>，指向圓心'; } });
reveal('s-F2','0.50 kg、v = 4 m/s、R = 2 m',[['a = 4² ÷ 2 = 8 m/s²'],['F = ma = 0.50 × 8'],['F = 4.0 N，指向圓心']],['先算向心加速度。','再用牛頓第二定律。','方向永遠指向圓心。']);
scen('w-F3',[
 {t:'傾斜路面',rows:[['鉛直：N cosθ = mg'],['水平：N sinθ = mv²/R'],['tanθ = v²/gR']],out:'速率大或彎道急，傾角要大。'},
 {t:'圓錐擺',rows:[['鉛直：F cosθ = mg'],['水平：F sinθ = mω²r'],['r = h tanθ → T = 2π√(h/g)']],out:'同樣高度 h 的圓錐擺週期相同。'},
 {t:'平路轉彎',rows:[['鉛直：N = mg'],['水平：靜摩擦力 = mv²/R'],['v 上限 = √(μgR)']],out:'平路靠靜摩擦力提供向心力。'}]);
reveal('s-F3','θ = 37°、R = 30 m、g = 10',[['tanθ = 3/4'],['v² = gR tanθ = 225'],['v = 15 m/s']],['查三角比。','代入 v² = gR tanθ。','開根號。']);
function shm(g,c,deg){ var G=frame(full(c),-7,7,-5,6,14,true), C=c.C, R=4, th=deg*PI/180, x=R*Math.cos(th);
  g.save(); g.strokeStyle=C.muted; g.beginPath(); g.arc(G.X(0),G.Y(1.5),R*G.sx,0,TAU); g.stroke(); g.restore(); L(g,G.X(0),G.Y(1.5),G.X(x),G.Y(1.5+R*Math.sin(th)),C.ink,1.3); dot(g,G.X(x),G.Y(1.5+R*Math.sin(th)),6,C.blue);
  L(g,G.X(x),G.Y(1.5+R*Math.sin(th)),G.X(x),G.Y(-3.8),C.muted,1,[3,3]); L(g,G.X(-R),G.Y(-3.8),G.X(R),G.Y(-3.8),C.ink,1.5); dot(g,G.X(x),G.Y(-3.8),8,C.red); T(g,'影子：x = R cos θ',G.X(0),G.Y(-4.7),C.red,13,'center','700'); }
widget('w-F4',{state:{t:60},rw:0.55,rn:0.95,fmt:{t:function(v){ return v+'°'; }},
  draw:function(g,c,s){ shm(g,c,s.t); }, out:function(s){ return '經過 '+(s.t/360).toFixed(2)+' T，x = <b>'+Math.cos(s.t*PI/180).toFixed(2)+' R</b>'; } });
reveal('s-F4','端點走到 R/2',[['x = R cos θ = R/2'],['θ = 60°'],['t = 60/360 × T = T/6']],['列位移式。','解出參考圓角度。','角度換時間。']);
widget('w-F5',{state:{t:0},rw:0.55,rn:0.95,fmt:{t:function(v){ return v+'°'; }},
  draw:function(g,c,s){ var th=s.t*PI/180; bars(g,c,'長度代表量值（正負看數字）',[['x / R',Math.abs(Math.cos(th)),c.C.blue],['v / ωR',Math.abs(Math.sin(th)),GREEN],['a / ω²R',Math.abs(Math.cos(th)),ORANGE]],1,''); },
  out:function(s){ var th=s.t*PI/180, f=function(v){ return (Math.abs(v)<0.005?0:v).toFixed(2); }; return 'x = '+f(Math.cos(th))+'R，v = '+f(-Math.sin(th))+'ωR，a = '+f(-Math.cos(th))+'ω²R'; } });
reveal('s-F5','x = 6 cos(πt/3)（cm）',[['ω = π/3 → T = 6 s'],['v 最大 = ωR = 2π cm/s'],['a 最大 = ω²R = 2π²/3 cm/s²']],['從式子讀 ω。','平衡點速率最大。','端點加速度最大。']);
widget('w-F6',{state:{m:4},rw:0.55,rn:0.95,fmt:{m:function(v){ return v+' kg'; }},
  draw:function(g,c,s){ bars(g,c,'k = 16 N/m 的週期（秒）',[1,4,9,16].map(function(m){ return [m+' kg',TAU*Math.sqrt(m/16),m===s.m?c.C.red:c.C.blue]; }),7,''); },
  out:function(s){ return 'T = 2π√('+s.m+'/16) = <b>'+(TAU*Math.sqrt(s.m/16)).toFixed(2)+' s</b>'; } });
reveal('s-F6','k = 100 N/m、m = 25 kg',[['T = 2π√(25/100)'],['√0.25 = 0.5'],['T = π s']],['代公式。','開根號。','和壓縮多少公分無關。']);
widget('w-F7',{state:{l:1},rw:0.55,rn:0.95,fmt:{l:function(v){ return v+' m'; }},
  draw:function(g,c,s){ bars(g,c,'週期（秒）：同擺長，地球 vs 月球',[['地球',TAU*Math.sqrt(s.l/9.8),c.C.blue],['月球',TAU*Math.sqrt(s.l/1.63),ORANGE]],10,''); },
  out:function(s){ return 'T = 2π√(ℓ/g)，地球上 <b>'+(TAU*Math.sqrt(s.l/9.8)).toFixed(2)+' s</b>'; } });
reveal('s-F7','週期要變 2 倍',[['T ∝ √(ℓ/g)'],['ℓ 變 4 倍'],['或 g 變 1/4']],['看根號裡面。','加長擺長。','或到重力場較弱處。']);
widget('w-F8',{state:{r:1},rw:0.55,rn:0.95,fmt:{r:function(v){ return v+' 倍'; }},
  draw:function(g,c,s){ bars(g,c,'引力（以距離 1 倍時為 1）',[1,2,3,4,5].map(function(r){ return [r+' r',1/(r*r),r===s.r?c.C.red:c.C.blue]; }),1.1,''); },
  out:function(s){ return '距離 '+s.r+' 倍 → 引力 <b>1/'+(s.r*s.r)+'</b>'; } });
reveal('s-F8','質量 4M、M 相距 d 時引力 F',[['F = G(4M)(M)/d²'],['距離改 d/2：分母變 1/4'],['引力變 4F']],['寫出原式。','代入新距離。','兩球受力相同。']);
widget('w-F9',{state:{h:0},rw:0.55,rn:0.95,fmt:{h:function(v){ return v+' R'; }},
  draw:function(g,c,s){ bars(g,c,'重力加速度 g（m/s²）',[0,1,2,3].map(function(h){ return ['h='+h+'R',+(9.8/((1+h)*(1+h))).toFixed(2),h===s.h?c.C.red:c.C.blue]; }),10.5,''); },
  out:function(s){ return '到地心 '+(1+s.h)+'R：g = 9.8 ÷ '+((1+s.h)*(1+s.h))+' = <b>'+(9.8/((1+s.h)*(1+s.h))).toFixed(2)+' m/s²</b>'; } });
reveal('s-F9','地表 90 kgw，高度 2R',[['到地心距離 = R + 2R = 3R'],['引力 ∝ 1/r² → 1/9'],['90 ÷ 9 = 10 kgw']],['先換成到地心距離。','平方反比。','得到重量。']);
scen('w-F10',[
 {t:'地球',rows:[['M、R → g = 9.8 N/kg']],out:'基準。'},
 {t:'火星',rows:[['M = 6.4×10²³ kg、R = 3400 km'],['g = GM/R² ≈ 3.69 N/kg']],out:'約地球的 0.38 倍。'},
 {t:'5M、1.6R 的行星',rows:[['g 比 = 5 ÷ 1.6²'],['≈ 1.95 倍']],out:'質量比除以半徑比平方。'}]);
reveal('s-F10','密度相同、半徑 2 倍',[['M ∝ ρR³ → 8 倍'],['g ∝ M/R² = 8/4'],['g 變 2 倍']],['先算質量。','代入 g。','也可直接用 g ∝ ρR。']);
widget('w-F11',{state:{a:4},rw:0.55,rn:0.95,fmt:{a:function(v){ return v+' AU'; }},
  draw:function(g,c,s){ bars(g,c,'公轉週期（年）',[1,4,9].map(function(a){ return [a+' AU',+Math.pow(a,1.5).toFixed(1),a===s.a?c.C.red:c.C.blue]; }),30,''); },
  out:function(s){ return 'T² = R³ = '+(s.a*s.a*s.a)+' → T = <b>'+Math.pow(s.a,1.5).toFixed(2)+' 年</b>'; } });
reveal('s-F11','近日點與遠日點',[['相同時間掃過面積相等'],['近日點半徑小 → 弧要長'],['所以近日點速率大']],['第二定律。','比較扇形。','r₁v₁ = r₂v₂。']);
widget('w-F12',{state:{r:4},rw:0.55,rn:0.95,fmt:{r:function(v){ return v+' 倍'; }},
  draw:function(g,c,s){ bars(g,c,'和半徑 1 倍的衛星比',[['速率',1/Math.sqrt(s.r),c.C.blue],['週期',Math.pow(s.r,1.5),ORANGE]],28,''); },
  out:function(s){ return 'v 變 <b>'+(1/Math.sqrt(s.r)).toFixed(2)+'</b> 倍，T 變 <b>'+Math.pow(s.r,1.5).toFixed(2)+'</b> 倍'; } });
reveal('s-F12','推導軌道速率',[['重力 = 向心力'],['GMm/r² = mv²/r'],['v = √(GM/r)']],['列式。','m 兩邊消掉。','軌道越高越慢。']);
scen('w-F13',[
 {t:'同步衛星',rows:[['赤道正上方、由西向東'],['週期 = 1 天（86164 s）'],['r ≈ 4.2×10⁷ m ≈ 6.6 R']],out:'相對地面靜止。'},
 {t:'太空站中的失重',rows:[['仍受地球引力'],['引力全部當向心力'],['體重計讀數為 0']],out:'自由下落造成失重。'},
 {t:'牛頓大砲',rows:[['初速小：落地'],['初速夠大：繞地球圓周運動']],out:'拋體運動的延伸。'}]);
reveal('s-F13','週期 3 小時 vs 同步衛星',[['週期比 1 : 8（3 h : 24 h）'],['R³ ∝ T² → 半徑比 1 : 4'],['引力比（同質量）16 : 1']],['找週期比。','第三定律求半徑。','平方反比求引力。']);
`;

const SPEC = {
  lessonId: "PHY_H2_Ch5_6_Periodic",
  title: "週期運動與萬有引力圖解教材",
  eyebrow: "物理 ・ 第 5～6 章 ・ 高二上",
  h1: "週期運動與萬有引力",
  h1small: "重力就是繞圈的向心力",
  subject: "PHY",
  unit: "PHY-H2-CH5",
  sections: [
    { id: "5-1", short: "圓周運動", title: "等速圓周運動", cards: [F1, F2, F3],
      plan: { goal: "會算 ω、v、向心加速度，能畫受力圖找出向心力。", prereq: "牛頓第二定律、三角比。", time: "約 3 節課。" } },
    { id: "5-2", short: "簡諧運動", title: "簡諧運動", cards: [F4, F5, F6, F7],
      plan: { goal: "用參考圓理解位移、速度、加速度，會算彈簧與單擺週期。", prereq: "虎克定律、5-1。", time: "約 3 節課。" } },
    { id: "6-1", short: "引力與重力", title: "萬有引力與地表重力", cards: [F8, F9, F10],
      plan: { goal: "會用平方反比算引力與不同高度、星球的 g。", prereq: "重量與質量。", time: "約 2 節課。" } },
    { id: "6-3", short: "行星與衛星", title: "行星與人造衛星", cards: [F11, F12, F13],
      plan: { goal: "會用克卜勒定律與「重力＝向心力」解衛星問題。", prereq: "5-1、6-1。", time: "約 3 節課。" } }
  ],
  footer: [
    "課本：高二物理 第5章 週期運動、第6章 萬有引力（教材包 tm_172、tm_173）。",
    "常數：G = 6.67×10<sup>−11</sup> N·m²/kg²、地表 g = 9.8 m/s²。"
  ],
  script: SCRIPT
};

const GPT_FIGS = {"F1": "角速度、週期與切線速率：同一轉盤 ω 相同，半徑 2 倍則速率 2 倍", "F2": "向心加速度與向心力：速率加倍力變 4 倍、半徑加倍力減半", "F3": "傾斜路面（銀行彎）與圓錐擺的受力圖與 tanθ", "F4": "參考圓：簡諧運動是等速圓周運動在直徑上的影子", "F5": "簡諧運動位移、速度、加速度隨時間的變化", "F6": "彈簧振子週期：質量 4 倍週期 2 倍、與振幅無關", "F7": "小角度單擺週期只看擺長與重力加速度", "F8": "萬有引力與距離平方成反比：r、2r、3r 的力為 F、F/4、F/9", "F9": "地表與高空重力加速度：到地心 R、2R、3R 為 g0、g0/4、g0/9", "F10": "重力場強度與其他星球：g ∝ M/R²、g ∝ ρR", "F11": "克卜勒三大定律：橢圓軌道、等面積、R³/T² 為定值", "F12": "衛星速率與週期：半徑 4 倍速率 1/2、週期 8 倍", "F13": "同步衛星與太空站失重：一起自由落下"};
SPEC.sections.forEach(sec=>sec.cards.forEach(c=>{ if(GPT_FIGS[c.id]) c.figs=[{src:"img/PHY56_"+c.id+"_gpt.jpg",cap:GPT_FIGS[c.id]}]; }));
module.exports = SPEC;
