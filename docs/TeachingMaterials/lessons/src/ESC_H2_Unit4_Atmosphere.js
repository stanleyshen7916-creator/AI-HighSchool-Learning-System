/* lessons/src/ESC_H2_Unit4_Atmosphere.js — 長榮版地球科學單元4（p.104～119），tm_136。
   說明為改寫；圖為流程示意。每張互動圖由資料表產生（modes＝滑桿切換，steps＝逐步圖解）。 */
"use strict";

const CARDS = [
 {
  "sec": "主題15",
  "id": "F1",
  "title": "空氣的成分和重量",
  "page": "p.104",
  "say": "① 乾空氣主要是<b>氮約78%、氧約21%</b>。<br>② 水氣、CO₂ 含量會變，卻很影響天氣。<br>③ <b>氣壓</b>＝頭上整柱空氣的重量。<br>④ 越高空氣越少，氣壓越低；低處降得最快。",
  "formula": "1 atm ＝ 1013.25 hPa　｜　1 hPa ＝ 100 N/m²",
  "space": "切換高度，看氣壓降多快。",
  "trap": "以為每升高一公里，氣壓都降一樣多。",
  "q": {
   "q": "哪一段高度氣壓下降最快？",
   "answer": "b",
   "options": [
    {
     "c": "a",
     "text": "20～30 公里",
     "why": "那裡空氣已經很稀薄。"
    },
    {
     "c": "b",
     "text": "近地面的低層"
    },
    {
     "c": "c",
     "text": "中氣層頂附近",
     "why": "氣壓本身已極小。"
    },
    {
     "c": "d",
     "text": "各高度一樣快",
     "why": "密度不同，遞減率不同。"
    }
   ]
  },
  "modes": [
   "近地面",
   "高空"
  ],
  "views": [
   {
    "list": [
     "空氣密度大",
     "每公里約降 76 hPa",
     "變化很明顯"
    ],
    "hi": 1,
    "out": "0～10 公里從約 1013 降到 250 hPa。"
   },
   {
    "list": [
     "空氣密度小",
     "每公里約降 5 hPa",
     "變化很小"
    ],
    "hi": 1,
    "out": "20～30 公里只從約 70 降到 20 hPa。"
   }
  ],
  "steps": [
   {
    "list": [
     "地面 1013 hPa",
     "10 公里 250 hPa",
     "20 公里 70 hPa",
     "30 公里 20 hPa"
    ],
    "hi": 0,
    "out": "從地面出發。"
   },
   {
    "list": [
     "地面 1013 hPa",
     "10 公里 250 hPa",
     "20 公里 70 hPa",
     "30 公里 20 hPa"
    ],
    "hi": 1,
    "out": "爬 10 公里，約四分之三的空氣已在腳下。"
   }
  ]
 },
 {
  "sec": "主題15",
  "id": "F2",
  "title": "四層大氣：冷熱冷熱",
  "page": "p.105～107",
  "say": "① 由下而上：<b>對流層、平流層、中氣層、增溫層</b>。<br>② 氣溫依序：降、升、降、升。<br>③ 平流層靠<b>臭氧吸收紫外線</b>加熱。<br>④ 電離層能反射無線電波。",
  "formula": "對流層頂高度：熱帶＞極區，夏＞冬",
  "space": "切換分層，看誰在加熱。",
  "trap": "以為增溫層溫度高，人就會覺得熱。空氣太稀薄。",
  "q": {
   "q": "氣溫最低的位置通常在哪裡？",
   "answer": "c",
   "options": [
    {
     "c": "a",
     "text": "對流層頂",
     "why": "不是全大氣最低。"
    },
    {
     "c": "b",
     "text": "平流層頂",
     "why": "那裡是相對高溫處。"
    },
    {
     "c": "c",
     "text": "中氣層頂"
    },
    {
     "c": "d",
     "text": "增溫層頂",
     "why": "越高越熱。"
    }
   ]
  },
  "modes": [
   "對流層",
   "平流層",
   "增溫層"
  ],
  "views": [
   {
    "list": [
     "熱源：地表",
     "越高越冷",
     "天氣現象多"
    ],
    "hi": 0,
    "out": "每公里約降 6.5℃。"
   },
   {
    "list": [
     "熱源：臭氧吸收紫外線",
     "越高越暖",
     "氣流平穩"
    ],
    "hi": 0,
    "out": "上暖下冷，不容易對流。"
   },
   {
    "list": [
     "熱源：太陽短波",
     "空氣非常稀薄",
     "有極光"
    ],
    "hi": 1,
    "out": "粒子動能大但數量少。"
   }
  ],
  "steps": [
   {
    "list": [
     "對流層：降溫",
     "平流層：升溫",
     "中氣層：降溫",
     "增溫層：升溫"
    ],
    "hi": 0,
    "out": "往上第一段。"
   },
   {
    "list": [
     "對流層：降溫",
     "平流層：升溫",
     "中氣層：降溫",
     "增溫層：升溫"
    ],
    "hi": 3,
    "out": "四段像鋸齒。"
   }
  ]
 },
 {
  "sec": "主題16",
  "id": "F3",
  "title": "相對溼度和露點",
  "page": "p.108～109",
  "say": "① 氣溫越高，空氣能裝的水氣越多。<br>② <b>相對溼度</b>＝實際水氣壓 ÷ 飽和水氣壓。<br>③ 降溫到剛好裝滿的溫度叫<b>露點</b>。<br>④ 乾、溼球溫差越大，空氣越乾。",
  "formula": "相對溼度＝實際／飽和 × 100%",
  "space": "切換氣溫，看同樣水氣的溼度差多少。",
  "trap": "以為水氣多，相對溼度一定高。還要看氣溫。",
  "q": {
   "q": "氣溫與露點的差越小，代表什麼？",
   "answer": "d",
   "options": [
    {
     "c": "a",
     "text": "相對溼度越低",
     "why": "差越小越接近飽和。"
    },
    {
     "c": "b",
     "text": "氣壓越低",
     "why": "與氣壓無直接關係。"
    },
    {
     "c": "c",
     "text": "水氣一定很少",
     "why": "水氣量看露點高低。"
    },
    {
     "c": "d",
     "text": "相對溼度越高"
    }
   ]
  },
  "modes": [
   "31℃",
   "40℃"
  ],
  "views": [
   {
    "list": [
     "飽和 42 hPa",
     "實際 21 hPa",
     "相對溼度 50%"
    ],
    "hi": 2,
    "out": "裝了一半。"
   },
   {
    "list": [
     "飽和 60 hPa",
     "實際 21 hPa",
     "相對溼度 35%"
    ],
    "hi": 2,
    "out": "杯子變大，同樣的水顯得少。"
   }
  ],
  "steps": [
   {
    "list": [
     "31℃、21 hPa",
     "水氣不變、降溫",
     "17℃ 飽和"
    ],
    "hi": 0,
    "out": "起點未飽和。"
   },
   {
    "list": [
     "31℃、21 hPa",
     "水氣不變、降溫",
     "17℃ 飽和"
    ],
    "hi": 2,
    "out": "17℃ 就是露點。"
   }
  ]
 },
 {
  "sec": "主題16",
  "id": "F4",
  "title": "空氣上升就變冷：成雲",
  "page": "p.109～111",
  "say": "① 上升時外界氣壓變小，空氣膨脹而降溫（<b>絕熱</b>）。<br>② 未飽和每公里約降 10℃，飽和約 4～6℃。<br>③ 飽和＋<b>凝結核</b> → 雲。<br>④ 抬升方式：地形、熱力、鋒面、低層輻合。",
  "formula": "乾絕熱 10℃/km　｜　溼絕熱 4～6℃/km",
  "space": "切換上升、下沉比一比。",
  "trap": "以為凝結會吸熱。凝結是放熱。",
  "q": {
   "q": "水氣凝結成水滴時會如何？",
   "answer": "a",
   "options": [
    {
     "c": "a",
     "text": "放出潛熱"
    },
    {
     "c": "b",
     "text": "吸收潛熱",
     "why": "蒸發才吸熱。"
    },
    {
     "c": "c",
     "text": "沒有熱量變化",
     "why": "狀態改變伴隨潛熱。"
    },
    {
     "c": "d",
     "text": "使氣壓變成零",
     "why": "與氣壓無此關係。"
    }
   ]
  },
  "modes": [
   "上升",
   "下沉"
  ],
  "views": [
   {
    "list": [
     "外界氣壓變小",
     "膨脹降溫",
     "達飽和成雲"
    ],
    "hi": 2,
    "out": "天氣容易轉陰雨。"
   },
   {
    "list": [
     "外界氣壓變大",
     "壓縮增溫",
     "不易飽和"
    ],
    "hi": 1,
    "out": "背風面因此又熱又乾（焚風）。"
   }
  ],
  "steps": [
   {
    "list": [
     "地面 30℃",
     "1 公里 20℃ 成雲",
     "3 公里 10℃"
    ],
    "hi": 1,
    "out": "前 1 公里用乾絕熱。"
   },
   {
    "list": [
     "地面 30℃",
     "1 公里 20℃ 成雲",
     "3 公里 10℃"
    ],
    "hi": 2,
    "out": "成雲後降得比較慢。"
   }
  ]
 },
 {
  "sec": "主題17",
  "id": "F5",
  "title": "推風的力、轉彎的力",
  "page": "p.114～115",
  "say": "① <b>氣壓梯度力</b>：高壓指向低壓，垂直等壓線。<br>② 等壓線越密，風越快。<br>③ <b>科氏力</b>：北半球向右偏、南半球向左偏。<br>④ 科氏力只改方向，赤道為零、兩極最大。",
  "formula": "等壓線密 → 梯度力大 → 風快",
  "space": "切換兩種力，比較作用。",
  "trap": "以為科氏力會讓風變快。它只改變方向。",
  "q": {
   "q": "下列何處水平科氏力為零？",
   "answer": "b",
   "options": [
    {
     "c": "a",
     "text": "北極",
     "why": "兩極最大。"
    },
    {
     "c": "b",
     "text": "赤道"
    },
    {
     "c": "c",
     "text": "北緯45度",
     "why": "中緯度不為零。"
    },
    {
     "c": "d",
     "text": "南緯60度",
     "why": "高緯度更大。"
    }
   ]
  },
  "modes": [
   "氣壓梯度力",
   "科氏力"
  ],
  "views": [
   {
    "list": [
     "因為氣壓有高低",
     "指向低壓",
     "決定風的快慢"
    ],
    "hi": 1,
    "out": "它是風的起因。"
   },
   {
    "list": [
     "因為地球自轉",
     "垂直運動方向",
     "只改變風向"
    ],
    "hi": 2,
    "out": "是假想力。"
   }
  ],
  "steps": [
   {
    "list": [
     "靜止",
     "梯度力推動",
     "科氏力使其轉彎"
    ],
    "hi": 1,
    "out": "先動起來。"
   },
   {
    "list": [
     "靜止",
     "梯度力推動",
     "科氏力使其轉彎"
    ],
    "hi": 2,
    "out": "有速度才有科氏力。"
   }
  ]
 },
 {
  "sec": "主題17",
  "id": "F6",
  "title": "地轉風和地面風",
  "page": "p.116～117",
  "say": "① 高空兩力平衡，風<b>平行等壓線</b>＝地轉風。<br>② 近地面多了<b>摩擦力</b>，風變慢、斜向低壓。<br>③ 陸地摩擦大，偏得更多。<br>④ 北半球背風站，低壓在左手邊。",
  "formula": "高空：平行等壓線　｜　地面：斜向低壓",
  "space": "切換高度，看風和等壓線的夾角。",
  "trap": "以為風直接從高壓吹向低壓。",
  "q": {
   "q": "地轉風的受力是哪兩者平衡？",
   "answer": "c",
   "options": [
    {
     "c": "a",
     "text": "摩擦力與重力",
     "why": "高空摩擦力很小。"
    },
    {
     "c": "b",
     "text": "浮力與重力",
     "why": "那是垂直方向。"
    },
    {
     "c": "c",
     "text": "氣壓梯度力與科氏力"
    },
    {
     "c": "d",
     "text": "摩擦力與浮力",
     "why": "與水平地轉風無關。"
    }
   ]
  },
  "modes": [
   "高空",
   "近地面"
  ],
  "views": [
   {
    "list": [
     "氣壓梯度力",
     "科氏力",
     "平行等壓線"
    ],
    "hi": 2,
    "out": "兩力大小相等、方向相反。"
   },
   {
    "list": [
     "加上摩擦力",
     "風速變慢",
     "斜向低壓"
    ],
    "hi": 2,
    "out": "科氏力跟著變小。"
   }
  ],
  "steps": [
   {
    "list": [
     "畫梯度力（指向低壓）",
     "北半球向右轉",
     "有摩擦就少轉一些"
    ],
    "hi": 0,
    "out": "第一步。"
   },
   {
    "list": [
     "畫梯度力（指向低壓）",
     "北半球向右轉",
     "有摩擦就少轉一些"
    ],
    "hi": 1,
    "out": "高空要轉滿 90 度。"
   }
  ]
 },
 {
  "sec": "主題17",
  "id": "F7",
  "title": "高壓晴、低壓雨",
  "page": "p.117",
  "say": "① 北半球高壓：<b>順時針向外</b>流，中心下沉。<br>② 北半球低壓：<b>逆時針向內</b>流，中心上升。<br>③ 下沉多晴、上升多雲雨。<br>④ 南半球旋轉方向相反。",
  "formula": "北半球：高壓順出　｜　低壓逆入",
  "space": "切換高壓和低壓。",
  "trap": "把南半球的旋轉方向照抄北半球。",
  "q": {
   "q": "北半球地面低壓的氣流如何？",
   "answer": "d",
   "options": [
    {
     "c": "a",
     "text": "順時針向外輻散",
     "why": "那是高壓。"
    },
    {
     "c": "b",
     "text": "順時針向內輻合",
     "why": "那是南半球低壓。"
    },
    {
     "c": "c",
     "text": "逆時針向外輻散",
     "why": "那是南半球高壓。"
    },
    {
     "c": "d",
     "text": "逆時針向內輻合"
    }
   ]
  },
  "modes": [
   "高壓",
   "低壓"
  ],
  "views": [
   {
    "list": [
     "順時針向外",
     "中心下沉",
     "天氣晴朗"
    ],
    "hi": 2,
    "out": "下沉增溫不易成雲。"
   },
   {
    "list": [
     "逆時針向內",
     "中心上升",
     "多雲雨"
    ],
    "hi": 2,
    "out": "上升降溫容易飽和。"
   }
  ],
  "steps": [
   {
    "list": [
     "地面空氣匯入低壓",
     "被迫上升",
     "降溫成雲"
    ],
    "hi": 0,
    "out": "先輻合。"
   },
   {
    "list": [
     "地面空氣匯入低壓",
     "被迫上升",
     "降溫成雲"
    ],
    "hi": 2,
    "out": "所以低壓多雨。"
   }
  ]
 }
];

