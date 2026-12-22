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
    },
    {
      "id": "2026-12-14",
      "label": "12/14",
      "words": [
        {
          "en": "decorate",
          "kk": "ˋdɛkə͵ret",
          "pos": "vt.",
          "zh": "裝飾"
        },
        {
          "en": "decoration",
          "kk": "͵dɛkəˋreʃən",
          "pos": "n.",
          "zh": "裝飾（不可數）；裝飾物（可數）"
        },
        {
          "en": "miss",
          "kk": "mɪs",
          "pos": "vt. / n.",
          "zh": "vt. 錯過；想念；n. 未擊中"
        },
        {
          "en": "wonder",
          "kk": "ˋwʌndɚ",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 想知道，納悶；n. 驚奇；奇觀，奇事，奇妙／美好的事物（= marvel）"
        },
        {
          "en": "pole",
          "kk": "pol",
          "pos": "n.",
          "zh": "極，磁極；竿子"
        },
        {
          "en": "imagine",
          "kk": "ɪˋmædʒɪn",
          "pos": "vt.",
          "zh": "想像"
        },
        {
          "en": "ornament",
          "kk": "ˋɔrnəmənt",
          "pos": "n. / vt.",
          "zh": "n. 裝飾品（= decoration）；vt. 裝飾（= decorate）",
          "extra": true
        },
        {
          "en": "costume",
          "kk": "ˋkɑstjum",
          "pos": "n. / vt.",
          "zh": "n. （節慶、戲劇、化裝舞會等的）特別服裝；vt. 給⋯⋯穿上戲服",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be (right/just) around the corner",
          "zh": "即將來臨（= be fast approaching = be near at hand = be coming soon = be drawing near）",
          "example": "Christmas is around the corner.",
          "exampleZh": "聖誕節快到了。",
          "example2": "Spring is around the corner, so the flowers will soon begin to bloom.",
          "example2Zh": "春天即將到來，所以花朵很快就會開始綻放。"
        },
        {
          "en": "by the way",
          "zh": "順帶一提",
          "example": "My lemon pie is only made with fresh lemons, by the way.",
          "exampleZh": "順帶一提,我的檸檬派只用新鮮檸檬做。"
        },
        {
          "en": "speaking of",
          "zh": "說到⋯⋯",
          "example": "Speaking of your brother, what is he studying in college?",
          "exampleZh": "說到你弟弟，他在大學讀什麼呢？"
        },
        {
          "en": "the North Pole / South Pole",
          "zh": "北極 / 南極",
          "example": "Fiona would love to visit the North Pole one day.",
          "exampleZh": "費歐娜希望有一天能去北極看看。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-14-p1",
          "title": "Getting Ready for Christmas",
          "sentences": [
            {
              "en": "Christmas is right around the corner, so Amy and her little brother spent Saturday afternoon getting the house ready.",
              "zh": "聖誕節即將來臨，所以艾咪和她的弟弟花了星期六下午把家裡布置好。"
            },
            {
              "en": "First, they decorated the living room with colorful lights.",
              "zh": "首先，他們用彩色燈泡裝飾客廳。"
            },
            {
              "en": "Then they hung shiny glass ornaments on the tree, being careful not to break any.",
              "zh": "接著他們把閃亮的玻璃裝飾品掛到樹上，小心翼翼不打破任何一個。"
            },
            {
              "en": "Meanwhile, their mother cut out paper stars, snowflakes, and other decorations for the windows.",
              "zh": "同時，媽媽剪了紙星星、雪花和其他裝飾物來貼窗戶。"
            },
            {
              "en": "Looking at the tree, Amy said, \"I can't imagine Christmas without a tree like this.\"",
              "zh": "艾咪看著聖誕樹說：「我無法想像沒有這樣一棵樹的聖誕節。」"
            },
            {
              "en": "Her brother nodded and then asked, \"By the way, did you remember to buy a gift for Grandma?\"",
              "zh": "弟弟點點頭，接著問：「順帶一提，妳記得買禮物給奶奶了嗎？」"
            },
            {
              "en": "Amy laughed.",
              "zh": "艾咪笑了。"
            },
            {
              "en": "She had almost forgotten.",
              "zh": "她差點就忘了。"
            }
          ],
          "text": "Christmas is {1}, so Amy and her little brother spent Saturday afternoon getting the house ready. First, they {2} the living room with colorful lights. Then they hung shiny glass {3} on the tree, being careful not to break any. Meanwhile, their mother cut out paper stars, snowflakes, and other {4} for the windows. Looking at the tree, Amy said, \"I can't {5} Christmas without a tree like this.\" Her brother nodded and then asked, \"{6}, did you remember to buy a gift for Grandma?\" Amy laughed. She had almost forgotten.",
          "blanks": [
            {
              "no": 1,
              "target": "be (right/just) around the corner",
              "options": [
                "right around the corner",
                "by the way",
                "poles apart",
                "a miss"
              ],
              "answer": "right around the corner",
              "why": "聖誕節「即將來臨」，所以姊弟倆開始布置家裡，be right around the corner。by the way（順帶一提）不能當 is 的補語；poles apart（截然不同）要比較兩樣東西；a miss（未擊中）與聖誕節無關。"
            },
            {
              "no": 2,
              "target": "decorate",
              "options": [
                "decorated",
                "missed",
                "wondered",
                "costumed"
              ],
              "answer": "decorated",
              "why": "decorate A with B 是「用 B 裝飾 A」，用彩燈布置客廳。missed the living room（錯過／想念客廳）與彩燈不合；wonder 後面不直接接地點當受詞；costume 是給人穿戲服，不能用在客廳。"
            },
            {
              "no": 3,
              "target": "ornament",
              "options": [
                "ornaments",
                "costumes",
                "poles",
                "wonders"
              ],
              "answer": "ornaments",
              "why": "掛在聖誕樹上、怕打破的玻璃「裝飾品」是 ornaments。costumes（戲服）不會是玻璃做的；poles（竿子）掛不上樹；wonders（奇觀）不能掛。"
            },
            {
              "no": 4,
              "target": "decoration",
              "options": [
                "decorations",
                "costumes",
                "wonders",
                "poles"
              ],
              "answer": "decorations",
              "why": "paper stars, snowflakes, and other decorations：紙星星、雪花都是貼在窗上的「裝飾物」，other 後面接同類的名詞。costumes、wonders、poles 都和紙星星不同類。"
            },
            {
              "no": 5,
              "target": "imagine",
              "options": [
                "imagine",
                "decorate",
                "miss",
                "wonder"
              ],
              "answer": "imagine",
              "why": "I can't imagine A without B 是「無法想像沒有 B 的 A」，表示聖誕樹不可或缺。decorate Christmas（裝飾聖誕節）不合理；I can't miss Christmas without a tree 語意不通；wonder 不接 Christmas without... 這種結構。"
            },
            {
              "no": 6,
              "target": "by the way",
              "options": [
                "By the way",
                "Speaking of",
                "Around the corner",
                "No wonder"
              ],
              "answer": "By the way",
              "why": "弟弟突然換話題問禮物的事，用 By the way（順帶一提）。Speaking of 後面要接名詞（說到……），這裡直接接逗號不完整；Around the corner（即將來臨）、No wonder（難怪）都不能用來轉換話題提問。"
            }
          ]
        },
        {
          "id": "2026-12-14-p2",
          "title": "Stories from the Top of the World",
          "sentences": [
            {
              "en": "Last winter, Ken's uncle traveled to the North Pole, the northernmost point on Earth.",
              "zh": "去年冬天，肯的叔叔去了北極，也就是地球的最北端。"
            },
            {
              "en": "When he came home, Ken listened to his stories with wonder in his eyes.",
              "zh": "他回家後，肯眼中帶著驚奇聽他講故事。"
            },
            {
              "en": "His uncle described the endless ice and the strange silence.",
              "zh": "叔叔描述了無邊無際的冰原和奇特的寂靜。"
            },
            {
              "en": "When Ken asked about the night sky, his uncle smiled.",
              "zh": "肯問起夜空時，叔叔笑了。"
            },
            {
              "en": "\"Speaking of the night sky, you have to see the northern lights once in your life,\" he said.",
              "zh": "「說到夜空，你這輩子一定要看一次北極光。」他說。"
            },
            {
              "en": "He also showed Ken a photo of a local man fishing through a hole in the ice with a long pole.",
              "zh": "他還給肯看了一張照片，照片裡一位當地人拿著長長的竿子在冰洞裡釣魚。"
            },
            {
              "en": "The trip was amazing, but his uncle admitted that he missed his family badly while he was away.",
              "zh": "這趟旅行很棒，但叔叔承認，他不在家的時候非常想念家人。"
            },
            {
              "en": "Now Ken plans to wear a polar bear costume to the school party next week.",
              "zh": "現在肯打算下週穿北極熊的服裝去參加學校派對。"
            }
          ],
          "text": "Last winter, Ken's uncle traveled to the {1}, the northernmost point on Earth. When he came home, Ken listened to his stories with {2} in his eyes. His uncle described the endless ice and the strange silence. When Ken asked about the night sky, his uncle smiled. \"{3} the night sky, you have to see the northern lights once in your life,\" he said. He also showed Ken a photo of a local man fishing through a hole in the ice with a long {4}. The trip was amazing, but his uncle admitted that he {5} his family badly while he was away. Now Ken plans to wear a polar bear {6} to the school party next week.",
          "blanks": [
            {
              "no": 1,
              "target": "the North Pole / South Pole",
              "options": [
                "North Pole",
                "South Pole",
                "decoration",
                "costume"
              ],
              "answer": "North Pole",
              "why": "the northernmost point on Earth（地球最北端）就是「北極」the North Pole。South Pole 是最南端，與線索相反；decoration、costume 不是地點。"
            },
            {
              "no": 2,
              "target": "wonder",
              "options": [
                "wonder",
                "costume",
                "decoration",
                "miss"
              ],
              "answer": "wonder",
              "why": "with wonder in his eyes 是「眼中充滿驚奇」，Ken 聽北極的故事聽得入迷。costume、decoration 不會在眼睛裡；miss（未擊中）語意不通。"
            },
            {
              "no": 3,
              "target": "speaking of",
              "options": [
                "Speaking of",
                "By the way",
                "Around the corner",
                "No wonder"
              ],
              "answer": "Speaking of",
              "why": "Ken 問到夜空，叔叔接著說「說到夜空……」，Speaking of + 名詞 接續對方剛提的話題。By the way 是轉換新話題，且不直接接 the night sky；Around the corner、No wonder 後面也不能接名詞片語當開頭。"
            },
            {
              "no": 4,
              "target": "pole",
              "options": [
                "pole",
                "ornament",
                "costume",
                "decoration"
              ],
              "answer": "pole",
              "why": "在冰洞釣魚要用長長的「釣竿」，a long pole（fishing pole）。ornament、decoration 是裝飾品，costume 是服裝，都不能拿來釣魚。"
            },
            {
              "no": 5,
              "target": "miss",
              "options": [
                "missed",
                "decorated",
                "imagined",
                "wondered"
              ],
              "answer": "missed",
              "why": "出門在外時很「想念」家人，miss sb badly，與講義例句 Annie missed her parents badly 同義。decorated his family（裝飾家人）不合理；imagined his family badly 語意怪；wonder 不直接接人當受詞表示想念。"
            },
            {
              "no": 6,
              "target": "costume",
              "options": [
                "costume",
                "ornament",
                "decoration",
                "pole"
              ],
              "answer": "costume",
              "why": "去派對穿的北極熊「裝扮服」是 a polar bear costume，wear 的受詞要是能穿的衣物。ornament、decoration 是擺設用的裝飾品，pole 是竿子，都不能 wear。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-15",
      "label": "12/15",
      "words": [
        {
          "en": "resist",
          "kk": "rɪˋzɪst",
          "pos": "vi.",
          "zh": "抗拒"
        },
        {
          "en": "grab",
          "kk": "græb",
          "pos": "vt. / n.",
          "zh": "vt. 拿，抓取、匆忙地做某事（如吃東西、睡覺等）；n. 攫取，搶奪"
        },
        {
          "en": "operate",
          "kk": "ˋɑpə͵ret",
          "pos": "vt. / vi.",
          "zh": "vt. 操作；營運，經營；vi. 運轉；動手術"
        },
        {
          "en": "operator",
          "kk": "ˋɑpə͵retɚ",
          "pos": "n.",
          "zh": "操作人員；接線生，總機"
        },
        {
          "en": "replace",
          "kk": "rɪˋples",
          "pos": "vt.",
          "zh": "替換，取代"
        },
        {
          "en": "electronic",
          "kk": "ɪlɛkˋtrɑnɪk",
          "pos": "a.",
          "zh": "電子的"
        },
        {
          "en": "culture",
          "kk": "ˋkʌltʃɚ",
          "pos": "n.",
          "zh": "文化"
        },
        {
          "en": "grip",
          "kk": "grɪp",
          "pos": "vt. / n.",
          "zh": "vt. 緊握；吸引（注意力）；n. 緊握；理解",
          "extra": true
        },
        {
          "en": "mechanical",
          "kk": "məˋkænɪkl",
          "pos": "a.",
          "zh": "機械的；機械性的",
          "extra": true
        },
        {
          "en": "amusement",
          "kk": "əˋmjuzmənt",
          "pos": "n.",
          "zh": "娛樂；消遣，娛樂活動",
          "extra": true
        },
        {
          "en": "inspire",
          "kk": "ɪnˋspaɪr",
          "pos": "vt.",
          "zh": "鼓舞，激勵，啟發",
          "extra": true
        },
        {
          "en": "carnival",
          "kk": "ˋkɑrnəvl",
          "pos": "n.",
          "zh": "嘉年華，園遊會",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "an amusement park",
          "zh": "遊樂園，兒童樂園",
          "example": "The children are looking forward to going to the amusement park.",
          "exampleZh": "孩子們期待著去遊樂園。"
        },
        {
          "en": "be traced back to + 明確的時間／時期",
          "zh": "回溯至⋯(某時)；追溯到⋯(來源)",
          "example": "Henry's fear of dogs could be traced back to an experience in his childhood.",
          "exampleZh": "亨利對狗的恐懼可追溯到他孩童時期的一次經驗。"
        },
        {
          "en": "replace A with B",
          "zh": "以 B 取代 A，把 A 換成 B",
          "example": "I'm considering replacing my old PC with a notebook.",
          "exampleZh": "我正考慮把舊的個人電腦換成一臺新的筆記型電腦。",
          "example2": "Jack decided to replace his old laptop with a newer model.",
          "example2Zh": "傑克決定用較新款的筆電取代舊的。"
        },
        {
          "en": "be replaced by / with",
          "zh": "被⋯⋯取代",
          "example": "The seriously ill actor was replaced by another one.",
          "exampleZh": "這位重病的演員被另一個人取代了。"
        },
        {
          "en": "a stuffed animal",
          "zh": "填充動物玩偶",
          "example": "Sarah has a shelf full of stuffed animals.",
          "exampleZh": "莎拉有一整個架子的絨毛玩具。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-15-p1",
          "title": "Lily and the Claw Machine",
          "sentences": [
            {
              "en": "Whenever Lily walks past a claw machine, she can't resist trying her luck.",
              "zh": "每當莉莉經過夾娃娃機，她總是抗拒不了試試手氣。"
            },
            {
              "en": "The goal is simple: move the claw and grab a prize before time runs out.",
              "zh": "目標很簡單：移動爪子，在時間結束前抓取一個獎品。"
            },
            {
              "en": "Her bedroom shelf is full of stuffed animals that she has won, from pink bunnies to tiny brown bears.",
              "zh": "她臥室的架子上擺滿了她夾到的填充動物玩偶，從粉紅色兔子到棕色小熊都有。"
            },
            {
              "en": "However, winning is not easy.",
              "zh": "然而，要夾到並不容易。"
            },
            {
              "en": "Often the claw does not grip the toy firmly enough, and the toy drops just before it reaches the hole.",
              "zh": "爪子常常沒有把玩具緊握住，玩具就在快到洞口前掉了下去。"
            },
            {
              "en": "Lily's older brother believes the machine's mechanical arm is set up to be weak on purpose, but Lily keeps playing anyway.",
              "zh": "莉莉的哥哥認為，機器的機械手臂是故意被設定得很無力，但莉莉還是照玩不誤。"
            }
          ],
          "text": "Whenever Lily walks past a claw machine, she can't {1} trying her luck. The goal is simple: move the claw and {2} a prize before time runs out. Her bedroom shelf is full of {3} that she has won, from pink bunnies to tiny brown bears. However, winning is not easy. Often the claw does not {4} the toy firmly enough, and the toy drops just before it reaches the hole. Lily's older brother believes the machine's {5} arm is set up to be weak on purpose, but Lily keeps playing anyway.",
          "blanks": [
            {
              "no": 1,
              "target": "resist",
              "options": [
                "resist",
                "operate",
                "inspire",
                "replace"
              ],
              "answer": "resist",
              "why": "can't resist + V-ing 是「忍不住去做某事」，經過夾娃娃機就忍不住試手氣。operate、inspire、replace 後面都不接 trying her luck 這種動名詞，語意也不通。"
            },
            {
              "no": 2,
              "target": "grab",
              "options": [
                "grab",
                "resist",
                "inspire",
                "replace"
              ],
              "answer": "grab",
              "why": "移動爪子「抓取」獎品，grab a prize。resist a prize（抗拒獎品）與遊戲目標相反；inspire（啟發）的受詞要是人；replace a prize（替換獎品）不是玩家的目標。"
            },
            {
              "no": 3,
              "target": "a stuffed animal",
              "options": [
                "stuffed animals",
                "operators",
                "carnivals",
                "cultures"
              ],
              "answer": "stuffed animals",
              "why": "粉紅兔子、棕色小熊都是「絨毛玩偶」stuffed animals，可以擺滿架子。operators（操作人員）、carnivals（嘉年華）、cultures（文化）都不能擺在架子上。"
            },
            {
              "no": 4,
              "target": "grip",
              "options": [
                "grip",
                "resist",
                "inspire",
                "operate"
              ],
              "answer": "grip",
              "why": "爪子沒有把玩具「緊緊抓住」所以掉下來，grip the toy firmly。resist the toy（抗拒玩具）、inspire the toy（啟發玩具）不合理；operate the toy（操作玩具）與玩具掉落無關。"
            },
            {
              "no": 5,
              "target": "mechanical",
              "options": [
                "mechanical",
                "carnival",
                "culture",
                "amusement"
              ],
              "answer": "mechanical",
              "why": "夾娃娃機的爪臂是「機械的」mechanical arm，形容詞修飾 arm。carnival、culture、amusement 是名詞，放在 machine's 與 arm 之間都不成詞組。"
            }
          ]
        },
        {
          "id": "2026-12-15-p2",
          "title": "A Game with a Long History",
          "sentences": [
            {
              "en": "Claw machines are not a new invention.",
              "zh": "夾娃娃機並不是新發明。"
            },
            {
              "en": "Their history can be traced back to the early 1900s in the United States.",
              "zh": "它的歷史可以追溯到 1900 年代初期的美國。"
            },
            {
              "en": "Back then, the machines were not electronic; players turned a handle by hand to move the claw.",
              "zh": "當時，機器不是電子的；玩家要用手轉動把手來移動爪子。"
            },
            {
              "en": "Later, many of the old handles were replaced by buttons and joysticks.",
              "zh": "後來，許多舊把手被按鈕和搖桿取代了。"
            },
            {
              "en": "Today, claw machines have become an important part of youth culture in Japan and Taiwan, and new claw machine shops open almost every month.",
              "zh": "如今，夾娃娃機已成為日本和臺灣年輕人文化的重要一部分，幾乎每個月都有新的夾娃娃店開張。"
            },
            {
              "en": "In some shops, an operator stands nearby to help players and to refill the machines with new prizes.",
              "zh": "在有些店裡，會有一位操作人員站在旁邊幫忙玩家，並替機器補上新獎品。"
            }
          ],
          "text": "Claw machines are not a new invention. Their history can {1} the early 1900s in the United States. Back then, the machines were not {2}; players turned a handle by hand to move the claw. Later, many of the old handles {3} buttons and joysticks. Today, claw machines have become an important part of youth {4} in Japan and Taiwan, and new claw machine shops open almost every month. In some shops, an {5} stands nearby to help players and to refill the machines with new prizes.",
          "blanks": [
            {
              "no": 1,
              "target": "be traced back to + 明確的時間／時期",
              "options": [
                "be traced back to",
                "be replaced by",
                "grab",
                "inspire"
              ],
              "answer": "be traced back to",
              "why": "夾娃娃機的歷史可「追溯到」1900 年代初期，be traced back to + 時期。be replaced by the early 1900s（被 1900 年代取代）說不通；grab、inspire 的受詞不能是時代。"
            },
            {
              "no": 2,
              "target": "electronic",
              "options": [
                "electronic",
                "culture",
                "carnival",
                "operator"
              ],
              "answer": "electronic",
              "why": "分號後說玩家要用手轉把手，可見當時的機器不是「電子的」，were not electronic。culture、carnival、operator 是可數或不可數名詞，不能直接當 were not 的形容詞補語。"
            },
            {
              "no": 3,
              "target": "be replaced by / with",
              "options": [
                "were replaced by",
                "were traced back to",
                "grabbed",
                "resisted"
              ],
              "answer": "were replaced by",
              "why": "Later（後來）舊把手「被按鈕和搖桿取代」，be replaced by，主詞 handles 是複數、過去式用 were。were traced back to buttons（追溯到按鈕）不合時序；handles grabbed／resisted buttons（把手抓／抗拒按鈕）不合理。"
            },
            {
              "no": 4,
              "target": "culture",
              "options": [
                "culture",
                "operator",
                "carnival",
                "grip"
              ],
              "answer": "culture",
              "why": "youth culture 是「年輕人文化」，夾娃娃成為日本與臺灣年輕人文化的一部分。operator（操作員）、carnival（嘉年華）、grip（緊握）都不能和 youth 組成這個意思。"
            },
            {
              "no": 5,
              "target": "operator",
              "options": [
                "operator",
                "culture",
                "amusement",
                "carnival"
              ],
              "answer": "operator",
              "why": "站在旁邊幫忙玩家、補充獎品的是「店員、操作人員」operator，主詞要是人。culture、amusement、carnival 都不是人，不能 stand nearby to help players。"
            }
          ]
        },
        {
          "id": "2026-12-15-p3",
          "title": "Handmade Prizes at the Carnival",
          "sentences": [
            {
              "en": "Every spring, our town holds a carnival with games, live music, and food stands.",
              "zh": "每年春天，我們鎮上都會舉辦一場有遊戲、現場音樂和小吃攤的嘉年華。"
            },
            {
              "en": "It is much smaller than an amusement park, but it feels just as exciting.",
              "zh": "它比遊樂園小得多，但感覺一樣刺激。"
            },
            {
              "en": "This year, Mr. Lin, who operates the popular claw machine booth, tried something new.",
              "zh": "今年，經營熱門夾娃娃攤位的林先生嘗試了新做法。"
            },
            {
              "en": "He decided to replace the usual plastic prizes with handmade toys made by local children.",
              "zh": "他決定以當地孩子做的手作玩具取代平常的塑膠獎品。"
            },
            {
              "en": "Players loved the idea, and the booth had the longest line all weekend.",
              "zh": "玩家們很喜歡這個點子，整個週末那個攤位都大排長龍。"
            },
            {
              "en": "The children's toys were so cute that they inspired many other kids to start making toys of their own.",
              "zh": "孩子們的玩具可愛到啟發了許多其他孩子也開始自己做玩具。"
            }
          ],
          "text": "Every spring, our town holds a {1} with games, live music, and food stands. It is much smaller than {2}, but it feels just as exciting. This year, Mr. Lin, who {3} the popular claw machine booth, tried something new. He decided to {4} the usual plastic prizes with handmade toys made by local children. Players loved the idea, and the booth had the longest line all weekend. The children's toys were so cute that they {5} many other kids to start making toys of their own.",
          "blanks": [
            {
              "no": 1,
              "target": "carnival",
              "options": [
                "carnival",
                "culture",
                "operator",
                "grip"
              ],
              "answer": "carnival",
              "why": "有遊戲、現場音樂和小吃攤的活動是「嘉年華、園遊會」carnival，可以被 hold（舉辦）。culture（文化）、operator（操作員）、grip（緊握）都不能被舉辦，也不會有小吃攤。"
            },
            {
              "no": 2,
              "target": "an amusement park",
              "options": [
                "an amusement park",
                "a stuffed animal",
                "an operator",
                "a culture"
              ],
              "answer": "an amusement park",
              "why": "園遊會比「遊樂園」小得多，但一樣刺激，拿來比較的要是同類的遊玩場所。a stuffed animal（絨毛玩偶）、an operator（操作員）比園遊會小得多，比較沒有意義；a culture 不能比大小。"
            },
            {
              "no": 3,
              "target": "operate",
              "options": [
                "operates",
                "resists",
                "inspires",
                "replaces"
              ],
              "answer": "operates",
              "why": "林先生是「經營」夾娃娃攤位的人，operate a booth；主詞 who 指 Mr. Lin，用第三人稱單數 operates。resists／inspires the booth（抗拒／啟發攤位）不合理；replaces the booth 與後文他在攤位上試新做法矛盾。"
            },
            {
              "no": 4,
              "target": "replace A with B",
              "options": [
                "replace",
                "resist",
                "grab",
                "operate"
              ],
              "answer": "replace",
              "why": "replace A with B 是「把 A 換成 B」，把塑膠獎品換成孩子們的手作玩具，後面的 with 是線索。resist、grab、operate 都不能和 with 構成「以 B 取代 A」的意思。"
            },
            {
              "no": 5,
              "target": "inspire",
              "options": [
                "inspired",
                "resisted",
                "operated",
                "replaced"
              ],
              "answer": "inspired",
              "why": "inspire sb to V 是「激勵某人去做某事」，可愛的玩具激勵其他孩子也開始做玩具。resisted、operated、replaced 都不能接「人 + to V」表示激勵。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-16",
      "label": "12/16",
      "words": [
        {
          "en": "press",
          "kk": "prɛs",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 按，（擠）壓；按（按鈕等）；n. 新聞界，記者（集合名詞，不可數）；vt. 熨平；竭力勸說，催促"
        },
        {
          "en": "attempt",
          "kk": "əˋtɛmpt",
          "pos": "n. / vt.",
          "zh": "n. & vt. 企圖，嘗試"
        },
        {
          "en": "position",
          "kk": "pəˋzɪʃən",
          "pos": "n. / vt.",
          "zh": "n. 位置；姿勢；地位；立場；職務；vt. 放置；定位（某產品）"
        },
        {
          "en": "program",
          "kk": "ˋprogræm",
          "pos": "vt. / n.",
          "zh": "vt. 為（電腦）設計程式〔美〕；n. 節目；（電腦）程式"
        },
        {
          "en": "tightly",
          "kk": "ˋtaɪtlɪ",
          "pos": "adv.",
          "zh": "牢固地，緊緊地"
        },
        {
          "en": "encourage",
          "kk": "ɪnˋkɝɪdʒ",
          "pos": "vt.",
          "zh": "鼓勵；助長，促進"
        },
        {
          "en": "desirable",
          "kk": "dɪˋzaɪrəbl",
          "pos": "a.",
          "zh": "適合的，妥當的；值得嚮往的，合意的"
        },
        {
          "en": "psychological",
          "kk": "͵saɪkəˋlɑdʒɪkl",
          "pos": "a.",
          "zh": "心理（上）的，心理學的",
          "extra": true
        },
        {
          "en": "reward",
          "kk": "rɪˋwɔrd",
          "pos": "n. / vt.",
          "zh": "n. 報答，報償，回報；報酬；vt. 報答，獎賞",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be in one´s hands",
          "zh": "在某人的掌控之中",
          "example": "The final decision is in Fred’s hands.",
          "exampleZh": "最後的決定掌握在弗瑞德的手中。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-16-p1",
          "title": "Why Is It So Hard to Stop?",
          "sentences": [
            {
              "en": "Why do people keep playing claw machines even when they rarely win?",
              "zh": "為什麼人們很少夾到，卻還是一直玩夾娃娃機？"
            },
            {
              "en": "Experts say the main reason is psychological.",
              "zh": "專家說，主要原因是心理上的。"
            },
            {
              "en": "Each time players almost win, their brains get excited, and this feeling encourages them to try one more time.",
              "zh": "每次玩家差一點就夾到時，大腦就會興奮起來，而這種感覺鼓勵他們再試一次。"
            },
            {
              "en": "The machines also show desirable prizes, such as popular toys and the latest gadgets, right behind the glass, so players can see exactly what they might take home.",
              "zh": "機器還把令人嚮往的獎品，例如熱門玩具和最新的小玩意，擺在玻璃後面，讓玩家清楚看到自己可能帶回家的東西。"
            },
            {
              "en": "When a player finally succeeds after many failed attempts, the reward feels even sweeter, and the player often comes back the next day.",
              "zh": "當玩家經過多次失敗的嘗試終於成功時，那份回報感覺更加甜美，而這位玩家常常隔天又會回來。"
            }
          ],
          "text": "Why do people keep playing claw machines even when they rarely win? Experts say the main reason is {1}. Each time players almost win, their brains get excited, and this feeling {2} them to try one more time. The machines also show {3} prizes, such as popular toys and the latest gadgets, right behind the glass, so players can see exactly what they might take home. When a player finally succeeds after many failed {4}, the {5} feels even sweeter, and the player often comes back the next day.",
          "blanks": [
            {
              "no": 1,
              "target": "psychological",
              "options": [
                "psychological",
                "tightly",
                "pressed",
                "positioned"
              ],
              "answer": "psychological",
              "why": "下一句說大腦感到興奮，可見主因是「心理上的」，the main reason is psychological。tightly 是副詞，不能當 is 的補語；pressed、positioned 當補語會變成「理由被按壓／被放置」，說不通。"
            },
            {
              "no": 2,
              "target": "encourage",
              "options": [
                "encourages",
                "programs",
                "positions",
                "rewards"
              ],
              "answer": "encourages",
              "why": "encourage sb to V 是「鼓勵某人做某事」，興奮感促使玩家再試一次；主詞 this feeling 用第三人稱單數。reward 的用法是 reward sb for sth，不接 to V；programs、positions them to try 語意不通。"
            },
            {
              "no": 3,
              "target": "desirable",
              "options": [
                "desirable",
                "psychological",
                "tightly",
                "attempted"
              ],
              "answer": "desirable",
              "why": "熱門玩具和最新的小玩意是「令人想要的」獎品，desirable prizes。psychological prizes（心理的獎品）不合理；tightly 是副詞，不能修飾名詞；attempted prizes（被嘗試的獎品）說不通。"
            },
            {
              "no": 4,
              "target": "attempt",
              "options": [
                "attempts",
                "rewards",
                "programs",
                "positions"
              ],
              "answer": "attempts",
              "why": "after many failed attempts 是「經過多次失敗的嘗試」。failed rewards（失敗的報酬）、failed positions（失敗的位置）不合理；failed programs 是「失敗的計畫或程式」，與玩家夾娃娃無關。"
            },
            {
              "no": 5,
              "target": "reward",
              "options": [
                "reward",
                "program",
                "position",
                "press"
              ],
              "answer": "reward",
              "why": "努力很多次後終於成功，這份「回報」感覺格外甜美，the reward feels sweeter。the program、the position、the press（新聞界）都不會「感覺甜美」。"
            }
          ]
        },
        {
          "id": "2026-12-16-p2",
          "title": "Ryan's Claw Machine Game",
          "sentences": [
            {
              "en": "For his computer class project, Ryan decided to program a simple claw machine game.",
              "zh": "為了電腦課的作業，萊恩決定為一款簡單的夾娃娃機遊戲設計程式。"
            },
            {
              "en": "In his game, players use the arrow keys to move the claw to the right position above a prize.",
              "zh": "在他的遊戲裡，玩家用方向鍵把爪子移到獎品上方的正確位置。"
            },
            {
              "en": "Then they press the space bar to drop the claw.",
              "zh": "接著他們按下空白鍵讓爪子落下。"
            },
            {
              "en": "If the claw holds the prize tightly enough, it carries the prize to the exit and the player scores a point.",
              "zh": "如果爪子把獎品抓得夠緊，就會把獎品送到出口，玩家得一分。"
            },
            {
              "en": "Ryan is proud that, unlike in many real machines, the result is in the players' hands: players win because of their skill, not because of luck.",
              "zh": "萊恩很自豪的是，和許多真的機器不同，結果掌握在玩家手中：玩家贏靠的是技術，不是運氣。"
            }
          ],
          "text": "For his computer class project, Ryan decided to {1} a simple claw machine game. In his game, players use the arrow keys to move the claw to the right {2} above a prize. Then they {3} the space bar to drop the claw. If the claw holds the prize {4} enough, it carries the prize to the exit and the player scores a point. Ryan is proud that, unlike in many real machines, the result is {5}: players win because of their skill, not because of luck.",
          "blanks": [
            {
              "no": 1,
              "target": "program",
              "options": [
                "program",
                "encourage",
                "reward",
                "press"
              ],
              "answer": "program",
              "why": "電腦課作業要「寫程式做出」一個遊戲，program a game。encourage a game（鼓勵遊戲）、reward a game（獎賞遊戲）不合理；press a game（按壓遊戲）也說不通。"
            },
            {
              "no": 2,
              "target": "position",
              "options": [
                "position",
                "reward",
                "program",
                "attempt"
              ],
              "answer": "position",
              "why": "用方向鍵把爪子移到獎品上方的正確「位置」，the right position。the right reward／program／attempt above a prize 都不是爪子能移動到的地方。"
            },
            {
              "no": 3,
              "target": "press",
              "options": [
                "press",
                "encourage",
                "reward",
                "attempt"
              ],
              "answer": "press",
              "why": "按下空白鍵讓爪子落下，press the space bar。encourage、reward 的受詞要是人；attempt the space bar（嘗試空白鍵）說不通。"
            },
            {
              "no": 4,
              "target": "tightly",
              "options": [
                "tightly",
                "desirable",
                "psychological",
                "attempted"
              ],
              "answer": "tightly",
              "why": "動詞 holds 要用副詞修飾，爪子把獎品抓得夠「緊」，holds the prize tightly enough。desirable、psychological 是形容詞，不能修飾動詞；attempted 是動詞過去分詞，放這裡不通。"
            },
            {
              "no": 5,
              "target": "be in one´s hands",
              "options": [
                "in the players' hands",
                "around the corner",
                "by the way",
                "poles apart"
              ],
              "answer": "in the players' hands",
              "why": "冒號後說輸贏靠技術不靠運氣，表示結果「掌握在玩家手中」，be in one's hands。around the corner（即將來臨）、by the way（順帶一提）、poles apart（截然不同）都不符合冒號後的說明。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-17",
      "label": "12/17",
      "words": [
        {
          "en": "border",
          "kk": "ˋbɔrdɚ",
          "pos": "n. / vt. / vi.",
          "zh": "n. 邊 / 國界；（裝飾的）邊框；vt. & vi. 與……有共同邊界，與……接壤"
        },
        {
          "en": "geography",
          "kk": "dʒɪˋɑgrəfɪ",
          "pos": "n.",
          "zh": "地理"
        },
        {
          "en": "process",
          "kk": "ˋprɑsɛs",
          "pos": "vt. / n.",
          "zh": "vt. 消化，處理（艱難、悲傷的事情）；n. 過程"
        },
        {
          "en": "printing",
          "kk": "ˈprɪntɪŋ",
          "pos": "n.",
          "zh": "印刷（術）"
        },
        {
          "en": "detailed",
          "kk": "ˋdiˋteld",
          "pos": "a.",
          "zh": "詳盡的"
        },
        {
          "en": "relaxation",
          "kk": "͵rilæksˋeʃən",
          "pos": "n.",
          "zh": "放鬆"
        },
        {
          "en": "surprisingly",
          "kk": "səˋpraɪzɪŋlɪ",
          "pos": "adv.",
          "zh": "出乎意料地，令人驚訝地",
          "extra": true
        },
        {
          "en": "cardboard",
          "kk": "ˋkɑrd͵bord",
          "pos": "n.",
          "zh": "硬紙板",
          "extra": true
        },
        {
          "en": "masterpiece",
          "kk": "ˋmæstɚ͵pis",
          "pos": "n.",
          "zh": "名作；傑作",
          "extra": true
        },
        {
          "en": "pastime",
          "kk": "ˋpæs͵taɪm",
          "pos": "n.",
          "zh": "消遣",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "pass the time",
          "zh": "打發時間",
          "example": "On the train to Hualien, Bob and Mark passed the time by playing cards.",
          "exampleZh": "在往花蓮的火車上,鮑勃和馬克玩牌殺時間。"
        },
        {
          "en": "go back + 一段時間",
          "zh": "往前回溯若干時間",
          "example": "The festival goes back at least 100 years.",
          "exampleZh": "這個節日至少可以追溯至一百年前。"
        },
        {
          "en": "in the process",
          "zh": "在過程中",
          "example": "Although Emma made a few mistakes in the process, she still finished the project.",
          "exampleZh": "雖然艾瑪在過程中犯了一些錯誤，但她最終還是完成了專案。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-17-p1",
          "title": "The Story of Jigsaw Puzzles",
          "sentences": [
            {
              "en": "The history of jigsaw puzzles goes back about 250 years.",
              "zh": "拼圖的歷史可以往前回溯大約 250 年。"
            },
            {
              "en": "In the 1760s, a London mapmaker glued a map onto a thin piece of wood and cut it into pieces along the borders of each country.",
              "zh": "1760 年代，一位倫敦的地圖製作師把地圖黏在一塊薄木板上，再沿著各國的國界切成小塊。"
            },
            {
              "en": "Teachers used his puzzles to help students learn geography.",
              "zh": "老師們用他的拼圖幫助學生學地理。"
            },
            {
              "en": "Later, as printing became cheaper, puzzles with all kinds of pictures appeared.",
              "zh": "後來，隨著印刷變得便宜，各式各樣圖案的拼圖就出現了。"
            },
            {
              "en": "In the 1930s, companies began making puzzles from cardboard instead of wood, so almost every family could afford one.",
              "zh": "1930 年代，公司開始用硬紙板取代木頭來做拼圖，所以幾乎家家戶戶都買得起。"
            },
            {
              "en": "Today, some puzzles have thousands of pieces and show detailed copies of famous paintings.",
              "zh": "如今，有些拼圖有數千片，呈現名畫詳盡的複製圖。"
            },
            {
              "en": "Finishing one can feel like creating a masterpiece of your own.",
              "zh": "拼完一幅，感覺就像創作出一件屬於自己的傑作。"
            }
          ],
          "text": "The history of jigsaw puzzles {1} about 250 years. In the 1760s, a London mapmaker glued a map onto a thin piece of wood and cut it into pieces along the {2} of each country. Teachers used his puzzles to help students learn {3}. Later, as {4} became cheaper, puzzles with all kinds of pictures appeared. In the 1930s, companies began making puzzles from {5} instead of wood, so almost every family could afford one. Today, some puzzles have thousands of pieces and show {6} copies of famous paintings. Finishing one can feel like creating a {7} of your own.",
          "blanks": [
            {
              "no": 1,
              "target": "go back + 一段時間",
              "options": [
                "goes back",
                "passes the time",
                "processes",
                "borders"
              ],
              "answer": "goes back",
              "why": "go back + 一段時間 是「往前回溯若干時間」，拼圖的歷史可回溯約 250 年，主詞 history 用 goes。passes the time（打發時間）的主詞要是人；processes、borders about 250 years 都不成義。"
            },
            {
              "no": 2,
              "target": "border",
              "options": [
                "borders",
                "pastimes",
                "masterpieces",
                "printings"
              ],
              "answer": "borders",
              "why": "把地圖沿著各國的「國界」切成小塊，along the borders of each country。pastimes（消遣）、masterpieces（傑作）、printings（印刷）都不能沿著它切地圖。"
            },
            {
              "no": 3,
              "target": "geography",
              "options": [
                "geography",
                "relaxation",
                "cardboard",
                "pastime"
              ],
              "answer": "geography",
              "why": "用拼成的地圖幫學生學「地理」，前文的 mapmaker、map、country 都是線索。relaxation（放鬆）、cardboard（硬紙板）、pastime（消遣）都不是學科。"
            },
            {
              "no": 4,
              "target": "printing",
              "options": [
                "printing",
                "geography",
                "relaxation",
                "border"
              ],
              "answer": "printing",
              "why": "「印刷」變便宜後，才出現各式圖案的拼圖，as printing became cheaper。geography、relaxation 無所謂便宜；border（邊界）變便宜說不通。"
            },
            {
              "no": 5,
              "target": "cardboard",
              "options": [
                "cardboard",
                "geography",
                "relaxation",
                "masterpiece"
              ],
              "answer": "cardboard",
              "why": "instead of wood 表示換成另一種材料，「硬紙板」比木頭便宜，所以家家戶戶買得起。geography、relaxation 不是材料；masterpiece 是可數名詞且不是材料。"
            },
            {
              "no": 6,
              "target": "detailed",
              "options": [
                "detailed",
                "surprisingly",
                "geography",
                "relaxation"
              ],
              "answer": "detailed",
              "why": "幾千片的拼圖可以呈現名畫「細緻詳盡的」複製圖，detailed copies，形容詞修飾名詞。surprisingly 是副詞，不能直接修飾 copies；geography、relaxation 與 copies 不成詞組。"
            },
            {
              "no": 7,
              "target": "masterpiece",
              "options": [
                "masterpiece",
                "geography",
                "relaxation",
                "border"
              ],
              "answer": "masterpiece",
              "why": "完成一幅名畫拼圖，感覺像創作了自己的「傑作」，a masterpiece of your own，呼應前句的 famous paintings。geography、relaxation 是不可數名詞，不用 a；a border of your own（自己的邊界）不合文意。"
            }
          ]
        },
        {
          "id": "2026-12-17-p2",
          "title": "My Grandmother's Favorite Hobby",
          "sentences": [
            {
              "en": "For my grandmother, doing jigsaw puzzles is more than just a pastime.",
              "zh": "對我奶奶來說，拼拼圖不只是一種消遣。"
            },
            {
              "en": "She started during a long, snowy winter, when she was stuck at home and needed something to pass the time.",
              "zh": "她是在一個漫長下雪的冬天開始的，那時她被困在家裡，需要做點事來打發時間。"
            },
            {
              "en": "Now she says that puzzles bring her deep relaxation after a busy day.",
              "zh": "現在她說，忙碌了一天之後，拼圖能帶給她深深的放鬆。"
            },
            {
              "en": "Surprisingly, she can finish a 1,000-piece puzzle in less than a week.",
              "zh": "出乎意料地，她不到一週就能拼完一幅一千片的拼圖。"
            },
            {
              "en": "Last year, after her best friend moved abroad, puzzles helped her slowly process her loneliness.",
              "zh": "去年她最好的朋友搬到國外後，拼圖幫助她慢慢消化了孤單的感覺。"
            },
            {
              "en": "She also joined a local puzzle club and made many new friends in the process.",
              "zh": "她還加入了當地的拼圖社，在過程中交到了許多新朋友。"
            }
          ],
          "text": "For my grandmother, doing jigsaw puzzles is more than just a {1}. She started during a long, snowy winter, when she was stuck at home and needed something to {2}. Now she says that puzzles bring her deep {3} after a busy day. {4}, she can finish a 1,000-piece puzzle in less than a week. Last year, after her best friend moved abroad, puzzles helped her slowly {5} her loneliness. She also joined a local puzzle club and made many new friends {6}.",
          "blanks": [
            {
              "no": 1,
              "target": "pastime",
              "options": [
                "pastime",
                "border",
                "printing",
                "geography"
              ],
              "answer": "pastime",
              "why": "more than just a pastime 是「不只是消遣」，doing puzzles 是一種活動。a border、a printing、a geography 都不能用來描述拼圖這項嗜好。"
            },
            {
              "no": 2,
              "target": "pass the time",
              "options": [
                "pass the time",
                "go back",
                "in the process",
                "surprisingly"
              ],
              "answer": "pass the time",
              "why": "大雪天被困在家，需要做點事來「打發時間」，something to pass the time。something to go back 說不通；in the process、surprisingly 不能接在不定詞 to 後面。"
            },
            {
              "no": 3,
              "target": "relaxation",
              "options": [
                "relaxation",
                "geography",
                "printing",
                "cardboard"
              ],
              "answer": "relaxation",
              "why": "忙碌一天後，拼圖帶給她深深的「放鬆」，deep relaxation。geography、printing、cardboard 都不是能被「帶給」人的感受。"
            },
            {
              "no": 4,
              "target": "surprisingly",
              "options": [
                "Surprisingly",
                "Detailed",
                "Masterpiece",
                "Cardboard"
              ],
              "answer": "Surprisingly",
              "why": "一週內拼完一千片快得驚人，句首用副詞 Surprisingly（令人驚訝地）修飾整句。Detailed 是形容詞，Masterpiece、Cardboard 是名詞，都不能單獨放在句首加逗號修飾整句。"
            },
            {
              "no": 5,
              "target": "process",
              "options": [
                "process",
                "border",
                "cardboard",
                "pastime"
              ],
              "answer": "process",
              "why": "process 當動詞是「消化、處理（難過的情緒）」，拼圖幫她慢慢消化孤單感。border 當動詞是「與……接壤」，不能接 loneliness；cardboard、pastime 是名詞，不能接在 helped her slowly 後面當動詞。"
            },
            {
              "no": 6,
              "target": "in the process",
              "options": [
                "in the process",
                "around the corner",
                "poles apart",
                "go back"
              ],
              "answer": "in the process",
              "why": "參加拼圖社，「在過程中」還交到許多新朋友，in the process 放句尾。around the corner（即將來臨）、poles apart（截然不同）不能修飾 made friends；go back 是動詞片語，不能放句尾。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-18",
      "label": "12/18",
      "words": [
        {
          "en": "sharp",
          "kk": "ʃɑrp",
          "pos": "adv. / adj.",
          "zh": "adv. （時間）整；adj. 銳利的；敏銳的；（疼痛）劇烈的；（衣著）時髦的；清晰的"
        },
        {
          "en": "focus",
          "kk": "ˋfokəs",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. （使）集中；n. 焦點，重點"
        },
        {
          "en": "strategy",
          "kk": "ˋstrætədʒɪ",
          "pos": "n.",
          "zh": "策略，謀略"
        },
        {
          "en": "occupy",
          "kk": "ˋɑkjə͵paɪ",
          "pos": "vt.",
          "zh": "擁有（某職務）；占據，占用；使忙碌"
        },
        {
          "en": "fit",
          "kk": "fɪt",
          "pos": "adj. / adv. / n. / vt. / vi.",
          "zh": "adj. 健康的；合適的；adv. 充滿，非常；n. 合適 / 身；vt. & vi. 適合；vi. 合身"
        },
        {
          "en": "satisfaction",
          "kk": "͵sætɪsˋfækʃən",
          "pos": "n.",
          "zh": "滿足，滿意",
          "extra": true
        },
        {
          "en": "achievement",
          "kk": "əˋtʃivmənt",
          "pos": "n.",
          "zh": "成就",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "put together... / put... together",
          "zh": "組裝／裝配⋯⋯；整理／湊成⋯⋯",
          "example": "My little brother is good at putting together model cars.",
          "exampleZh": "我家小弟很會組裝模型玩具車。",
          "example2": "Lucy put together all her notes for the exam.",
          "example2Zh": "露西整理了她所有的考試筆記。"
        },
        {
          "en": "come together",
          "zh": "聚集",
          "example": "My friends and family came together on the day of our wedding.",
          "exampleZh": "在我們婚禮當天,親友們都齊聚一堂。"
        },
        {
          "en": "stay focused",
          "zh": "保持專注",
          "example": "Ian tried to stay focused during the meeting.",
          "exampleZh": "伊恩試圖在會議中保持專注。"
        },
        {
          "en": "search for sth",
          "zh": "尋找某事物",
          "example": "The police have been searching for the missing child for nearly two weeks.",
          "exampleZh": "警方尋找那名失蹤兒童已經將近 2 星期了。"
        },
        {
          "en": "switch from A to B",
          "zh": "從 A 轉換到 B",
          "example": "Ella switched from a small apartment to a larger one.",
          "exampleZh": "艾拉從小公寓搬到較大的公寓。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-18-p1",
          "title": "Friday Puzzle Night",
          "sentences": [
            {
              "en": "Every Friday at seven o'clock sharp, my whole family comes together in the living room for puzzle night.",
              "zh": "每個星期五七點整，我們全家都會聚集在客廳舉辦拼圖之夜。"
            },
            {
              "en": "Last week, we put together a 500-piece puzzle of a mountain lake.",
              "zh": "上週，我們組裝了一幅 500 片的山中湖泊拼圖。"
            },
            {
              "en": "My older sister has a clever strategy: she always finds all the edge pieces first.",
              "zh": "我姊姊有個聰明的策略：她總是先把所有邊緣的拼片找出來。"
            },
            {
              "en": "My dad likes to search for pieces of the same color, like the blue sky or the green trees.",
              "zh": "爸爸喜歡尋找相同顏色的拼片，像是藍天或綠樹。"
            },
            {
              "en": "Whenever two pieces fit perfectly, my little brother cheers so loudly that our dog starts barking.",
              "zh": "每當兩片拼圖完美吻合，我弟弟就會大聲歡呼，吵得我們家的狗開始吠叫。"
            },
            {
              "en": "By ten o'clock, the lake is usually finished, and we are all ready for bed.",
              "zh": "到了十點，湖泊通常已經拼完，我們也都準備去睡覺了。"
            }
          ],
          "text": "Every Friday at seven o'clock {1}, my whole family {2} in the living room for puzzle night. Last week, we {3} a 500-piece puzzle of a mountain lake. My older sister has a clever {4}: she always finds all the edge pieces first. My dad likes to {5} pieces of the same color, like the blue sky or the green trees. Whenever two pieces {6} perfectly, my little brother cheers so loudly that our dog starts barking. By ten o'clock, the lake is usually finished, and we are all ready for bed.",
          "blanks": [
            {
              "no": 1,
              "target": "sharp",
              "options": [
                "sharp",
                "fit",
                "together",
                "occupied"
              ],
              "answer": "sharp",
              "why": "sharp 當副詞放在時間後面表示「（時間）整」，seven o'clock sharp 是七點整。fit、together、occupied 放在時間後面都不成義。"
            },
            {
              "no": 2,
              "target": "come together",
              "options": [
                "comes together",
                "puts together",
                "searches for",
                "switches from"
              ],
              "answer": "comes together",
              "why": "全家人在客廳「聚集」玩拼圖，come together；主詞 family 視為一個整體用 comes。puts together、searches for、switches from 後面都必須接受詞，這裡直接接 in the living room，不完整。"
            },
            {
              "no": 3,
              "target": "put together... / put... together",
              "options": [
                "put together",
                "came together",
                "occupied",
                "switched from"
              ],
              "answer": "put together",
              "why": "put together a puzzle 是「拼好一幅拼圖」（組裝、湊成）。came together 是不及物，不接 a puzzle；occupied a puzzle（占據拼圖）不合理；switched from a puzzle 缺 to B，語意也不完整。"
            },
            {
              "no": 4,
              "target": "strategy",
              "options": [
                "strategy",
                "satisfaction",
                "achievement",
                "fit"
              ],
              "answer": "strategy",
              "why": "冒號後說明她「總是先找邊框的拼片」，這是一種做法，也就是「策略」，a clever strategy。satisfaction（滿足）、achievement（成就）不是做法；a clever fit 說不通。"
            },
            {
              "no": 5,
              "target": "search for sth",
              "options": [
                "search for",
                "come together",
                "switch from",
                "stay focused"
              ],
              "answer": "search for",
              "why": "爸爸喜歡「尋找」同顏色的拼片，search for + 受詞。come together、stay focused 不接受詞；switch from pieces 缺 to B，語意不完整。"
            },
            {
              "no": 6,
              "target": "fit",
              "options": [
                "fit",
                "occupy",
                "focus",
                "sharp"
              ],
              "answer": "fit",
              "why": "兩片拼圖完美「吻合」，fit 當不及物動詞是「合適、吻合」，主詞 two pieces 用原形。occupy 是及物動詞，後面要有受詞；pieces focus perfectly（拼片集中）不成義；sharp 不是動詞。"
            }
          ]
        },
        {
          "id": "2026-12-18-p2",
          "title": "Why Puzzles Are Good for You",
          "sentences": [
            {
              "en": "Doing jigsaw puzzles is a great way to train your brain.",
              "zh": "拼拼圖是訓練大腦的好方法。"
            },
            {
              "en": "To finish one, you need to focus on tiny details such as shapes and colors.",
              "zh": "要拼完一幅，你必須把注意力集中在形狀和顏色這類微小的細節上。"
            },
            {
              "en": "This practice helps people stay focused for a long time, which is a useful skill at school and at work.",
              "zh": "這種練習幫助人們長時間保持專注，這在學校和工作上都是很有用的能力。"
            },
            {
              "en": "Puzzles can also occupy your mind when you feel bored or worried.",
              "zh": "當你覺得無聊或擔心時，拼圖也能占據你的心思。"
            },
            {
              "en": "Many people enjoy the satisfaction of placing the very last piece.",
              "zh": "許多人享受放上最後一片拼圖時的滿足。"
            },
            {
              "en": "For a beginner, completing a 1,000-piece puzzle is a real achievement.",
              "zh": "對初學者來說，完成一幅一千片的拼圖是真正的成就。"
            },
            {
              "en": "Some people have even switched from watching TV to doing puzzles in the evening.",
              "zh": "有些人甚至在晚上從看電視轉換成拼拼圖。"
            }
          ],
          "text": "Doing jigsaw puzzles is a great way to train your brain. To finish one, you need to {1} on tiny details such as shapes and colors. This practice helps people {2} for a long time, which is a useful skill at school and at work. Puzzles can also {3} your mind when you feel bored or worried. Many people enjoy the {4} of placing the very last piece. For a beginner, completing a 1,000-piece puzzle is a real {5}. Some people have even {6} watching TV to doing puzzles in the evening.",
          "blanks": [
            {
              "no": 1,
              "target": "focus",
              "options": [
                "focus",
                "occupy",
                "fit",
                "strategy"
              ],
              "answer": "focus",
              "why": "focus on 是「專注於」，要專注在形狀、顏色等細節上。occupy 不接 on；fit on details 不成義；strategy 是名詞，不能接在 need to 後面。"
            },
            {
              "no": 2,
              "target": "stay focused",
              "options": [
                "stay focused",
                "put together",
                "search for",
                "switch from"
              ],
              "answer": "stay focused",
              "why": "這種練習幫助人「長時間保持專注」，stay focused for a long time。put together、search for、switch from 後面都必須接受詞，這裡直接接 for a long time，不完整。"
            },
            {
              "no": 3,
              "target": "occupy",
              "options": [
                "occupy",
                "fit",
                "achievement",
                "strategy"
              ],
              "answer": "occupy",
              "why": "occupy 有「使忙碌、占據」的意思，無聊或焦慮時拼圖可以讓腦子有事做。fit your mind（適合你的腦子）不合語意；achievement、strategy 是名詞，不能接在 can also 後面。"
            },
            {
              "no": 4,
              "target": "satisfaction",
              "options": [
                "satisfaction",
                "sharp",
                "occupy",
                "together"
              ],
              "answer": "satisfaction",
              "why": "享受放下最後一片拼圖的「滿足感」，enjoy the satisfaction of + V-ing。sharp 是形容詞或副詞、occupy 是動詞、together 是副詞，都不能放在 the 後面當名詞。"
            },
            {
              "no": 5,
              "target": "achievement",
              "options": [
                "achievement",
                "strategy",
                "occupy",
                "sharp"
              ],
              "answer": "achievement",
              "why": "對初學者來說，完成一千片拼圖是真正的「成就」，a real achievement。a real strategy（真正的策略）與「完成拼圖」不合；occupy 是動詞、sharp 是形容詞，都不能接在 a real 後面當名詞。"
            },
            {
              "no": 6,
              "target": "switch from A to B",
              "options": [
                "switched from",
                "searched for",
                "put together",
                "come together"
              ],
              "answer": "switched from",
              "why": "switch from A to B 是「從 A 轉換到 B」，晚上從看電視改成拼拼圖，後面的 to doing puzzles 是線索。searched for、put together 都不能搭配 to B；come together 不接受詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-21",
      "label": "12/21",
      "words": [
        {
          "en": "recorder",
          "kk": "rɪˋkɔrdɚ",
          "pos": "n.",
          "zh": "錄音機，記錄器"
        },
        {
          "en": "organize",
          "kk": "ˋɔrgə͵naɪz",
          "pos": "vt.",
          "zh": "組織；籌辦；安排"
        },
        {
          "en": "dislike",
          "kk": "dɪsˋlaɪk",
          "pos": "vt. / n.",
          "zh": "vt. 討厭；n. 嫌惡"
        },
        {
          "en": "smartphone",
          "kk": "ˋsmɑrt͵fon",
          "pos": "n.",
          "zh": "智慧型手機",
          "extra": true
        },
        {
          "en": "reflect",
          "kk": "rɪˋflɛkt",
          "pos": "vt. / vi.",
          "zh": "vt. 反射；反應，反映；vi. 思考，深思（與介詞 on 並用）",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "reflect on...",
          "zh": "思考/反省……，深思/考慮⋯⋯",
          "example": "I need to reflect on my choices before making a decision.",
          "exampleZh": "我需要仔細思考自己的選擇然後再做決定。"
        },
        {
          "en": "sort out... / sort... out",
          "zh": "清理；整理/挑選出⋯⋯",
          "example": "Wendy helped her mom sort out the garbage.",
          "exampleZh": "溫蒂幫她媽媽清理垃圾。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-21-p1",
          "title": "Grandpa's Old Recorder",
          "text": "Leo's desk was a mess, and his mother asked him to {1} before dinner. Under a pile of papers, he found an old voice {2} that his grandfather had given him. He pressed the button and heard his grandfather telling a funny story. Leo had always {3} doing chores, but that evening he cleaned for two hours without a word of complaint. Later, he sat quietly and {4} the happy times he had spent with his grandfather.",
          "sentences": [
            {
              "en": "Leo's desk was a mess, and his mother asked him to sort it out before dinner.",
              "zh": "李歐的書桌一團亂，媽媽要他在晚餐前把它整理好。"
            },
            {
              "en": "Under a pile of papers, he found an old voice recorder that his grandfather had given him.",
              "zh": "在一疊紙下面，他找到一台爺爺送他的舊錄音機。"
            },
            {
              "en": "He pressed the button and heard his grandfather telling a funny story.",
              "zh": "他按下按鈕，聽到爺爺在講一個好笑的故事。"
            },
            {
              "en": "Leo had always disliked doing chores, but that evening he cleaned for two hours without a word of complaint.",
              "zh": "李歐一向討厭做家事，但那天晚上他打掃了兩個小時，一句怨言也沒有。"
            },
            {
              "en": "Later, he sat quietly and reflected on the happy times he had spent with his grandfather.",
              "zh": "後來，他靜靜地坐著，深思他和爺爺共度的快樂時光。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "sort out... / sort... out",
              "options": [
                "sort it out",
                "sort out it",
                "record it",
                "organize on it"
              ],
              "answer": "sort it out",
              "why": "it 指前面的 desk，「把書桌整理好」用 sort out；受詞是代名詞時要放中間：sort it out。sort out it 代名詞位置錯；record it 是錄下來，organize on it 多了 on，都不合。"
            },
            {
              "no": 2,
              "target": "recorder",
              "options": [
                "reflection",
                "recorder",
                "smartphone",
                "dislike"
              ],
              "answer": "recorder",
              "why": "voice recorder 是「錄音機」，下一句按下按鈕就聽到爺爺說故事，正是錄音機。reflection 倒影、dislike 嫌惡都不是機器；smartphone 不會說 voice smartphone。"
            },
            {
              "no": 3,
              "target": "dislike",
              "options": [
                "organized",
                "reflected",
                "disliked",
                "recorded"
              ],
              "answer": "disliked",
              "why": "後面 but...without a word of complaint 是轉折，表示他平常「討厭」做家事，had always 後接過去分詞 disliked。organized、reflected、recorded 接 doing chores 都說不通。"
            },
            {
              "no": 4,
              "target": "reflect on...",
              "options": [
                "reflected",
                "reflected to",
                "disliked",
                "reflected on"
              ],
              "answer": "reflected on",
              "why": "人靜靜坐著「深思」美好時光，要用 reflect on（vi. 與 on 並用）。只用 reflected 是「反射；反映」，人不能反射時光；reflected to 介詞錯；disliked 討厭不合「快樂時光」的語意。"
            }
          ]
        },
        {
          "id": "2026-12-21-p2",
          "title": "Planning the Class Trip",
          "text": "Our class decided to {1} a trip to the science museum. Amy, our class leader, used her {2} to check the bus times and send messages to everyone. At the museum, we learned how a mirror {3} light and why the sky looks blue. Even Ben, who has a strong {4} of long bus rides, said the trip was worth it. On the way home, everyone talked about the exhibits they liked most. We all agreed that it was one of the best days of the school year.",
          "sentences": [
            {
              "en": "Our class decided to organize a trip to the science museum.",
              "zh": "我們班決定籌辦一趟去科學博物館的校外教學。"
            },
            {
              "en": "Amy, our class leader, used her smartphone to check the bus times and send messages to everyone.",
              "zh": "班長艾咪用她的智慧型手機查公車時刻，並傳訊息給每個人。"
            },
            {
              "en": "At the museum, we learned how a mirror reflects light and why the sky looks blue.",
              "zh": "在博物館裡，我們學到鏡子如何反射光線，以及天空為什麼看起來是藍色的。"
            },
            {
              "en": "Even Ben, who has a strong dislike of long bus rides, said the trip was worth it.",
              "zh": "就連對長途搭車非常嫌惡的班恩，也說這趟旅程很值得。"
            },
            {
              "en": "On the way home, everyone talked about the exhibits they liked most.",
              "zh": "回家的路上，大家都在聊自己最喜歡的展覽品。"
            },
            {
              "en": "We all agreed that it was one of the best days of the school year.",
              "zh": "我們都同意那是這學年最棒的日子之一。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "organize",
              "options": [
                "organize",
                "dislike",
                "reflect",
                "sort"
              ],
              "answer": "organize",
              "why": "decided to 後接原形動詞，「籌辦」一趟校外教學用 organize。dislike a trip 討厭旅行不合「決定」；reflect a trip 說不通；sort 單獨使用要接 out 才是整理。"
            },
            {
              "no": 2,
              "target": "smartphone",
              "options": [
                "recorder",
                "smartphone",
                "reflection",
                "dislike"
              ],
              "answer": "smartphone",
              "why": "能查公車時刻又能傳訊息的是 smartphone「智慧型手機」。recorder 只能錄音，reflection 倒影，dislike 是嫌惡，都做不到。"
            },
            {
              "no": 3,
              "target": "reflect",
              "options": [
                "reflects on",
                "organizes",
                "reflects",
                "dislikes"
              ],
              "answer": "reflects",
              "why": "鏡子「反射」光線，reflect 當 vt. 直接接受詞 light，主詞 a mirror 單數加 s。reflects on 是「思考」，鏡子不會思考；organizes、dislikes 主詞不能是鏡子。"
            },
            {
              "no": 4,
              "target": "dislike",
              "options": [
                "disliked",
                "recorder",
                "reflect",
                "dislike"
              ],
              "answer": "dislike",
              "why": "a strong ___ of 中間要名詞，dislike 當 n.「嫌惡」：對長途搭車很嫌惡。disliked 是動詞過去式，reflect 是動詞，recorder 錄音機語意不合。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-22",
      "label": "12/22",
      "words": [
        {
          "en": "cheerful",
          "kk": "ˋtʃɪrfəl",
          "pos": "a.",
          "zh": "開朗的，愉快的"
        },
        {
          "en": "found",
          "kk": "faʊnd",
          "pos": "vt.",
          "zh": "find 的動詞過去式、過去分詞；vt. 建立，創辦"
        },
        {
          "en": "manner",
          "kk": "ˋmænɚ",
          "pos": "n.",
          "zh": "方法；態度；禮貌（恆用複數）"
        },
        {
          "en": "image",
          "kk": "ˋɪmɪdʒ",
          "pos": "n.",
          "zh": "形象；意象；影像，圖像"
        },
        {
          "en": "run",
          "kk": "rʌn",
          "pos": "vi. / vt. / n.",
          "zh": "vi. (機器)運作；vt. 經營；vt. & n. 跑，奔跑"
        },
        {
          "en": "attend",
          "kk": "əˋtɛnd",
          "pos": "vt. / vi.",
          "zh": "vt. 上、就讀（學等）；vt. & vi. 參加，出席；vi. 照顧"
        },
        {
          "en": "legacy",
          "kk": "ˋlɛgəsi",
          "pos": "n.",
          "zh": "遺產；歷史遺產；遺留物",
          "extra": true
        },
        {
          "en": "privilege",
          "kk": "ˋprɪvlɪdʒ",
          "pos": "n. / vt.",
          "zh": "n. 特權；榮幸；vt. 給予……特權",
          "extra": true
        },
        {
          "en": "generation",
          "kk": "͵dʒɛnəˋreʃən",
          "pos": "n.",
          "zh": "世代",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "get / be tired of...",
          "zh": "對……感到厭煩",
          "example": "We are tired of hearing Ben's complaints.",
          "exampleZh": "我們對聽班的抱怨感到厭煩了。",
          "example2": "I'm tired of all the arguments.",
          "example2Zh": "我厭倦了所有的爭論。"
        },
        {
          "en": "pass on sth to sb",
          "zh": "將某物傳給某人",
          "example": "It is important to pass on traditions and cultural values to younger generations.",
          "exampleZh": "將傳統和文化價值觀傳承給較年輕的世代是很重要的。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-22-p1",
          "title": "Grandpa's Noodle Shop",
          "text": "My grandfather {1} a small noodle shop in 1975, when he was only twenty-two. For almost fifty years, he has {2} the shop with my grandmother. The old noodle machine in the kitchen still {3} every morning, although it makes a lot of noise. Customers love my grandfather because he is always {4} and greets everyone with a smile. He also has good {5}; he never forgets to say thank you. Next year, he plans to {6} his secret recipe to my father. The shop is his {7}, and our family hopes it will last for many {8} to come.",
          "sentences": [
            {
              "en": "My grandfather founded a small noodle shop in 1975, when he was only twenty-two.",
              "zh": "我爺爺在 1975 年創辦了一家小麵店，那時他才二十二歲。"
            },
            {
              "en": "For almost fifty years, he has run the shop with my grandmother.",
              "zh": "將近五十年來，他和奶奶一起經營這家店。"
            },
            {
              "en": "The old noodle machine in the kitchen still runs every morning, although it makes a lot of noise.",
              "zh": "廚房裡那台老製麵機每天早上仍在運作，雖然它很吵。"
            },
            {
              "en": "Customers love my grandfather because he is always cheerful and greets everyone with a smile.",
              "zh": "客人很喜歡我爺爺，因為他總是很開朗，笑著和每個人打招呼。"
            },
            {
              "en": "He also has good manners; he never forgets to say thank you.",
              "zh": "他也很有禮貌，從不忘記說謝謝。"
            },
            {
              "en": "Next year, he plans to pass on his secret recipe to my father.",
              "zh": "明年，他打算把他的祕密食譜傳給我爸爸。"
            },
            {
              "en": "The shop is his legacy, and our family hopes it will last for many generations to come.",
              "zh": "這家店是他的遺產，我們家希望它能延續好幾個世代。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "found",
              "options": [
                "founded",
                "attended",
                "privileged",
                "cheered"
              ],
              "answer": "founded",
              "why": "in 1975、when he was only twenty-two 指他當年「創辦」麵店，found（建立，創辦）的過去式是 founded。attended 是參加或就讀，privileged 是給予特權，cheered 是歡呼，都不能接 a noodle shop。"
            },
            {
              "no": 2,
              "target": "run",
              "options": [
                "ran",
                "run",
                "running",
                "runs"
              ],
              "answer": "run",
              "why": "has＋過去分詞是現在完成式，run 的過去分詞還是 run，has run the shop 是「經營這家店」。ran 是過去式，running、runs 都不能接在 has 後面。"
            },
            {
              "no": 3,
              "target": "run",
              "options": [
                "attends",
                "founds",
                "runs",
                "manners"
              ],
              "answer": "runs",
              "why": "機器「運作」用 run（vi.），主詞 machine 單數用 runs。attends、founds 後面都要接受詞，而且機器不會參加或創辦；manners 是名詞。"
            },
            {
              "no": 4,
              "target": "cheerful",
              "options": [
                "cheerfully",
                "legacy",
                "generation",
                "cheerful"
              ],
              "answer": "cheerful",
              "why": "is always 後面要接形容詞，又 greets everyone with a smile，所以是 cheerful「開朗的，愉快的」。cheerfully 是副詞不能當補語；legacy、generation 是名詞，語意不合。"
            },
            {
              "no": 5,
              "target": "manner",
              "options": [
                "manners",
                "manner",
                "generation",
                "legacy"
              ],
              "answer": "manners",
              "why": "never forgets to say thank you 說的是「禮貌」，manner 當禮貌恆用複數 manners。單數 manner 是「方法；態度」；generation、legacy 說不通。"
            },
            {
              "no": 6,
              "target": "pass on sth to sb",
              "options": [
                "attend",
                "pass on",
                "found",
                "run"
              ],
              "answer": "pass on",
              "why": "把食譜「傳給」爸爸是 pass on sth to sb，句中已有 to my father。attend、found、run 都不能和 ...to my father 搭配表示傳承。"
            },
            {
              "no": 7,
              "target": "legacy",
              "options": [
                "manners",
                "cheerful",
                "legacy",
                "generation"
              ],
              "answer": "legacy",
              "why": "開了五十年、要傳給下一代的店是他的「遺產」legacy。manners 是禮貌，cheerful 是形容詞，generation 是世代，放進 The shop is his ___ 都說不通。"
            },
            {
              "no": 8,
              "target": "generation",
              "options": [
                "generation",
                "legacies",
                "images",
                "generations"
              ],
              "answer": "generations",
              "why": "for many ___ to come 是「好幾個世代」，many 後面要接複數 generations。generation 少了 s；legacies、images 和 last for 搭配說不通。"
            }
          ]
        },
        {
          "id": "2026-12-22-p2",
          "title": "A Visit to an Old School",
          "text": "Last month, my class {1} a ceremony at the oldest school in our city. My grandmother {2} this school seventy years ago, so she came with us. She said it was a {3} to return and share her memories with young students. In the hall, we {4} an old photo of her class, and everyone laughed at the funny hairstyles. The school's {5} has changed a lot; it is now famous for its modern science lab. When a student fell and hurt her knee, a teacher quickly {6} her. My grandmother never got {7} telling us stories about her school days.",
          "sentences": [
            {
              "en": "Last month, my class attended a ceremony at the oldest school in our city.",
              "zh": "上個月，我們班參加了我們城市最古老學校的一場典禮。"
            },
            {
              "en": "My grandmother attended this school seventy years ago, so she came with us.",
              "zh": "我奶奶七十年前就讀這所學校，所以她跟我們一起去。"
            },
            {
              "en": "She said it was a privilege to return and share her memories with young students.",
              "zh": "她說能回來和年輕學生分享回憶是一種榮幸。"
            },
            {
              "en": "In the hall, we found an old photo of her class, and everyone laughed at the funny hairstyles.",
              "zh": "在大廳裡，我們找到一張她們班的老照片，大家看到好笑的髮型都笑了。"
            },
            {
              "en": "The school's image has changed a lot; it is now famous for its modern science lab.",
              "zh": "這所學校的形象改變很多，現在以現代化的科學實驗室聞名。"
            },
            {
              "en": "When a student fell and hurt her knee, a teacher quickly attended to her.",
              "zh": "有個學生跌倒弄傷膝蓋時，一位老師很快就去照顧她。"
            },
            {
              "en": "My grandmother never got tired of telling us stories about her school days.",
              "zh": "我奶奶從來不會厭倦跟我們講她學生時代的故事。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "attend",
              "options": [
                "attended",
                "attended to",
                "privileged",
                "generated"
              ],
              "answer": "attended",
              "why": "「參加」典禮用 attend（vt.），直接接 a ceremony，Last month 用過去式 attended。attended to 是「照顧」；privileged 給予特權、generated 產生，都不能接典禮。"
            },
            {
              "no": 2,
              "target": "attend",
              "options": [
                "attended to",
                "attended",
                "attending",
                "attends"
              ],
              "answer": "attended",
              "why": "seventy years ago 在這所學校「就讀」，attend（vt.）直接接 this school，用過去式 attended。attended to 是照顧；attending 不能當主要動詞；attends 時態錯。"
            },
            {
              "no": 3,
              "target": "privilege",
              "options": [
                "legacy",
                "manner",
                "privilege",
                "generation"
              ],
              "answer": "privilege",
              "why": "it was a ___ to return... 是「能回來是一種榮幸」，privilege 當 n.「榮幸」。legacy 遺產、manner 方法、generation 世代，放進 it was a ___ to... 都說不通。"
            },
            {
              "no": 4,
              "target": "found",
              "options": [
                "attended",
                "legacy",
                "cheerful",
                "found"
              ],
              "answer": "found",
              "why": "在大廳「找到」一張老照片，find 的過去式是 found。attended 參加不能接照片；legacy 是名詞，cheerful 是形容詞，都不能當動詞。"
            },
            {
              "no": 5,
              "target": "image",
              "options": [
                "image",
                "manners",
                "cheerful",
                "attend"
              ],
              "answer": "image",
              "why": "後半句說它現在以科學實驗室聞名，表示學校的「形象」改變了，用 image。manners 是禮貌，學校沒有禮貌；cheerful 是形容詞、attend 是動詞，不能接在 The school's 後面。"
            },
            {
              "no": 6,
              "target": "attend",
              "options": [
                "founded",
                "attended to",
                "privileged",
                "passed on"
              ],
              "answer": "attended to",
              "why": "學生受傷，老師很快去「照顧」她，attend 當 vi.「照顧」要和 to 連用：attended to her。founded 創辦、privileged 給予特權、passed on 傳給，都不合受傷的情境。"
            },
            {
              "no": 7,
              "target": "get / be tired of...",
              "options": [
                "tired to",
                "tiring of",
                "tired of",
                "tire of"
              ],
              "answer": "tired of",
              "why": "get tired of＋V-ing「對……感到厭煩」，後面 telling 是 V-ing，所以用 tired of。tired to 介詞錯；got 後面不能接 tiring of 或原形 tire of。"
            }
          ]
        }
      ]
    }
  ]
};
