/* js/data/IvyClozeData.js — 常春藤英文克漏字（2026-12-09）。

   靜態資料：每天一份單字／片語（照常春藤講義「單字片語整理」逐字登錄），
   並依當天的單字與片語，由 AI 事先出好的克漏字練習（每篇 5～6 個空格、
   四選一）。新增某天的內容時，在 days 陣列最後加一筆即可。

   資料規則（tests/regression/IvyClozeRegression.js 會檢查）：
   - words／phrases 的每一項都要至少出現在一個空格的 target（確保每個單字都考到）；
   - passage.text 內的 {n} 與 blanks 的 no 一一對應；
   - passage.sentences（選填）：逐句英中對照 [{en, zh}]，en 為填入正解後的完整句，逐句以空格接回須等於填入正解的 text；對答案後顯示；
   - 每個空格有四個不重複的選項，answer 必須是其中之一，且附中文解析 why；
   - 一個空格只能有一個合理答案：干擾項要在詞性、語意或搭配上明確不符。 */
window.AHS = window.AHS || {};
AHS.IvyClozeData = {
  days: [
    {
      id: "2026-11-01",
      label: "11/1",
      words: [
        { en: "talented", kk: "ˋtæləntɪd", pos: "a.", zh: "有天分的；有才華的" },
        { en: "assistant", kk: "əˋsɪstənt", pos: "n. / a.", zh: "助手，助理；助理的" },
        { en: "mission", kk: "ˋmɪʃən", pos: "n.", zh: "任務；使命，天職" },
        { en: "claim", kk: "klem", pos: "vt. / n.", zh: "宣稱；索取（錢）；領取；奪取（生命）／說法，聲稱" },
        { en: "riches", kk: "ˋrɪtʃɪz", pos: "n.", zh: "財富（恆用複數）" },
        { en: "harm", kk: "hɑrm", pos: "vt. / n.", zh: "傷害，危害" },
        { en: "kingdom", kk: "ˋkɪŋdəm", pos: "n.", zh: "王國", extra: true },
        { en: "opportunity", kk: "͵ɑpɚˋtjunətɪ", pos: "n.", zh: "機會，良機", extra: true },
        { en: "expedition", kk: "͵ɛkspɪˋdɪʃən", pos: "n.", zh: "遠征；探險隊", extra: true },
        { en: "voyage", kk: "ˋvɔɪɪdʒ", pos: "n. / vi.", zh: "航行，航海", extra: true },
        { en: "legendary", kk: "ˋlɛdʒənd͵ɛrɪ", pos: "adj.", zh: "傳說的，傳奇的", extra: true },
        { en: "mysterious", kk: "mɪsˋtɪrɪəs", pos: "a.", zh: "神祕的", extra: true }
      ],
      phrases: [
        { en: "be home to", zh: "是⋯⋯的大本營／聚集地／所在地",
          example: "The forest is home to many different types of animals.", exampleZh: "這座森林裡有許多不同種類的動物。",
          example2: "Australia is home to unique animals like kangaroos and koalas.", example2Zh: "澳洲是袋鼠與無尾熊等獨特動物的所在地。" },
        { en: "come to light", zh: "（真相）為人所知，被揭露",
          example: "You should never lie to others. In the end, the truth will come to light.", exampleZh: "你不應該欺騙他人。最後，真相會為人所知。" }
      ],
      passages: [
        {
          id: "2026-11-01-p1",
          title: "The Treasure of Captain Reed",
          sentences: [
            { en: "Captain Reed is a legendary pirate.", zh: "里德船長是一位傳奇海盜。" },
            { en: "He was so famous that people have sung songs and written books about his adventures for three hundred years.", zh: "他名氣大到三百年來人們一直為他的冒險唱歌、寫書。" },
            { en: "According to the stories, he gathered great riches from ships all over the world and hid them on a faraway island.", zh: "根據這些故事，他從世界各地的船隻搜刮了大量財富，並把它們藏在一座遙遠的島上。" },
            { en: "Many people have tried to find them.", zh: "許多人都試著找出這些寶藏。" },
            { en: "Last year, a team of scientists went on an expedition to the South Pacific.", zh: "去年，一支科學家團隊前往南太平洋探險。" },
            { en: "The voyage took them almost two months, and they faced storms and strong winds on the way.", zh: "這趟航行花了他們將近兩個月，途中還遇上暴風雨和強風。" },
            { en: "In the end, they did not find any gold.", zh: "最後，他們沒有找到任何黃金。" },
            { en: "However, many people believe that the real story of Captain Reed will finally come to light.", zh: "然而，許多人相信里德船長的真實故事終將真相大白。" }
          ],
          text: "Captain Reed is a {1} pirate. He was so famous that people have sung songs and written books about his adventures for three hundred years. According to the stories, he gathered great {2} from ships all over the world and hid them on a faraway island. Many people have tried to find them. Last year, a team of scientists went on an {3} to the South Pacific. The {4} took them almost two months, and they faced storms and strong winds on the way. In the end, they did not find any gold. However, many people believe that the real story of Captain Reed will finally {5}.",
          blanks: [
            { no: 1, target: "legendary", options: ["talented", "legendary", "kingdom", "voyage"], answer: "legendary",
              why: "後面說他的冒險故事被傳唱、書寫了三百年，是「傳奇的」海盜，用形容詞 legendary。talented 是「有天分的」，kingdom、voyage 是名詞。" },
            { no: 2, target: "riches", options: ["harm", "riches", "mission", "claim"], answer: "riches",
              why: "從船上蒐集大量「財富」，且後句用 them 代替，可知是複數名詞 riches（恆用複數）。harm 是傷害，mission 是任務，claim 是說法，都不能被「蒐集」。" },
            { no: 3, target: "expedition", options: ["assistant", "expedition", "opportunity", "island"], answer: "expedition",
              why: "go on an expedition 是「去遠征／探險」。an opportunity 後面要接 to V，且不能 go on；an assistant 是人，不能 go on。" },
            { no: 4, target: "voyage", options: ["voyage", "harm", "riches", "kingdom"], answer: "voyage",
              why: "「航行」花了將近兩個月，並遇到暴風雨，是 voyage。其他選項都不是可以「花兩個月」的事。" },
            { no: 5, target: "come to light", options: ["come to light", "be home to", "take part", "fall asleep"], answer: "come to light",
              why: "真相「終於被揭露」是 come to light，助動詞 will 後接原形。be home to 要接地點名詞；take part 要接 in；fall asleep 語意不通。" }
          ]
        },
        {
          id: "2026-11-01-p2",
          title: "Mia and the Queen",
          sentences: [
            { en: "Once upon a time, a small kingdom lay between two tall mountains.", zh: "從前從前，有一個小王國位在兩座高山之間。" },
            { en: "The forest around it is home to many rare birds.", zh: "王國周圍的森林是許多珍稀鳥類的家。" },
            { en: "In the castle lived a talented young girl named Mia; everyone said she had a gift for music, painting, and poetry.", zh: "城堡裡住著一位名叫米亞、很有才華的年輕女孩；大家都說她在音樂、繪畫和詩歌方面很有天分。" },
            { en: "One day, the queen chose Mia as her assistant because she was so clever.", zh: "有一天，王后因為米亞非常聰明，選她當自己的助手。" },
            { en: "The queen gave her a secret mission: to carry a letter to the king of a faraway land.", zh: "王后交給她一項祕密任務：把一封信送去給遠方國度的國王。" }
          ],
          text: "Once upon a time, a small {1} lay between two tall mountains. The forest around it {2} many rare birds. In the castle lived a {3} young girl named Mia; everyone said she had a gift for music, painting, and poetry. One day, the queen chose Mia as her {4} because she was so clever. The queen gave her a secret {5}: to carry a letter to the king of a faraway land.",
          blanks: [
            { no: 1, target: "kingdom", options: ["kingdom", "voyage", "mission", "claim"], answer: "kingdom",
              why: "位在兩座山之間、裡面有城堡、有女王和國王，所以是小「王國」kingdom。" },
            { no: 2, target: "be home to", options: ["is home to", "comes to light", "takes place", "makes sense"], answer: "is home to",
              why: "後面接受詞 many rare birds，「森林是許多稀有鳥類的棲息地」用 be home to。其餘三個片語都是不及物，後面不能直接接受詞。" },
            { no: 3, target: "talented", options: ["talented", "mysterious", "legendary", "assistant"], answer: "talented",
              why: "說她對音樂、繪畫、詩都有天分，是「有才華的」talented。a 後面不能接以母音開頭的 assistant；legendary、mysterious 語意不符。" },
            { no: 4, target: "assistant", options: ["assistant", "riches", "harm", "voyage"], answer: "assistant",
              why: "女王選她當自己的「助手」，用 assistant。chose Mia as her … 後面要接可以指人的名詞。" },
            { no: 5, target: "mission", options: ["mission", "kingdom", "harm", "riches"], answer: "mission",
              why: "冒號後面說明的是「要去送信」這項任務，所以是 mission。" }
          ]
        },
        {
          id: "2026-11-01-p3",
          title: "Are Online Games Really Bad?",
          sentences: [
            { en: "Many parents claim that online games do great harm to teenagers' eyes and grades.", zh: "許多家長聲稱線上遊戲對青少年的眼睛和成績有很大的傷害。" },
            { en: "However, a recent study found that this is not always true.", zh: "然而，最近一項研究發現，事情並不總是如此。" },
            { en: "Some games ask players to solve puzzles, so they give teens an opportunity to practice thinking skills.", zh: "有些遊戲要玩家解謎，所以它們給了青少年練習思考能力的機會。" },
            { en: "In one game, players must open a mysterious door in an old castle; no one knows what is behind it until all the clues are put together.", zh: "在某款遊戲中，玩家必須打開古堡裡一扇神祕的門；在所有線索拼湊起來之前，沒有人知道門後有什麼。" },
            { en: "Taiwan is home to many young game designers who hope to create such games.", zh: "臺灣有許多年輕的遊戲設計師，希望能創作出這樣的遊戲。" }
          ],
          text: "Many parents {1} that online games do great {2} to teenagers' eyes and grades. However, a recent study found that this is not always true. Some games ask players to solve puzzles, so they give teens an {3} to practice thinking skills. In one game, players must open a {4} door in an old castle; no one knows what is behind it until all the clues are put together. Taiwan {5} many young game designers who hope to create such games.",
          blanks: [
            { no: 1, target: "claim", options: ["claim", "harm", "assistant", "expedition"], answer: "claim",
              why: "claim that ⋯ 是「宣稱⋯⋯」，主詞 Many parents 後面接原形動詞 claim。harm 當動詞不能接 that 子句。" },
            { no: 2, target: "harm", options: ["harm", "riches", "mission", "kingdom"], answer: "harm",
              why: "do great harm to ⋯ 是「對⋯⋯造成很大傷害」，這裡 harm 當不可數名詞。" },
            { no: 3, target: "opportunity", options: ["opportunity", "expedition", "illness", "island"], answer: "opportunity",
              why: "give teens an opportunity to V 是「給青少年練習的機會」。an 後面接母音開頭；expedition、illness、island 都不能接 to practice。" },
            { no: 4, target: "mysterious", options: ["mysterious", "talented", "harm", "voyage"], answer: "mysterious",
              why: "沒有人知道門後是什麼，所以是「神祕的」門。talented 只能形容人，harm、voyage 是名詞。" },
            { no: 5, target: "be home to", options: ["is home to", "comes to light", "takes place", "makes sense"], answer: "is home to",
              why: "「台灣是許多年輕遊戲設計師的所在地」用 is home to，後面接 many young game designers。" }
          ]
        }
      ]
    },
    {
      id: "2026-11-02",
      label: "11/2",
      words: [
        { en: "various", kk: "ˋvɛrɪəs", pos: "a.", zh: "許多不同的，各式各樣的" },
        { en: "vary", kk: "ˋvɛrɪ", pos: "vt. / vi.", zh: "改變；變化，相異，有不同之處" },
        { en: "represent", kk: "͵rɛprɪˋzɛnt", pos: "vt.", zh: "代表；象徵" },
        { en: "victory", kk: "ˋvɪktərɪ", pos: "n.", zh: "勝利" },
        { en: "force", kk: "fors", pos: "vt. / n.", zh: "強迫；擠進，強行通過／武力，暴力；力" },
        { en: "fortune", kk: "ˋfɔrtʃən", pos: "n.", zh: "命運（可數）；運氣（不可數）；財富" },
        { en: "emperor", kk: "ˋɛmpərɚ", pos: "n.", zh: "皇帝" },
        { en: "base", kk: "bes", pos: "n. / vt.", zh: "底部，基部；（軍事）基地；（棒球）壘／以⋯⋯為基礎" },
        { en: "mystery", kk: "ˋmɪstərɪ", pos: "n.", zh: "神祕，神祕難解的事物" },
        { en: "fantasy", kk: "ˋfæntəsɪ", pos: "n.", zh: "幻想；奇幻（小說／文學）", extra: true },
        { en: "defeat", kk: "dɪˋfit", pos: "n. / vt.", zh: "失敗／擊敗，戰勝", extra: true },
        { en: "furthermore", kk: "ˋfɝðɚˋmor", pos: "adv.", zh: "而且", extra: true },
        { en: "explanation", kk: "͵ɛkspləˋneʃən", pos: "n.", zh: "解釋，說明", extra: true },
        { en: "inspire", kk: "ɪnˋspaɪr", pos: "vt.", zh: "鼓舞，激勵，啟發", extra: true }
      ],
      phrases: [
        { en: "vary between A and B", zh: "在 A 和 B 之間各異",
          example: "The waiting time varies between 30 minutes and an hour.", exampleZh: "等候時間從三十分鐘到一小時不等。" },
        { en: "base A on / upon B", zh: "A 根據 B 為基礎",
          example: "The director based the movie on a true story.", exampleZh: "導演根據一個真實的故事拍這部片子。" }
      ],
      passages: [
        {
          id: "2026-11-02-p1",
          title: "The Emperor's Army",
          sentences: [
            { en: "Two thousand years ago, a powerful emperor ruled a huge land.", zh: "兩千年前，一位強大的皇帝統治著一片廣大的土地。" },
            { en: "His army was famous across the region, and under his command the soldiers won great victory in many battles.", zh: "他的軍隊在整個地區赫赫有名，士兵們在他的指揮下，在許多戰役中贏得了重大勝利。" },
            { en: "When enemies tried to defeat him, he led his troops into battle himself.", zh: "當敵人想打敗他時，他親自率領部隊上戰場。" },
            { en: "Once, a rival general tried to force the people of a small town to join his army, but the townspeople refused.", zh: "有一次，一位敵對的將軍想強迫一座小鎮的居民加入他的軍隊，但鎮民們拒絕了。" },
            { en: "The emperor built his main base on a hill, where his soldiers could see the enemy coming from far away.", zh: "皇帝把主要基地建在山丘上，他的士兵在那裡可以看見敵人從遠方而來。" }
          ],
          text: "Two thousand years ago, a powerful {1} ruled a huge land. His army was famous across the region, and under his command the soldiers won great {2} in many battles. When enemies tried to {3} him, he led his troops into battle himself. Once, a rival general tried to {4} the people of a small town to join his army, but the townspeople refused. The emperor built his main {5} on a hill, where his soldiers could see the enemy coming from far away.",
          blanks: [
            { no: 1, target: "emperor", options: ["emperor", "fantasy", "mystery", "fortune"], answer: "emperor",
              why: "統治一大片土地、擁有軍隊的人是「皇帝」emperor；其餘三個都不是人。" },
            { no: 2, target: "victory", options: ["victory", "explanation", "emperor", "base"], answer: "victory",
              why: "在許多戰役中贏得「勝利」，用 win victory。explanation、emperor、base 都不能搭配 won great。" },
            { no: 3, target: "defeat", options: ["defeat", "inspire", "represent", "vary"], answer: "defeat",
              why: "敵人想要「擊敗」他，tried to defeat him。inspire（激勵）、represent（代表）、vary（改變）放進去語意都不對。" },
            { no: 4, target: "force", options: ["force", "vary", "represent", "base"], answer: "force",
              why: "force sb to V 是「強迫某人做某事」，townspeople 拒絕了，語意相符。其他三個動詞都沒有 force sb to V 的用法。" },
            { no: 5, target: "base", options: ["base", "fantasy", "fortune", "victory"], answer: "base",
              why: "軍隊蓋在山上、可以遠遠看見敵人的是「基地」base（軍事用語）。" }
          ]
        },
        {
          id: "2026-11-02-p2",
          title: "Flags and Colors",
          sentences: [
            { en: "Flags come in various shapes and colors.", zh: "旗子有各式各樣的形狀和顏色。" },
            { en: "On many national flags, each color represents a different idea.", zh: "在許多國旗上，每一種顏色都代表不同的意涵。" },
            { en: "For example, red may stand for bravery, and white for peace.", zh: "例如，紅色可能代表勇敢，白色代表和平。" },
            { en: "In size, flags vary between tiny paper ones and giant ones hung in stadiums.", zh: "在尺寸上，旗子從小小的紙旗到掛在體育場裡的巨型旗子都有。" },
            { en: "Many modern flag designs are based on old signs of royal families.", zh: "許多現代旗幟的設計是以古代王室的標誌為基礎。" },
            { en: "In ancient times, soldiers raised flags to inspire tired friends to keep fighting.", zh: "在古代，士兵們舉起旗子，激勵疲憊的同伴繼續作戰。" }
          ],
          text: "Flags come in {1} shapes and colors. On many national flags, each color {2} a different idea. For example, red may stand for bravery, and white for peace. In size, flags {3} tiny paper ones and giant ones hung in stadiums. Many modern flag designs {4} old signs of royal families. In ancient times, soldiers raised flags to {5} tired friends to keep fighting.",
          blanks: [
            { no: 1, target: "various", options: ["various", "vary", "represent", "victory"], answer: "various",
              why: "修飾複數名詞 shapes and colors，需要形容詞，various = 各式各樣的。vary 是動詞。" },
            { no: 2, target: "represent", options: ["represents", "defeats", "forces", "fantasies"], answer: "represents",
              why: "每種顏色「代表」一個不同的概念，主詞 each color 是第三人稱單數，用 represents。" },
            { no: 3, target: "vary between A and B", options: ["vary between", "base on", "come to light", "be home to"], answer: "vary between",
              why: "旗子的大小「在小紙旗和大旗之間各異」，用 vary between A and B。" },
            { no: 4, target: "base A on / upon B", options: ["are based on", "vary between", "come to light", "are home to"], answer: "are based on",
              why: "「設計是以古老的家徽為基礎」用被動語態 be based on。vary between 後面要有 A and B。" },
            { no: 5, target: "inspire", options: ["inspire", "defeat", "vary", "fantasy"], answer: "inspire",
              why: "inspire sb to V 是「激勵某人去做某事」，用來鼓舞疲憊的朋友繼續戰鬥。defeat 是擊敗，語意不通。" }
          ]
        },
        {
          id: "2026-11-02-p3",
          title: "The Missing Pages",
          sentences: [
            { en: "Mia loves reading fantasy novels full of dragons, elves, and magic.", zh: "米亞喜歡讀充滿龍、精靈和魔法的奇幻小說。" },
            { en: "Last week, she borrowed a book that was based on a true story from the library.", zh: "上週，她從圖書館借了一本根據真實故事改編的書。" },
            { en: "Strangely, the final pages were missing, and the librarian had no explanation for it.", zh: "奇怪的是，最後幾頁不見了，圖書館員也無法解釋原因。" },
            { en: "It became a mystery that Mia wanted to solve.", zh: "這成了米亞想解開的謎團。" },
            { en: "By good fortune, she found the missing pages in an old box.", zh: "幸運的是，她在一個舊箱子裡找到了遺失的書頁。" },
            { en: "The pages were complete and in good condition.", zh: "那些書頁完整無缺，保存狀況良好。" },
            { en: "Furthermore, they revealed a secret that nobody expected.", zh: "此外，它們還揭露了一個沒有人料想得到的祕密。" }
          ],
          text: "Mia loves reading {1} novels full of dragons, elves, and magic. Last week, she borrowed a book that was {2} on a true story from the library. Strangely, the final pages were missing, and the librarian had no {3} for it. It became a {4} that Mia wanted to solve. By good {5}, she found the missing pages in an old box. The pages were complete and in good condition. {6}, they revealed a secret that nobody expected.",
          blanks: [
            { no: 1, target: "fantasy", options: ["fantasy", "victory", "emperor", "explanation"], answer: "fantasy",
              why: "充滿龍、精靈和魔法的小說是「奇幻小說」fantasy novels。" },
            { no: 2, target: "base A on / upon B", options: ["based", "forced", "varied", "defeated"], answer: "based",
              why: "a book (that was) based on a true story：「根據真實故事改編的書」，be based on 搭配 on。" },
            { no: 3, target: "explanation", options: ["explanation", "victory", "emperor", "force"], answer: "explanation",
              why: "館員對這件事「沒有任何解釋」had no explanation for it。" },
            { no: 4, target: "mystery", options: ["mystery", "fantasy", "fortune", "defeat"], answer: "mystery",
              why: "Mia 想要解開的是一個「謎」，用 mystery；solve a mystery 是固定搭配。" },
            { no: 5, target: "fortune", options: ["fortune", "victory", "emperor", "mystery"], answer: "fortune",
              why: "by good fortune 是「靠好運」。fortune 作「運氣」時是不可數名詞。" },
            { no: 6, target: "furthermore", options: ["Furthermore", "Otherwise", "Instead", "Therefore"], answer: "Furthermore",
              why: "前一句講頁面完整，這句再補充「而且還揭露了祕密」，是遞進關係，用 Furthermore。Otherwise（否則）、Instead（反而）、Therefore（因此）都不合邏輯。" }
          ]
        }
      ]
    },
    {
      id: "2026-11-03",
      label: "11/3",
      words: [
        { en: "theory", kk: "ˋθiərɪ", pos: "n.", zh: "學說；理論" },
        { en: "calm", kk: "kɑm", pos: "vt. / vi. / adj. / n.", zh: "（使）鎮定／鎮定的／平靜；安靜" },
        { en: "mental", kk: "ˋmɛntl", pos: "a.", zh: "心理的，精神的" },
        { en: "release", kk: "rɪˋlis", pos: "vt. / n.", zh: "釋出，釋放（= let go of）；發行，發布" },
        { en: "constant", kk: "ˋkɑnstənt", pos: "n. / a.", zh: "恆久不變的數量（常數）；持續（不斷）的；穩定的，持久不變的" },
        { en: "demand", kk: "dɪˋmænd", pos: "vt. / n.", zh: "要求，請求；需求，需要" },
        { en: "flow", kk: "flo", pos: "n. / vt. / vi.", zh: "流動（尤指資料傳輸、交換的過程；液體、氣體的流動）；（談話或思路）流暢地進行" },
        { en: "creativity", kk: "͵krieˋtɪvətɪ", pos: "n.", zh: "創造力；創意", extra: true },
        { en: "inspiration", kk: "͵ɪnspəˋreʃən", pos: "n.", zh: "靈感；鼓舞人心的人（或事物）", extra: true }
      ],
      phrases: [
        { en: "leave little room for", zh: "幾乎沒有⋯⋯的餘地",
          example: "Rita's busy schedule left little room for rest.", exampleZh: "麗塔的忙碌行程讓她幾乎沒有休息的餘地。" }
      ],
      passages: [
        {
          id: "2026-11-03-p1",
          title: "Staying Calm Under Pressure",
          sentences: [
            { en: "Exams can make anyone nervous.", zh: "考試會讓任何人緊張。" },
            { en: "Doctors say that deep breathing can calm your body and help you feel relaxed.", zh: "醫生說，深呼吸可以讓身體平靜下來，幫助你感到放鬆。" },
            { en: "Stress is not only a physical problem but also a mental one, because it changes how we think and feel.", zh: "壓力不只是身體上的問題，也是心理上的問題，因為它會改變我們的想法和感受。" },
            { en: "A student who faces constant pressure from school and parents every day may find it hard to sleep.", zh: "每天不斷面對來自學校和父母壓力的學生，可能會覺得很難入睡。" },
            { en: "Busy schedules leave little room for rest, so their energy runs out quickly.", zh: "忙碌的行程幾乎沒有休息的空間，所以他們的精力很快就耗盡了。" },
            { en: "Writing worries on paper can help people release their stress.", zh: "把煩惱寫在紙上，可以幫助人們釋放壓力。" }
          ],
          text: "Exams can make anyone nervous. Doctors say that deep breathing can {1} your body and help you feel relaxed. Stress is not only a physical problem but also a {2} one, because it changes how we think and feel. A student who faces {3} pressure from school and parents every day may find it hard to sleep. Busy schedules {4} rest, so their energy runs out quickly. Writing worries on paper can help people {5} their stress.",
          blanks: [
            { no: 1, target: "calm", options: ["calm", "demand", "flow", "theory"], answer: "calm",
              why: "深呼吸可以「使身體平靜」，後面接 your body 當受詞，calm 在這裡是及物動詞。" },
            { no: 2, target: "mental", options: ["mental", "release", "demand", "theory"], answer: "mental",
              why: "not only a physical problem but also a mental one：不只是生理問題，也是「心理」問題。" },
            { no: 3, target: "constant", options: ["constant", "flow", "release", "inspiration"], answer: "constant",
              why: "修飾 pressure 要用形容詞；「每天」承受的壓力是「持續不斷的」constant。其餘三個是名詞或動詞。" },
            { no: 4, target: "leave little room for", options: ["leave little room for", "come to light", "take a walk", "do the trick"], answer: "leave little room for",
              why: "忙碌的行程「幾乎沒有留餘地給休息」，主詞 Busy schedules 是複數，用 leave little room for。" },
            { no: 5, target: "release", options: ["release", "demand", "flow", "creativity"], answer: "release",
              why: "release one's stress 是「釋放壓力」。demand（要求）、flow（流動）都不能搭配 stress。" }
          ]
        },
        {
          id: "2026-11-03-p2",
          title: "A Writer's Secret",
          sentences: [
            { en: "Many people think that great stories come from a sudden flash of inspiration.", zh: "許多人認為，精彩的故事來自突然閃現的靈感。" },
            { en: "Some writers, however, believe in a different theory: good ideas come from hard work, not luck.", zh: "然而，有些作家相信另一種理論：好點子來自努力，而不是運氣。" },
            { en: "Author Jenny Lin says that new ideas flow into her mind when she walks near the river each morning.", zh: "作家林珍妮說，每天早上她在河邊散步時，新點子就會湧入她的腦海。" },
            { en: "Her creativity is so great that she wrote five books in three years.", zh: "她的創造力非常驚人，三年內寫了五本書。" },
            { en: "Her publisher will release her new book next spring, and her fans demand more stories from her.", zh: "她的出版社明年春天將發行她的新書，而她的書迷要求她寫更多故事。" }
          ],
          text: "Many people think that great stories come from a sudden flash of {1}. Some writers, however, believe in a different {2}: good ideas come from hard work, not luck. Author Jenny Lin says that new ideas {3} into her mind when she walks near the river each morning. Her {4} is so great that she wrote five books in three years. Her publisher will {5} her new book next spring, and her fans {6} more stories from her.",
          blanks: [
            { no: 1, target: "inspiration", options: ["inspiration", "theory", "demand", "release"], answer: "inspiration",
              why: "a flash of inspiration 是「靈光一閃」。theory 前面不會用 flash 來修飾。" },
            { no: 2, target: "theory", options: ["theory", "calm", "demand", "flow"], answer: "theory",
              why: "冒號後說明他們相信的「想法／理論」：好點子來自努力而非運氣，用 theory。" },
            { no: 3, target: "flow", options: ["flow", "demand", "release", "calm"], answer: "flow",
              why: "新點子「流入」腦中，思路流暢進行用 flow（vi.），後面接 into。" },
            { no: 4, target: "creativity", options: ["creativity", "theory", "calm", "release"], answer: "creativity",
              why: "「創造力」so great that 她三年寫了五本書，用 creativity。" },
            { no: 5, target: "release", options: ["release", "calm", "flow", "inspire"], answer: "release",
              why: "出版社「發行」新書用 release（= 發行，發布）。" },
            { no: 6, target: "demand", options: ["demand", "calm", "flow", "theory"], answer: "demand",
              why: "粉絲「要求」更多故事，主詞 her fans 是複數，用原形 demand。" }
          ]
        }
      ]
    },
    {
      id: "2026-11-04",
      label: "11/4",
      words: [
        { en: "benefit", kk: "ˋbɛnəfɪt", pos: "n. / vt. / vi.", zh: "利益；益處／有益於；使受益／獲益（與介詞 from 並用）" },
        { en: "stretching", kk: "ˈstrɛtʃɪŋ", pos: "n.", zh: "伸展（動作）" },
        { en: "fountain", kk: "ˋfaʊntɪn", pos: "n.", zh: "噴泉，噴水池" },
        { en: "ease", kk: "iz", pos: "vt. / vi. / n.", zh: "（使）緩和、減輕、減緩、降低；使放鬆緩和／舒適；容易（皆不可數）" },
        { en: "achieve", kk: "əˋtʃiv", pos: "vt.", zh: "完成，達到（目標、任務等）" },
        { en: "peace", kk: "pis", pos: "n.", zh: "（交戰等後的）和平；平靜（皆不可數）" },
        { en: "equipment", kk: "ɪˋkwɪpmənt", pos: "n.", zh: "裝備，設備；器材，配備（集合名詞，不可數）", extra: true },
        { en: "option", kk: "ˋɑpʃən", pos: "n.", zh: "選擇；選項", extra: true },
        { en: "yoga", kk: "ˋjogə", pos: "n.", zh: "瑜珈", extra: true },
        { en: "tension", kk: "ˋtɛnʃən", pos: "n.", zh: "緊張（局勢）", extra: true },
        { en: "aquarium", kk: "əˋkwɛrɪəm", pos: "n.", zh: "水族館；水族箱", extra: true }
      ],
      phrases: [
        { en: "take a walk", zh: "散步（= go for a walk = take a stroll = go for a stroll）",
          example: "Let's take a walk after work.", exampleZh: "我們下班後去散步吧。" },
        { en: "do the trick", zh: "使某事成功",
          example: "The soup tastes a bit plain, but maybe a little more pepper will do the trick.", exampleZh: "這湯喝起來有點無味，但也許再加一點胡椒就會很美味了。" }
      ],
      passages: [
        {
          id: "2026-11-04-p1",
          title: "Take a Break",
          sentences: [
            { en: "Office workers sit at their desks for hours, so short breaks are important.", zh: "上班族一坐在辦公桌前就是好幾個小時，所以短暫的休息很重要。" },
            { en: "After lunch, many people take a walk in the park to clear their minds.", zh: "午餐後，許多人會到公園散步，讓頭腦清醒一下。" },
            { en: "Simple stretching, such as touching your toes, can ease the pain in your back.", zh: "簡單的伸展，例如用手碰腳趾，可以減輕背部的疼痛。" },
            { en: "Some companies even offer yoga classes to help workers relax.", zh: "有些公司甚至提供瑜伽課，幫助員工放鬆。" },
            { en: "Workers who join them often benefit from better sleep and fewer headaches.", zh: "參加的員工常常因此受益，睡得更好，頭痛也變少了。" }
          ],
          text: "Office workers sit at their desks for hours, so short breaks are important. After lunch, many people {1} in the park to clear their minds. Simple {2}, such as touching your toes, can {3} the pain in your back. Some companies even offer {4} classes to help workers relax. Workers who join them often {5} from better sleep and fewer headaches.",
          blanks: [
            { no: 1, target: "take a walk", options: ["take a walk", "do the trick", "leave little room", "come to light"], answer: "take a walk",
              why: "在公園「散步」是 take a walk in the park，主詞 many people 後面接原形。" },
            { no: 2, target: "stretching", options: ["stretching", "fountain", "tension", "aquarium"], answer: "stretching",
              why: "such as touching your toes（例如用手摸腳趾）是「伸展」動作 stretching。" },
            { no: 3, target: "ease", options: ["ease", "achieve", "benefit", "option"], answer: "ease",
              why: "ease the pain 是「減輕疼痛」。achieve 是達成目標，benefit 當及物動詞是「使受益」，不接 pain。" },
            { no: 4, target: "yoga", options: ["yoga", "peace", "equipment", "fountain"], answer: "yoga",
              why: "幫助上班族放鬆的課程是「瑜珈課」yoga classes。" },
            { no: 5, target: "benefit", options: ["benefit", "achieve", "ease", "release"], answer: "benefit",
              why: "benefit from ⋯ 是「從⋯⋯獲益」，題目 from 就是提示。" }
          ]
        },
        {
          id: "2026-11-04-p2",
          title: "The Water Garden",
          sentences: [
            { en: "In the middle of the city park stands a beautiful fountain, where water jumps high into the air.", zh: "市立公園的中央有一座美麗的噴泉，水柱高高地噴向空中。" },
            { en: "Children love to run around it on hot days.", zh: "天氣炎熱時，孩子們喜歡繞著它跑。" },
            { en: "Next to the park is an aquarium where visitors can watch sea turtles and colorful fish.", zh: "公園旁邊有一座水族館，遊客可以在那裡觀賞海龜和色彩繽紛的魚。" },
            { en: "Visitors do not need any special equipment; they only need comfortable shoes.", zh: "遊客不需要任何特別的裝備；只需要一雙舒服的鞋子。" },
            { en: "They leave feeling calm and happy, with a deep sense of peace.", zh: "他們離開時感到平靜又快樂，心中充滿深深的安寧。" },
            { en: "Many people say the place helps them forget the tension of work.", zh: "許多人說這個地方幫助他們忘記工作的緊張。" }
          ],
          text: "In the middle of the city park stands a beautiful {1}, where water jumps high into the air. Children love to run around it on hot days. Next to the park is an {2} where visitors can watch sea turtles and colorful fish. Visitors do not need any special {3}; they only need comfortable shoes. They leave feeling calm and happy, with a deep sense of {4}. Many people say the place helps them forget the {5} of work.",
          blanks: [
            { no: 1, target: "fountain", options: ["fountain", "aquarium", "option", "yoga"], answer: "fountain",
              why: "水往空中高高噴出的是「噴泉」fountain；aquarium（水族館）裡的水不會噴向空中。" },
            { no: 2, target: "aquarium", options: ["aquarium", "option", "equipment", "idea"], answer: "aquarium",
              why: "可以看海龜和彩色魚的地方是「水族館」。an 後接母音開頭，equipment 是不可數名詞不能加 an。" },
            { no: 3, target: "equipment", options: ["equipment", "tension", "fountain", "peace"], answer: "equipment",
              why: "不需要任何特別的「裝備」，any special equipment；equipment 是不可數名詞，與 any 搭配。" },
            { no: 4, target: "peace", options: ["peace", "aquarium", "option", "equipment"], answer: "peace",
              why: "前面說離開時感到平靜又開心，所以是深深的「平靜」a sense of peace。" },
            { no: 5, target: "tension", options: ["tension", "fountain", "yoga", "option"], answer: "tension",
              why: "forget the tension of work 是「忘掉工作的緊張」，與上一題的 peace 相對。" }
          ]
        },
        {
          id: "2026-11-04-p3",
          title: "Tom Gets Fit",
          sentences: [
            { en: "Tom wants to get fit, but he does not know which sport to try.", zh: "湯姆想要變健康，但他不知道該嘗試哪一種運動。" },
            { en: "His mom gave him three options: swimming, running, or cycling.", zh: "他媽媽給了他三個選擇：游泳、跑步或騎腳踏車。" },
            { en: "Tom asked his coach how to achieve his goal of losing five kilos.", zh: "湯姆問教練要怎麼達成減重五公斤的目標。" },
            { en: "He felt a little tension before the first practice because he was afraid of failing.", zh: "第一次練習前他有點緊張，因為他害怕失敗。" },
            { en: "The coach said, \"Just try your best.\"", zh: "教練說：「盡力就好。」" },
            { en: "Those simple words did the trick, and Tom soon felt more relaxed.", zh: "這句簡單的話果然奏效，湯姆很快就覺得輕鬆多了。" },
            { en: "The coach's kind voice also eased his worry.", zh: "教練親切的聲音也減輕了他的擔憂。" },
            { en: "A month later, he had lost two kilos and felt proud of himself.", zh: "一個月後，他已經減了兩公斤，並為自己感到驕傲。" }
          ],
          text: "Tom wants to get fit, but he does not know which sport to try. His mom gave him three {1}: swimming, running, or cycling. Tom asked his coach how to {2} his goal of losing five kilos. He felt a little {3} before the first practice because he was afraid of failing. The coach said, \"Just try your best.\" Those simple words {4}, and Tom soon felt more relaxed. The coach's kind voice also {5} his worry. A month later, he had lost two kilos and felt proud of himself.",
          blanks: [
            { no: 1, target: "option", options: ["options", "fountains", "tension", "equipment"], answer: "options",
              why: "three 後面接可數複數名詞；游泳、跑步、騎車是三個「選擇」options。equipment 是不可數名詞，不能加 three。" },
            { no: 2, target: "achieve", options: ["achieve", "ease", "benefit", "argue"], answer: "achieve",
              why: "achieve one's goal 是「達成目標」。ease 要接痛苦、壓力；benefit 作及物動詞是使受益。" },
            { no: 3, target: "tension", options: ["tension", "peace", "yoga", "aquarium"], answer: "tension",
              why: "因為害怕失敗，所以練習前有一點「緊張」，a little tension；peace（平靜）和語意相反。" },
            { no: 4, target: "do the trick", options: ["did the trick", "took a walk", "left little room", "came to light"], answer: "did the trick",
              why: "這幾句簡單的話「奏效了」，用 do the trick 的過去式 did the trick；後面 Tom 變放鬆，表示有效。" },
            { no: 5, target: "ease", options: ["eased", "achieved", "benefited", "forced"], answer: "eased",
              why: "ease one's worry 是「減緩他的憂慮」，用過去式 eased。achieve 接目標，benefit 接人，force 要接 sb to V。" }
          ]
        }
      ]
    },
    {
      id: "2026-12-07",
      label: "12/7",
      words: [
        { en: "hallway", kk: "ˋhɔl͵we", pos: "n.", zh: "走廊" },
        { en: "extra", kk: "ˋɛkstrə", pos: "n. / adv. / adj.", zh: "另外付點錢就可額外得到的東西，加購品／額外地／額外的" },
        { en: "artist", kk: "ˋɑrtɪst", pos: "n.", zh: "藝術家；藝術表演者，藝人" },
        { en: "vacation", kk: "veˋkeʃən", pos: "n. / vi.", zh: "假期〔美〕／度假〔美〕" },
        { en: "local", kk: "ˋlokl", pos: "adj. / n.", zh: "當地的，本地的／當地人，本地人" },
        { en: "together", kk: "təˋgɛðɚ", pos: "adv.", zh: "一起" }
      ],
      phrases: [
        { en: "take in", zh: "將⋯⋯吸入（體內）；吸收⋯⋯",
          example: "Milly loves to sit by the window and take in the view of the ocean.", exampleZh: "蜜莉喜歡坐在窗邊欣賞海景。",
          example2: "Bella decided to go for a walk outside and take in the fresh air.", example2Zh: "貝拉決定到戶外走走，呼吸新鮮空氣。" },
        { en: "these days", zh: "現今，這年頭",
          example: "I used to be close to my sister. These days, we hardly talk to each other.", exampleZh: "我以前跟我妹妹很親近。如今，我們幾乎不講話了。" },
        { en: "bring sb together", zh: "使某人相聚／聚在一起",
          example: "The wedding brought old friends together.", exampleZh: "這場婚禮讓老朋友們相聚。" }
      ],
      passages: [
        {
          id: "2026-12-07-p1",
          title: "A Museum in the School",
          sentences: [
            { en: "Our school has a long hallway on the second floor.", zh: "我們學校二樓有一條長長的走廊。" },
            { en: "These days, it looks like a small museum, because the walls are covered with paintings.", zh: "最近它看起來像一座小型博物館，因為牆上掛滿了畫作。" },
            { en: "Every month, a famous artist comes to teach us how to paint.", zh: "每個月都有一位知名藝術家來教我們畫畫。" },
            { en: "Last week, a local painter from our town showed us how to mix colors.", zh: "上週，一位來自我們鎮上的在地畫家示範如何調色。" },
            { en: "During breaks, many students stop there to take in the beautiful works.", zh: "下課時，許多學生會在那裡停下腳步，欣賞這些美麗的作品。" }
          ],
          text: "Our school has a long {1} on the second floor. {2}, it looks like a small museum, because the walls are covered with paintings. Every month, a famous {3} comes to teach us how to paint. Last week, a {4} painter from our town showed us how to mix colors. During breaks, many students stop there to {5} the beautiful works.",
          blanks: [
            { no: 1, target: "hallway", options: ["vacation", "hallway", "artist", "extra"], answer: "hallway",
              why: "在二樓的一條長「走廊」，用 hallway。vacation 是假期、artist 是人，都不能「位於二樓」。" },
            { no: 2, target: "these days", options: ["These days", "By the way", "For example", "As a result"], answer: "These days",
              why: "「現在，這裡看起來像一座小型博物館」用 These days（現今）。By the way、For example、As a result 與前後句邏輯不合。" },
            { no: 3, target: "artist", options: ["artist", "hallway", "extra", "vacation"], answer: "artist",
              why: "來教大家畫畫的是一位有名的「藝術家」artist。" },
            { no: 4, target: "local", options: ["local", "together", "extra", "artist"], answer: "local",
              why: "painter from our town（來自我們鎮上的畫家）是「當地的」local painter。together 是副詞，不能修飾名詞。" },
            { no: 5, target: "take in", options: ["take in", "take a walk", "bring friends together", "be home to"], answer: "take in",
              why: "停下來「欣賞／吸收」美麗的作品用 take in；take a walk 是不及物，不能接受詞。" }
          ]
        },
        {
          id: "2026-12-07-p2",
          title: "Our Family Trip",
          sentences: [
            { en: "My family goes on vacation every summer.", zh: "我們家每年夏天都會去度假。" },
            { en: "This year, we visited the beach for a week.", zh: "今年，我們去海邊玩了一個星期。" },
            { en: "The hotel offered breakfast as an extra, so we paid a little more.", zh: "飯店的早餐是額外加購的，所以我們多付了一點錢。" },
            { en: "We spent the whole day together, swimming, building sand castles, and playing cards.", zh: "我們整天待在一起，游泳、堆沙堡、玩牌。" },
            { en: "Trips like this bring us together and make our bonds stronger.", zh: "這樣的旅行讓我們更親近，也讓我們的感情更緊密。" }
          ],
          text: "My family goes on {1} every summer. This year, we visited the beach for a week. The hotel offered breakfast as an {2}, so we paid a little more. We spent the whole day {3}, swimming, building sand castles, and playing cards. Trips like this {4} and make our bonds stronger.",
          blanks: [
            { no: 1, target: "vacation", options: ["vacation", "hallway", "together", "local"], answer: "vacation",
              why: "go on vacation 是「去度假」。" },
            { no: 2, target: "extra", options: ["extra", "artist", "vacation", "hallway"], answer: "extra",
              why: "付一點錢才有的早餐是「加購品」an extra，與後面 paid a little more 呼應。" },
            { no: 3, target: "together", options: ["together", "extra", "local", "hallway"], answer: "together",
              why: "全家整天「一起」游泳、堆沙堡，副詞 together 修飾動作。" },
            { no: 4, target: "bring sb together", options: ["bring us together", "come to light", "take a walk", "be home to"], answer: "bring us together",
              why: "這樣的旅行「讓我們聚在一起」，並讓感情更好；主詞 Trips like this 是複數，用 bring us together。" }
          ]
        }
      ]
    },
    {
      id: "2026-12-08",
      label: "12/8",
      words: [
        { en: "native", kk: "ˋnetɪv", pos: "n. / a.", zh: "本地人；土著／祖國的；本地的，土生的" },
        { en: "tropical", kk: "ˋtrɑpɪkl", pos: "a.", zh: "熱帶的" },
        { en: "harvest", kk: "ˋhɑrvɪst", pos: "vt. / n.", zh: "收穫；採收" },
        { en: "slender", kk: "ˋslɛndɚ", pos: "a.", zh: "窈窕的，苗條的" },
        { en: "spoil", kk: "spɔɪl", pos: "vt. / vi.", zh: "寵壞；破壞／（食物）腐敗" },
        { en: "freeze", kk: "friz", pos: "vi. / n. / vt.", zh: "凍結，結冰，凝固，愣住，呆住／（暫時）停止／使停止、靜止不動" },
        { en: "cell", kk: "sɛl", pos: "n.", zh: "細胞；單間牢房；手機" },
        { en: "ingredient", kk: "ɪnˋgridɪənt", pos: "n.", zh: "食材；成分，原料；（成功的）要素", extra: true },
        { en: "substance", kk: "ˋsʌbstəns", pos: "n.", zh: "物質", extra: true },
        { en: "fiber", kk: "ˋfaɪbɚ", pos: "n.", zh: "纖維", extra: true },
        { en: "nutrient", kk: "ˋn(j)utrɪənt", pos: "a. / n.", zh: "營養的，滋養的／養分，營養物", extra: true }
      ],
      phrases: [
        { en: "be native to + 地方", zh: "是某地所獨有的",
          example: "This kind of bird is native to that island.", exampleZh: "這種鳥是該島所獨有的。" },
        { en: "be packed with", zh: "擠滿了⋯⋯；充滿⋯⋯（= pack up）",
          example: "The stadium was packed with people to see the NBA final.", exampleZh: "那間體育館擠滿了要看 NBA 總決賽的人。",
          example2: "The box is packed with toys.", example2Zh: "這個箱子裡充滿玩具。" }
      ],
      passages: [
        {
          id: "2026-12-08-p1",
          title: "The King of Tropical Fruit",
          sentences: [
            { en: "The mango is a tropical fruit that grows in hot, rainy places near the equator.", zh: "芒果是一種熱帶水果，生長在赤道附近炎熱多雨的地方。" },
            { en: "It is native to South Asia, but today it is grown in many countries.", zh: "它原產於南亞，但現在許多國家都有種植。" },
            { en: "Farmers harvest the fruit by hand when it is ripe.", zh: "果實成熟時，農夫用手採收。" },
            { en: "Ripe mangoes spoil quickly in the heat, so they must be sold within days.", zh: "成熟的芒果在高溫下很快就會壞掉，所以必須在幾天內賣出。" },
            { en: "To keep them for months, some people cut them into pieces and freeze them.", zh: "為了保存好幾個月，有些人會把芒果切塊後冷凍起來。" },
            { en: "In the markets, baskets are packed with colorful fruit.", zh: "在市場裡，籃子裡裝滿了色彩繽紛的水果。" }
          ],
          text: "The mango is a {1} fruit that grows in hot, rainy places near the equator. It is {2} South Asia, but today it is grown in many countries. Farmers {3} the fruit by hand when it is ripe. Ripe mangoes {4} quickly in the heat, so they must be sold within days. To keep them for months, some people cut them into pieces and {5} them. In the markets, baskets are {6} colorful fruit.",
          blanks: [
            { no: 1, target: "tropical", options: ["tropical", "slender", "nutrient", "fiber"], answer: "tropical",
              why: "生長在赤道附近炎熱多雨的地方，是「熱帶的」水果 tropical fruit。" },
            { no: 2, target: "be native to + 地方", options: ["native to", "packed with", "home to", "based on"], answer: "native to",
              why: "「芒果原產於南亞」用 be native to + 地方；後面 but today it is grown in many countries 也呼應「原本只在那裡」。" },
            { no: 3, target: "harvest", options: ["harvest", "spoil", "freeze", "pour"], answer: "harvest",
              why: "農夫在果實成熟時用手「採收」，用 harvest。" },
            { no: 4, target: "spoil", options: ["spoil", "harvest", "freeze", "release"], answer: "spoil",
              why: "熟透的芒果在高溫下很快「腐敗」，spoil 當不及物動詞指食物腐壞。" },
            { no: 5, target: "freeze", options: ["freeze", "spoil", "harvest", "pour"], answer: "freeze",
              why: "為了保存好幾個月而切塊「冷凍」，用 freeze；spoil 與「保存」語意相反。" },
            { no: 6, target: "be packed with", options: ["packed with", "native to", "home to", "based on"], answer: "packed with",
              why: "「籃子裡擠滿了色彩繽紛的水果」用 be packed with。" }
          ]
        },
        {
          id: "2026-12-08-p2",
          title: "Eat Well, Live Well",
          sentences: [
            { en: "Many people want to stay slender, so they care about what they eat.", zh: "許多人想保持苗條，所以很在意自己吃什麼。" },
            { en: "Fruits and vegetables are packed with fiber, a natural substance found only in plants.", zh: "蔬果富含纖維，這是一種只存在於植物中的天然物質。" },
            { en: "A diet with enough fiber helps the body digest food well.", zh: "攝取足夠纖維的飲食能幫助身體好好消化食物。" },
            { en: "Another important nutrient is vitamin C, which helps protect the tiny living cells that make up our body.", zh: "另一種重要的營養素是維生素 C，它有助於保護構成我們身體的微小活細胞。" },
            { en: "Cooking is not only about taste; every ingredient you choose matters.", zh: "烹飪不只關乎味道；你選的每一樣食材都很重要。" }
          ],
          text: "Many people want to stay {1}, so they care about what they eat. Fruits and vegetables are {2} fiber, a natural {3} found only in plants. A diet with enough {4} helps the body digest food well. Another important {5} is vitamin C, which helps protect the tiny living {6} that make up our body. Cooking is not only about taste; every {7} you choose matters.",
          blanks: [
            { no: 1, target: "slender", options: ["slender", "tropical", "nutrient", "cell"], answer: "slender",
              why: "stay slender 是「保持苗條」，所以他們才注意飲食。" },
            { no: 2, target: "be packed with", options: ["packed with", "native to", "based on", "spoiled with"], answer: "packed with",
              why: "蔬果「富含」纖維，用 be packed with。" },
            { no: 3, target: "substance", options: ["substance", "hallway", "artist", "vacation"], answer: "substance",
              why: "fiber 是一種植物中的天然「物質」，用 substance；其他選項都不是物質。" },
            { no: 4, target: "fiber", options: ["fiber", "harvest", "hallway", "artist"], answer: "fiber",
              why: "enough fiber（足夠的纖維）有助於消化，fiber 是不可數名詞。" },
            { no: 5, target: "nutrient", options: ["nutrient", "cell", "fiber", "harvest"], answer: "nutrient",
              why: "維生素 C 是一種重要的「養分」nutrient。" },
            { no: 6, target: "cell", options: ["cells", "ingredients", "harvests", "hallways"], answer: "cells",
              why: "組成我們身體的微小活體是「細胞」，用複數 cells。" },
            { no: 7, target: "ingredient", options: ["ingredient", "cell", "hallway", "artist"], answer: "ingredient",
              why: "烹飪時你所選擇的每一樣「食材」ingredient 都很重要。" }
          ]
        }
      ]
    },
    {
      id: "2026-12-09",
      label: "12/9",
      words: [
        { en: "colorful", kk: "ˋkʌlɚfəl", pos: "a.", zh: "富有色彩的；生動的；色彩豐富的，顏色鮮豔的" },
        { en: "snap", kk: "snæp", pos: "vt. / n. / vi.", zh: "（啪擦一聲）折斷；快速拍攝；拍攝（照片）／快照／啪地突然移動；突然動怒" },
        { en: "fancy", kk: "ˋfænsɪ", pos: "a. / vt. / n.", zh: "別緻的；豪華的；很棒的；高檔的／想像／愛好；想像力" },
        { en: "thick", kk: "θɪk", pos: "adj.", zh: "厚的；茂密的；濃稠的" },
        { en: "thin", kk: "θɪn", pos: "adj.", zh: "薄的；瘦的；稀的；稀疏的" },
        { en: "mixture", kk: "ˋmɪkstʃɚ", pos: "n.", zh: "混和；混和物" },
        { en: "mix", kk: "mɪks", pos: "vt. / vi. / n.", zh: "（使）混合；打交道，結交／混合" },
        { en: "pour", kk: "por", pos: "vt. / vi.", zh: "傾注；下大雨" },
        { en: "give", kk: "gɪv", pos: "vt. / vi.", zh: "給予；捐贈" },
        { en: "flavor", kk: "ˋflevɚ", pos: "n. / vt.", zh: "（食物的）口味，風味；味道／給⋯⋯調味" },
        { en: "nutritional", kk: "njuˋtrɪʃənl", pos: "a.", zh: "營養的", extra: true },
        { en: "yogurt", kk: "ˋjogɚt", pos: "n.", zh: "優格（= yoghurt）", extra: true },
        { en: "texture", kk: "ˋtɛkstʃɚ", pos: "n. / vt.", zh: "（料子、紡織物的）質地，觸感；（食物、飲品的）口感／形成（不平滑、粗糙的）紋理", extra: true },
        { en: "creamy", kk: "ˋkrimɪ", pos: "a.", zh: "口感滑順的；含奶油／乳脂的；似奶油的", extra: true }
      ],
      phrases: [
        { en: "mix A with B", zh: "將 A 與 B 混合",
          example: "Mix the flour with more water to make a soft dough.", exampleZh: "把麵粉混合更多的水，這樣就可做出柔軟的麵團了。" },
        { en: "give... a try", zh: "試試看⋯⋯（= give it a try）",
          example: "It isn't easy to master this game, but give it a try.", exampleZh: "這個遊戲不容易上手，不過試試看吧。" }
      ],
      passages: [
        {
          id: "2026-12-09-p1",
          title: "Smoothie Bowls",
          sentences: [
            { en: "Smoothie bowls are popular because they look so colorful: red strawberries, yellow mango, and green kiwi sit side by side.", zh: "果昔碗很受歡迎，因為它們看起來色彩繽紛：紅色的草莓、黃色的芒果和綠色的奇異果並排在一起。" },
            { en: "Many people snap a picture before they eat.", zh: "許多人吃之前會先拍張照。" },
            { en: "Some cafés sell very fancy bowls decorated with fruit flowers, and these bowls cost more.", zh: "有些咖啡館賣用水果雕花裝飾的華麗果昔碗，這種碗價格比較高。" },
            { en: "At home, you can mix the fruit with yogurt in a blender and pour the mixture into a bowl.", zh: "在家裡，你可以用果汁機把水果和優格混合，再把混合物倒進碗裡。" }
          ],
          text: "Smoothie bowls are popular because they look so {1}: red strawberries, yellow mango, and green kiwi sit side by side. Many people {2} a picture before they eat. Some cafés sell very {3} bowls decorated with fruit flowers, and these bowls cost more. At home, you can {4} the fruit with yogurt in a blender and {5} the mixture into a bowl.",
          blanks: [
            { no: 1, target: "colorful", options: ["colorful", "thick", "thin", "creamy"], answer: "colorful",
              why: "紅、黃、綠並排，看起來「色彩繽紛」colorful。" },
            { no: 2, target: "snap", options: ["snap", "pour", "mix", "give"], answer: "snap",
              why: "snap a picture 是「拍一張照片」。" },
            { no: 3, target: "fancy", options: ["fancy", "thick", "nutritional", "creamy"], answer: "fancy",
              why: "用水果做花朵裝飾、而且價錢比較高的是「別緻、高檔的」fancy bowls。" },
            { no: 4, target: "mix", options: ["mix", "pour", "snap", "give"], answer: "mix",
              why: "在果汁機裡把水果與優格「混合」，用 mix；pour the fruit with yogurt 的搭配不成立。" },
            { no: 5, target: "pour", options: ["pour", "mix", "snap", "give"], answer: "pour",
              why: "把混合物「倒進」碗裡，用 pour … into；前一個動作已經 mix 過了。" }
          ]
        },
        {
          id: "2026-12-09-p2",
          title: "Why People Love Yogurt",
          sentences: [
            { en: "Yogurt is a very nutritional food because it contains protein, calcium, and good bacteria.", zh: "優格是很有營養的食物，因為它含有蛋白質、鈣和好菌。" },
            { en: "It is made when a small amount of bacteria is added to warm milk.", zh: "它是把少量的細菌加進溫牛奶裡製成的。" },
            { en: "The mixture slowly turns into a smooth, creamy food that many people love.", zh: "這個混合物會慢慢變成許多人喜愛的滑順、綿密食物。" },
            { en: "People enjoy its soft texture.", zh: "人們喜歡它柔軟的口感。" },
            { en: "Greek yogurt is thick and stays on the spoon, while drinking yogurt is thin, almost like milk, so you can drink it through a straw.", zh: "希臘優格很濃稠，會停留在湯匙上；而優酪乳很稀，幾乎像牛奶一樣，所以可以用吸管喝。" },
            { en: "Fruit adds a sweet flavor.", zh: "水果能增添甜味。" }
          ],
          text: "{1} is a very {2} food because it contains protein, calcium, and good bacteria. It is made when a small amount of bacteria is added to warm milk. The {3} slowly turns into a smooth, {4} food that many people love. People enjoy its soft {5}. Greek yogurt is {6} and stays on the spoon, while drinking yogurt is {7}, almost like milk, so you can drink it through a straw. Fruit adds a sweet {8}.",
          blanks: [
            { no: 1, target: "yogurt", options: ["Yogurt", "Mixture", "Texture", "Flavor"], answer: "Yogurt",
              why: "整段主角是「優格」，主詞用 Yogurt。" },
            { no: 2, target: "nutritional", options: ["nutritional", "creamy", "fancy", "thin"], answer: "nutritional",
              why: "因為含有蛋白質、鈣和益菌，所以是很「營養的」食物。" },
            { no: 3, target: "mixture", options: ["mixture", "texture", "flavor", "pour"], answer: "mixture",
              why: "加了細菌的溫牛奶是「混合物」mixture，慢慢變成滑順的食物。" },
            { no: 4, target: "creamy", options: ["creamy", "tropical", "slender", "vacation"], answer: "creamy",
              why: "smooth and creamy（滑順又濃郁）是形容優格口感的常見搭配。" },
            { no: 5, target: "texture", options: ["texture", "flavor", "hallway", "fiber"], answer: "texture",
              why: "soft（柔軟）形容的是「口感」texture，不是 flavor（味道）。" },
            { no: 6, target: "thick", options: ["thick", "thin", "fancy", "colorful"], answer: "thick",
              why: "希臘優格可以用湯匙舀、停留在湯匙上，是「濃稠的」thick。" },
            { no: 7, target: "thin", options: ["thin", "thick", "creamy", "fancy"], answer: "thin",
              why: "飲用優格幾乎像牛奶、可以用吸管喝，是「稀的」thin。" },
            { no: 8, target: "flavor", options: ["flavor", "texture", "mixture", "fiber"], answer: "flavor",
              why: "水果增添的是甜甜的「味道」flavor；sweet 形容的是味道。" }
          ]
        },
        {
          id: "2026-12-09-p3",
          title: "An Easy Milkshake",
          sentences: [
            { en: "Here is an easy way to make a milkshake.", zh: "這裡有一個做奶昔的簡單方法。" },
            { en: "First, mix milk with ice cream in a blender.", zh: "首先，用果汁機把牛奶和冰淇淋混合。" },
            { en: "Then pour the shake into a tall glass, and give your guests a straw.", zh: "接著把奶昔倒進高的玻璃杯裡，再給客人一根吸管。" },
            { en: "If you have never made one, give it a try!", zh: "如果你從來沒做過，就試試看吧！" }
          ],
          text: "Here is an easy way to make a milkshake. First, {1} milk with ice cream in a blender. Then {2} the shake into a tall glass, and {3} your guests a straw. If you have never made one, {4}!",
          blanks: [
            { no: 1, target: "mix A with B", options: ["mix", "pour", "snap", "give"], answer: "mix",
              why: "mix A with B 是「把 A 與 B 混合」，這裡是把牛奶與冰淇淋混合。" },
            { no: 2, target: "pour", options: ["pour", "mix", "snap", "fancy"], answer: "pour",
              why: "把奶昔「倒進」高杯子，用 pour … into。" },
            { no: 3, target: "give", options: ["give", "pour", "snap", "mix"], answer: "give",
              why: "give sb sth 是「給某人某物」，把吸管給客人。" },
            { no: 4, target: "give... a try", options: ["give it a try", "take a walk", "do the trick", "take in"], answer: "give it a try",
              why: "「如果你從沒做過，就試試看吧！」用 give it a try。" }
          ]
        }
      ]
    },
    {
      "id": "2026-12-10",
      "label": "12/10",
      "words": [
        {
          "en": "trash",
          "kk": "træʃ",
          "pos": "n. / vt.",
          "zh": "n. 垃圾（不可數）〔美〕；vt. 丟棄（= garbage）"
        },
        {
          "en": "jogging",
          "kk": "ˈdʒɑɡɪŋ",
          "pos": "n.",
          "zh": "慢跑"
        },
        {
          "en": "cleanup",
          "kk": "ˋklin͵ʌp",
          "pos": "n.",
          "zh": "清理"
        },
        {
          "en": "clean",
          "kk": "klin",
          "pos": "adj. / adv. / n. / vt.",
          "zh": "adj. 乾淨的；光明正大的，清白的；adv. 徹底地；n. 清潔；vt. 清潔，弄乾淨"
        },
        {
          "en": "community",
          "kk": "kəˋmjunətɪ",
          "pos": "n.",
          "zh": "社區；界，共同利益團體、社會；社群（指因共同興趣、目標而聚集在一起的社會群體）"
        },
        {
          "en": "clothing",
          "kk": "ˋkloðɪŋ",
          "pos": "n.",
          "zh": "衣服（集合名詞，不可數）"
        },
        {
          "en": "tear",
          "kk": "tɛr",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. （被）撕開；n. 裂縫，撕裂處，裂口（三態 tear / tore / torn）"
        },
        {
          "en": "metal",
          "kk": "ˋmɛtl",
          "pos": "n. / adj.",
          "zh": "n. 金屬；adj. 堅強的"
        },
        {
          "en": "sturdy",
          "kk": "ˋstɝdɪ",
          "pos": "a.",
          "zh": "堅韌的（= robust）",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "on one´s way to + 地方",
          "zh": "某人前往某地的途中",
          "example": "Michael saw an old friend on his way to school.",
          "exampleZh": "麥可在前往學校的途中遇見了一位老朋友。"
        },
        {
          "en": "clean (sth) up / clean up (sth)",
          "zh": "（將某物）清理乾淨",
          "example": "Clean up your room, John. It’s a mess.",
          "exampleZh": "約翰，把你的房間整理乾淨。你房間很亂。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-10-p1",
          "title": "A Saturday Cleanup",
          "sentences": [
            { "en": "Every Saturday morning, Mia goes jogging in the park near her home.", "zh": "每個星期六早上，米亞都會到家附近的公園慢跑。" },
            { "en": "Last week, on her way to the park, she noticed plastic bags and bottles lying along the riverside path.", "zh": "上週，在前往公園的途中，她注意到河邊步道上散落著塑膠袋和瓶子。" },
            { "en": "She decided to organize a cleanup event and posted a message online.", "zh": "她決定辦一場清理活動，並在網路上貼文。" },
            { "en": "To her surprise, more than thirty people from the community showed up.", "zh": "令她驚訝的是，社區裡有三十多人到場。" },
            { "en": "Together, they picked up trash along the river and sorted it into paper, plastic, and metal cans.", "zh": "他們一起沿著河邊撿垃圾，並把垃圾分成紙類、塑膠和金屬罐。" },
            { "en": "In just two hours, they managed to clean up the whole path.", "zh": "短短兩個小時，他們就把整條步道清理乾淨了。" },
            { "en": "Mia was proud that her neighbors cared so much about the place they share.", "zh": "米亞很驕傲，她的鄰居們這麼在乎大家共同的地方。" }
          ],
          "text": "Every Saturday morning, Mia goes {1} in the park near her home. Last week, {2} the park, she noticed plastic bags and bottles lying along the riverside path. She decided to organize a {3} event and posted a message online. To her surprise, more than thirty people from the {4} showed up. Together, they picked up {5} along the river and sorted it into paper, plastic, and {6} cans. In just two hours, they managed to {7} the whole path. Mia was proud that her neighbors cared so much about the place they share.",
          "blanks": [
            {
              "no": 1,
              "target": "jogging",
              "options": [
                "jogging",
                "cleanup",
                "clothing",
                "community"
              ],
              "answer": "jogging",
              "why": "go jogging 是「去慢跑」，go + V-ing 表示從事某活動。cleanup、clothing、community 都不是活動的 V-ing 形式，不能接在 goes 後面。"
            },
            {
              "no": 2,
              "target": "on one´s way to + 地方",
              "options": [
                "on her way to",
                "in spite of",
                "instead of",
                "thanks to"
              ],
              "answer": "on her way to",
              "why": "她在「前往公園的途中」看到河邊步道上的垃圾，on one's way to + 地方，主詞是 Mia 所以用 her。in spite of（儘管）、instead of（而不是）、thanks to（多虧）放進句中都說不通。"
            },
            {
              "no": 3,
              "target": "cleanup",
              "options": [
                "cleanup",
                "sturdy",
                "torn",
                "careless"
              ],
              "answer": "cleanup",
              "why": "看到垃圾後辦一場「清理」活動，a cleanup event。sturdy（堅固的）、torn（撕破的）、careless（粗心的）都不能形容 event。"
            },
            {
              "no": 4,
              "target": "community",
              "options": [
                "community",
                "clothing",
                "trash",
                "metal"
              ],
              "answer": "community",
              "why": "people from the community 是「社區裡的人」，後面也提到 her neighbors（她的鄰居）。clothing、trash、metal 都不是人所屬的群體。"
            },
            {
              "no": 5,
              "target": "trash",
              "options": [
                "trash",
                "jogging",
                "community",
                "sturdy"
              ],
              "answer": "trash",
              "why": "撿起「垃圾」再分成紙類、塑膠和金屬罐，trash 不可數，所以後面用 it。jogging、community 不能被撿起來分類，sturdy 是形容詞，不能當受詞。"
            },
            {
              "no": 6,
              "target": "metal",
              "options": [
                "metal",
                "jogging",
                "community",
                "clothing"
              ],
              "answer": "metal",
              "why": "paper、plastic、metal 三者並列，都是回收的材質；metal cans 是「金屬罐」。其他三個都不是材質，無法與 paper、plastic 並列。"
            },
            {
              "no": 7,
              "target": "clean (sth) up / clean up (sth)",
              "options": [
                "clean up",
                "tear up",
                "trash",
                "show up"
              ],
              "answer": "clean up",
              "why": "兩小時內把整條步道「清理乾淨」，clean up the whole path，所以 Mia 才會感到驕傲。tear up（撕碎、破壞）和 trash（丟棄、弄亂）與文意相反；show up（出現）是不及物用法，不接受詞。"
            }
          ]
        },
        {
          "id": "2026-12-10-p2",
          "title": "A Second Life for Old Jeans",
          "sentences": [
            { "en": "Tom loves his old jeans, but last month he tore them while climbing over a fence.", "zh": "湯姆很喜歡他的舊牛仔褲，但上個月他爬過圍籬時把褲子撕破了。" },
            { "en": "There was a big tear near the knee.", "zh": "膝蓋附近有一個大裂口。" },
            { "en": "Instead of throwing them away, his grandmother showed him how to fix them.", "zh": "奶奶沒有把褲子丟掉，而是教他怎麼修補。" },
            { "en": "\"Good clothing like this shouldn't end up in the trash,\" she said.", "zh": "「像這樣的好衣服不該淪落到垃圾桶裡。」她說。" },
            { "en": "She explained that denim is a sturdy material, so it can last for years.", "zh": "她解釋說，丹寧布是很堅韌的材質，所以可以穿好多年。" },
            { "en": "First, Tom gave the jeans a good clean in warm water.", "zh": "首先，湯姆用溫水把牛仔褲好好清洗了一番。" },
            { "en": "Then he sewed a colorful patch over the hole.", "zh": "接著他在破洞上縫了一塊彩色補丁。" },
            { "en": "Now his jeans look even cooler than before, and Tom feels great about saving them.", "zh": "現在他的牛仔褲看起來比以前更酷了，湯姆也很高興能救回這條褲子。" }
          ],
          "text": "Tom loves his old jeans, but last month he {1} them while climbing over a fence. There was a big {2} near the knee. Instead of throwing them away, his grandmother showed him how to fix them. \"Good {3} like this shouldn't end up in the trash,\" she said. She explained that denim is a {4} material, so it can last for years. First, Tom gave the jeans a good {5} in warm water. Then he sewed a colorful patch over the hole. Now his jeans look even cooler than before, and Tom feels great about saving them.",
          "blanks": [
            {
              "no": 1,
              "target": "tear",
              "options": [
                "tore",
                "folded",
                "cleaned",
                "jogged"
              ],
              "answer": "tore",
              "why": "爬圍籬時把褲子「撕破」，last month 用過去式 tore（tear / tore / torn）。folded（摺疊）、cleaned（洗乾淨）都不會在爬圍籬時發生；jog 是不及物動詞，不接 them。"
            },
            {
              "no": 2,
              "target": "tear",
              "options": [
                "tear",
                "metal",
                "community",
                "cleanup"
              ],
              "answer": "tear",
              "why": "膝蓋附近有一個大「裂口」，tear 當名詞是「裂縫、撕裂處」，後文的 the hole 也呼應。metal、community、cleanup 都不會出現在褲子的膝蓋上。"
            },
            {
              "no": 3,
              "target": "clothing",
              "options": [
                "clothing",
                "community",
                "jogging",
                "metal"
              ],
              "answer": "clothing",
              "why": "奶奶說像這樣的好「衣服」不該被丟進垃圾桶，指的是牛仔褲；clothing 是不可數集合名詞，前面不加 a。community、jogging 不能被丟進垃圾桶，牛仔褲也不是 metal。"
            },
            {
              "no": 4,
              "target": "sturdy",
              "options": [
                "sturdy",
                "torn",
                "clean",
                "careless"
              ],
              "answer": "sturdy",
              "why": "so it can last for years（所以可以穿好幾年）說明丹寧布是「堅韌的」材質。torn（破的）與穿很多年矛盾；clean（乾淨的）不是能耐久的理由；careless（粗心的）只能形容人。"
            },
            {
              "no": 5,
              "target": "clean",
              "options": [
                "clean",
                "tear",
                "trash",
                "jogging"
              ],
              "answer": "clean",
              "why": "give sth a good clean 是「把某物好好清洗一番」，clean 在此當名詞，後面的 in warm water 是線索。a good tear 會把褲子撕得更破；trash 是不可數名詞，不加 a；jogging 與洗褲子無關。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-11",
      "label": "12/11",
      "words": [
        {
          "en": "sport",
          "kk": "sport",
          "pos": "n. / vt.",
          "zh": "n. 運動；vt. 引人注目地穿戴"
        },
        {
          "en": "international",
          "kk": "͵ɪntɚˋnæʃənl",
          "pos": "adj.",
          "zh": "國際的"
        },
        {
          "en": "sort",
          "kk": "sɔrt",
          "pos": "vt. / n.",
          "zh": "vt. 把……分類；分類，整理；n. 種類"
        },
        {
          "en": "award",
          "kk": "əˋwɔrd",
          "pos": "vt. / n.",
          "zh": "vt. 授予，給予；n. 獎品（= prize）"
        },
        {
          "en": "litter",
          "kk": "ˋlɪtɚ",
          "pos": "vt. / n. / vi.",
          "zh": "vt. 把……弄亂；n. 垃圾（集合名詞，不可數）；一窩（剛生下來的小動物，如狗、貓等）；vi. 亂丟垃圾"
        },
        {
          "en": "collection",
          "kk": "kəˋlɛkʃən",
          "pos": "n.",
          "zh": "蒐集物；收藏，收集"
        },
        {
          "en": "competitive",
          "kk": "kəmˋpɛtətɪv",
          "pos": "a.",
          "zh": "競爭的",
          "extra": true
        },
        {
          "en": "competition",
          "kk": "͵kɑmpəˋtɪʃən",
          "pos": "n.",
          "zh": "競爭（不可數）；比賽（可數）；（生意上競爭的）同行（集合名詞，不可數，之前置定冠詞 the）",
          "extra": true
        },
        {
          "en": "combination",
          "kk": "͵kɑmbəˋneʃən",
          "pos": "n.",
          "zh": "組合，結合，聯合；套餐（組合）",
          "extra": true
        },
        {
          "en": "participant",
          "kk": "pɑrˋtɪsəpənt",
          "pos": "n.",
          "zh": "參加者",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "run out",
          "zh": "用完；耗盡",
          "example": "We need to finish this project by midnight, and time is running out.",
          "exampleZh": "我們需要在午夜前完成這個專案，時間不多了。"
        },
        {
          "en": "make a difference to",
          "zh": "對⋯⋯有影響／關係",
          "example": "A good night’s sleep makes a difference to your ability to focus in the morning.",
          "exampleZh": "一夜好眠對你早上的專注力有影響。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-11-p1",
          "title": "The Beach Cleanup Contest",
          "sentences": [
            { "en": "Last Sunday, our school held a beach cleanup competition.", "zh": "上個星期天，我們學校舉辦了一場淨灘比賽。" },
            { "en": "Each team tried to collect the most trash in two hours.", "zh": "每一隊都想在兩個小時內收集到最多垃圾。" },
            { "en": "More than eighty participants showed up early in the morning.", "zh": "八十多位參加者一大早就到場了。" },
            { "en": "Plastic bottles, cans, and other litter covered the sand.", "zh": "塑膠瓶、罐子和其他垃圾覆蓋了沙灘。" },
            { "en": "After picking it all up, we had to sort everything into different bags for recycling.", "zh": "把垃圾全部撿起來之後，我們還得把所有東西分類裝進不同的袋子以便回收。" },
            { "en": "By noon, we had almost run out of bags because there was so much trash.", "zh": "到了中午，因為垃圾太多，我們的袋子幾乎用完了。" },
            { "en": "In the end, our team's collection of trash weighed over fifty kilograms.", "zh": "最後，我們隊收集到的垃圾重達五十多公斤。" },
            { "en": "Although we didn't win, we all felt proud of what we had done for the beach.", "zh": "雖然我們沒有贏，但大家都為自己替海灘所做的事感到驕傲。" }
          ],
          "text": "Last Sunday, our school held a beach cleanup {1}. Each team tried to collect the most trash in two hours. More than eighty {2} showed up early in the morning. Plastic bottles, cans, and other {3} covered the sand. After picking it all up, we had to {4} everything into different bags for recycling. By noon, we had almost {5} bags because there was so much trash. In the end, our team's {6} of trash weighed over fifty kilograms. Although we didn't win, we all felt proud of what we had done for the beach.",
          "blanks": [
            {
              "no": 1,
              "target": "competition",
              "options": [
                "competition",
                "participant",
                "combination",
                "collection"
              ],
              "answer": "competition",
              "why": "下一句說每隊都想在兩小時內撿最多垃圾，可見是一場「比賽」，a beach cleanup competition。participant（參加者）是人，不能被「舉辦」；combination（組合）、collection（收藏）都不是活動。"
            },
            {
              "no": 2,
              "target": "participant",
              "options": [
                "participants",
                "competitions",
                "combinations",
                "collections"
              ],
              "answer": "participants",
              "why": "一大早「出現」的是八十多位「參加者」，showed up 的主詞要是人，participants。其他三個都不是人，不能 show up。"
            },
            {
              "no": 3,
              "target": "litter",
              "options": [
                "litter",
                "sports",
                "awards",
                "combinations"
              ],
              "answer": "litter",
              "why": "塑膠瓶、罐子和其他「垃圾」覆蓋沙灘，other litter 與前面的瓶罐同類；litter 是不可數集合名詞。sports、awards、combinations 都不會覆蓋沙灘，也與瓶罐不同類。"
            },
            {
              "no": 4,
              "target": "sort",
              "options": [
                "sort",
                "award",
                "litter",
                "sport"
              ],
              "answer": "sort",
              "why": "sort A into B 是「把 A 分類成 B」，回收前要把垃圾分裝到不同袋子。award（授予）、sport（運動；引人注目地穿戴）不合句意；litter 是亂丟、弄亂，和回收相反。"
            },
            {
              "no": 5,
              "target": "run out",
              "options": [
                "run out of",
                "made a difference to",
                "awarded",
                "competed"
              ],
              "answer": "run out of",
              "why": "垃圾太多，所以中午時袋子幾乎「用完了」，had almost run out of bags（run out of + 名詞）。made a difference to bags（對袋子有影響）說不通；awarded bags（頒發袋子）不合理；compete 是不及物動詞，不能直接接 bags。"
            },
            {
              "no": 6,
              "target": "collection",
              "options": [
                "collection",
                "competition",
                "participant",
                "sport"
              ],
              "answer": "collection",
              "why": "our team's collection of trash 是「我們隊收集到的垃圾」，後面說重達五十多公斤。competition of trash、participant of trash、sport of trash 都沒有這種用法，也不能「秤重」。"
            }
          ]
        },
        {
          "id": "2026-12-11-p2",
          "title": "A Summer at the Games",
          "sentences": [
            { "en": "This summer, Leo volunteered at an international sports event.", "zh": "今年夏天，里歐在一場國際運動賽事當志工。" },
            { "en": "Athletes from more than thirty countries came to compete.", "zh": "來自三十多個國家的運動員前來參賽。" },
            { "en": "Leo has always believed that playing sports is good for both the body and the mind, so he was excited to be there.", "zh": "里歐一直相信運動對身心都有好處，所以能到現場讓他很興奮。" },
            { "en": "He was especially impressed by the swimmers.", "zh": "游泳選手特別讓他印象深刻。" },
            { "en": "They were very competitive, and each of them wanted to win first place.", "zh": "她們都很有競爭心，每個人都想拿第一名。" },
            { "en": "One swimmer told him that her success came from a combination of hard work and good coaching.", "zh": "一位游泳選手告訴他，她的成功來自努力與良好指導的結合。" },
            { "en": "On the last day, the winners were awarded gold medals.", "zh": "最後一天，優勝者獲頒金牌。" },
            { "en": "Leo realized that even small jobs, like handing out water, can make a difference to an event like this.", "zh": "里歐體會到，即使是發水這樣的小工作，也能對這樣的賽事產生影響。" }
          ],
          "text": "This summer, Leo volunteered at an {1} sports event. Athletes from more than thirty countries came to compete. Leo has always believed that playing {2} is good for both the body and the mind, so he was excited to be there. He was especially impressed by the swimmers. They were very {3}, and each of them wanted to win first place. One swimmer told him that her success came from a {4} of hard work and good coaching. On the last day, the winners were {5} gold medals. Leo realized that even small jobs, like handing out water, can {6} an event like this.",
          "blanks": [
            {
              "no": 1,
              "target": "international",
              "options": [
                "international",
                "competitive",
                "collection",
                "award"
              ],
              "answer": "international",
              "why": "下一句說選手來自三十多個國家，所以是「國際的」運動賽事，an international sports event（international 母音開頭，配 an）。competitive 雖可形容賽事，但前面的冠詞是 an，competitive 子音開頭要配 a，所以不行；collection、award 是名詞，放這裡不通。"
            },
            {
              "no": 2,
              "target": "sport",
              "options": [
                "sports",
                "awards",
                "litter",
                "collections"
              ],
              "answer": "sports",
              "why": "playing sports 是「做運動」，對身心都有好處。play awards、play litter、play collections 都說不通。"
            },
            {
              "no": 3,
              "target": "competitive",
              "options": [
                "competitive",
                "careless",
                "combination",
                "participant"
              ],
              "answer": "competitive",
              "why": "每個人都想拿第一，表示她們很「好勝、有競爭心」，very competitive。careless（粗心的）與「想贏」不合；combination、participant 是名詞，不能被 very 修飾。"
            },
            {
              "no": 4,
              "target": "combination",
              "options": [
                "combination",
                "competition",
                "participant",
                "litter"
              ],
              "answer": "combination",
              "why": "a combination of A and B 是「A 與 B 的結合」，成功來自努力加上好的指導。a competition of hard work and coaching 不合語意；participant 是人；litter（垃圾）與成功無關。"
            },
            {
              "no": 5,
              "target": "award",
              "options": [
                "awarded",
                "sorted",
                "littered",
                "sported"
              ],
              "answer": "awarded",
              "why": "be awarded + 獎品 是「獲頒某獎」，冠軍獲頒金牌。sorted（分類）、littered（弄亂）不合句意；sport 當動詞是「引人注目地穿戴」，主詞是穿戴的人，不能用 were sported + 受詞 的被動結構。"
            },
            {
              "no": 6,
              "target": "make a difference to",
              "options": [
                "make a difference to",
                "run out of",
                "award",
                "litter"
              ],
              "answer": "make a difference to",
              "why": "即使是發水這種小工作也能「對賽事有影響」，make a difference to + 名詞。run out of an event（把賽事用完）說不通；award an event（頒發賽事）不合理；litter an event（把賽事弄亂）與 Leo 的體悟相反。"
            }
          ]
        }
      ]
    }
  ]
};
