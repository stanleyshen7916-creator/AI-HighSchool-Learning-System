/* lessons/src/ENG_H2_S3.js — 長榮版英文 Lesson 7 Bodies Speak Louder Than Words、Lesson 8 Elephant Abuse、Lesson 9 Mazu Mania，p.162～229，tm_137、tm_138、tm_139。
   說明為改寫；圖為流程示意。每張互動圖由資料表產生（modes＝滑桿切換，steps＝逐步圖解）。 */
"use strict";

const CARDS = [
 {
  "sec": "7",
  "id": "A1",
  "title": "核心單字：詞性與衍生字",
  "page": "p.162～180",
  "say": "① 先看空格前後，判斷要填哪一種詞性。<br>② 認出<b>衍生字</b>：theory／theoretical、interpret／interpretation、observe／observation。<br>③ demonstrate、exhibit 都是「表現出」。<br>④ gesture 是手勢，scratch 是搔、抓，stiff 是僵硬的。",
  "formula": "動詞 → -tion 名詞　｜　名詞 → -al 形容詞",
  "space": "切換詞性，看同一個字根怎麼變身。",
  "trap": "把 exhibit（動詞）和 exhibition（名詞）混用。",
  "q": {
   "q": "「解讀、理解對方在說什麼」要填哪個動詞？",
   "answer": "b",
   "options": [
    {
     "c": "a",
     "text": "interact",
     "why": "interact 是互動。"
    },
    {
     "c": "b",
     "text": "interpret"
    },
    {
     "c": "c",
     "text": "scratch",
     "why": "scratch 是搔、抓。"
    },
    {
     "c": "d",
     "text": "glance",
     "why": "glance 是瞥一眼。"
    }
   ]
  },
  "modes": [
   "動詞 → 名詞",
   "名詞 → 形容詞"
  ],
  "views": [
   {
    "list": [
     "interpret → interpretation",
     "observe → observation",
     "demonstrate → demonstration",
     "interact → interaction"
    ],
    "hi": 0,
    "out": "動詞加 -tion／-ation 變成名詞。"
   },
   {
    "list": [
     "theory → theoretical",
     "psychology → psychological",
     "consciousness → conscious",
     "meaning → meaningful"
    ],
    "hi": 1,
    "out": "加 -al、-ful 等字尾變形容詞。"
   }
  ],
  "steps": [
   {
    "list": [
     "看空格前後",
     "判斷詞性",
     "選對衍生字"
    ],
    "hi": 0,
    "out": "先別急著看選項。"
   },
   {
    "list": [
     "看空格前後",
     "判斷詞性",
     "選對衍生字"
    ],
    "hi": 2,
    "out": "詞性對了，意思才會對。"
   }
  ]
 },
 {
  "sec": "7",
  "id": "A2",
  "title": "片語與句型：同位語子句、can't help",
  "page": "p.162～180",
  "say": "① <b>account for</b> 占（比例）、follow suit 跟著做、aside from 除了……還有。<br>② in the case of 就……而言、under the circumstances 在這種情況下、best of all 最棒的是。<br>③ 同位語子句：the fact／news／idea／theory <b>that</b> ＋ S ＋ V。<br>④ can't help ＋ V-ing ＝ can't help but ＋ 原形。",
  "formula": "the fact that S V　｜　can't help V-ing ＝ can't help but V",
  "space": "切換句型，看 that 和 help 後面怎麼接。",
  "trap": "寫成 can't help but touching；或把同位語的 that 省掉。",
  "q": {
   "q": "下列何者正確？",
   "answer": "c",
   "options": [
    {
     "c": "a",
     "text": "I can't help but laughing.",
     "why": "but 後面要接原形動詞。"
    },
    {
     "c": "b",
     "text": "I can't help to laugh.",
     "why": "help 後面不接 to V。"
    },
    {
     "c": "c",
     "text": "I can't help laughing."
    },
    {
     "c": "d",
     "text": "I can't help laugh.",
     "why": "要用 V-ing 或 but ＋ 原形。"
    }
   ]
  },
  "modes": [
   "can't help",
   "同位語 that"
  ],
  "views": [
   {
    "list": [
     "can't help ＋ V-ing",
     "can't help but ＋ 原形動詞",
     "兩者都是「忍不住」",
     "例：can't help sneezing"
    ],
    "hi": 1,
    "out": "but 之後一定是原形。"
   },
   {
    "list": [
     "the fact that S V",
     "the news that S V",
     "the idea that S V",
     "that 不可省略"
    ],
    "hi": 3,
    "out": "that 子句說明前面名詞的內容。"
   }
  ],
  "steps": [
   {
    "list": [
     "看前面的名詞（fact、news）",
     "接 that",
     "接完整的 S ＋ V"
    ],
    "hi": 0,
    "out": "名詞決定要不要同位語。"
   },
   {
    "list": [
     "看前面的名詞（fact、news）",
     "接 that",
     "接完整的 S ＋ V"
    ],
    "hi": 2,
    "out": "that 後面是完整句子。"
   }
  ]
 },
 {
  "sec": "7",
  "id": "A3",
  "title": "閱讀：身體比嘴巴更誠實",
  "page": "p.164～167",
  "say": "① Mehrabian 的研究：情緒溝通中，言語約 7%、語調 38%、<b>身體約 55%</b>。<br>② 說謊的三徵兆：動作僵硬、碰觸自己、眼睛移動方向。<br>③ 喜歡某人：眼睛看更久、不自覺模仿、腳與肩膀朝向對方。<br>④ 結論：留意身體語言，能讓人際互動更有意義。",
  "formula": "言語 7%　｜　語調 38%　｜　身體 55%",
  "space": "切換主題，看說謊和喜歡各有哪些徵兆。",
  "trap": "把眼睛的方向記反。慣用右手的人說謊時往右。",
  "q": {
   "q": "慣用右手的人說謊時，眼睛通常往哪個方向？",
   "answer": "d",
   "options": [
    {
     "c": "a",
     "text": "往左",
     "why": "往左是說真話時。"
    },
    {
     "c": "b",
     "text": "往上",
     "why": "課文沒有這樣說。"
    },
    {
     "c": "c",
     "text": "往下",
     "why": "課文沒有這樣說。"
    },
    {
     "c": "d",
     "text": "往右"
    }
   ]
  },
  "modes": [
   "說謊",
   "喜歡"
  ],
  "views": [
   {
    "list": [
     "手部動作少而僵硬",
     "摸臉、脖子、耳後",
     "慣用右手：說謊眼往右"
    ],
    "hi": 2,
    "out": "眼睛方向和慣用手有關。"
   },
   {
    "list": [
     "眼睛看更久、移開、再停留",
     "不自覺模仿對方",
     "腳與肩膀朝向對方"
    ],
    "hi": 1,
    "out": "對方往後靠，他也往後靠。"
   }
  ],
  "steps": [
   {
    "list": [
     "第 1 段：提出研究",
     "第 2 段：說謊的徵兆",
     "第 3 段：喜歡的徵兆",
     "第 4 段：結論"
    ],
    "hi": 0,
    "out": "先說明為什麼身體語言重要。"
   },
   {
    "list": [
     "第 1 段：提出研究",
     "第 2 段：說謊的徵兆",
     "第 3 段：喜歡的徵兆",
     "第 4 段：結論"
    ],
    "hi": 3,
    "out": "注意身體語言是解讀他人的好方法。"
   }
  ]
 },
 {
  "sec": "7",
  "id": "A4",
  "title": "短文 Power Poses 與主要、次要細節",
  "page": "p.163",
  "say": "① 心理學家 <b>Amy Cuddy</b> 提出 power posing。<br>② 高權力姿勢維持兩分鐘，身體會產生更多讓人感到主導的化學物質。<br>③ 低權力姿勢讓人覺得較不自信。<br>④ 閱讀策略：<b>主要細節</b>（理由、定義、論點）；<b>次要細節</b>（例子、事實、數據）。",
  "formula": "主要細節＝重點　｜　次要細節＝補充",
  "space": "切換兩種細節，看各包含哪些。",
  "trap": "把例子當成主要細節。例子、事實、數據是次要細節。",
  "q": {
   "q": "提出 power posing 概念的是誰？",
   "answer": "a",
   "options": [
    {
     "c": "a",
     "text": "Amy Cuddy"
    },
    {
     "c": "b",
     "text": "Albert Mehrabian",
     "why": "他提出言語與身體語言的比例。"
    },
    {
     "c": "c",
     "text": "Charles Darwin",
     "why": "他提出演化論。"
    },
    {
     "c": "d",
     "text": "Magnus Carlsen",
     "why": "他是西洋棋手。"
    }
   ]
  },
  "modes": [
   "主要細節",
   "次要細節"
  ],
  "views": [
   {
    "list": [
     "理由",
     "定義",
     "論點"
    ],
    "hi": 0,
    "out": "支撐主旨的重點。"
   },
   {
    "list": [
     "例子",
     "事實",
     "數據、統計"
    ],
    "hi": 2,
    "out": "用來補充說明主要細節。"
   }
  ],
  "steps": [
   {
    "list": [
     "讀每一段",
     "找主要細節",
     "找次要細節"
    ],
    "hi": 1,
    "out": "先抓住重點。"
   },
   {
    "list": [
     "讀每一段",
     "找主要細節",
     "找次要細節"
    ],
    "hi": 2,
    "out": "再看例子和數據怎麼支持。"
   }
  ]
 },
 {
  "sec": "8",
  "id": "B1",
  "title": "核心單字：易混字與動詞變化",
  "page": "p.186～204",
  "say": "① <b>economic</b>（經濟上的）≠ <b>economical</b>（節約的）。<br>② legal 合法的 ↔ illegal 非法的。<br>③ mercy 仁慈、merciless 殘忍的；obedient 順從的、obedience 服從。<br>④ strike ─ struck ─ struck；commit 犯（罪）。",
  "formula": "economic ≠ economical　｜　legal ↔ illegal",
  "space": "切換成對的字，比較意思差在哪。",
  "trap": "把 economic 和 economical 填反。",
  "q": {
   "q": "「省油的、經濟實惠的」要填哪個字？",
   "answer": "b",
   "options": [
    {
     "c": "a",
     "text": "economic",
     "why": "economic 是經濟上的。"
    },
    {
     "c": "b",
     "text": "economical"
    },
    {
     "c": "c",
     "text": "economy",
     "why": "economy 是名詞：經濟。"
    },
    {
     "c": "d",
     "text": "economics",
     "why": "economics 是經濟學。"
    }
   ]
  },
  "modes": [
   "成對易混",
   "動詞變化"
  ],
  "views": [
   {
    "list": [
     "economic 經濟上的／economical 節約的",
     "legal 合法的／illegal 非法的",
     "obedient 順從的／obedience 服從"
    ],
    "hi": 0,
    "out": "字尾不同，意思差很多。"
   },
   {
    "list": [
     "strike ─ struck ─ struck",
     "commit：犯（罪）、承諾",
     "tame：馴服"
    ],
    "hi": 0,
    "out": "strike 的過去式是 struck。"
   }
  ],
  "steps": [
   {
    "list": [
     "看空格的詞性",
     "找字根",
     "挑對字尾"
    ],
    "hi": 1,
    "out": "同一個字根有好幾個衍生字。"
   },
   {
    "list": [
     "看空格的詞性",
     "找字根",
     "挑對字尾"
    ],
    "hi": 2,
    "out": "意思看字尾。"
   }
  ]
 },
 {
  "sec": "8",
  "id": "B2",
  "title": "片語與句型：of which/whom、high time",
  "page": "p.186～204",
  "say": "① lead to 導致、deal with 處理、go about 進行、take pleasure in ＋ V-ing 以……為樂。<br>② What's more（此外）、Worse still（更糟的是）用來層層加重。<br>③ 數量詞 ＋ of which／whom：many <b>of whom</b> have fun。<br>④ <b>It is high time that</b> ＋ S ＋ 過去式：早該做了。",
  "formula": "N, some of which/whom + V　｜　It is high time that S + 過去式",
  "space": "切換句型，比較 whom、which 和 high time。",
  "trap": "用 them、it 連接兩個句子；high time 後面用現在式。",
  "q": {
   "q": "下列何者正確？",
   "answer": "c",
   "options": [
    {
     "c": "a",
     "text": "It is high time that we deal with the problem.",
     "why": "high time 後面接過去式。"
    },
    {
     "c": "b",
     "text": "It is high time that we will deal with the problem.",
     "why": "不能接 will。"
    },
    {
     "c": "c",
     "text": "It is high time that we dealt with the problem."
    },
    {
     "c": "d",
     "text": "It is high time that we dealing with the problem.",
     "why": "動詞形態不對。"
    }
   ]
  },
  "modes": [
   "數量詞＋of whom/which",
   "補充詞"
  ],
  "views": [
   {
    "list": [
     "指人用 whom：one of whom is a boy",
     "指物用 which：some of which were written by Dahl",
     "前面要有逗號"
    ],
    "hi": 0,
    "out": "人用 whom、物用 which。"
   },
   {
    "list": [
     "What's more：此外",
     "Worse still：更糟的是",
     "放句首，後面接逗號"
    ],
    "hi": 1,
    "out": "用來把壞處一項接一項說下去。"
   }
  ],
  "steps": [
   {
    "list": [
     "先寫完整的主句",
     "加上逗號",
     "接 數量詞 of which/whom ＋ V"
    ],
    "hi": 2,
    "out": "不能直接加 them 或 it。"
   },
   {
    "list": [
     "先寫完整的主句",
     "加上逗號",
     "接 數量詞 of which/whom ＋ V"
    ],
    "hi": 0,
    "out": "主句要先完整。"
   }
  ]
 },
 {
  "sec": "8",
  "id": "B3",
  "title": "閱讀：大象觀光的黑暗面",
  "page": "p.188～191",
  "say": "① 1989 年泰國禁止伐木，約 70% 的大象轉作觀光。<br>② 幼象被誘捕、非法賣給業者；保護小象的<b>母象</b>可能被射殺。<br>③ 幼象被關進小籠子毒打、以尖釘刺，被迫順從；馴服後長時間載客，造成永久背傷、筋疲力竭。<br>④ 有需求才有供給：避開從大象觀光獲利的公司，改去三座國家公園。",
  "formula": "需求 → 捕捉 → 虐待馴服 → 載客傷害 → 呼籲拒絕",
  "space": "切換原因與傷害，看每一環。",
  "trap": "以為是公象帶領象群。課文說的是母象。",
  "q": {
   "q": "作者建議遊客怎麼做？",
   "answer": "d",
   "options": [
    {
     "c": "a",
     "text": "多騎幾次大象",
     "why": "作者反對騎大象。"
    },
    {
     "c": "b",
     "text": "向觀光業者抱怨",
     "why": "課文沒有這樣建議。"
    },
    {
     "c": "c",
     "text": "買象牙紀念品",
     "why": "象牙交易也是被反對的。"
    },
    {
     "c": "d",
     "text": "去三座國家公園看野生大象"
    }
   ]
  },
  "modes": [
   "原因",
   "傷害"
  ],
  "views": [
   {
    "list": [
     "遊客需求高",
     "幼象被非法捕捉",
     "被關進小籠子毒打、以尖釘刺"
    ],
    "hi": 0,
    "out": "有需求才有供給。"
   },
   {
    "list": [
     "被迫長時間載客",
     "脊椎永久背傷",
     "食物與水不足",
     "工作時被象鉤打"
    ],
    "hi": 1,
    "out": "脊椎容易受上方壓力傷害。"
   }
  ],
  "steps": [
   {
    "list": [
     "第 1 段：騎象是重頭戲",
     "第 2 段：誘捕與馴服",
     "第 3 段：載客的傷害",
     "第 4 段：呼籲遊客"
    ],
    "hi": 1,
    "out": "Worse 之前先看原因。"
   },
   {
    "list": [
     "第 1 段：騎象是重頭戲",
     "第 2 段：誘捕與馴服",
     "第 3 段：載客的傷害",
     "第 4 段：呼籲遊客"
    ],
    "hi": 3,
    "out": "最後提出解決辦法。"
   }
  ]
 },
 {
  "sec": "8",
  "id": "B4",
  "title": "短文 Ivory 與作者目的 PIE",
  "page": "p.187",
  "say": "① elephant 源自希臘字 elephas，意思是象牙。<br>② 大象用長牙挖土、舉物、剝樹皮、自衛。<br>③ 每年多達 35,000 頭大象因象牙被殺，約每 15 分鐘一頭。<br>④ 作者目的 <b>PIE</b>：說服 persuade、告知 inform、娛樂 entertain。",
  "formula": "P 說服　｜　I 告知　｜　E 娛樂",
  "space": "切換 PIE 與象牙知識。",
  "trap": "把呼籲行動的標語當成單純告知。",
  "q": {
   "q": "呼籲「Say no to ivory products」的文字，目的是什麼？",
   "answer": "a",
   "options": [
    {
     "c": "a",
     "text": "說服讀者採取行動"
    },
    {
     "c": "b",
     "text": "娛樂讀者",
     "why": "它不是為了好玩。"
    },
    {
     "c": "c",
     "text": "中立地告知資訊",
     "why": "它要求讀者行動。"
    },
    {
     "c": "d",
     "text": "描寫風景",
     "why": "文中沒有風景描寫。"
    }
   ]
  },
  "modes": [
   "PIE",
   "象牙知識"
  ],
  "views": [
   {
    "list": [
     "P：persuade 說服（要讀者行動）",
     "I：inform 告知（中立提供資訊）",
     "E：entertain 娛樂（常用角色呈現）"
    ],
    "hi": 0,
    "out": "呼籲式的標語通常是說服。"
   },
   {
    "list": [
     "elephant 源自希臘字 elephas",
     "長牙：挖土、舉物、剝樹皮、自衛",
     "每 15 分鐘就有一頭大象被盜獵"
    ],
    "hi": 2,
    "out": "數字讓說服更有力。"
   }
  ],
  "steps": [
   {
    "list": [
     "讀文字的語氣",
     "找出想要讀者做什麼",
     "套進 P、I、E"
    ],
    "hi": 1,
    "out": "有沒有要讀者行動是關鍵。"
   },
   {
    "list": [
     "讀文字的語氣",
     "找出想要讀者做什麼",
     "套進 P、I、E"
    ],
    "hi": 2,
    "out": "要行動就是說服。"
   }
  ]
 },
 {
  "sec": "9",
  "id": "C1",
  "title": "核心單字：衍生字與不規則動詞",
  "page": "p.210～229",
  "say": "① 衍生字：exaggerate／exaggeration、devote／devotion、hospitable／hospitality、enthusiastic／enthusiasm。<br>② kneel ─ <b>knelt</b> ─ knelt；cast ─ cast ─ cast。<br>③ authorities（當局）≠ authority（權力）。<br>④ accommodations 是住宿；pilgrim 是朝聖者。",
  "formula": "kneel ─ knelt ─ knelt　｜　cast ─ cast ─ cast",
  "space": "切換衍生字與動詞變化。",
  "trap": "把 authorities（當局）和 authority（權力）混用。",
  "q": {
   "q": "「當局、主管單位」要用哪個字？",
   "answer": "b",
   "options": [
    {
     "c": "a",
     "text": "authority",
     "why": "單數常指「權力」。"
    },
    {
     "c": "b",
     "text": "authorities"
    },
    {
     "c": "c",
     "text": "authorize",
     "why": "那是動詞：授權。"
    },
    {
     "c": "d",
     "text": "author",
     "why": "那是作者。"
    }
   ]
  },
  "modes": [
   "衍生字",
   "不規則動詞"
  ],
  "views": [
   {
    "list": [
     "exaggerate → exaggeration",
     "devote → devotion",
     "hospitable → hospitality",
     "enthusiastic → enthusiasm"
    ],
    "hi": 2,
    "out": "-able 形容詞變成 -ity 名詞。"
   },
   {
    "list": [
     "kneel ─ knelt ─ knelt",
     "cast ─ cast ─ cast",
     "pierce 是規則動詞，過去式 pierced"
    ],
    "hi": 0,
    "out": "跪下的過去式是 knelt。"
   }
  ],
  "steps": [
   {
    "list": [
     "看空格的詞性",
     "找字根",
     "挑對字尾或三態"
    ],
    "hi": 1,
    "out": "先找字根。"
   },
   {
    "list": [
     "看空格的詞性",
     "找字根",
     "挑對字尾或三態"
    ],
    "hi": 2,
    "out": "再決定變化。"
   }
  ]
 },
 {
  "sec": "9",
  "id": "C2",
  "title": "片語與句型：否定副詞倒裝",
  "page": "p.210～229",
  "say": "① set out 出發、send ... off 送行、in the meantime 在此期間。<br>② all manner of 各式各樣的、be looking to 打算。<br>③ 否定副詞（Never、Seldom、Hardly、Rarely、Barely）放句首要<b>倒裝</b>。<br>④ It is no exaggeration to say that ... 毫不誇張地說。",
  "formula": "有 be／助動詞：對調　｜　一般動詞：do／does／did ＋ 原形",
  "space": "切換兩種倒裝方式。",
  "trap": "一般動詞倒裝時忘了加 do/does/did，或動詞沒有還原。",
  "q": {
   "q": "「Seldom ＿＿ abroad.」要怎麼填？",
   "answer": "c",
   "options": [
    {
     "c": "a",
     "text": "they travel",
     "why": "否定副詞在句首要倒裝。"
    },
    {
     "c": "b",
     "text": "do they travels",
     "why": "do 後面要用原形。"
    },
    {
     "c": "c",
     "text": "do they travel"
    },
    {
     "c": "d",
     "text": "they do travel",
     "why": "do 要放到主詞前面。"
    }
   ]
  },
  "modes": [
   "有助動詞／be",
   "一般動詞"
  ],
  "views": [
   {
    "list": [
     "Never would Ted lie",
     "Rarely can such generosity be seen",
     "助動詞放到主詞前"
    ],
    "hi": 0,
    "out": "助動詞和主詞對調。"
   },
   {
    "list": [
     "Rarely does Melissa go out",
     "借用 do／does／did",
     "動詞改回原形"
    ],
    "hi": 1,
    "out": "要借 do 來倒裝。"
   }
  ],
  "steps": [
   {
    "list": [
     "把否定副詞放到句首",
     "有助動詞就對調",
     "一般動詞加 do 並還原動詞"
    ],
    "hi": 0,
    "out": "第一步是移到句首。"
   },
   {
    "list": [
     "把否定副詞放到句首",
     "有助動詞就對調",
     "一般動詞加 do 並還原動詞"
    ],
    "hi": 2,
    "out": "do 之後動詞要用原形。"
   }
  ]
 },
 {
  "sec": "9",
  "id": "C3",
  "title": "閱讀：大甲媽祖遶境",
  "page": "p.212～215",
  "say": "① 每年超過 500 萬人參與，為期九天、行經 300 多公里。<br>② 從大甲鎮瀾宮出發；日期與時辰由廟方在元宵節<b>擲筊</b>決定。<br>③ 約 20 萬香客步行，參拜 100 多座廟；沿途有免費食物、盥洗設施與住宿。<br>④ 有人跪趴在路面讓神轎通過，祈求好運；遶境被指定為台灣重要的國家民俗。",
  "formula": "500 萬人　｜　九天　｜　300 公里",
  "space": "切換遶境、款待與白沙屯的比較。",
  "trap": "把大甲和白沙屯弄混：大甲固定九天八夜，白沙屯不固定。",
  "q": {
   "q": "廟方怎麼決定遶境的確切日期與時辰？",
   "answer": "d",
   "options": [
    {
     "c": "a",
     "text": "抽籤選日",
     "why": "課文說的是擲筊。"
    },
    {
     "c": "b",
     "text": "由市政府公告",
     "why": "由廟方決定。"
    },
    {
     "c": "c",
     "text": "依天氣預報",
     "why": "與天氣預報無關。"
    },
    {
     "c": "d",
     "text": "在元宵節擲筊"
    }
   ]
  },
  "modes": [
   "遶境",
   "款待與祈福",
   "大甲與白沙屯"
  ],
  "views": [
   {
    "list": [
     "大甲鎮瀾宮出發",
     "約 20 萬人步行",
     "參拜 100 多座廟"
    ],
    "hi": 0,
    "out": "從鎮瀾宮出發。"
   },
   {
    "list": [
     "免費食物",
     "盥洗設施與住宿",
     "跪趴路面，祈求好運"
    ],
    "hi": 2,
    "out": "鑽轎腳是祈福的方式。"
   },
   {
    "list": [
     "大甲：固定九天八夜",
     "白沙屯：日期與天數不固定",
     "白沙屯乘粉紅色神轎"
    ],
    "hi": 1,
    "out": "白沙屯由媽祖決定路線。"
   }
  ],
  "steps": [
   {
    "list": [
     "第 1 段：規模",
     "第 2 段：日期與路程",
     "第 3 段：場面與款待",
     "第 4 段：國家民俗"
    ],
    "hi": 1,
    "out": "日期由擲筊決定。"
   },
   {
    "list": [
     "第 1 段：規模",
     "第 2 段：日期與路程",
     "第 3 段：場面與款待",
     "第 4 段：國家民俗"
    ],
    "hi": 3,
    "out": "結論點出重要性。"
   }
  ]
 },
 {
  "sec": "9",
  "id": "C4",
  "title": "短文 The Hajj 與描述性文章",
  "page": "p.210～211",
  "say": "① 描述性文章：<b>主旨、細節、結論</b>，細節之間沒有因果、順序或衝突。<br>② Hajj：每年超過 200 萬穆斯林到沙烏地阿拉伯的麥加朝聖。<br>③ 繞行立方體的卡巴天房，為期五天。<br>④ 第一次朝覲由穆罕默德組織；朝聖者相信能洗淨過去的罪，並強化與阿拉的關係。",
  "formula": "主旨 → 許多細節 → 結論",
  "space": "切換文章結構與 Hajj 重點。",
  "trap": "以為描述性文章的細節要依時間或因果排列。",
  "q": {
   "q": "第一次朝覲（Hajj）是誰組織的？",
   "answer": "a",
   "options": [
    {
     "c": "a",
     "text": "穆罕默德"
    },
    {
     "c": "b",
     "text": "易卜拉欣",
     "why": "他建造的是卡巴。"
    },
    {
     "c": "c",
     "text": "Cuddy",
     "why": "她是 Lesson 7 的心理學家。"
    },
    {
     "c": "d",
     "text": "Mazu",
     "why": "媽祖是遶境的神。"
    }
   ]
  },
  "modes": [
   "描述性文章",
   "Hajj"
  ],
  "views": [
   {
    "list": [
     "有一個主旨",
     "有許多彼此獨立的細節",
     "最後有結論"
    ],
    "hi": 1,
    "out": "細節之間沒有因果或順序。"
   },
   {
    "list": [
     "麥加，沙烏地阿拉伯",
     "每年 200 萬人以上",
     "繞行卡巴，五天"
    ],
    "hi": 0,
    "out": "穆斯林一生至少朝聖一次。"
   }
  ],
  "steps": [
   {
    "list": [
     "提出主旨",
     "列出許多細節",
     "寫出結論"
    ],
    "hi": 1,
    "out": "細節彼此獨立。"
   },
   {
    "list": [
     "提出主旨",
     "列出許多細節",
     "寫出結論"
    ],
    "hi": 2,
    "out": "結論回扣主旨。"
   }
  ]
 }
];