const PLANS = {
 "主題15": {
  "title": "主題15 大氣的溫壓垂直結構",
  "plan": {
   "goal": "知道氣壓怎麼隨高度變、大氣分哪幾層。",
   "prereq": "密度與重量。",
   "time": "約 2 節課。課本 p.104～107。"
  }
 },
 "主題16": {
  "title": "主題16 雲霧的產生",
  "plan": {
   "goal": "會算相對溼度，看懂空氣上升為何成雲。",
   "prereq": "水的三態。",
   "time": "約 2 節課。課本 p.108～113。"
  }
 },
 "主題17": {
  "title": "主題17 風向與風速",
  "plan": {
   "goal": "用三種力判斷風向。",
   "prereq": "氣壓與等壓線。",
   "time": "約 2 節課。課本 p.114～119。"
  }
 }
};

function toCard(c) {
  return {
    id: c.id, title: c.title, page: c.page, tags: ["src"], say: c.say, formula: c.formula,
    widget: { id: "w-" + c.id, aria: c.title + "流程圖", rw: 0.6, rn: 0.85,
      controls: [{ k: "m", label: "切換情況", min: 0, max: c.modes.length - 1, step: 1 }] },
    space: c.space, trap: c.trap, quiz: c.q,
    sol: { id: "s-" + c.id, aria: "逐步圖解：" + c.title }
  };
}

const SCRIPT = [
  "var ORANGE='#e08a2c', GREEN='#3f8f4a', PURPLE='#7d5ba6', YELLOW='#d4a017';",
  "function arrow(g,x1,y1,x2,y2,c,w){ var a=Math.atan2(y2-y1,x2-x1), h=6+(w||2)*2; if(Math.hypot(x2-x1,y2-y1)<2) return; L(g,x1,y1,x2-Math.cos(a)*h*0.6,y2-Math.sin(a)*h*0.6,c,w||2); g.save(); g.fillStyle=c; g.beginPath(); g.moveTo(x2,y2); g.lineTo(x2-h*Math.cos(a-0.4),y2-h*Math.sin(a-0.4)); g.lineTo(x2-h*Math.cos(a+0.4),y2-h*Math.sin(a+0.4)); g.closePath(); g.fill(); g.restore(); }",
  "function V(g,G,x1,y1,x2,y2,c,w){ arrow(g,G.X(x1),G.Y(y1),G.X(x2),G.Y(y2),c,w); }",
  "function rbox(g,G,x,y,w,h,fill,stroke,lab,fs,col){ box(g,G.X(x),G.Y(y+h),w*G.sx,h*G.sx,fill,stroke,1.5); if(lab) T(g,lab,G.X(x+w/2),G.Y(y+h/2),col||'#333',fs,'center','700'); }",
  "function flow(g,c,title,list,hi){ var C=c.C, G=frame(full(c),0,20,0,12,18,true), fs=c.narrow?11:14, gap=10.2/list.length, h=gap-0.7;",
  "  T(g,title,G.X(10),G.Y(11.4),C.ink,fs+1,'center','700');",
  "  list.forEach(function(s,i){ var y=10.5-(i+1)*gap+0.5; rbox(g,G,2.5,y,15,h,hi===i?alpha(GREEN,0.35):alpha(C.blue,0.10),hi===i?GREEN:C.blue,s,fs,C.ink);",
  "    if(i<list.length-1){ V(g,G,1.4,y+h/2,1.4,y+h/2-gap+0.2,C.muted,2); } }); }",
  "var DATA=" + JSON.stringify(CARDS.map((c) => ({ id: c.id, modes: c.modes, views: c.views, steps: c.steps }))) + ";",
  "DATA.forEach(function(d){",
  "  widget('w-'+d.id,{state:{m:0},rw:0.6,rn:0.85,fmt:{m:function(v){ return d.modes[v]; }},",
  "    draw:function(g,c,s){ flow(g,c,d.modes[s.m],d.views[s.m].list,d.views[s.m].hi); },",
  "    out:function(s){ return d.views[s.m].out; }});",
  "  widget('s-'+d.id,{state:{},steps:d.steps.length,rw:0.6,rn:0.85,",
  "    draw:function(g,c,s){ var v=d.steps[s.step||0]; flow(g,c,'第 '+((s.step||0)+1)+' 步',v.list,v.hi); },",
  "    out:steps(d.steps.map(function(v){ return v.out; }))});",
  "});"
].join("\n");

module.exports = {
 "lessonId": "ESC_H2_Unit4_Atmosphere",
 "title": "高二地科單元4 大氣・圖解教材",
 "eyebrow": "地球科學 ・ 單元4 大氣（主題15～17） ・ 高二上",
 "h1": "空氣有多重、雲怎麼來、風往哪吹",
 "h1small": "溫壓垂直結構、雲霧、風向與風速",
 "subject": "ESC",
 "unit": "ESC-H2-U4",
 sections: Object.keys(PLANS).map((id) => ({
  id: id, short: id, title: PLANS[id].title, plan: PLANS[id].plan,
  cards: CARDS.filter((c) => c.sec === id).map(toCard)
 })),
 footer: ["<li>內容依長榮版地球科學單元4（p.104～119）改寫。</li>","<li>圖為流程示意，數值以課本為準。</li>"],
 script: SCRIPT
};