const PLANS = {
 "7": {
  "title": "Lesson 7 Bodies Speak Louder Than Words",
  "plan": {
   "goal": "會用衍生字、同位語子句與 can't help，並讀懂肢體語言的文章。",
   "prereq": "Lesson 4～6 的字彙與句型。",
   "time": "約 3 節課。課本第 7 課。"
  }
 },
 "8": {
  "title": "Lesson 8 Elephant Abuse",
  "plan": {
   "goal": "分清易混字，會用數量詞＋of which/whom 與 high time，並判斷作者目的。",
   "prereq": "Lesson 7 的衍生字。",
   "time": "約 3 節課。課本第 8 課。"
  }
 },
 "9": {
  "title": "Lesson 9 Mazu Mania",
  "plan": {
   "goal": "會用否定副詞倒裝，並用描述性文章的結構讀懂媽祖遶境。",
   "prereq": "Lesson 8 的句型。",
   "time": "約 3 節課。課本第 9 課。"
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

const SPEC = {
 "lessonId": "ENG_H2_S3",
 "title": "高二英文 Lessons 7–9・圖解教材",
 "eyebrow": "英文 ・ Lessons 7～9 ・ 高二上 ・ 第三次月考",
 "h1": "肢體語言、大象觀光、媽祖遶境",
 "h1small": "字彙、片語句型與三篇閱讀",
 "subject": "ENG",
 "unit": "ENG-H2-S3",
 sections: Object.keys(PLANS).map((id) => ({
  id: id, short: "Lesson " + id, title: PLANS[id].title, plan: PLANS[id].plan,
  cards: CARDS.filter((c) => c.sec === id).map(toCard)
 })),
 footer: ["<li>內容依長榮版英文 Lesson 7 Bodies Speak Louder Than Words、Lesson 8 Elephant Abuse、Lesson 9 Mazu Mania，p.162～229改寫。</li>","<li>圖為流程示意，內容以課本為準。</li>"],
 script: SCRIPT
};

const GPT_FIGS = {
  A1: [["A1", "核心單字：詞性與衍生字"], ["A5", "Lesson 7 單字表（一）"], ["A6", "Lesson 7 單字表（二）"]],
  A2: [["A2", "片語與句型：同位語子句、can't help"]],
  A3: [["A3", "閱讀：身體比嘴巴更誠實"]],
  A4: [["A4", "短文 Power Poses 與主要、次要細節"]],
  B1: [["B1", "核心單字：易混字與動詞變化"], ["B5", "Lesson 8 單字表（一）"], ["B6", "Lesson 8 單字表（二）"]],
  B2: [["B2", "片語與句型：of which/whom、high time"]],
  B3: [["B3", "閱讀：大象觀光的黑暗面"]],
  B4: [["B4", "短文 Ivory 與作者目的 PIE"]],
  C1: [["C1", "核心單字：衍生字與不規則動詞"], ["C5", "Lesson 9 單字表（一）"], ["C6", "Lesson 9 單字表（二）"]],
  C2: [["C2", "片語與句型：否定副詞倒裝"]],
  C3: [["C3", "閱讀：大甲媽祖遶境"]],
  C4: [["C4", "短文 The Hajj 與描述性文章"]]
};
SPEC.sections.forEach((sec) => sec.cards.forEach((c) => {
  if (GPT_FIGS[c.id]) c.figs = GPT_FIGS[c.id].map(([k, cap]) => ({ src: "img/ENG3_" + k + "_gpt.jpg", cap: cap }));
}));
module.exports = SPEC;
