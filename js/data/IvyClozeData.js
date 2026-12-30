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
    },
    {
      "id": "2026-12-23",
      "label": "12/23",
      "words": [
        {
          "en": "program",
          "kk": "ˋprogræm",
          "pos": "vt. / n.",
          "zh": "vt. 為（電腦）設計程式〔美〕；n. 節目；（電腦）程式"
        },
        {
          "en": "practical",
          "kk": "ˋpræktɪkl",
          "pos": "a.",
          "zh": "實際的，實用的，有效的"
        },
        {
          "en": "joyful",
          "kk": "ˋdʒɔɪfəl",
          "pos": "a.",
          "zh": "喜悅的；歡樂的"
        },
        {
          "en": "figure",
          "kk": "ˋfɪgjɚ",
          "pos": "vt. / n.",
          "zh": "vt. 覺得，認為；n. 數字；身材；人物；圖形"
        },
        {
          "en": "communicate",
          "kk": "kəˋmjunə͵ket",
          "pos": "vt. / vi.",
          "zh": "vt. 傳達（意見、感受等）；vi. 溝通，交流"
        },
        {
          "en": "interact",
          "kk": "͵ɪntəˋrækt",
          "pos": "vi.",
          "zh": "互動（與介詞 with 並用）；交互作用"
        },
        {
          "en": "mall",
          "kk": "mɔl",
          "pos": "n.",
          "zh": "大型購物中心"
        },
        {
          "en": "unforgettable",
          "kk": "͵ʌnfɚˋgɛtəbl",
          "pos": "a.",
          "zh": "難忘的",
          "extra": true
        },
        {
          "en": "makeup",
          "kk": "ˋmek͵ʌp",
          "pos": "n.",
          "zh": "化妝（不可數）；彩妝",
          "extra": true
        },
        {
          "en": "diploma",
          "kk": "dɪˋplomə",
          "pos": "n.",
          "zh": "（有學位的）文憑",
          "extra": true
        },
        {
          "en": "reward",
          "kk": "rɪˋwɔrd",
          "pos": "n. / vt.",
          "zh": "n. 報答，報償，回報；報酬；vt. 報答，獎賞",
          "extra": true
        },
        {
          "en": "a graduation ceremony",
          "kk": "ə ͵grædʒʊˋeʃən ˋsɛrə͵monɪ",
          "pos": "n.",
          "zh": "畢業典禮",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "interact with",
          "zh": "與……互動/交流",
          "example": "Tom interacts well with other kids at school.",
          "exampleZh": "湯姆在學校和其他的小朋友互動良好。"
        },
        {
          "en": "make a living",
          "zh": "維生（＝ earn a living）",
          "example": "My uncle makes a living as a taxi driver.",
          "exampleZh": "我叔叔以開計程車賺錢謀生。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-23-p1",
          "title": "Graduation Day",
          "text": "Last Saturday, my sister's university held {1} in the sports hall. She got up early to put on her {2}, but she used only a little lipstick and some powder. When her name was called, she walked onto the stage to receive her {3}. Our whole family cheered, and the {4} music made everyone smile. She said the diploma was a {5} for four years of hard work. None of us will ever forget that day; it was truly {6}.",
          "sentences": [
            {
              "en": "Last Saturday, my sister's university held a graduation ceremony in the sports hall.",
              "zh": "上週六，我姊姊的大學在體育館舉行了畢業典禮。"
            },
            {
              "en": "She got up early to put on her makeup, but she used only a little lipstick and some powder.",
              "zh": "她一早起床化妝，不過只擦了一點口紅和蜜粉。"
            },
            {
              "en": "When her name was called, she walked onto the stage to receive her diploma.",
              "zh": "叫到她的名字時，她走上台領取她的文憑。"
            },
            {
              "en": "Our whole family cheered, and the joyful music made everyone smile.",
              "zh": "我們全家都在歡呼，歡樂的音樂讓每個人都露出笑容。"
            },
            {
              "en": "She said the diploma was a reward for four years of hard work.",
              "zh": "她說這張文憑是她四年努力的回報。"
            },
            {
              "en": "None of us will ever forget that day; it was truly unforgettable.",
              "zh": "那一天我們誰都忘不了，真的很難忘。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "a graduation ceremony",
              "options": [
                "a graduation ceremony",
                "a graduate ceremonial",
                "a graduated ceremony",
                "a graduation celebrate"
              ],
              "answer": "a graduation ceremony",
              "why": "大學在體育館「舉行畢業典禮」是 held a graduation ceremony。ceremonial 是形容詞，graduated 不能修飾 ceremony，celebrate 是動詞，都不是正確的名詞片語。"
            },
            {
              "no": 2,
              "target": "makeup",
              "options": [
                "makeups",
                "makeup",
                "diploma",
                "reward"
              ],
              "answer": "makeup",
              "why": "後面說只擦了口紅和蜜粉，所以是「化妝」put on her makeup；makeup 不可數，不加 s。diploma 文憑、reward 回報都不能 put on 再擦口紅。"
            },
            {
              "no": 3,
              "target": "diploma",
              "options": [
                "makeup",
                "mall",
                "diploma",
                "joyful"
              ],
              "answer": "diploma",
              "why": "畢業典禮上台領的是「文憑」diploma。makeup 化妝、mall 購物中心不能上台領取；joyful 是形容詞，不能接在 her 後面當名詞。"
            },
            {
              "no": 4,
              "target": "joyful",
              "options": [
                "joyfully",
                "practical",
                "makeup",
                "joyful"
              ],
              "answer": "joyful",
              "why": "the ___ music 中間要形容詞，又讓大家笑了，所以是 joyful「歡樂的」。joyfully 是副詞；practical 實用的不能形容音樂讓人開心；makeup 是名詞。"
            },
            {
              "no": 5,
              "target": "reward",
              "options": [
                "reward",
                "rewarded",
                "makeup",
                "mall"
              ],
              "answer": "reward",
              "why": "a ___ for four years of hard work 是「四年努力的回報」，用名詞 reward。rewarded 是動詞過去式，不能接在 a 後面；makeup、mall 語意不合。"
            },
            {
              "no": 6,
              "target": "unforgettable",
              "options": [
                "unforgettably",
                "unforgettable",
                "forgettable",
                "practical"
              ],
              "answer": "unforgettable",
              "why": "前半句說沒有人會忘記那天，所以是 unforgettable「難忘的」。forgettable 意思相反；unforgettably 是副詞，不能放在 was truly 後面當補語；practical 實用的不合。"
            }
          ]
        },
        {
          "id": "2026-12-23-p2",
          "title": "Tom's Robot",
          "text": "Tom's favorite TV {1} is a show about young inventors. Inspired by it, he learned to {2} a small robot that can sweep the floor. At first, he {3} it would be easy, but it took him weeks to fix all the problems. Now his robot can also {4} people: it says hello when someone walks by. Tom also uses a small screen on it to {5} simple messages, such as \"Please move your feet.\" Last month, he showed the robot at a shopping {6}, and many people stopped to watch. The robot is not only fun but also {7}, because it really cleans the floor.",
          "sentences": [
            {
              "en": "Tom's favorite TV program is a show about young inventors.",
              "zh": "湯姆最喜歡的電視節目是一個介紹年輕發明家的節目。"
            },
            {
              "en": "Inspired by it, he learned to program a small robot that can sweep the floor.",
              "zh": "受到這個節目的啟發，他學會為一台會掃地的小機器人設計程式。"
            },
            {
              "en": "At first, he figured it would be easy, but it took him weeks to fix all the problems.",
              "zh": "一開始，他覺得這會很容易，但他花了好幾個星期才解決所有的問題。"
            },
            {
              "en": "Now his robot can also interact with people: it says hello when someone walks by.",
              "zh": "現在他的機器人也能和人互動：有人經過時，它會打招呼。"
            },
            {
              "en": "Tom also uses a small screen on it to communicate simple messages, such as \"Please move your feet.\"",
              "zh": "湯姆也用機器人身上的小螢幕傳達簡單的訊息，例如「請把腳移開」。"
            },
            {
              "en": "Last month, he showed the robot at a shopping mall, and many people stopped to watch.",
              "zh": "上個月，他在一家購物中心展示這台機器人，許多人停下來觀看。"
            },
            {
              "en": "The robot is not only fun but also practical, because it really cleans the floor.",
              "zh": "這台機器人不但好玩，而且很實用，因為它真的會把地板掃乾淨。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "program",
              "options": [
                "programmer",
                "mall",
                "program",
                "diploma"
              ],
              "answer": "program",
              "why": "TV program 是電視「節目」，後面 is a show 也說明是節目。programmer 是程式設計師，mall、diploma 都不能接在 TV 後面。"
            },
            {
              "no": 2,
              "target": "program",
              "options": [
                "programs",
                "programmer",
                "programming",
                "program"
              ],
              "answer": "program",
              "why": "learned to 後接原形動詞，program 當 vt.「為（電腦）設計程式」：替機器人寫程式。programs、programming 不是原形，programmer 是名詞。"
            },
            {
              "no": 3,
              "target": "figure",
              "options": [
                "figured",
                "figures",
                "rewarded",
                "interacted"
              ],
              "answer": "figured",
              "why": "he ___ it would be easy 是「他覺得會很容易」，figure 當 vt.「覺得，認為」，過去的事用 figured。figures 時態錯；rewarded 獎賞、interacted 互動都不能接 it would be easy。"
            },
            {
              "no": 4,
              "target": "interact with",
              "options": [
                "interact",
                "interact with",
                "interacts with",
                "communicate"
              ],
              "answer": "interact with",
              "why": "機器人「和人互動」是 interact with people，can 後接原形。interact 少了 with；interacts with 不能接在 can 後面；communicate 要說 communicate with，少了 with 也不對。"
            },
            {
              "no": 5,
              "target": "communicate",
              "options": [
                "interact",
                "communication",
                "communicate",
                "figure"
              ],
              "answer": "communicate",
              "why": "用螢幕「傳達」簡單訊息，communicate 當 vt. 直接接 messages。interact 不能直接接受詞；communication 是名詞；figure 不能接 messages。"
            },
            {
              "no": 6,
              "target": "mall",
              "options": [
                "figure",
                "diploma",
                "makeup",
                "mall"
              ],
              "answer": "mall",
              "why": "a shopping mall 是「購物中心」，很多人停下來看也合理。figure、diploma、makeup 都不能和 shopping 組成地點。"
            },
            {
              "no": 7,
              "target": "practical",
              "options": [
                "practical",
                "practically",
                "diploma",
                "communicate"
              ],
              "answer": "practical",
              "why": "not only fun but also ___ 要形容詞，後面 because it really cleans the floor 表示「實用」practical。practically 是副詞；diploma 是名詞、communicate 是動詞。"
            }
          ]
        },
        {
          "id": "2026-12-23-p3",
          "title": "A Friendly Taxi Driver",
          "text": "Mr. Lin has {1} as a taxi driver for twenty years. He enjoys talking with passengers, and he can {2} in English, Japanese, and Taiwanese. Last year, the {3} showed that tourists took more than 3,000 rides in his taxi. To thank him for his kindness, the city {4} him with a special prize. Mr. Lin says the best part of his job is meeting people from all over the world. He hopes to keep driving for many more years.",
          "sentences": [
            {
              "en": "Mr. Lin has made a living as a taxi driver for twenty years.",
              "zh": "林先生開計程車維生已經二十年了。"
            },
            {
              "en": "He enjoys talking with passengers, and he can communicate in English, Japanese, and Taiwanese.",
              "zh": "他喜歡和乘客聊天，而且會用英語、日語和台語溝通。"
            },
            {
              "en": "Last year, the figures showed that tourists took more than 3,000 rides in his taxi.",
              "zh": "去年的數字顯示，觀光客搭他的計程車超過三千趟。"
            },
            {
              "en": "To thank him for his kindness, the city rewarded him with a special prize.",
              "zh": "為了感謝他的親切，市政府頒了一個特別獎來獎賞他。"
            },
            {
              "en": "Mr. Lin says the best part of his job is meeting people from all over the world.",
              "zh": "林先生說，他工作中最棒的部分就是認識來自世界各地的人。"
            },
            {
              "en": "He hopes to keep driving for many more years.",
              "zh": "他希望能再開很多年的車。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "make a living",
              "options": [
                "made living",
                "made a living",
                "made a live",
                "making a living"
              ],
              "answer": "made a living",
              "why": "has＋過去分詞，「以開計程車維生」是 make a living as...，所以用 has made a living。made living 少了 a；live 不是名詞「生計」；has 後面不能接 making。"
            },
            {
              "no": 2,
              "target": "communicate",
              "options": [
                "communication",
                "communicates",
                "communicate",
                "figure"
              ],
              "answer": "communicate",
              "why": "can 後接原形動詞，communicate 當 vi.「溝通，交流」：能用三種語言溝通。communication 是名詞；communicates 不能接在 can 後面；figure 意思不合。"
            },
            {
              "no": 3,
              "target": "figure",
              "options": [
                "diplomas",
                "makeup",
                "malls",
                "figures"
              ],
              "answer": "figures",
              "why": "顯示搭乘次數的是「數字」figures（figure 當 n.）。diplomas 文憑、makeup 化妝、malls 購物中心都不能 showed 搭車次數。"
            },
            {
              "no": 4,
              "target": "reward",
              "options": [
                "rewarded",
                "communicated",
                "figured",
                "interacted"
              ],
              "answer": "rewarded",
              "why": "reward＋人＋with＋獎品「獎賞某人」，過去式 rewarded。communicated 傳達、figured 覺得、interacted 互動，都不能用 ___ him with a special prize。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-24",
      "label": "12/24",
      "words": [
        {
          "en": "invite",
          "kk": "ɪnˋvaɪt",
          "pos": "vt.",
          "zh": "邀請；引誘，招致"
        },
        {
          "en": "classic",
          "kk": "ˋklæsɪk",
          "pos": "n. / adj.",
          "zh": "n. 經典之作；古典文學名著（此意恆用複數，前面加定冠詞 the）；adj. 經典的，優秀的；典型的；典雅的"
        },
        {
          "en": "draw",
          "kk": "drɔ",
          "pos": "vt. / n. / vt. & vi.",
          "zh": "vt. 吸引；拉；n. 有吸引力的人/事/物；平局；vt. & vi. 畫"
        },
        {
          "en": "reveal",
          "kk": "rɪˋvil",
          "pos": "vt.",
          "zh": "透露，揭露"
        },
        {
          "en": "wrapped",
          "kk": "ræpt",
          "pos": "—",
          "zh": "wrap的動詞過去式、過去分詞"
        },
        {
          "en": "unwrap",
          "kk": "ʌnˋræp",
          "pos": "vt.",
          "zh": "打開/拆開（包裝）"
        },
        {
          "en": "label",
          "kk": "ˋlebl",
          "pos": "vt. / n.",
          "zh": "vt. 貼標籤；歸類；n. 標籤；唱片公司"
        },
        {
          "en": "determine",
          "kk": "dɪˋtɝmɪn",
          "pos": "vt.",
          "zh": "決定；確定；判定"
        },
        {
          "en": "steal",
          "kk": "stil",
          "pos": "vt.",
          "zh": "偷竊"
        },
        {
          "en": "matching",
          "kk": "ˋmætʃɪŋ",
          "pos": "adj.",
          "zh": "(顏色或樣式)相配的",
          "extra": true
        }
      ],
      "phrases": [],
      "passages": [
        {
          "id": "2026-12-24-p1",
          "title": "Emma's Christmas Party",
          "text": "Emma {1} ten friends to a Christmas party at her house. Every guest brought a small gift {2} in colorful paper. Emma had {3} each gift with a number, so nobody knew who it was from. After dinner, everyone sat in a circle and started to {4} the presents. Lily and Kate laughed when they found they had bought {5} scarves for each other. Then Emma {6} a secret: she had baked all the cookies herself. Her little brother tried to {7} a cookie before dessert time, but she caught him.",
          "sentences": [
            {
              "en": "Emma invited ten friends to a Christmas party at her house.",
              "zh": "艾瑪邀請了十個朋友來她家參加聖誕派對。"
            },
            {
              "en": "Every guest brought a small gift wrapped in colorful paper.",
              "zh": "每位客人都帶了一份用彩色紙包好的小禮物。"
            },
            {
              "en": "Emma had labeled each gift with a number, so nobody knew who it was from.",
              "zh": "艾瑪在每份禮物上貼了寫著號碼的標籤，所以沒人知道禮物是誰送的。"
            },
            {
              "en": "After dinner, everyone sat in a circle and started to unwrap the presents.",
              "zh": "晚餐後，大家坐成一圈，開始拆禮物。"
            },
            {
              "en": "Lily and Kate laughed when they found they had bought matching scarves for each other.",
              "zh": "莉莉和凱特發現她們買給對方的圍巾是相配的一對時，都笑了。"
            },
            {
              "en": "Then Emma revealed a secret: she had baked all the cookies herself.",
              "zh": "接著艾瑪透露了一個祕密：所有的餅乾都是她自己烤的。"
            },
            {
              "en": "Her little brother tried to steal a cookie before dessert time, but she caught him.",
              "zh": "她弟弟想在點心時間前偷拿一塊餅乾，但被她抓到了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "invite",
              "options": [
                "invited",
                "revealed",
                "labeled",
                "determined"
              ],
              "answer": "invited",
              "why": "invite＋人＋to＋活動是「邀請某人參加」，派對是過去的事用 invited。revealed 透露、labeled 貼標籤、determined 決定，都不能接 ten friends to a party。"
            },
            {
              "no": 2,
              "target": "wrapped",
              "options": [
                "wrap",
                "wrapped",
                "wrapping",
                "wraps"
              ],
              "answer": "wrapped",
              "why": "禮物是「被包」在彩色紙裡，用過去分詞 wrapped 修飾 gift（wrap 的動詞過去式、過去分詞）。wrap、wraps 是動詞原形和現在式；wrapping 放這裡變成禮物主動在包東西。"
            },
            {
              "no": 3,
              "target": "label",
              "options": [
                "invited",
                "stolen",
                "labeled",
                "matched"
              ],
              "answer": "labeled",
              "why": "had＋過去分詞，在每份禮物上「貼標籤」寫號碼是 label...with a number。invited 邀請、stolen 偷走都不合，matched 相配也不能 with a number。"
            },
            {
              "no": 4,
              "target": "unwrap",
              "options": [
                "unwraps",
                "unwrapped",
                "invite",
                "unwrap"
              ],
              "answer": "unwrap",
              "why": "started to 後接原形動詞，大家坐成一圈開始「拆」禮物，用 unwrap。unwraps、unwrapped 不能接在 to 後面；invite the presents 說不通。"
            },
            {
              "no": 5,
              "target": "matching",
              "options": [
                "matching",
                "match",
                "matches",
                "stealing"
              ],
              "answer": "matching",
              "why": "scarves 前面要形容詞，兩人互送的圍巾剛好是一對，用 matching「(顏色或樣式)相配的」。match、matches 是名詞或動詞；stealing 偷竊不合句意。"
            },
            {
              "no": 6,
              "target": "reveal",
              "options": [
                "invited",
                "revealed",
                "matched",
                "labeled"
              ],
              "answer": "revealed",
              "why": "冒號後面說出祕密，是「透露」祕密 revealed a secret。invited、matched、labeled 都不能接 a secret 表示說出來。"
            },
            {
              "no": 7,
              "target": "steal",
              "options": [
                "stole",
                "stolen",
                "steal",
                "reveal"
              ],
              "answer": "steal",
              "why": "tried to 後接原形動詞，弟弟想「偷」拿餅乾被抓到，用 steal。stole、stolen 不能接在 to 後面；reveal a cookie 說不通。"
            }
          ]
        },
        {
          "id": "2026-12-24-p2",
          "title": "Friday Night at the Old Cinema",
          "text": "Our town's old cinema shows {1} movies every Friday night. These films {2} large crowds, especially older people. Before each show, a worker {3} the heavy red curtains open. Last week, they played a film about a chess match that ended in a {4}. The cinema also sells old records from a famous music {5}. Students can borrow {6} from its small library, too. Tickets cost only one hundred dollars, so many families come together. Next month, the audience will vote to {7} which film to show at Christmas.",
          "sentences": [
            {
              "en": "Our town's old cinema shows classic movies every Friday night.",
              "zh": "我們鎮上的老電影院每個星期五晚上都播經典電影。"
            },
            {
              "en": "These films draw large crowds, especially older people.",
              "zh": "這些電影吸引了大批觀眾，尤其是年長的人。"
            },
            {
              "en": "Before each show, a worker draws the heavy red curtains open.",
              "zh": "每次放映前，都會有一位工作人員把厚重的紅色布幕拉開。"
            },
            {
              "en": "Last week, they played a film about a chess match that ended in a draw.",
              "zh": "上週，他們播了一部關於一場棋賽的電影，那場比賽最後是平局。"
            },
            {
              "en": "The cinema also sells old records from a famous music label.",
              "zh": "電影院也賣一家知名唱片公司出的老唱片。"
            },
            {
              "en": "Students can borrow the classics from its small library, too.",
              "zh": "學生也可以從它的小圖書館借古典文學名著。"
            },
            {
              "en": "Tickets cost only one hundred dollars, so many families come together.",
              "zh": "票價只要一百元，所以很多家庭會一起來看。"
            },
            {
              "en": "Next month, the audience will vote to determine which film to show at Christmas.",
              "zh": "下個月，觀眾會投票決定聖誕節要播哪一部電影。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "classic",
              "options": [
                "classics",
                "classify",
                "classically",
                "classic"
              ],
              "answer": "classic",
              "why": "movies 前面要形容詞，classic「經典的」：經典電影。classics 是名詞複數，classify 是動詞，classically 是副詞，都不能修飾 movies。"
            },
            {
              "no": 2,
              "target": "draw",
              "options": [
                "draw",
                "draws",
                "drawn",
                "drawing"
              ],
              "answer": "draw",
              "why": "draw 當 vt.「吸引」，主詞 These films 是複數，用原形 draw。draws 是單數形，drawn、drawing 不能當主要動詞。"
            },
            {
              "no": 3,
              "target": "draw",
              "options": [
                "draw",
                "draws",
                "drawn",
                "drawing"
              ],
              "answer": "draws",
              "why": "draw the curtains open 是把布幕「拉」開，主詞 a worker 單數、全文是現在式，用 draws。draw 少了 s，drawn、drawing 不能當主要動詞。"
            },
            {
              "no": 4,
              "target": "draw",
              "options": [
                "drew",
                "drawn",
                "draw",
                "drawing"
              ],
              "answer": "draw",
              "why": "ended in a ___ 是比賽「平局」收場，名詞 draw。drew、drawn 是動詞形，不能接在 a 後面；drawing 是圖畫，不是比賽結果。"
            },
            {
              "no": 5,
              "target": "label",
              "options": [
                "labels",
                "reveal",
                "steal",
                "label"
              ],
              "answer": "label",
              "why": "賣唱片的 music label 是「唱片公司」，label 當名詞，a famous 後接單數。labels 是複數不能接 a；reveal、steal 是動詞。"
            },
            {
              "no": 6,
              "target": "classic",
              "options": [
                "the classics",
                "the classic",
                "a classics",
                "the classical"
              ],
              "answer": "the classics",
              "why": "classic 當「古典文學名著」恆用複數，前面加定冠詞 the：the classics，圖書館借的是書。the classic 少了 s，a 不能接複數，classical 是形容詞。"
            },
            {
              "no": 7,
              "target": "determine",
              "options": [
                "determined",
                "determine",
                "determines",
                "determination"
              ],
              "answer": "determine",
              "why": "vote to 後接原形動詞，「決定」要播哪部電影用 determine。determined、determines 不是原形，determination 是名詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-25",
      "label": "12/25",
      "words": [
        {
          "en": "mug",
          "kk": "mʌg",
          "pos": "n.",
          "zh": "馬克杯，大杯子"
        },
        {
          "en": "barely",
          "kk": "ˋbɛrlɪ",
          "pos": "adv.",
          "zh": "僅僅；勉強，幾乎不"
        },
        {
          "en": "breathe",
          "kk": "brið",
          "pos": "vt. & vi.",
          "zh": "呼吸"
        },
        {
          "en": "chaos",
          "kk": "ˋkeɑs",
          "pos": "n.",
          "zh": "混亂（不可數）",
          "extra": true
        },
        {
          "en": "absolutely",
          "kk": "ˋæbsə͵lutlɪ",
          "pos": "adv.",
          "zh": "絕對的，完全的",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "fight over...",
          "zh": "為……吵架",
          "example": "My parents fought over money last night.",
          "exampleZh": "昨晚我爸媽為錢吵架。"
        },
        {
          "en": "manage to V",
          "zh": "成功做到/設法做到⋯⋯",
          "example": "Jamie managed to contact the busy manager in that company.",
          "exampleZh": "傑米成功聯絡到了那家公司業務很繁忙的經理了。"
        },
        {
          "en": "no wonder",
          "zh": "難怪",
          "example": "No wonder the remote doesn't work. The batteries are dead.",
          "exampleZh": "難怪遙控器不能用。電池沒電了。"
        },
        {
          "en": "try out... / try... out",
          "zh": "試用某物（機器設備或點子想法）",
          "example": "Mom is trying out the new recipe that she read about in the magazine.",
          "exampleZh": "媽媽正在試做她在雜誌裡看到的新食譜。",
          "example2": "We tried out the new copy machine, but my boss didn't like it.",
          "example2Zh": "我們試用了那部新的影印機，但我的老闆不喜歡它。"
        },
        {
          "en": "turn out to be",
          "zh": "結果/竟然是⋯⋯",
          "example": "All of the townspeople believed in Tony, but he turned out to be a thief.",
          "exampleZh": "所有的鎮民都信任東尼，但他竟然是個小偷。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-25-p1",
          "title": "A Crazy Morning",
          "text": "This morning, our kitchen was in complete {1}. My two little brothers were {2} the last piece of toast. Dad was so busy that he {3} had time to drink his coffee. When he finally picked up his {4}, he found it was empty. My little brother had drunk the coffee by mistake! {5} Dad looked so tired when he left home. Then Mom came in and asked everyone to calm down. Tomorrow, Mom says, everyone will get up thirty minutes earlier.",
          "sentences": [
            {
              "en": "This morning, our kitchen was in complete chaos.",
              "zh": "今天早上，我們家的廚房一片混亂。"
            },
            {
              "en": "My two little brothers were fighting over the last piece of toast.",
              "zh": "我的兩個弟弟正在為最後一片吐司吵架。"
            },
            {
              "en": "Dad was so busy that he barely had time to drink his coffee.",
              "zh": "爸爸忙到幾乎沒時間喝咖啡。"
            },
            {
              "en": "When he finally picked up his mug, he found it was empty.",
              "zh": "他終於拿起他的馬克杯時，發現裡面是空的。"
            },
            {
              "en": "My little brother had drunk the coffee by mistake!",
              "zh": "原來是我弟弟不小心把咖啡喝掉了！"
            },
            {
              "en": "No wonder Dad looked so tired when he left home.",
              "zh": "難怪爸爸出門時看起來那麼累。"
            },
            {
              "en": "Then Mom came in and asked everyone to calm down.",
              "zh": "接著媽媽走進來，要大家冷靜下來。"
            },
            {
              "en": "Tomorrow, Mom says, everyone will get up thirty minutes earlier.",
              "zh": "媽媽說，明天大家都要早起三十分鐘。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "chaos",
              "options": [
                "chaos",
                "a chaos",
                "chaoses",
                "chaotic"
              ],
              "answer": "chaos",
              "why": "in complete ___ 要接名詞，chaos「混亂」不可數，不加 a 也不加 s。chaotic 是形容詞，不能放在 complete 後面當名詞。"
            },
            {
              "no": 2,
              "target": "fight over...",
              "options": [
                "fought over",
                "fighting over",
                "fighting to",
                "fight over"
              ],
              "answer": "fighting over",
              "why": "were＋V-ing 是過去進行式，兩個弟弟正在「為」吐司吵架：fighting over。were fought over 變成被動，主詞弟弟不是被爭奪的東西；fighting to 介詞錯；were 後面不能接原形 fight。"
            },
            {
              "no": 3,
              "target": "barely",
              "options": [
                "absolutely",
                "bare",
                "barely",
                "barley"
              ],
              "answer": "barely",
              "why": "so busy that... 表示忙到「幾乎沒有」時間喝咖啡，用 barely。absolutely had time 和「很忙」矛盾；bare 是形容詞，barley 是大麥。"
            },
            {
              "no": 4,
              "target": "mug",
              "options": [
                "rug",
                "hug",
                "bug",
                "mug"
              ],
              "answer": "mug",
              "why": "拿起來裝咖啡的是 mug「馬克杯」。rug 地毯、hug 擁抱、bug 蟲子，都不能裝咖啡。"
            },
            {
              "no": 5,
              "target": "no wonder",
              "options": [
                "No wonder",
                "No matter",
                "No way",
                "Wonder"
              ],
              "answer": "No wonder",
              "why": "前面說咖啡被喝掉了，所以「難怪」爸爸看起來很累：No wonder＋句子。No matter 要接 what/how 等，No way 是「不可能」，單獨 Wonder 不能這樣用。"
            }
          ]
        },
        {
          "id": "2026-12-25-p2",
          "title": "A Ride by the River",
          "text": "On Sunday, my cousin and I decided to {1} the new bike path by the river. The path was longer than we expected, and soon we could hardly {2}. Still, we {3} reach the end of the path before sunset. The view there {4} the most beautiful one I had ever seen. We sat on the grass and watched the sun go down over the water. It was {5} worth the long ride. On the way home, we were tired but very happy.",
          "sentences": [
            {
              "en": "On Sunday, my cousin and I decided to try out the new bike path by the river.",
              "zh": "星期天，我和表哥決定去試騎河邊新的自行車道。"
            },
            {
              "en": "The path was longer than we expected, and soon we could hardly breathe.",
              "zh": "車道比我們預期的還長，沒多久我們就累得幾乎無法呼吸。"
            },
            {
              "en": "Still, we managed to reach the end of the path before sunset.",
              "zh": "不過，我們還是在日落前成功騎到了車道的盡頭。"
            },
            {
              "en": "The view there turned out to be the most beautiful one I had ever seen.",
              "zh": "那裡的景色竟然是我看過最美的。"
            },
            {
              "en": "We sat on the grass and watched the sun go down over the water.",
              "zh": "我們坐在草地上，看著太陽在水面上落下。"
            },
            {
              "en": "It was absolutely worth the long ride.",
              "zh": "這趟長途騎車絕對值得。"
            },
            {
              "en": "On the way home, we were tired but very happy.",
              "zh": "回家的路上，我們雖然很累，卻非常開心。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "try out... / try... out",
              "options": [
                "try on",
                "try out",
                "turn out",
                "tried out"
              ],
              "answer": "try out",
              "why": "decided to 後接原形，「試用」新的自行車道是 try out＋受詞。try on 是試穿衣物；turn out 是結果是；tried out 不能接在 to 後面。"
            },
            {
              "no": 2,
              "target": "breathe",
              "options": [
                "breath",
                "breathing",
                "breathe",
                "breathes"
              ],
              "answer": "breathe",
              "why": "could hardly 後接原形動詞，breathe「呼吸」：累到幾乎無法呼吸。breath 是名詞，breathing、breathes 不能接在 could 後面。"
            },
            {
              "no": 3,
              "target": "manage to V",
              "options": [
                "managed",
                "managing to",
                "manage for",
                "managed to"
              ],
              "answer": "managed to",
              "why": "「成功做到」在日落前騎到終點是 manage to V，過去的事用 managed to＋原形 reach。managed 少了 to；managing to 不能當主要動詞；manage for 介詞錯。"
            },
            {
              "no": 4,
              "target": "turn out to be",
              "options": [
                "turned out to be",
                "was turned out to be",
                "turned to be",
                "turns out be"
              ],
              "answer": "turned out to be",
              "why": "turn out to be「結果/竟然是」，過去的事用 turned out to be。它不用被動，was turned out to be 錯；turned to be 少了 out；turns out be 少了 to 且時態錯。"
            },
            {
              "no": 5,
              "target": "absolutely",
              "options": [
                "absolute",
                "absolutely",
                "absoluteness",
                "chaos"
              ],
              "answer": "absolutely",
              "why": "修飾 worth（值得的）要用副詞 absolutely「絕對的，完全的」。absolute 是形容詞，absoluteness、chaos 是名詞，都不能這樣修飾 worth。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-28",
      "label": "12/28",
      "words": [
        {
          "en": "delay",
          "kk": "dɪˋle",
          "pos": "vt. & vi. & n.",
          "zh": "（使）延誤/延期"
        },
        {
          "en": "information",
          "kk": "͵ɪnfɚˋmeʃən",
          "pos": "n.",
          "zh": "消息，資料"
        },
        {
          "en": "rapidly",
          "kk": "ˋræpɪdlɪ",
          "pos": "adv.",
          "zh": "快速地"
        },
        {
          "en": "reliable",
          "kk": "rɪˋlaɪəbl",
          "pos": "a.",
          "zh": "可信賴的，穩定的，可靠的"
        },
        {
          "en": "source",
          "kk": "sors",
          "pos": "n.",
          "zh": "來源；消息來源，消息人士；（文章中引文的）出處"
        }
      ],
      "phrases": [
        {
          "en": "tend to V",
          "zh": "容易……/往往會⋯⋯；有……的傾向（＝ be prone to V ＝ be inclined to V ＝ be likely to V）",
          "example": "We tend to take natural resources for granted nowadays.",
          "exampleZh": "現今，我們往往將自然資源視為理所當然。",
          "example2": "My brother tends to stay up late on weekends.",
          "example2Zh": "我弟弟週末往往會熬夜。"
        },
        {
          "en": "put off + N/V-ing",
          "zh": "暫緩……",
          "example": "The manager is busy, so he put today's meeting off.",
          "exampleZh": "經理很忙，所以他延後了今天的會議。"
        },
        {
          "en": "feel like + S + V",
          "zh": "感覺好像⋯⋯",
          "example": "Gary feels like he is being followed.",
          "exampleZh": "蓋瑞感覺好像自己被跟蹤了。"
        },
        {
          "en": "the public",
          "zh": "大眾",
          "example": "The public has the right to know what happened.",
          "exampleZh": "大眾有權利知道發生了什麼事。"
        },
        {
          "en": "false information",
          "zh": "虛假資訊",
          "example": "People should watch out for false information.",
          "exampleZh": "人們應該小心假消息。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-28-p1",
          "title": "Think Before You Share",
          "text": "On social media, news can spread {1} around the world. Sadly, some posts contain {2}, such as made-up stories about famous people. People {3} believe a story if many of their friends share it. Before you share a post, check whether it comes from a {4} website. A good news report should also tell you the {5} of its facts, such as a doctor or a government office. Spreading lies can hurt {6}, so think twice before you click \"share.\"",
          "sentences": [
            {
              "en": "On social media, news can spread rapidly around the world.",
              "zh": "在社群媒體上，新聞可以快速地傳遍全世界。"
            },
            {
              "en": "Sadly, some posts contain false information, such as made-up stories about famous people.",
              "zh": "遺憾的是，有些貼文含有虛假資訊，像是關於名人的捏造故事。"
            },
            {
              "en": "People tend to believe a story if many of their friends share it.",
              "zh": "如果很多朋友都分享某則故事，人們往往就會相信它。"
            },
            {
              "en": "Before you share a post, check whether it comes from a reliable website.",
              "zh": "分享貼文之前，先確認它是不是來自可靠的網站。"
            },
            {
              "en": "A good news report should also tell you the source of its facts, such as a doctor or a government office.",
              "zh": "好的新聞報導也應該告訴你事實的來源，例如醫生或政府機關。"
            },
            {
              "en": "Spreading lies can hurt the public, so think twice before you click \"share.\"",
              "zh": "散播謊言會傷害大眾，所以按下「分享」之前要三思。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "rapidly",
              "options": [
                "rapidly",
                "rapid",
                "reliable",
                "rapidity"
              ],
              "answer": "rapidly",
              "why": "修飾動詞 spread 要用副詞 rapidly「快速地」。rapid、reliable 是形容詞，rapidity 是名詞。"
            },
            {
              "no": 2,
              "target": "false information",
              "options": [
                "false informations",
                "false information",
                "a false information",
                "falsely information"
              ],
              "answer": "false information",
              "why": "捏造的故事就是「虛假資訊」false information；information 不可數，不加 s 也不加 a；修飾名詞要用形容詞 false，不能用副詞 falsely。"
            },
            {
              "no": 3,
              "target": "tend to V",
              "options": [
                "tends to",
                "tend",
                "tend to",
                "tending to"
              ],
              "answer": "tend to",
              "why": "tend to V「往往會……」，主詞 People 是複數，用 tend to＋原形 believe。tends to 是單數形；tend 少了 to；tending to 不能當主要動詞。"
            },
            {
              "no": 4,
              "target": "reliable",
              "options": [
                "reliably",
                "rely",
                "rapidly",
                "reliable"
              ],
              "answer": "reliable",
              "why": "website 前面要形容詞，分享前要確認來源「可靠」，用 reliable。reliably、rapidly 是副詞，rely 是動詞。"
            },
            {
              "no": 5,
              "target": "source",
              "options": [
                "source",
                "sauce",
                "course",
                "delay"
              ],
              "answer": "source",
              "why": "醫生或政府機關是事實的「來源；消息來源」source。sauce 醬汁、course 課程、delay 延誤，都不能指資訊從哪裡來。"
            },
            {
              "no": 6,
              "target": "the public",
              "options": [
                "public",
                "the public",
                "a public",
                "the publics"
              ],
              "answer": "the public",
              "why": "散播謊言會傷害「大眾」，要說 the public，一定加 the、不加 s。public 少了 the，a public 冠詞錯，the publics 不能加 s。"
            }
          ]
        },
        {
          "id": "2026-12-28-p2",
          "title": "A Long Wait at the Airport",
          "text": "Our flight to Japan was {1} for five hours because of a typhoon. We had to {2} visiting the famous temple until the next day. At the airport, my little sister said she {3} she had been waiting for a whole year. Mom bought us some snacks to make the wait easier. Dad went to the counter and asked the staff for more {4} about the new departure time. Finally, the plane took off at midnight, and everyone on board cheered.",
          "sentences": [
            {
              "en": "Our flight to Japan was delayed for five hours because of a typhoon.",
              "zh": "我們飛往日本的班機因為颱風延誤了五個小時。"
            },
            {
              "en": "We had to put off visiting the famous temple until the next day.",
              "zh": "我們只好把參觀那座知名寺廟的行程暫緩到隔天。"
            },
            {
              "en": "At the airport, my little sister said she felt like she had been waiting for a whole year.",
              "zh": "在機場，我妹妹說她感覺好像已經等了一整年。"
            },
            {
              "en": "Mom bought us some snacks to make the wait easier.",
              "zh": "媽媽買了一些零食，讓等待不那麼難熬。"
            },
            {
              "en": "Dad went to the counter and asked the staff for more information about the new departure time.",
              "zh": "爸爸到櫃檯向工作人員詢問更多關於新起飛時間的資料。"
            },
            {
              "en": "Finally, the plane took off at midnight, and everyone on board cheered.",
              "zh": "最後，飛機在午夜起飛，機上的每個人都歡呼了起來。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "delay",
              "options": [
                "delay",
                "delaying",
                "delayed",
                "delays"
              ],
              "answer": "delayed",
              "why": "班機「被延誤」，was＋過去分詞 delayed。delay、delays 不能接在 was 後面表示被動；delaying 會變成班機主動延誤別的東西。"
            },
            {
              "no": 2,
              "target": "put off + N/V-ing",
              "options": [
                "put on",
                "put out",
                "put up",
                "put off"
              ],
              "answer": "put off",
              "why": "put off＋V-ing「暫緩……」：把參觀寺廟延到隔天，後面 visiting 正是 V-ing。put on 穿上、put out 熄滅、put up 張貼或搭建，都不合句意。"
            },
            {
              "no": 3,
              "target": "feel like + S + V",
              "options": [
                "felt like",
                "felt likely",
                "feeling like",
                "felt as"
              ],
              "answer": "felt like",
              "why": "feel like＋S＋V「感覺好像……」，後面接句子 she had been waiting...，過去式 felt like。likely 是形容詞，不能這樣接句子；feeling like 不能當主要動詞；felt as 要說 felt as if。"
            },
            {
              "no": 4,
              "target": "information",
              "options": [
                "informations",
                "information",
                "an information",
                "informed"
              ],
              "answer": "information",
              "why": "more 後面接「資料」information，不可數，不加 s 也不加 an。informed 是形容詞或過去分詞，不能當名詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-29",
      "label": "12/29",
      "words": [
        {
          "en": "fool",
          "kk": "ful",
          "pos": "n. / vt.",
          "zh": "n. 傻瓜；vt. 欺騙"
        },
        {
          "en": "match",
          "kk": "mætʃ",
          "pos": "vt. & vi. / vt. / n.",
          "zh": "vt. & vi. （與……）相配；vt. 比得上；使競賽；n. 比賽〔英〕（＝game〔美〕）；火柴；（實力相當的）對手；相配的人/物"
        },
        {
          "en": "sausage",
          "kk": "ˋsɔsɪdʒ",
          "pos": "n.",
          "zh": "香腸"
        },
        {
          "en": "sliced",
          "kk": "slaɪst",
          "pos": "a.",
          "zh": "切開的；切片的"
        },
        {
          "en": "appearance",
          "kk": "əˋpɪrəns",
          "pos": "n.",
          "zh": "出現，露面；外表；外觀"
        },
        {
          "en": "misleading",
          "kk": "mɪsˋlidɪŋ",
          "pos": "a.",
          "zh": "誤導人的，給錯誤印象的",
          "extra": true
        },
        {
          "en": "immigrant",
          "kk": "ˋɪməgrənt",
          "pos": "n.",
          "zh": "（自外地移入的）移民",
          "extra": true
        },
        {
          "en": "surprisingly",
          "kk": "sɚˋpraɪzɪŋlɪ",
          "pos": "adv.",
          "zh": "出乎意料地，令人驚訝地",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "have nothing to do with",
          "zh": "與⋯⋯一點關係都沒有",
          "example": "Evidence has shown that Kevin has nothing to do with the case.",
          "exampleZh": "證據顯示凱文和這個案子一點關係都沒有。"
        },
        {
          "en": "give rise to...",
          "zh": "引起/導致……（＝ contribute to ＝ lead to ＝ result in）",
          "example": "The mayor's speech gave rise to a heated discussion.",
          "exampleZh": "市長的演說引發熱烈的討論。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-29-p1",
          "title": "Why Is It Called a Hot Dog?",
          "text": "A hot dog is a {1} in a long bun, often served with {2} onions. {3}, the food has {4} dogs. Some people think the name came from German {5} who sold sausages in New York more than a hundred years ago. Others believe the name started in a newspaper cartoon. The funny name was {6}, and it {7} many silly jokes. Either way, the hot dog is still one of the most popular street foods in America today.",
          "sentences": [
            {
              "en": "A hot dog is a sausage in a long bun, often served with sliced onions.",
              "zh": "熱狗是夾在長麵包裡的香腸，常常搭配切片的洋蔥。"
            },
            {
              "en": "Surprisingly, the food has nothing to do with dogs.",
              "zh": "令人意外的是，這種食物和狗一點關係都沒有。"
            },
            {
              "en": "Some people think the name came from German immigrants who sold sausages in New York more than a hundred years ago.",
              "zh": "有些人認為這個名字來自一百多年前在紐約賣香腸的德國移民。"
            },
            {
              "en": "Others believe the name started in a newspaper cartoon.",
              "zh": "也有人認為這個名字最早出自報紙上的一幅漫畫。"
            },
            {
              "en": "The funny name was misleading, and it gave rise to many silly jokes.",
              "zh": "這個好笑的名字容易誤導人，也引發了許多無厘頭的笑話。"
            },
            {
              "en": "Either way, the hot dog is still one of the most popular street foods in America today.",
              "zh": "不管怎樣，熱狗至今仍是美國最受歡迎的街頭小吃之一。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "sausage",
              "options": [
                "sausage",
                "sausages",
                "message",
                "passage"
              ],
              "answer": "sausage",
              "why": "夾在麵包裡的是 sausage「香腸」，a 後面接單數。sausages 是複數不能接 a；message 訊息、passage 段落不能吃。"
            },
            {
              "no": 2,
              "target": "sliced",
              "options": [
                "slice",
                "sliced",
                "slicing",
                "slices"
              ],
              "answer": "sliced",
              "why": "onions 前面要形容詞，sliced「切片的」洋蔥。slice、slices 是名詞或動詞；slicing 是切的動作，不是洋蔥的狀態。"
            },
            {
              "no": 3,
              "target": "surprisingly",
              "options": [
                "Surprising",
                "Surprised",
                "Surprisingly",
                "Surprise to all"
              ],
              "answer": "Surprisingly",
              "why": "放句首、用逗號隔開修飾整句，要用副詞 Surprisingly「出乎意料地」。Surprising、Surprised 是形容詞；Surprise to all 不是正確說法。"
            },
            {
              "no": 4,
              "target": "have nothing to do with",
              "options": [
                "anything to do with",
                "nothing to do",
                "nothing with",
                "nothing to do with"
              ],
              "answer": "nothing to do with",
              "why": "has nothing to do with「與……一點關係都沒有」：熱狗和狗無關。肯定句不能用 anything；nothing to do 少了 with 不能接 dogs；nothing with 少了 to do。"
            },
            {
              "no": 5,
              "target": "immigrant",
              "options": [
                "immigrants",
                "immigrant",
                "immigration",
                "immigrate"
              ],
              "answer": "immigrants",
              "why": "German ___ who sold sausages 指「人」，而且是一群人，用複數 immigrants「移民」。immigrant 少了 s；immigration 是移民這件事，immigrate 是動詞。"
            },
            {
              "no": 6,
              "target": "misleading",
              "options": [
                "mislead",
                "misleading",
                "misleads",
                "misleadingly"
              ],
              "answer": "misleading",
              "why": "was 後接形容詞，名字叫 hot dog 卻和狗無關，所以是 misleading「誤導人的」。mislead、misleads 是動詞，misleadingly 是副詞，不能當補語。"
            },
            {
              "no": 7,
              "target": "give rise to...",
              "options": [
                "gave rise",
                "rose to",
                "gave rise to",
                "gave up to"
              ],
              "answer": "gave rise to",
              "why": "give rise to「引起/導致」（＝ lead to），過去式 gave rise to many jokes。gave rise 少了 to 不能接受詞；rose to 是上升到；gave up to 說不通。"
            }
          ]
        },
        {
          "id": "2026-12-29-p2",
          "title": "The Big Game",
          "text": "Our school's basketball team had an important {1} last Friday. Our new uniforms were blue and white, and our shoes {2} them perfectly. The other team looked strong, and at first we thought nobody on our team could {3} their tall center. But a player's {4} does not tell you everything. Our point guard {5} him with a quick fake pass and scored the winning shot. After the game, the center laughed and said, \"I felt like a {6}!\" Everyone on our team was very proud.",
          "sentences": [
            {
              "en": "Our school's basketball team had an important match last Friday.",
              "zh": "我們學校的籃球隊上週五有一場重要的比賽。"
            },
            {
              "en": "Our new uniforms were blue and white, and our shoes matched them perfectly.",
              "zh": "我們的新球衣是藍白色的，鞋子和球衣搭配得剛剛好。"
            },
            {
              "en": "The other team looked strong, and at first we thought nobody on our team could match their tall center.",
              "zh": "對方看起來很強，一開始我們以為我們隊上沒有人比得上他們的高個子中鋒。"
            },
            {
              "en": "But a player's appearance does not tell you everything.",
              "zh": "但是球員的外表並不能說明一切。"
            },
            {
              "en": "Our point guard fooled him with a quick fake pass and scored the winning shot.",
              "zh": "我們的控球後衛用一個快速的假傳球騙過他，投進了致勝的一球。"
            },
            {
              "en": "After the game, the center laughed and said, \"I felt like a fool!\"",
              "zh": "比賽結束後，那位中鋒笑著說：「我覺得自己像個傻瓜！」"
            },
            {
              "en": "Everyone on our team was very proud.",
              "zh": "我們隊上每個人都非常驕傲。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "match",
              "options": [
                "matches",
                "fool",
                "sliced",
                "match"
              ],
              "answer": "match",
              "why": "籃球隊有一場「比賽」，an important 後接單數名詞 match（＝game）。matches 是複數不能接 an；fool 傻瓜、sliced 切片的都不合。"
            },
            {
              "no": 2,
              "target": "match",
              "options": [
                "matched",
                "matching",
                "matches",
                "sliced"
              ],
              "answer": "matched",
              "why": "鞋子和球衣「相配」，match 當 vt.，過去式 matched。matching 不能當主要動詞；matches 時態不合且主詞 shoes 是複數；sliced 切片的不合。"
            },
            {
              "no": 3,
              "target": "match",
              "options": [
                "matches",
                "match",
                "matching",
                "appearance"
              ],
              "answer": "match",
              "why": "could 後接原形，match 當 vt.「比得上」：沒人比得上對方中鋒。matches、matching 不能接在 could 後面；appearance 是名詞。"
            },
            {
              "no": 4,
              "target": "appearance",
              "options": [
                "appear",
                "apparent",
                "appearance",
                "apparently"
              ],
              "answer": "appearance",
              "why": "a player's 後面要名詞，appearance「外表」不能說明一切。appear 是動詞，apparent 是形容詞，apparently 是副詞。"
            },
            {
              "no": 5,
              "target": "fool",
              "options": [
                "foolish",
                "fool",
                "fooling",
                "fooled"
              ],
              "answer": "fooled",
              "why": "fool 當 vt.「欺騙」，用假傳球騙過對方，前後都是過去式，用 fooled。foolish 是形容詞；fool 時態錯；fooling 不能當主要動詞。"
            },
            {
              "no": 6,
              "target": "fool",
              "options": [
                "fool",
                "foolish",
                "fooled",
                "fools"
              ],
              "answer": "fool",
              "why": "a 後面接單數名詞 fool「傻瓜」：我覺得自己像個傻瓜。foolish 是形容詞，fooled 是動詞，fools 是複數不能接 a。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-30",
      "label": "12/30",
      "words": [
        {
          "en": "pineapple",
          "kk": "ˋpaɪn͵æpl",
          "pos": "n.",
          "zh": "鳳梨"
        },
        {
          "en": "credit",
          "kk": "ˋkrɛdɪt",
          "pos": "n. / vt.",
          "zh": "n. 信譽，讚揚，讚許（不可數）；學分（可數）、點數；vt. 將功勞歸因於……（常用被動）"
        },
        {
          "en": "instead",
          "kk": "ɪnˋstɛd",
          "pos": "adv.",
          "zh": "作為替代，反而"
        },
        {
          "en": "claim",
          "kk": "klem",
          "pos": "vt. / n.",
          "zh": "vt. 宣稱；索取（錢）；領取；奪取（生命）；n. 說法，聲稱"
        },
        {
          "en": "debate",
          "kk": "dɪˋbet",
          "pos": "n. & vt. & vi.",
          "zh": "辯論"
        },
        {
          "en": "birthplace",
          "kk": "ˋbɝθ͵ples",
          "pos": "n.",
          "zh": "產地，發源地",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be named after",
          "zh": "以⋯⋯命名",
          "example": "Taylor was named after her mom's favorite singer.",
          "exampleZh": "泰勒是以她媽媽最喜歡的歌手來命名。"
        },
        {
          "en": "be topped with",
          "zh": "（食物上）覆蓋了⋯⋯",
          "example": "The vanilla ice cream is topped with chocolate sauce.",
          "exampleZh": "那支香草冰淇淋淋上了巧克力醬。"
        },
        {
          "en": "be credited to...",
          "zh": "（作品）出自於⋯⋯（某人之手）；歸功/起因於⋯⋯",
          "example": "This song is credited to Molly and James—the former composed the tune while the latter wrote the lyrics.",
          "exampleZh": "這首歌出自茉莉和詹姆斯之手——前者譜曲，後者填詞。",
          "example2": "The Oscar winner said that his success should be credited to his parents.",
          "example2Zh": "那位奧斯卡得主說，他的成功應歸功於他的父母。"
        },
        {
          "en": "instead of...",
          "zh": "取代……；而非……",
          "example": "Some say that happiness, instead of working hard, is the key to success.",
          "exampleZh": "有人說快樂，而非努力，才是成功的祕訣。"
        },
        {
          "en": "shop for...",
          "zh": "買……",
          "example": "Suzie likes to shop for clothes with her friends.",
          "exampleZh": "蘇琪喜歡和朋友一起買衣服。"
        },
        {
          "en": "claim A as B",
          "zh": "聲稱 A 是 B",
          "example": "The company claimed the idea as their own.",
          "exampleZh": "這家公司聲稱這個想法是他們自己的。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-30-p1",
          "title": "The Story of Hawaiian Pizza",
          "text": "Hawaiian pizza is {1} ham and {2}. Many people love its sweet and salty taste. Surprisingly, it was not invented in Hawaii; its {3} is actually Canada. It {4} a brand of canned pineapple from Hawaii, not the place where it was created. A Greek-Canadian cook usually gets the {5} for this idea. However, a few other restaurants also {6} the pizza as their own invention. Today, people still {7} whether fruit belongs on pizza at all.",
          "sentences": [
            {
              "en": "Hawaiian pizza is topped with ham and pineapple.",
              "zh": "夏威夷披薩上面鋪了火腿和鳳梨。"
            },
            {
              "en": "Many people love its sweet and salty taste.",
              "zh": "很多人喜歡它又甜又鹹的味道。"
            },
            {
              "en": "Surprisingly, it was not invented in Hawaii; its birthplace is actually Canada.",
              "zh": "出乎意料的是，它不是在夏威夷發明的，它的發源地其實是加拿大。"
            },
            {
              "en": "It is named after a brand of canned pineapple from Hawaii, not the place where it was created.",
              "zh": "它是以一個夏威夷鳳梨罐頭品牌命名的，而不是以它誕生的地方命名。"
            },
            {
              "en": "A Greek-Canadian cook usually gets the credit for this idea.",
              "zh": "通常是一位希臘裔加拿大廚師因為這個點子而受到讚揚。"
            },
            {
              "en": "However, a few other restaurants also claim the pizza as their own invention.",
              "zh": "不過，也有幾家餐廳聲稱這種披薩是他們自己的發明。"
            },
            {
              "en": "Today, people still debate whether fruit belongs on pizza at all.",
              "zh": "時至今日，人們仍在辯論水果到底該不該放在披薩上。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "be topped with",
              "options": [
                "topped with",
                "top with",
                "topping with",
                "tops with"
              ],
              "answer": "topped with",
              "why": "be topped with「（食物上）覆蓋了……」，is 後接過去分詞 topped with。top with、tops with 放在 is 後面文法錯；topping with 會變成披薩主動在鋪東西。"
            },
            {
              "no": 2,
              "target": "pineapple",
              "options": [
                "pinecone",
                "pineapple",
                "birthplace",
                "debate"
              ],
              "answer": "pineapple",
              "why": "夏威夷披薩上和火腿一起的是 pineapple「鳳梨」，下一句也提到鳳梨罐頭。pinecone 松果不能吃；birthplace、debate 不是食材。"
            },
            {
              "no": 3,
              "target": "birthplace",
              "options": [
                "birthday",
                "birthrate",
                "birthplace",
                "debate"
              ],
              "answer": "birthplace",
              "why": "它的「發源地」其實是加拿大，用 birthplace。birthday 生日、birthrate 出生率、debate 辯論，都不能等於一個國家。"
            },
            {
              "no": 4,
              "target": "be named after",
              "options": [
                "is named by",
                "names after",
                "is naming after",
                "is named after"
              ],
              "answer": "is named after",
              "why": "披薩「以……命名」是 be named after，用被動 is named after。is named by 是「被……取名」，罐頭品牌不會取名；names after、is naming after 主被動錯。"
            },
            {
              "no": 5,
              "target": "credit",
              "options": [
                "credit",
                "debate",
                "birthplace",
                "credited"
              ],
              "answer": "credit",
              "why": "gets the ___ for this idea 是「因這個點子得到讚揚（功勞）」，credit 當不可數名詞。credited 是動詞形，不能接在 the 後面；debate、birthplace 語意不合。"
            },
            {
              "no": 6,
              "target": "claim A as B",
              "options": [
                "claims",
                "claim",
                "claiming",
                "debate"
              ],
              "answer": "claim",
              "why": "claim A as B「聲稱 A 是 B」：聲稱披薩是自己的發明。主詞 restaurants 是複數、現在式用 claim。claims 是單數形；claiming 不能當主要動詞；debate 不能接 A as B。"
            },
            {
              "no": 7,
              "target": "debate",
              "options": [
                "debates",
                "debating",
                "debate",
                "claim"
              ],
              "answer": "debate",
              "why": "人們仍在「辯論」水果該不該放披薩，debate 接 whether 子句，主詞 people 用原形 debate。debates 是單數形；debating 不能當主要動詞；claim 後面不接 whether。"
            }
          ]
        },
        {
          "id": "2026-12-30-p2",
          "title": "A Gift for Mom",
          "text": "Last weekend, I went to the mall to {1} a birthday gift for my mom. I wanted to buy her a scarf, but I bought a cookbook {2}. At the counter, I used my points to {3} a free gift bag. {4} taking the bus home, I walked so I could save money for a cake. Mom loved the cookbook, and that night she made a delicious dish from it. She said the success of the dinner should be {5} me.",
          "sentences": [
            {
              "en": "Last weekend, I went to the mall to shop for a birthday gift for my mom.",
              "zh": "上週末，我去購物中心買要送媽媽的生日禮物。"
            },
            {
              "en": "I wanted to buy her a scarf, but I bought a cookbook instead.",
              "zh": "我原本想買圍巾給她，結果反而買了一本食譜。"
            },
            {
              "en": "At the counter, I used my points to claim a free gift bag.",
              "zh": "在櫃檯，我用點數領取了一個免費的禮物袋。"
            },
            {
              "en": "Instead of taking the bus home, I walked so I could save money for a cake.",
              "zh": "我沒有搭公車回家，而是走路回去，這樣就能省錢買蛋糕。"
            },
            {
              "en": "Mom loved the cookbook, and that night she made a delicious dish from it.",
              "zh": "媽媽很喜歡那本食譜，那天晚上就用它做了一道好吃的菜。"
            },
            {
              "en": "She said the success of the dinner should be credited to me.",
              "zh": "她說這頓晚餐的成功應該歸功於我。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "shop for...",
              "options": [
                "shop",
                "shopping for",
                "shopped for",
                "shop for"
              ],
              "answer": "shop for",
              "why": "shop for...「買……」，to 後接原形 shop，還要加 for 才能接禮物。shop 少了 for；shopping for、shopped for 不能接在 to 後面。"
            },
            {
              "no": 2,
              "target": "instead",
              "options": [
                "instead",
                "instead of",
                "either",
                "rather"
              ],
              "answer": "instead",
              "why": "副詞 instead「作為替代，反而」放句尾：本來要買圍巾，結果改買食譜。instead of 後面一定要接名詞；either 用在否定句；rather 不能這樣單獨放句尾。"
            },
            {
              "no": 3,
              "target": "claim",
              "options": [
                "claims",
                "claim",
                "debate",
                "claimed"
              ],
              "answer": "claim",
              "why": "used my points to 後接原形，claim 當 vt.「領取」免費禮物袋。claims、claimed 不能接在 to 後面；debate 辯論不合。"
            },
            {
              "no": 4,
              "target": "instead of...",
              "options": [
                "Instead",
                "In spite of",
                "Instead of",
                "Because"
              ],
              "answer": "Instead of",
              "why": "Instead of＋V-ing「而非……」：沒有搭公車，而是走路。Instead 是副詞，不能直接接 taking；In spite of 是「儘管」，語意不合；Because 後面要接句子。"
            },
            {
              "no": 5,
              "target": "be credited to...",
              "options": [
                "credit to",
                "credited for",
                "crediting to",
                "credited to"
              ],
              "answer": "credited to",
              "why": "be credited to...「歸功於……」：晚餐的成功歸功於我，should be 後接過去分詞 credited to。credit to 少了 ed；credited for 介詞錯；crediting to 形式錯。"
            }
          ]
        }
      ]
    },
    {
      "id": "2026-12-31",
      "label": "12/31",
      "words": [
        {
          "en": "firework",
          "kk": "ˋfaɪr͵wɝk",
          "pos": "n.",
          "zh": "煙火（恆用複數：fireworks [ˋfaɪr͵wɝks]）"
        },
        {
          "en": "countdown",
          "kk": "ˋkaʊnt͵daʊn",
          "pos": "n.",
          "zh": "倒數"
        },
        {
          "en": "crowded",
          "kk": "ˋkraʊdɪd",
          "pos": "a.",
          "zh": "擁擠的"
        },
        {
          "en": "crowd",
          "kk": "kraʊd",
          "pos": "n. / vt. / vi.",
          "zh": "n. 一群人；人群；vt. 擠滿；vi. 聚集"
        },
        {
          "en": "appreciate",
          "kk": "əˋpriʃɪ͵et",
          "pos": "vi. / vt.",
          "zh": "vi. （貨幣）升值；vt. 感激；欣賞"
        },
        {
          "en": "behave",
          "kk": "bɪˋhev",
          "pos": "vi.",
          "zh": "守規矩；表現"
        },
        {
          "en": "celebration",
          "kk": "͵sɛləˋbreʃən",
          "pos": "n.",
          "zh": "慶賀，頌揚，慶祝；祝賀",
          "extra": true
        },
        {
          "en": "workload",
          "kk": "ˋwɝk͵lod",
          "pos": "n.",
          "zh": "工作量",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "a fireworks display",
          "zh": "煙火秀",
          "example": "Did you see the fireworks display on New Year's Eve?",
          "exampleZh": "你有看跨年夜的煙火秀嗎？"
        },
        {
          "en": "count down",
          "zh": "倒數",
          "example": "The children counted down excitedly before the game started.",
          "exampleZh": "遊戲開始前，孩子們興奮地倒數。"
        },
        {
          "en": "be on duty",
          "zh": "在執勤/值班中",
          "example": "A doctor is on duty at the hospital all night.",
          "exampleZh": "有一名醫生整晚都在醫院值班。"
        },
        {
          "en": "look back on",
          "zh": "回顧/回憶⋯⋯",
          "example": "On the day he retired, Taylor couldn't help but look back on his long career.",
          "exampleZh": "泰勒退休那天，他忍不住回顧自己漫長的職涯。"
        },
        {
          "en": "look forward to + N/V-ing",
          "zh": "期待……",
          "example": "Shelly is looking forward to her birthday party.",
          "exampleZh": "雪莉很期待她的生日派對。"
        },
        {
          "en": "add to sth",
          "zh": "增添某事物",
          "example": "The fancy dress added to Wendy's charm.",
          "exampleZh": "這件漂亮的洋裝增添了溫蒂的魅力。"
        }
      ],
      "passages": [
        {
          "id": "2026-12-31-p1",
          "title": "New Year's Eve in the City",
          "text": "Last New Year's Eve, thousands of people {1} the square in front of City Hall. The streets nearby were so {2} that we could hardly move. Police officers were {3} all night to keep everyone safe. At 11:59:50, the big screen showed the {4}, and everyone began to {5} from ten. Then {6} lit up the sky over Taipei 101. The loud music {7} the excitement of the night. It was the best {8} I had ever been to.",
          "sentences": [
            {
              "en": "Last New Year's Eve, thousands of people crowded the square in front of City Hall.",
              "zh": "去年跨年夜，成千上萬的人擠滿了市政府前的廣場。"
            },
            {
              "en": "The streets nearby were so crowded that we could hardly move.",
              "zh": "附近的街道擁擠到我們幾乎動彈不得。"
            },
            {
              "en": "Police officers were on duty all night to keep everyone safe.",
              "zh": "警察整晚都在執勤，確保大家的安全。"
            },
            {
              "en": "At 11:59:50, the big screen showed the countdown, and everyone began to count down from ten.",
              "zh": "晚上 11 點 59 分 50 秒，大螢幕出現倒數，大家開始從十倒數。"
            },
            {
              "en": "Then a fireworks display lit up the sky over Taipei 101.",
              "zh": "接著，一場煙火秀照亮了台北 101 上空。"
            },
            {
              "en": "The loud music added to the excitement of the night.",
              "zh": "震耳的音樂為那一夜增添了興奮的氣氛。"
            },
            {
              "en": "It was the best celebration I had ever been to.",
              "zh": "那是我參加過最棒的慶祝活動。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "crowd",
              "options": [
                "crowded",
                "crowding",
                "crowds",
                "behaved"
              ],
              "answer": "crowded",
              "why": "crowd 當 vt.「擠滿」，直接接 the square；Last New Year's Eve 是過去，用 crowded。crowding 不能當主要動詞；crowds 時態錯；behaved 守規矩不能接廣場。"
            },
            {
              "no": 2,
              "target": "crowded",
              "options": [
                "crowd",
                "crowded",
                "crowds",
                "crowding"
              ],
              "answer": "crowded",
              "why": "so ___ that we could hardly move，were 後接形容詞 crowded「擁擠的」。crowd、crowds 是名詞或動詞；crowding 放在 were 後面變成街道在聚集，說不通。"
            },
            {
              "no": 3,
              "target": "be on duty",
              "options": [
                "in duty",
                "at duty",
                "on duty",
                "for duty"
              ],
              "answer": "on duty",
              "why": "警察整晚「在執勤」是 be on duty，固定用介詞 on。in、at、for 都不對。"
            },
            {
              "no": 4,
              "target": "countdown",
              "options": [
                "count down",
                "counting",
                "counted",
                "countdown"
              ],
              "answer": "countdown",
              "why": "the 後面要名詞，大螢幕顯示的是「倒數」countdown（名詞寫成一個字）。count down 分開寫是動詞片語；counting、counted 都不是這個名詞。"
            },
            {
              "no": 5,
              "target": "count down",
              "options": [
                "count down",
                "countdown",
                "counts down",
                "counting down"
              ],
              "answer": "count down",
              "why": "began to 後接原形動詞，從十「倒數」是 count down，要分開寫。countdown 是名詞；counts down、counting down 不能接在 to 後面。"
            },
            {
              "no": 6,
              "target": "a fireworks display",
              "options": [
                "a fireworks displays",
                "a fireworks display",
                "fireworks a display",
                "a display fireworks"
              ],
              "answer": "a fireworks display",
              "why": "照亮天空的是「一場煙火秀」a fireworks display：fireworks 恆用複數當修飾語，display 單數接 a。a 不能接 displays；後兩個字序錯。"
            },
            {
              "no": 7,
              "target": "add to sth",
              "options": [
                "added",
                "adding to",
                "added to",
                "added on"
              ],
              "answer": "added to",
              "why": "add to sth「增添某事物」：音樂為那一夜增添興奮，過去式 added to。只用 added 會變成「把興奮加進去」；adding to 不能當主要動詞；added on 介詞錯。"
            },
            {
              "no": 8,
              "target": "celebration",
              "options": [
                "celebrate",
                "celebrated",
                "celebrations",
                "celebration"
              ],
              "answer": "celebration",
              "why": "the best ___ I had ever been to 要單數名詞 celebration「慶祝活動」，主詞 It 是單數。celebrate、celebrated 是動詞；celebrations 是複數，和 It was 不一致。"
            }
          ]
        },
        {
          "id": "2026-12-31-p2",
          "title": "Grandpa's Year",
          "text": "On the last night of the year, Grandpa likes to {1} the past twelve months. This year, his {2} at the bookstore was heavy because two workers left. But he {3} the help of his neighbors, who often brought him lunch. He also had some good news: the Japanese yen he saved for a trip had {4} against the Taiwan dollar. Next year, he is looking forward to {5} Japan with my grandmother. He also said that my little brother should learn to {6} at the dinner table. Then we all went outside to watch the {7} over the river with a large {8} of neighbors.",
          "sentences": [
            {
              "en": "On the last night of the year, Grandpa likes to look back on the past twelve months.",
              "zh": "每年的最後一晚，爺爺都喜歡回顧過去的十二個月。"
            },
            {
              "en": "This year, his workload at the bookstore was heavy because two workers left.",
              "zh": "今年因為有兩個員工離職，他在書店的工作量很重。"
            },
            {
              "en": "But he appreciated the help of his neighbors, who often brought him lunch.",
              "zh": "不過他很感激鄰居的幫忙，他們常常帶午餐給他。"
            },
            {
              "en": "He also had some good news: the Japanese yen he saved for a trip had appreciated against the Taiwan dollar.",
              "zh": "他也有個好消息：他為了旅行存下的日圓對台幣升值了。"
            },
            {
              "en": "Next year, he is looking forward to visiting Japan with my grandmother.",
              "zh": "明年，他很期待和奶奶一起去日本玩。"
            },
            {
              "en": "He also said that my little brother should learn to behave at the dinner table.",
              "zh": "他也說我弟弟應該學著在餐桌上守規矩。"
            },
            {
              "en": "Then we all went outside to watch the fireworks over the river with a large crowd of neighbors.",
              "zh": "接著我們全家到外面，和一大群鄰居一起看河上的煙火。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "look back on",
              "options": [
                "look back on",
                "look back",
                "look forward to",
                "look backs on"
              ],
              "answer": "look back on",
              "why": "likes to 後接原形，「回顧」過去十二個月是 look back on。look back 少了 on 不能接受詞；look forward to 是期待未來，和 the past 矛盾；look backs on 形式錯。"
            },
            {
              "no": 2,
              "target": "workload",
              "options": [
                "workplace",
                "workload",
                "worker",
                "workshop"
              ],
              "answer": "workload",
              "why": "兩個員工離職，所以他的「工作量」很重：workload was heavy。workplace 工作場所、worker 工人、workshop 工作坊，都不能說 heavy because two workers left。"
            },
            {
              "no": 3,
              "target": "appreciate",
              "options": [
                "appreciating",
                "appreciation",
                "appreciated",
                "behaved"
              ],
              "answer": "appreciated",
              "why": "appreciate 當 vt.「感激」鄰居的幫忙，直接接 the help，過去式 appreciated。appreciating 不能當主要動詞；appreciation 是名詞；behaved 守規矩不能接受詞。"
            },
            {
              "no": 4,
              "target": "appreciate",
              "options": [
                "appreciation",
                "behaved",
                "crowded",
                "appreciated"
              ],
              "answer": "appreciated",
              "why": "主詞是日圓，against the Taiwan dollar 是對台幣，appreciate 當 vi.「（貨幣）升值」，had＋過去分詞 appreciated。appreciation 是名詞；behaved 守規矩、crowded 擠滿都不能形容貨幣。"
            },
            {
              "no": 5,
              "target": "look forward to + N/V-ing",
              "options": [
                "visiting",
                "visit",
                "visited",
                "visits"
              ],
              "answer": "visiting",
              "why": "look forward to＋N/V-ing「期待……」，to 是介系詞，後面接 V-ing：visiting Japan。visit、visited、visits 都不能接在這個 to 後面。"
            },
            {
              "no": 6,
              "target": "behave",
              "options": [
                "behavior",
                "behave",
                "behaves",
                "behaving"
              ],
              "answer": "behave",
              "why": "learn to 後接原形，behave「守規矩」：在餐桌上守規矩。behavior 是名詞；behaves、behaving 不能接在 to 後面。"
            },
            {
              "no": 7,
              "target": "firework",
              "options": [
                "firework",
                "firewood",
                "fireworks",
                "fireman"
              ],
              "answer": "fireworks",
              "why": "河上的「煙火」恆用複數 fireworks。firework 少了 s；firewood 柴火、fireman 消防員都不是要看的表演。"
            },
            {
              "no": 8,
              "target": "crowd",
              "options": [
                "crowded",
                "crowds",
                "crowding",
                "crowd"
              ],
              "answer": "crowd",
              "why": "a large ___ of neighbors 是「一大群」鄰居，crowd 當 n.「一群人；人群」，a 後接單數。crowded 是形容詞；crowds 是複數不能接 a；crowding 不是名詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-01",
      "label": "1/1",
      "words": [
        {
          "en": "familiar",
          "kk": "fəˋmɪljɚ",
          "pos": "a.",
          "zh": "熟悉的"
        },
        {
          "en": "creator",
          "kk": "krɪˋetɚ",
          "pos": "n.",
          "zh": "創造者"
        },
        {
          "en": "creative",
          "kk": "krɪˋetɪv",
          "pos": "a.",
          "zh": "有創造力的"
        },
        {
          "en": "clever",
          "kk": "ˋklɛvɚ",
          "pos": "adj.",
          "zh": "聰明的；絕妙的，巧妙的"
        },
        {
          "en": "sign",
          "kk": "saɪn",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 簽名；n. 跡象；信號，示意；標示牌"
        },
        {
          "en": "view",
          "kk": "vju",
          "pos": "vt. / n.",
          "zh": "vt. 將……看成，看待；（觀）看；n. 觀點；視野，景色，觀看數"
        },
        {
          "en": "playful",
          "kk": "ˋplefəl",
          "pos": "a.",
          "zh": "愛玩的，貪玩的；有趣的；鬧著玩的"
        },
        {
          "en": "virtual",
          "kk": "ˋvɝtʃʊəl",
          "pos": "a.",
          "zh": "幾乎的；虛擬的",
          "extra": true
        },
        {
          "en": "surroundings",
          "kk": "səˋraʊndɪŋz",
          "pos": "n.",
          "zh": "（住處/四周）環境（恆用複數）",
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
          "en": "version",
          "kk": "ˋvɝʒən",
          "pos": "n.",
          "zh": "譯本；版本；（文藝作品的）改編形式；（原物的）變體版本",
          "extra": true
        },
        {
          "en": "figure",
          "kk": "ˋfɪgjɚ",
          "pos": "vt. / n.",
          "zh": "vt. 覺得，認為；n. 數字；身材；人物；圖形",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be divided into...",
          "zh": "被分成⋯⋯",
          "example": "The pizza was divided into equal parts and then given to the children.",
          "exampleZh": "披薩被平均分配給小朋友。"
        },
        {
          "en": "run out",
          "zh": "用完；耗盡",
          "example": "We need to finish this project by midnight, and time is running out.",
          "exampleZh": "我們需要在午夜前完成這個專案，時間不多了。"
        },
        {
          "en": "a street sign",
          "zh": "路牌",
          "example": "This street sign says the town is 10 km away.",
          "exampleZh": "這個路牌上寫著離城鎮還有十公里。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-01-p1",
          "title": "The Fish on the Corner",
          "text": "Every morning, Leo walks past {1} on his way to school, so it is very {2} to him. One day, someone had turned the arrow on it into a smiling fish. The {3} change made everyone on the corner laugh. Nobody knew who the {4} of the fish was, because the artist did not {5} the work. Leo {6} that it was an art student who lived nearby. The fish {7} him to look at his {8} more carefully, and now he finds something interesting on every block.",
          "sentences": [
            {
              "en": "Every morning, Leo walks past a street sign on his way to school, so it is very familiar to him.",
              "zh": "里歐每天早上上學途中都會經過一個路牌，所以他對它非常熟悉。"
            },
            {
              "en": "One day, someone had turned the arrow on it into a smiling fish.",
              "zh": "有一天，有人把上面的箭頭變成了一條微笑的魚。"
            },
            {
              "en": "The playful change made everyone on the corner laugh.",
              "zh": "這個有趣的改變讓街角的每個人都笑了。"
            },
            {
              "en": "Nobody knew who the creator of the fish was, because the artist did not sign the work.",
              "zh": "沒有人知道這條魚的創造者是誰，因為那位藝術家沒有在作品上簽名。"
            },
            {
              "en": "Leo figured that it was an art student who lived nearby.",
              "zh": "里歐認為是住在附近的美術系學生。"
            },
            {
              "en": "The fish inspired him to look at his surroundings more carefully, and now he finds something interesting on every block.",
              "zh": "這條魚啟發他更仔細地觀察四周環境，現在他在每個街區都能發現有趣的事物。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "a street sign",
              "options": [
                "street a sign",
                "a sign street",
                "a street sign",
                "a street signs"
              ],
              "answer": "a street sign",
              "why": "上面有箭頭（the arrow on it）的是「路牌」a street sign。a sign street、street a sign 字序錯；a 後面不能接複數 signs。"
            },
            {
              "no": 2,
              "target": "familiar",
              "options": [
                "familiarly",
                "family",
                "unfamiliar",
                "familiar"
              ],
              "answer": "familiar",
              "why": "每天早上都經過，所以對他來說很「熟悉」，be familiar to sb。unfamiliar（不熟悉的）與文意相反；familiarly 是副詞、family 是名詞，都不能接在 is very 後面。"
            },
            {
              "no": 3,
              "target": "playful",
              "options": [
                "playfully",
                "playful",
                "sleepy",
                "virtual"
              ],
              "answer": "playful",
              "why": "箭頭變成微笑的魚，讓大家都笑了，是「有趣的」改變 playful。playfully 是副詞，不能修飾名詞 change；virtual（虛擬的）不合，因為路牌是真的被改了；sleepy（想睡的）不能形容 change。"
            },
            {
              "no": 4,
              "target": "creator",
              "options": [
                "version",
                "creative",
                "creator",
                "creation"
              ],
              "answer": "creator",
              "why": "who 問的是人，「創造者」是 creator。creation 是作品、version 是版本，都不是人；creative 是形容詞，不能接在 the 後面當「創造者」。"
            },
            {
              "no": 5,
              "target": "sign",
              "options": [
                "sing",
                "sign",
                "signing",
                "divide"
              ],
              "answer": "sign",
              "why": "沒人知道作者是誰，因為他沒有在作品上「簽名」，sign 當 vt.。did not 後接原形，signing 錯；sing（唱）、divide（分開）都無法解釋為什麼沒人知道作者。"
            },
            {
              "no": 6,
              "target": "figure",
              "options": [
                "signed",
                "inspired",
                "figured",
                "divided"
              ],
              "answer": "figured",
              "why": "figure 當 vt. 是「覺得，認為」，後接 that 子句，表示里歐的猜測。divided（分開）、signed（簽名）、inspired（啟發）在這裡都不能接 that 子句。"
            },
            {
              "no": 7,
              "target": "inspire",
              "options": [
                "viewed",
                "signed",
                "figured",
                "inspired"
              ],
              "answer": "inspired",
              "why": "inspire sb to V 是「啟發某人去做……」。viewed（看待）、figured（認為）沒有「sb to V」表示激勵的用法；signed（簽名）語意不通。"
            },
            {
              "no": 8,
              "target": "surroundings",
              "options": [
                "versions",
                "surroundings",
                "surround",
                "surrounding"
              ],
              "answer": "surroundings",
              "why": "後面說在每個街區都有發現，所以是觀察「四周環境」surroundings，恆用複數。surrounding 少了 s；surround 是動詞；versions（版本）不合文意。"
            }
          ]
        },
        {
          "id": "2027-01-01-p2",
          "title": "A Trip to the Past",
          "text": "Last week, our history class took a {1} tour of our town on the computer. The program showed an older {2} of the town, the way it looked one hundred years ago. The tour was {3} three parts: the market, the temple, and the train station. From the top of the temple, we had a wonderful {4} of rice fields and small wooden houses. Numbers also appeared on the screen, and one {5} surprised us: only 800 people lived there then. At the station, dark clouds were a {6} of rain, so people began to run. Sadly, our class time {7} before we could see the end. Still, many of us {8} it as the best lesson of the year.",
          "sentences": [
            {
              "en": "Last week, our history class took a virtual tour of our town on the computer.",
              "zh": "上週，我們歷史課用電腦進行了一趟小鎮的虛擬導覽。"
            },
            {
              "en": "The program showed an older version of the town, the way it looked one hundred years ago.",
              "zh": "這個程式呈現了小鎮較舊的版本，也就是它一百年前的樣子。"
            },
            {
              "en": "The tour was divided into three parts: the market, the temple, and the train station.",
              "zh": "導覽被分成三個部分：市場、寺廟和火車站。"
            },
            {
              "en": "From the top of the temple, we had a wonderful view of rice fields and small wooden houses.",
              "zh": "從寺廟頂端，我們看到稻田和小木屋的美麗景色。"
            },
            {
              "en": "Numbers also appeared on the screen, and one figure surprised us: only 800 people lived there then.",
              "zh": "螢幕上也出現了一些數據，其中一個數字讓我們很驚訝：當時只有 800 人住在那裡。"
            },
            {
              "en": "At the station, dark clouds were a sign of rain, so people began to run.",
              "zh": "在車站，烏雲是下雨的跡象，所以人們開始奔跑。"
            },
            {
              "en": "Sadly, our class time ran out before we could see the end.",
              "zh": "可惜的是，我們還沒看到結尾，上課時間就用完了。"
            },
            {
              "en": "Still, many of us view it as the best lesson of the year.",
              "zh": "儘管如此，我們很多人都把它看成今年最棒的一堂課。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "virtual",
              "options": [
                "virtually",
                "handwritten",
                "virtual",
                "sleepy"
              ],
              "answer": "virtual",
              "why": "在電腦上（on the computer）進行的是「虛擬的」導覽 a virtual tour。virtually 是副詞，不能修飾名詞 tour；handwritten（手寫的）、sleepy（想睡的）都不能形容 tour。"
            },
            {
              "no": 2,
              "target": "version",
              "options": [
                "creator",
                "flavor",
                "signature",
                "version"
              ],
              "answer": "version",
              "why": "後面補充說明「一百年前的樣子」，所以是小鎮較舊的「版本」version。creator（創造者）是人，signature（簽名）、flavor（口味）都不能用 the way it looked 來說明。"
            },
            {
              "no": 3,
              "target": "be divided into...",
              "options": [
                "run out of",
                "divided into",
                "divided from",
                "dividing into"
              ],
              "answer": "divided into",
              "why": "冒號後列出三個部分，「被分成」是 be divided into。divided from 是「與……分開」；dividing into 不是被動；run out of（用完）語意不通。"
            },
            {
              "no": 4,
              "target": "view",
              "options": [
                "creator",
                "version",
                "figure",
                "view"
              ],
              "answer": "view",
              "why": "從寺廟頂端往外看到稻田和木屋，是「景色」view，have a wonderful view of...。version（版本）、figure（數字；人物）、creator（創造者）都不合。"
            },
            {
              "no": 5,
              "target": "figure",
              "options": [
                "street",
                "version",
                "figure",
                "creator"
              ],
              "answer": "figure",
              "why": "前面說螢幕出現 Numbers，冒號後又是 800，所以是「數字」figure。creator（創造者）、version（版本）、street（街道）都不是數字。"
            },
            {
              "no": 6,
              "target": "sign",
              "options": [
                "sight",
                "figure",
                "sign",
                "view"
              ],
              "answer": "sign",
              "why": "烏雲是下雨的「跡象」，a sign of rain。sight（看見；景象）最容易看錯，但烏雲不是「雨的景象」；view（景色）、figure（數字）也不合。"
            },
            {
              "no": 7,
              "target": "run out",
              "options": [
                "ran out of",
                "was run out",
                "ran into",
                "ran out"
              ],
              "answer": "ran out",
              "why": "時間「用完」是 time runs out，主詞是時間，過去式 ran out。ran out of 後面要接用完的東西；ran into（撞上；巧遇）要接受詞；run out 在這裡是不及物用法，不用被動。"
            },
            {
              "no": 8,
              "target": "view",
              "options": [
                "view",
                "sign",
                "divide",
                "inspire"
              ],
              "answer": "view",
              "why": "view A as B 是「把 A 看成 B」。sign（簽名）、divide（分開）、inspire（啟發）都不能用「it as the best lesson」表示看法。"
            }
          ]
        },
        {
          "id": "2027-01-01-p3",
          "title": "The Paper Cup Wall",
          "text": "When Mia opened her café, she was a {1} stranger in the area; almost no one knew her name. She needed a {2} way to bring people in, something no other shop had ever tried. Her brother Tom, a {3} boy who can solve almost any problem, soon had an idea. He asked each customer to draw a face on a paper cup and {4} at the bottom with a pen. Then he hung the cups on the wall. Soon, students came every day to look for their friends' cups, and Tom became a well-known {5} in the neighborhood.",
          "sentences": [
            {
              "en": "When Mia opened her café, she was a virtual stranger in the area; almost no one knew her name.",
              "zh": "米亞的咖啡館剛開幕時，她在這一帶幾乎是個陌生人，差不多沒有人知道她的名字。"
            },
            {
              "en": "She needed a creative way to bring people in, something no other shop had ever tried.",
              "zh": "她需要一個有創造力的方法來吸引客人，一個其他店家從沒試過的方法。"
            },
            {
              "en": "Her brother Tom, a clever boy who can solve almost any problem, soon had an idea.",
              "zh": "她的弟弟湯姆是個幾乎什麼問題都能解決的聰明男孩，他很快就想到了一個點子。"
            },
            {
              "en": "He asked each customer to draw a face on a paper cup and sign at the bottom with a pen.",
              "zh": "他請每位客人在紙杯上畫一張臉，並用筆在底部簽名。"
            },
            {
              "en": "Then he hung the cups on the wall.",
              "zh": "接著他把杯子掛在牆上。"
            },
            {
              "en": "Soon, students came every day to look for their friends' cups, and Tom became a well-known figure in the neighborhood.",
              "zh": "很快地，學生們每天都來找朋友的杯子，而湯姆也成了這一帶的知名人物。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "virtual",
              "options": [
                "virtual",
                "crowded",
                "virtually",
                "divided"
              ],
              "answer": "virtual",
              "why": "分號後說「幾乎沒有人知道她的名字」，virtual 在此是「幾乎的」，a virtual stranger 是「幾乎是陌生人」。virtually 是副詞，不能修飾名詞；divided（分開的）、crowded（擁擠的）不能形容 stranger。"
            },
            {
              "no": 2,
              "target": "creative",
              "options": [
                "familiar",
                "creative",
                "creator",
                "creatively"
              ],
              "answer": "creative",
              "why": "其他店家從沒試過，所以是「有創造力的」方法 creative。familiar（熟悉的）與「從沒試過」矛盾；creator 是名詞、creatively 是副詞，都不能這樣修飾 way。"
            },
            {
              "no": 3,
              "target": "clever",
              "options": [
                "foolish",
                "clever",
                "cleverness",
                "cleverly"
              ],
              "answer": "clever",
              "why": "幾乎什麼問題都能解決，是「聰明的」男孩 clever。foolish（愚笨的）與文意相反；cleverly 是副詞、cleverness 是名詞，都不能修飾 boy。"
            },
            {
              "no": 4,
              "target": "sign",
              "options": [
                "divide",
                "sing",
                "view",
                "sign"
              ],
              "answer": "sign",
              "why": "用筆（with a pen）在杯底「簽名」，sign 當 vi.。sing（唱）拼字相近但不合；view（觀看）、divide（分開）都不是用筆在杯底做的事。"
            },
            {
              "no": 5,
              "target": "figure",
              "options": [
                "figure",
                "view",
                "version",
                "surroundings"
              ],
              "answer": "figure",
              "why": "湯姆是人，「知名人物」是 a well-known figure。version（版本）、view（景色）、surroundings（環境）都不能指人。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-04",
      "label": "1/4",
      "words": [
        {
          "en": "spirit",
          "kk": "ˋspɪrɪt",
          "pos": "n.",
          "zh": "精神（不可數）；鬼魂（可數）；情緒，心情（恆用複數）"
        },
        {
          "en": "constantly",
          "kk": "ˋkɑnstəntlɪ",
          "pos": "adv.",
          "zh": "經常地"
        },
        {
          "en": "frightening",
          "kk": "ˋfraɪtnɪŋ",
          "pos": "a.",
          "zh": "嚇人的，可怕的"
        },
        {
          "en": "explore",
          "kk": "ɪkˋsplor",
          "pos": "vt.",
          "zh": "探尋，探索；尋找"
        },
        {
          "en": "fantasy",
          "kk": "ˋfæntəsɪ",
          "pos": "n.",
          "zh": "幻想；奇幻（小說/文學）",
          "extra": true
        },
        {
          "en": "afterlife",
          "kk": "ˋæftɚ͵laɪf",
          "pos": "n.",
          "zh": "來生",
          "extra": true
        },
        {
          "en": "inspiration",
          "kk": "͵ɪnspəˋreʃən",
          "pos": "n.",
          "zh": "靈感；鼓舞人心的人（或事物）",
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
          "en": "witch",
          "kk": "wɪtʃ",
          "pos": "n.",
          "zh": "女巫",
          "extra": true
        },
        {
          "en": "insecurity",
          "kk": "͵ɪnsɪˋkjʊrətɪ",
          "pos": "n.",
          "zh": "不安感",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "long to V",
          "zh": "渴望做……",
          "example": "I long to have a chance to talk to Mandy.",
          "exampleZh": "我渴望有機會跟曼蒂說話。"
        },
        {
          "en": "even worse, S + V",
          "zh": "更糟的是，⋯⋯",
          "example": "Frank missed the train, and even worse, it was the last one of the evening.",
          "exampleZh": "法蘭克錯過了火車，更糟的是，那是晚上的末班車。"
        },
        {
          "en": "keep sth a secret",
          "zh": "將某事保密",
          "example": "Jason promised to keep the news a secret.",
          "exampleZh": "傑森答應會將這個消息保密。"
        },
        {
          "en": "have no choice but to V",
          "zh": "除了做……之外別無選擇",
          "example": "You have no choice but to apologize to the public.",
          "exampleZh": "你除了向大眾道歉之外別無選擇。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-04-p1",
          "title": "The Boy in the Old House",
          "text": "Nora is the main character of a popular {1} novel. She lives with a {2} who flies on a broom and turns people into frogs. One night, Nora meets the {3} of a boy who died a hundred years ago. His pale face looks so {4} that she wants to run away. {5}, the front door is locked. Nora {6} listen to his story. The boy tells her about the {7}, a quiet world where people go when their lives on earth end. Before the sun comes up, he asks her to {8}, and she never tells anyone about that night.",
          "sentences": [
            {
              "en": "Nora is the main character of a popular fantasy novel.",
              "zh": "諾拉是一本暢銷奇幻小說的主角。"
            },
            {
              "en": "She lives with a witch who flies on a broom and turns people into frogs.",
              "zh": "她和一個會騎掃帚飛行、把人變成青蛙的女巫住在一起。"
            },
            {
              "en": "One night, Nora meets the spirit of a boy who died a hundred years ago.",
              "zh": "一天晚上，諾拉遇見了一個一百年前死去的男孩的鬼魂。"
            },
            {
              "en": "His pale face looks so frightening that she wants to run away.",
              "zh": "他蒼白的臉看起來好可怕，讓她想要逃跑。"
            },
            {
              "en": "Even worse, the front door is locked.",
              "zh": "更糟的是，前門鎖住了。"
            },
            {
              "en": "Nora has no choice but to listen to his story.",
              "zh": "諾拉除了聽他的故事之外別無選擇。"
            },
            {
              "en": "The boy tells her about the afterlife, a quiet world where people go when their lives on earth end.",
              "zh": "男孩告訴她關於來生的事，那是人們在世上的生命結束後前往的寧靜世界。"
            },
            {
              "en": "Before the sun comes up, he asks her to keep their meeting a secret, and she never tells anyone about that night.",
              "zh": "太陽升起前，他請她將他們的相遇保密，而她從未向任何人提起那一夜。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "fantasy",
              "options": [
                "insecurity",
                "fantasy",
                "weather",
                "grammar"
              ],
              "answer": "fantasy",
              "why": "後面有騎掃帚的角色、把人變成青蛙，是「奇幻」小說 a fantasy novel。insecurity（不安感）、grammar（文法）、weather（天氣）都不是這種小說的類型。"
            },
            {
              "no": 2,
              "target": "witch",
              "options": [
                "switch",
                "which",
                "watch",
                "witch"
              ],
              "answer": "witch",
              "why": "騎掃帚飛行、把人變成青蛙的是「女巫」witch。which（哪一個）發音相同最容易混淆，但不是名詞；watch（手錶）、switch（開關）都不會騎掃帚。"
            },
            {
              "no": 3,
              "target": "spirit",
              "options": [
                "insecurity",
                "spirit",
                "fantasy",
                "spiritual"
              ],
              "answer": "spirit",
              "why": "一百年前就死去的男孩，諾拉遇見的是他的「鬼魂」spirit（可數）。spiritual 是形容詞；insecurity（不安感）、fantasy（幻想）都不是能遇見的對象。"
            },
            {
              "no": 4,
              "target": "frightening",
              "options": [
                "frighteningly",
                "frightening",
                "frighten",
                "relaxing"
              ],
              "answer": "frightening",
              "why": "讓她想逃跑，所以臉看起來很「可怕」frightening，looks 後接形容詞。relaxing（令人放鬆的）與想逃跑矛盾；frighten 是動詞、frighteningly 是副詞。"
            },
            {
              "no": 5,
              "target": "even worse, S + V",
              "options": [
                "Even if",
                "Even better",
                "Even though",
                "Even worse"
              ],
              "answer": "Even worse",
              "why": "想逃跑，門卻鎖住了，情況「更糟」，用 Even worse 加逗號再接句子。Even better（更棒的是）語意相反；Even though、Even if 是連接詞，後面直接接子句，不能單獨加逗號。"
            },
            {
              "no": 6,
              "target": "have no choice but to V",
              "options": [
                "has no choice but to",
                "has no choice but for",
                "have no choice but to",
                "has no choice to"
              ],
              "answer": "has no choice but to",
              "why": "門鎖住了，她「別無選擇，只能」聽，have no choice but to＋原形動詞；主詞 Nora 是單數，用 has。but for、少了 but 都不是這個句型；have 與主詞不一致。"
            },
            {
              "no": 7,
              "target": "afterlife",
              "options": [
                "afterlife",
                "afternoon",
                "insecurity",
                "inspiration"
              ],
              "answer": "afterlife",
              "why": "逗號後解釋：人在世上的生命結束後去的世界，就是「來生」afterlife。afternoon（下午）只是拼字相近；insecurity（不安感）、inspiration（靈感）都不是一個世界。"
            },
            {
              "no": 8,
              "target": "keep sth a secret",
              "options": [
                "keep their meeting secretly",
                "keep a secret their meeting",
                "keep their meeting for a secret",
                "keep their meeting a secret"
              ],
              "answer": "keep their meeting a secret",
              "why": "她從未告訴任何人，所以是「將他們的相遇保密」，keep＋事物＋a secret。keep a secret their meeting 字序錯；secretly 是副詞，不能當補語；中間不加 for。"
            }
          ]
        },
        {
          "id": "2027-01-04-p2",
          "title": "The Young Writer",
          "text": "Ben has always {1} become a writer. He loves to {2} old towns and talk to the people there, because he never knows what he will discover. Most of the {3} for his stories comes from these trips. It was his grandmother who {4} him to start writing when he was ten. However, Ben {5} asks himself, \"Am I good enough?\" This feeling of {6} makes him erase almost everything he writes. Last month, a teacher praised his work in class, and Ben was in high {7} all day. Now he writes with a fighting {8} and never gives up after a bad day.",
          "sentences": [
            {
              "en": "Ben has always longed to become a writer.",
              "zh": "班一直渴望成為作家。"
            },
            {
              "en": "He loves to explore old towns and talk to the people there, because he never knows what he will discover.",
              "zh": "他喜歡探索古鎮並和當地人聊天，因為他永遠不知道會發現什麼。"
            },
            {
              "en": "Most of the inspiration for his stories comes from these trips.",
              "zh": "他故事的靈感大多來自這些旅行。"
            },
            {
              "en": "It was his grandmother who inspired him to start writing when he was ten.",
              "zh": "在他十歲時，是奶奶啟發他開始寫作的。"
            },
            {
              "en": "However, Ben constantly asks himself, \"Am I good enough?\"",
              "zh": "然而，班經常問自己：「我夠好嗎？」"
            },
            {
              "en": "This feeling of insecurity makes him erase almost everything he writes.",
              "zh": "這種不安感讓他幾乎把寫的東西全都擦掉。"
            },
            {
              "en": "Last month, a teacher praised his work in class, and Ben was in high spirits all day.",
              "zh": "上個月，一位老師在課堂上稱讚他的作品，班整天都心情很好。"
            },
            {
              "en": "Now he writes with a fighting spirit and never gives up after a bad day.",
              "zh": "現在他帶著奮戰的精神寫作，即使某天寫得不順也從不放棄。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "long to V",
              "options": [
                "longed for",
                "longed to",
                "belonged to",
                "long to"
              ],
              "answer": "longed to",
              "why": "long to V「渴望做……」，has 後接過去分詞 longed，再接 to become。longed for 後面要接名詞；belonged to 是「屬於」；long to 沒有變成過去分詞。"
            },
            {
              "no": 2,
              "target": "explore",
              "options": [
                "frighten",
                "explode",
                "inspire",
                "explore"
              ],
              "answer": "explore",
              "why": "不知道會發現什麼，所以是「探索」古鎮 explore。explode（爆炸）拼字相近但不合；inspire（啟發）、frighten（使害怕）的對象是人，不是古鎮。"
            },
            {
              "no": 3,
              "target": "inspiration",
              "options": [
                "inspiration",
                "inspire",
                "insecurity",
                "inspired"
              ],
              "answer": "inspiration",
              "why": "故事的「靈感」來自旅行，the 後面要名詞 inspiration。insecurity（不安感）不能說是「給故事的」；inspire、inspired 不是名詞。"
            },
            {
              "no": 4,
              "target": "inspire",
              "options": [
                "explored",
                "inspiring",
                "inspired",
                "inspiration"
              ],
              "answer": "inspired",
              "why": "inspire sb to V 是「啟發某人去做……」，過去式 inspired。inspiring 不能單獨當主要動詞；inspiration 是名詞；explored（探索）沒有 sb to V 的用法。"
            },
            {
              "no": 5,
              "target": "constantly",
              "options": [
                "constant",
                "rarely",
                "constantly",
                "constancy"
              ],
              "answer": "constantly",
              "why": "他有不安感、幾乎把寫的都擦掉，可見「經常地」這樣問自己，修飾動詞 asks 用副詞 constantly。rarely（很少）與後文矛盾；constant 是形容詞、constancy 是名詞。"
            },
            {
              "no": 6,
              "target": "insecurity",
              "options": [
                "security",
                "insecure",
                "insecurity",
                "afterlife"
              ],
              "answer": "insecurity",
              "why": "一直懷疑自己夠不夠好，是「不安感」insecurity，of 後接名詞。security（安全感）意思相反；insecure 是形容詞；afterlife（來生）不是一種感覺。"
            },
            {
              "no": 7,
              "target": "spirit",
              "options": [
                "spirit",
                "fantasies",
                "spirits",
                "spiritual"
              ],
              "answer": "spirits",
              "why": "被老師稱讚，所以整天「心情很好」，in high spirits，表示心情時恆用複數。spirit 少了 s；spiritual 是形容詞；沒有 in high fantasies 的說法。"
            },
            {
              "no": 8,
              "target": "spirit",
              "options": [
                "spirit",
                "afterlife",
                "spiritual",
                "choice"
              ],
              "answer": "spirit",
              "why": "從不放棄，是奮戰的「精神」a fighting spirit。spiritual 是形容詞，後面沒有名詞可修飾；afterlife（來生）、choice（選擇）與 fighting 搭配不通。"
            }
          ]
        },
        {
          "id": "2027-01-04-p3",
          "title": "Music at Her Fingertips",
          "text": "Ms. Lin lost her sight when she was twelve, but today she teaches music at our school. She is an {1} to all of us because she never lets problems stop her. She once told us that becoming a teacher was only a {2} in her childhood, a dream that seemed too far away to come true. Still, she worked hard and {3} new ways to read music with her fingers. Now, every fall, many students {4} join her class, but there are never enough seats.",
          "sentences": [
            {
              "en": "Ms. Lin lost her sight when she was twelve, but today she teaches music at our school.",
              "zh": "林老師十二歲時失明，但如今她在我們學校教音樂。"
            },
            {
              "en": "She is an inspiration to all of us because she never lets problems stop her.",
              "zh": "她對我們所有人來說是鼓舞人心的人，因為她從不讓困難阻擋自己。"
            },
            {
              "en": "She once told us that becoming a teacher was only a fantasy in her childhood, a dream that seemed too far away to come true.",
              "zh": "她曾告訴我們，當老師在她小時候只是個幻想，一個似乎遙遠得無法成真的夢。"
            },
            {
              "en": "Still, she worked hard and explored new ways to read music with her fingers.",
              "zh": "儘管如此，她還是很努力，並尋找用手指讀樂譜的新方法。"
            },
            {
              "en": "Now, every fall, many students long to join her class, but there are never enough seats.",
              "zh": "現在每年秋天都有許多學生渴望加入她的課，但座位總是不夠。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "inspiration",
              "options": [
                "inspire",
                "inspiring",
                "insecurity",
                "inspiration"
              ],
              "answer": "inspiration",
              "why": "她從不被困難阻擋，是「鼓舞人心的人」an inspiration to sb。inspiring 是形容詞，前面有 an 時後面還需要名詞；inspire 是動詞；insecurity（不安感）與文意相反。"
            },
            {
              "no": 2,
              "target": "fantasy",
              "options": [
                "fantasy",
                "fantastic",
                "witch",
                "spirit"
              ],
              "answer": "fantasy",
              "why": "逗號後說明是「似乎無法成真的夢」，所以是「幻想」fantasy。fantastic 是形容詞，a 後面缺名詞；witch（女巫）、spirit（鬼魂；精神）都不能說明「當老師」這件事。"
            },
            {
              "no": 3,
              "target": "explore",
              "options": [
                "explored",
                "frightened",
                "belonged",
                "exploded"
              ],
              "answer": "explored",
              "why": "explore 在此是「尋找」新方法，explore new ways to V。exploded（爆炸）拼字相近但不合；frightened（使害怕）的對象要是人或動物；belonged（屬於）是不及物動詞，不能直接接受詞。"
            },
            {
              "no": 4,
              "target": "long to V",
              "options": [
                "long to",
                "belong to",
                "long for",
                "are long to"
              ],
              "answer": "long to",
              "why": "座位總是不夠，可見很多學生「渴望」加入，long to＋原形動詞 join。long for 後面接名詞；belong to 是「屬於」；long 當「渴望」時是動詞，不加 are。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-05",
      "label": "1/5",
      "words": [
        {
          "en": "oral",
          "kk": "ˋorəl",
          "pos": "a.",
          "zh": "口語的"
        },
        {
          "en": "threaten",
          "kk": "ˋθrɛtn",
          "pos": "vt.",
          "zh": "威脅，危及；有……的前兆"
        },
        {
          "en": "guidance",
          "kk": "ˋgaɪdns",
          "pos": "n.",
          "zh": "指導（不可數）"
        },
        {
          "en": "greedy",
          "kk": "ˋgridɪ",
          "pos": "a.",
          "zh": "貪心的，貪吃的"
        },
        {
          "en": "nickname",
          "kk": "ˋnɪk͵nem",
          "pos": "vt. / n.",
          "zh": "vt. 給⋯⋯取綽號；n. 綽號"
        },
        {
          "en": "appealing",
          "kk": "əˋpilɪŋ",
          "pos": "a.",
          "zh": "吸引人的"
        },
        {
          "en": "grammar",
          "kk": "ˋgræmɚ",
          "pos": "n.",
          "zh": "文法（不可數）",
          "extra": true
        },
        {
          "en": "contrast",
          "kk": "ˋkɑn͵træst",
          "pos": "n. / vt.",
          "zh": "n. 對比，差異；vt. 對比",
          "extra": true
        },
        {
          "en": "sharply",
          "kk": "ˈʃɑrpli",
          "pos": "adv.",
          "zh": "明顯地，清楚地",
          "extra": true
        },
        {
          "en": "mysterious",
          "kk": "mɪsˋtɪrɪəs",
          "pos": "a.",
          "zh": "神祕的",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "date back (all the way) to + 時間∕時期",
          "zh": "追溯至⋯⋯（時間）",
          "example": "My mother's antique table dates back to the early 1800s.",
          "exampleZh": "我老媽的古董桌可追溯至十九世紀初。",
          "example2": "According to scientists, these fossils date back to 2000 BCE.",
          "example2Zh": "根據科學家的說法，這些化石可追溯至公元前兩千年。"
        },
        {
          "en": "draw on",
          "zh": "利用／運用⋯⋯",
          "example": "The character draws on several figures from old stories.",
          "exampleZh": "這個角色取材於古老故事中的幾個人物。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-05-p1",
          "title": "The King and the Stranger",
          "text": "My grandmother knows many old tales that were never written down; they were passed on through {1} storytelling. Some of them {2} the 1600s. My favorite is about a {3} king who wanted all the gold in the world. One day, a {4} man with a covered face came to the palace, and no one knew who he was. He {5} to turn the king into stone if he did not help the poor. The king was so scared that he gave away his gold, and the people {6} him \"King Open Hands.\" Now I am writing a play that {7} this tale, and I am doing it with my grandmother's {8}.",
          "sentences": [
            {
              "en": "My grandmother knows many old tales that were never written down; they were passed on through oral storytelling.",
              "zh": "我奶奶知道許多從未被寫下來的古老故事；它們是透過口語說故事的方式流傳下來的。"
            },
            {
              "en": "Some of them date back to the 1600s.",
              "zh": "其中有些可追溯至十七世紀。"
            },
            {
              "en": "My favorite is about a greedy king who wanted all the gold in the world.",
              "zh": "我最喜歡的是關於一個貪心國王的故事，他想要全世界的黃金。"
            },
            {
              "en": "One day, a mysterious man with a covered face came to the palace, and no one knew who he was.",
              "zh": "有一天，一個蒙著臉的神祕男子來到皇宮，沒有人知道他是誰。"
            },
            {
              "en": "He threatened to turn the king into stone if he did not help the poor.",
              "zh": "他威脅國王，如果不幫助窮人，就要把他變成石頭。"
            },
            {
              "en": "The king was so scared that he gave away his gold, and the people nicknamed him \"King Open Hands.\"",
              "zh": "國王嚇得把黃金都送了出去，人民就給他取了「張手國王」這個綽號。"
            },
            {
              "en": "Now I am writing a play that draws on this tale, and I am doing it with my grandmother's guidance.",
              "zh": "現在我正在寫一齣取材自這個故事的劇本，而且是在奶奶的指導下進行的。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "oral",
              "options": [
                "greedy",
                "written",
                "oral",
                "orally"
              ],
              "answer": "oral",
              "why": "故事從未被寫下來，所以是「口語的」oral storytelling。written（書面的）與 never written down 矛盾；orally 是副詞，不能修飾名詞；greedy（貪心的）不合文意。"
            },
            {
              "no": 2,
              "target": "date back (all the way) to + 時間∕時期",
              "options": [
                "dating back to",
                "date back on",
                "date back to",
                "dates back to"
              ],
              "answer": "date back to",
              "why": "「追溯至」某個時期是 date back to，主詞 Some of them 指複數的故事，用 date。dates 是單數動詞；介詞 on 錯；dating 不能當主要動詞。"
            },
            {
              "no": 3,
              "target": "greedy",
              "options": [
                "generous",
                "greedily",
                "greedy",
                "greed"
              ],
              "answer": "greedy",
              "why": "想要全世界的黃金，是「貪心的」國王 greedy。generous（慷慨的）與文意相反；greed 是名詞、greedily 是副詞，都不能這樣修飾 king。"
            },
            {
              "no": 4,
              "target": "mysterious",
              "options": [
                "mysterious",
                "mysteriously",
                "familiar",
                "sharply"
              ],
              "answer": "mysterious",
              "why": "蒙著臉、沒人知道他是誰，是「神祕的」mysterious。familiar（熟悉的）與沒人認識矛盾；mysteriously、sharply 是副詞，不能修飾名詞 man。"
            },
            {
              "no": 5,
              "target": "threaten",
              "options": [
                "threat",
                "threatening",
                "nicknamed",
                "threatened"
              ],
              "answer": "threatened",
              "why": "threaten to V 是「威脅要做……」，國王後來很害怕也是線索。threatening 不能單獨當主要動詞；threat 是名詞；nicknamed（取綽號）不接 to V。"
            },
            {
              "no": 6,
              "target": "nickname",
              "options": [
                "nicknamed",
                "threatened",
                "nickname",
                "contrasted"
              ],
              "answer": "nicknamed",
              "why": "nickname A B 是「給 A 取綽號叫 B」，與 gave 並列用過去式。threatened（威脅）、contrasted（對比）後面不能這樣接一個稱號；nickname 時態錯。"
            },
            {
              "no": 7,
              "target": "draw on",
              "options": [
                "drawing on",
                "draws on",
                "draw on",
                "draws off"
              ],
              "answer": "draws on",
              "why": "劇本「運用」這個故事當題材是 draw on，that 代替單數的 a play，用 draws on。draw on 少了 s；drawing on 不能當主要動詞；draws off 是「抽掉」。"
            },
            {
              "no": 8,
              "target": "guidance",
              "options": [
                "guidance",
                "guidances",
                "guided",
                "greed"
              ],
              "answer": "guidance",
              "why": "有奶奶協助寫劇本，是在她的「指導」下 with her guidance。guidance 不可數，不能加 s；guided 不是名詞；greed（貪心）不合文意。"
            }
          ]
        },
        {
          "id": "2027-01-05-p2",
          "title": "Two Ways to Learn English",
          "text": "Kevin and Amy are twins, but there is a clear {1} between the ways they learn English. Kevin loves rules, so he spends hours studying {2}, such as verb tenses and word order. Amy finds songs and movies more {3}, so she learns from them every night. Their scores on written tests differ {4}: Kevin gets 95, while Amy gets only 60. But Amy speaks English so often that her classmates gave her the {5} \"Radio.\" In class, their teacher likes to {6} the two methods to show how they are different. She worries, however, that too much screen time may {7} Amy's eyesight.",
          "sentences": [
            {
              "en": "Kevin and Amy are twins, but there is a clear contrast between the ways they learn English.",
              "zh": "凱文和艾咪是雙胞胎，但他們學英文的方式有明顯的差異。"
            },
            {
              "en": "Kevin loves rules, so he spends hours studying grammar, such as verb tenses and word order.",
              "zh": "凱文喜歡規則，所以他花好幾個小時讀文法，例如動詞時態和字詞順序。"
            },
            {
              "en": "Amy finds songs and movies more appealing, so she learns from them every night.",
              "zh": "艾咪覺得歌曲和電影比較吸引人，所以她每晚都從中學習。"
            },
            {
              "en": "Their scores on written tests differ sharply: Kevin gets 95, while Amy gets only 60.",
              "zh": "他們的筆試成績明顯不同：凱文考 95 分，艾咪卻只有 60 分。"
            },
            {
              "en": "But Amy speaks English so often that her classmates gave her the nickname \"Radio.\"",
              "zh": "但艾咪太常說英文了，同學們給她取了「收音機」這個綽號。"
            },
            {
              "en": "In class, their teacher likes to contrast the two methods to show how they are different.",
              "zh": "課堂上，老師喜歡對比這兩種方法，來說明它們有何不同。"
            },
            {
              "en": "She worries, however, that too much screen time may threaten Amy's eyesight.",
              "zh": "不過她擔心，看太久螢幕可能會危及艾咪的視力。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "contrast",
              "options": [
                "contrast",
                "contrasting",
                "contact",
                "guidance"
              ],
              "answer": "contrast",
              "why": "兩人的學習方式不同，是明顯的「差異」a contrast between...。contact（聯絡）拼字相近但不合；contrasting 不是名詞；guidance（指導）不合文意，也不可數。"
            },
            {
              "no": 2,
              "target": "grammar",
              "options": [
                "costumes",
                "weather",
                "gravity",
                "grammar"
              ],
              "answer": "grammar",
              "why": "動詞時態、字詞順序都屬於「文法」grammar。gravity（重力）拼字開頭相近但不合；weather（天氣）、costumes（戲服）都與語言規則無關。"
            },
            {
              "no": 3,
              "target": "appealing",
              "options": [
                "appeal",
                "boring",
                "appealed",
                "appealing"
              ],
              "answer": "appealing",
              "why": "她每晚都看，可見覺得歌曲和電影「吸引人」，find sth＋形容詞 appealing。boring（無聊的）與文意相反；more 後面要形容詞，appeal、appealed 都不對。"
            },
            {
              "no": 4,
              "target": "sharply",
              "options": [
                "slightly",
                "sharply",
                "sharpen",
                "sharp"
              ],
              "answer": "sharply",
              "why": "95 分和 60 分差很多，是「明顯地」不同 differ sharply。slightly（稍微地）與分數差距矛盾；sharp 是形容詞、sharpen 是動詞，都不能修飾 differ。"
            },
            {
              "no": 5,
              "target": "nickname",
              "options": [
                "guidance",
                "grammar",
                "nicknamed",
                "nickname"
              ],
              "answer": "nickname",
              "why": "\"Radio\" 是同學給她取的「綽號」nickname，the 後接名詞。nicknamed 是動詞過去式；guidance（指導）、grammar（文法）都不是稱呼。"
            },
            {
              "no": 6,
              "target": "contrast",
              "options": [
                "contrasts",
                "threaten",
                "nickname",
                "contrast"
              ],
              "answer": "contrast",
              "why": "為了說明兩種方法的不同，老師把它們拿來「對比」，to 後接原形 contrast。contrasts 不是原形；threaten（威脅）、nickname（取綽號）都不能說明差異。"
            },
            {
              "no": 7,
              "target": "threaten",
              "options": [
                "nickname",
                "contrast",
                "improve",
                "threaten"
              ],
              "answer": "threaten",
              "why": "老師擔心看太久螢幕會「危及」視力 threaten。improve（改善）就不必擔心了；nickname（取綽號）、contrast（對比）的受詞不會是視力。"
            }
          ]
        },
        {
          "id": "2027-01-05-p3",
          "title": "Inside the Sea Cave",
          "text": "Last summer, my cousin and I joined a tour of an old cave near the sea. The paintings on its walls {1} 3000 BCE. No one knows who made them or why, so the place still feels {2}. Our leader gave us {3} on where to walk, because the floor was wet. When we came out, we saw heavy black clouds that {4} a storm, so we ran back to the bus right away. On the way home, we made up our own stories about the painters.",
          "sentences": [
            {
              "en": "Last summer, my cousin and I joined a tour of an old cave near the sea.",
              "zh": "去年夏天，我和表弟參加了海邊一座古老洞穴的導覽。"
            },
            {
              "en": "The paintings on its walls date back to 3000 BCE.",
              "zh": "洞壁上的畫可追溯至公元前三千年。"
            },
            {
              "en": "No one knows who made them or why, so the place still feels mysterious.",
              "zh": "沒有人知道是誰畫的、為什麼畫，所以這個地方至今仍讓人覺得很神祕。"
            },
            {
              "en": "Our leader gave us guidance on where to walk, because the floor was wet.",
              "zh": "因為地面濕滑，領隊指導我們該走哪裡。"
            },
            {
              "en": "When we came out, we saw heavy black clouds that threatened a storm, so we ran back to the bus right away.",
              "zh": "我們出來時，看到有暴風雨前兆的厚重烏雲，所以立刻跑回巴士上。"
            },
            {
              "en": "On the way home, we made up our own stories about the painters.",
              "zh": "回家的路上，我們自己編了關於那些畫家的故事。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "date back (all the way) to + 時間∕時期",
              "options": [
                "date back at",
                "date back",
                "dating back to",
                "date back to"
              ],
              "answer": "date back to",
              "why": "「追溯至」某個時間是 date back to。date back 少了 to，不能直接接 3000 BCE；介詞 at 錯；dating 不能當主要動詞。"
            },
            {
              "no": 2,
              "target": "mysterious",
              "options": [
                "mysterious",
                "greedy",
                "mystery",
                "mysteriously"
              ],
              "answer": "mysterious",
              "why": "沒人知道是誰畫的、為什麼畫，所以讓人覺得「神祕」，feels 後接形容詞 mysterious。mysteriously 是副詞、mystery 是名詞；greedy（貪心的）不能形容地方。"
            },
            {
              "no": 3,
              "target": "guidance",
              "options": [
                "guidance",
                "guided",
                "contrast",
                "grammar"
              ],
              "answer": "guidance",
              "why": "告訴大家該走哪裡，是給予「指導」guidance on...，不可數，前面不加 a。guided 不是名詞；grammar（文法）、contrast（對比）與走路安全無關。"
            },
            {
              "no": 4,
              "target": "threaten",
              "options": [
                "prevented",
                "nicknamed",
                "threatened",
                "contrasted"
              ],
              "answer": "threatened",
              "why": "烏雲是暴風雨的前兆，threaten 在此是「有……的前兆」。prevented（阻止）的話就不必趕快跑回車上；nicknamed（取綽號）、contrasted（對比）都不合。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-06",
      "label": "1/6",
      "words": [
        {
          "en": "wind",
          "kk": "waɪnd",
          "pos": "vi. / vt.",
          "zh": "vi. （道路、河流）蜿蜒；vt. 上發條（= wind up）；纏繞"
        },
        {
          "en": "originally",
          "kk": "əˋrɪdʒənlɪ",
          "pos": "adv.",
          "zh": "原本；最初地（起先）"
        },
        {
          "en": "performance",
          "kk": "pɚˋfɔrməns",
          "pos": "n.",
          "zh": "表演；（工作）表現；性能；業績"
        },
        {
          "en": "resort",
          "kk": "rɪˋzɔrt",
          "pos": "n. / vi.",
          "zh": "n. 渡假區，渡假勝地；vi. 訴諸，求助（與介詞 to 並用）",
          "extra": true
        },
        {
          "en": "attraction",
          "kk": "əˋtrækʃən",
          "pos": "n.",
          "zh": "有吸引力的事物；愛慕；誘惑；吸引人的事物；景點",
          "extra": true
        },
        {
          "en": "marathon",
          "kk": "ˋmærə͵θɑn",
          "pos": "n.",
          "zh": "馬拉松（比賽）",
          "extra": true
        },
        {
          "en": "entertainment",
          "kk": "͵ɛntɚˋtenmənt",
          "pos": "n.",
          "zh": "娛樂，樂趣（不可數）；娛樂節目（可數）",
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
          "en": "head to",
          "zh": "前往⋯⋯",
          "example": "Edward headed to the airport early in the morning.",
          "exampleZh": "愛德華一大早就前往機場。"
        },
        {
          "en": "cheer on... / cheer... on",
          "zh": "為⋯⋯加油",
          "example": "Lily cheered on her favorite baseball team from the stands.",
          "exampleZh": "莉莉從看臺為她最愛的棒球隊加油。"
        },
        {
          "en": "sign up for...",
          "zh": "註冊……，報名……",
          "example": "I'm going to sign up for a course on English literature this semester.",
          "exampleZh": "這學期我準備選修一門英國文學課程。",
          "example2": "I'm planning to sign up for that course this semester.",
          "example2Zh": "我這學期計劃要修那門課。"
        },
        {
          "en": "dress up in...",
          "zh": "穿上⋯⋯盛裝打扮",
          "example": "Cosplay is dressing up in costumes to mimic the characters from anime and manga.",
          "exampleZh": "角色扮演是穿上特別的服裝模仿動漫角色。"
        },
        {
          "en": "set a record",
          "zh": "創下紀錄",
          "example": "Not only did Kirk win the race, but he also set a new record.",
          "exampleZh": "柯克不僅贏了比賽，也創下了新紀錄。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-06-p1",
          "title": "Running in a Red Cape",
          "text": "Every spring, our town holds a {1}, and runners must finish all 42 kilometers. This year, my sister {2} the race two months early. What makes it special is that many runners {3} funny clothes, such as banana suits. My sister wore a superhero {4} with a long red cape. The road {5} through the hills beside the river, so the race is never easy. On the big day, we {6} the starting line at five in the morning. We stood by the road to {7}, shouting her name again and again. In the end, she {8}; no woman had ever finished this race faster.",
          "sentences": [
            {
              "en": "Every spring, our town holds a marathon, and runners must finish all 42 kilometers.",
              "zh": "每年春天，我們鎮上都會舉辦一場馬拉松，跑者必須跑完全程 42 公里。"
            },
            {
              "en": "This year, my sister signed up for the race two months early.",
              "zh": "今年，我姊姊提早兩個月就報名了這場比賽。"
            },
            {
              "en": "What makes it special is that many runners dress up in funny clothes, such as banana suits.",
              "zh": "它特別的地方在於許多跑者會穿上好笑的衣服盛裝打扮，例如香蕉裝。"
            },
            {
              "en": "My sister wore a superhero costume with a long red cape.",
              "zh": "我姊姊穿了一套有紅色長披風的超級英雄特別服裝。"
            },
            {
              "en": "The road winds through the hills beside the river, so the race is never easy.",
              "zh": "道路沿著河邊的山丘蜿蜒，所以這場比賽從來都不輕鬆。"
            },
            {
              "en": "On the big day, we headed to the starting line at five in the morning.",
              "zh": "比賽當天，我們早上五點就前往起跑線。"
            },
            {
              "en": "We stood by the road to cheer her on, shouting her name again and again.",
              "zh": "我們站在路邊為她加油，一次又一次地喊著她的名字。"
            },
            {
              "en": "In the end, she set a record; no woman had ever finished this race faster.",
              "zh": "最後她創下了紀錄；從來沒有女性在這場比賽中跑得比她更快。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "marathon",
              "options": [
                "marathon",
                "costume",
                "resort",
                "performance"
              ],
              "answer": "marathon",
              "why": "跑者要跑完 42 公里，是「馬拉松」marathon。resort（渡假區）、costume（特別服裝）、performance（表演）都不是跑步比賽。"
            },
            {
              "no": 2,
              "target": "sign up for...",
              "options": [
                "sign up for",
                "signed up for",
                "signed up",
                "signed up in"
              ],
              "answer": "signed up for",
              "why": "「報名」比賽是 sign up for＋活動，this year 且已提早兩個月完成，用過去式。signed up 少了 for 不能直接接 the race；sign up for 主詞單數又不是過去式；介詞 in 錯。"
            },
            {
              "no": 3,
              "target": "dress up in...",
              "options": [
                "dresses up in",
                "dress in up",
                "dress up in",
                "dress up on"
              ],
              "answer": "dress up in",
              "why": "「穿上……盛裝打扮」是 dress up in＋服裝，主詞 many runners 是複數。介詞 on 錯；dresses 是單數動詞；dress in up 字序錯。"
            },
            {
              "no": 4,
              "target": "costume",
              "options": [
                "attraction",
                "costume",
                "costumed",
                "marathon"
              ],
              "answer": "costume",
              "why": "有紅色長披風、穿在身上的是「特別服裝」costume。costumed 不是名詞；marathon（馬拉松）、attraction（景點）都不能穿。"
            },
            {
              "no": 5,
              "target": "wind",
              "options": [
                "winding",
                "wind",
                "resorts",
                "winds"
              ],
              "answer": "winds",
              "why": "道路在山丘間「蜿蜒」是 wind through，主詞 The road 單數、描述事實用現在式 winds。wind 少了 s；winding 不能單獨當主要動詞；resorts（訴諸）要接 to。"
            },
            {
              "no": 6,
              "target": "head to",
              "options": [
                "headed on",
                "headed to",
                "heading to",
                "headed"
              ],
              "answer": "headed to",
              "why": "「前往」某地是 head to，過去式 headed to。headed 少了 to，意思變成「帶領」；heading to 不能單獨當主要動詞；介詞 on 錯。"
            },
            {
              "no": 7,
              "target": "cheer on... / cheer... on",
              "options": [
                "cheer on her",
                "cheer her on",
                "cheer her in",
                "cheering her on"
              ],
              "answer": "cheer her on",
              "why": "「為她加油」是 cheer her on，受詞是代名詞時要放中間。cheer on her 位置錯；這裡 to 表目的，後接原形，不用 cheering；介副詞 in 錯。"
            },
            {
              "no": 8,
              "target": "set a record",
              "options": [
                "set a record",
                "set record",
                "sets a record",
                "setting a record"
              ],
              "answer": "set a record",
              "why": "從來沒有女性跑得更快，所以是「創下紀錄」set a record，set 的過去式同形。record 可數，前面要有 a；setting 不能當主要動詞；sets 時態錯。"
            }
          ]
        },
        {
          "id": "2027-01-06-p2",
          "title": "The Clock Tower by the Sea",
          "text": "Sunny Bay was {1} a quiet fishing village, but today it is a famous {2} with ten big hotels. Its biggest {3} is an old clock tower, which thousands of tourists visit every month. Every morning, a worker climbs up to {4} the clock by hand so that it keeps running. For {5}, visitors can watch movies on the beach or play games by the pool. Most people also stay for the evening {6}, when local dancers tell the history of the village on stage. The show's director {7} the dancers in blue and silver so that they look like fish.",
          "sentences": [
            {
              "en": "Sunny Bay was originally a quiet fishing village, but today it is a famous resort with ten big hotels.",
              "zh": "陽光灣原本是個寧靜的漁村，但如今是擁有十間大飯店的知名渡假勝地。"
            },
            {
              "en": "Its biggest attraction is an old clock tower, which thousands of tourists visit every month.",
              "zh": "它最大的景點是一座古老的鐘塔，每個月都有數千名遊客參觀。"
            },
            {
              "en": "Every morning, a worker climbs up to wind the clock by hand so that it keeps running.",
              "zh": "每天早上，一名工作人員會爬上去，用手給時鐘上發條，讓它繼續運轉。"
            },
            {
              "en": "For entertainment, visitors can watch movies on the beach or play games by the pool.",
              "zh": "在娛樂方面，遊客可以在海灘上看電影，或在泳池邊玩遊戲。"
            },
            {
              "en": "Most people also stay for the evening performance, when local dancers tell the history of the village on stage.",
              "zh": "多數人也會留下來看晚間表演，由當地舞者在舞台上講述村莊的歷史。"
            },
            {
              "en": "The show's director costumes the dancers in blue and silver so that they look like fish.",
              "zh": "這場秀的導演給舞者穿上藍銀相間的戲服，讓他們看起來像魚。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "originally",
              "options": [
                "recently",
                "originally",
                "originate",
                "original"
              ],
              "answer": "originally",
              "why": "but today 表示現在不同了，所以「原本」是漁村 originally。recently（最近）與 today 的對比不合，也不和 was 這樣連用；original 是形容詞、originate 是動詞，都不能放在這裡。"
            },
            {
              "no": 2,
              "target": "resort",
              "options": [
                "marathon",
                "resort",
                "record",
                "costume"
              ],
              "answer": "resort",
              "why": "有十間大飯店的地方是「渡假勝地」resort。marathon（馬拉松）、costume（特別服裝）、record（紀錄）都不是地方。"
            },
            {
              "no": 3,
              "target": "attraction",
              "options": [
                "attractive",
                "marathon",
                "attraction",
                "attract"
              ],
              "answer": "attraction",
              "why": "每月有數千名遊客參觀的鐘塔是「景點」attraction。attract 是動詞、attractive 是形容詞，後面都缺名詞；marathon（馬拉松）不是鐘塔。"
            },
            {
              "no": 4,
              "target": "wind",
              "options": [
                "head",
                "cheer",
                "wind",
                "winding"
              ],
              "answer": "wind",
              "why": "讓時鐘繼續運轉要「上發條」wind the clock，to 後接原形。winding 不是原形；head（帶領）、cheer（歡呼）都不能讓時鐘運轉。"
            },
            {
              "no": 5,
              "target": "entertainment",
              "options": [
                "entertain",
                "entertainment",
                "marathon",
                "costume"
              ],
              "answer": "entertainment",
              "why": "看電影、玩遊戲都是「娛樂」entertainment，For 後接名詞。entertain 是動詞；costume（特別服裝）、marathon（馬拉松）與這些活動不符。"
            },
            {
              "no": 6,
              "target": "performance",
              "options": [
                "resort",
                "performer",
                "perform",
                "performance"
              ],
              "answer": "performance",
              "why": "舞者在舞台上演出，是晚間「表演」performance。perform 是動詞；performer（表演者）是人，不能用 when 來說明；resort（渡假區）不合文意。"
            },
            {
              "no": 7,
              "target": "costume",
              "options": [
                "heads",
                "cheers",
                "costumes",
                "resorts"
              ],
              "answer": "costumes",
              "why": "costume 當 vt. 是「給……穿上戲服」，costume sb in＋顏色或服裝。cheers（歡呼）、heads（帶領）與「看起來像魚」無關；resorts（訴諸）是不及物動詞，要接 to。"
            }
          ]
        },
        {
          "id": "2027-01-06-p3",
          "title": "Back in the Game",
          "text": "Two weeks before the final game, Jason hurt his ankle at soccer practice. The school nurse showed him how to {1} a long bandage around it. Jason worried about his {2} in the game because he could not practice. \"Be patient, and never {3} hiding your pain from us,\" his coach said. Jason rested well, and his ankle got better in time. On the day of the game, the whole class came to {4} the team, and Jason scored the winning goal.",
          "sentences": [
            {
              "en": "Two weeks before the final game, Jason hurt his ankle at soccer practice.",
              "zh": "決賽前兩週，傑森在足球練習時傷到了腳踝。"
            },
            {
              "en": "The school nurse showed him how to wind a long bandage around it.",
              "zh": "學校護理師教他怎麼把長繃帶纏繞在腳踝上。"
            },
            {
              "en": "Jason worried about his performance in the game because he could not practice.",
              "zh": "因為無法練習，傑森很擔心自己在比賽中的表現。"
            },
            {
              "en": "\"Be patient, and never resort to hiding your pain from us,\" his coach said.",
              "zh": "「要有耐心，千萬不要訴諸向我們隱瞞疼痛這種做法。」教練說。"
            },
            {
              "en": "Jason rested well, and his ankle got better in time.",
              "zh": "傑森好好休息，腳踝也及時康復了。"
            },
            {
              "en": "On the day of the game, the whole class came to cheer on the team, and Jason scored the winning goal.",
              "zh": "比賽當天，全班都來為球隊加油，而傑森踢進了致勝的一球。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "wind",
              "options": [
                "wind",
                "sign",
                "head",
                "cheer"
              ],
              "answer": "wind",
              "why": "把繃帶「纏繞」在腳踝上是 wind a bandage around...。sign（簽名）、head（前往；帶領）、cheer（歡呼）都不能搭配繃帶和 around。"
            },
            {
              "no": 2,
              "target": "performance",
              "options": [
                "perform",
                "marathon",
                "performance",
                "costume"
              ],
              "answer": "performance",
              "why": "因為不能練習而擔心比賽中的「表現」performance。perform 是動詞，his 後面要名詞；costume（特別服裝）、marathon（馬拉松）與沒練習足球無關。"
            },
            {
              "no": 3,
              "target": "resort",
              "options": [
                "resort on",
                "resort",
                "resorting to",
                "resort to"
              ],
              "answer": "resort to",
              "why": "resort 當 vi.「訴諸」要和 to 並用，後接 V-ing。resort 少了 to；介詞 on 錯；never 開頭的祈使句用原形，不用 resorting。"
            },
            {
              "no": 4,
              "target": "cheer on... / cheer... on",
              "options": [
                "cheers on",
                "cheer on",
                "sign up for",
                "cheering on"
              ],
              "answer": "cheer on",
              "why": "全班到場「為球隊加油」是 cheer on the team，came to 後接原形。cheering on、cheers on 不是原形；sign up for（報名）的對象是活動，全班也不是來報名的。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-07",
      "label": "1/7",
      "words": [
        {
          "en": "mark",
          "kk": "mɑrk",
          "pos": "vt. / n.",
          "zh": "vt. 標示；n. 汙點；痕跡；記號"
        },
        {
          "en": "celebration",
          "kk": "͵sɛləˋbreʃən",
          "pos": "n.",
          "zh": "慶賀，頌揚，慶祝；祝賀"
        },
        {
          "en": "star",
          "kk": "stɑr",
          "pos": "vi. / n. / vt.",
          "zh": "vi. 主演；n. 恆星；明星；vt. 由⋯⋯主演"
        },
        {
          "en": "tough",
          "kk": "tʌf",
          "pos": "a.",
          "zh": "堅韌的；嚴厲的；艱苦的，困難的；堅硬的，堅固的"
        },
        {
          "en": "pace",
          "kk": "pes",
          "pos": "n. / vt. / vi.",
          "zh": "n. （事情發生的）步調／速度；vt. & vi. 在……來回走動／踱步"
        },
        {
          "en": "kilometer",
          "kk": "ˋkɪlə͵mitɚ",
          "pos": "n.",
          "zh": "（長度單位）公里"
        },
        {
          "en": "anniversary",
          "kk": "͵ænəˋvɝsərɪ",
          "pos": "n.",
          "zh": "週年（紀念）",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "take place",
          "zh": "發生；舉辦",
          "example": "The meeting will take place on Thursday afternoon.",
          "exampleZh": "這場會議會在週四下午舉辦。"
        },
        {
          "en": "take on",
          "zh": "承擔／呈現⋯⋯；具有（某種特徵）",
          "example": "I'm ready to take on this responsibility.",
          "exampleZh": "我準備好承擔這個責任了。",
          "example2": "The leaves take on a yellow color in autumn.",
          "example2Zh": "葉子在秋天呈現黃色。",
          "example3": "Professor Lee is ready to take on the challenge of leading the research team.",
          "example3Zh": "李教授已經準備好承擔帶領研究團隊的挑戰。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-07-p1",
          "title": "One Hundred Years Old",
          "text": "Our school is turning one hundred, and a big party for its 100th {1} will {2} in the gym on Friday. Every class has a job to do for the {3}. Our class is making a map of the campus, and we {4} the important spots with red dots. There will also be a short film, which {5} our principal as a funny cook. With hundreds of small lights, the gym has begun to {6} the look of a palace. Yesterday, someone dropped some paint and left a blue {7} on the floor, but we cleaned it up quickly.",
          "sentences": [
            {
              "en": "Our school is turning one hundred, and a big party for its 100th anniversary will take place in the gym on Friday.",
              "zh": "我們學校要滿一百歲了，一百週年紀念的盛大派對將於星期五在體育館舉辦。"
            },
            {
              "en": "Every class has a job to do for the celebration.",
              "zh": "每個班級都要為這場慶祝活動負責一項工作。"
            },
            {
              "en": "Our class is making a map of the campus, and we mark the important spots with red dots.",
              "zh": "我們班正在製作校園地圖，並用紅點標示重要的地點。"
            },
            {
              "en": "There will also be a short film, which stars our principal as a funny cook.",
              "zh": "還會有一部短片，由我們校長主演一位好笑的廚師。"
            },
            {
              "en": "With hundreds of small lights, the gym has begun to take on the look of a palace.",
              "zh": "裝上數百個小燈後，體育館開始呈現出宮殿的樣貌。"
            },
            {
              "en": "Yesterday, someone dropped some paint and left a blue mark on the floor, but we cleaned it up quickly.",
              "zh": "昨天有人打翻了一些油漆，在地板上留下藍色的汙點，但我們很快就清乾淨了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "anniversary",
              "options": [
                "kilometer",
                "anniversary",
                "audience",
                "pace"
              ],
              "answer": "anniversary",
              "why": "學校滿一百歲，辦的是一百「週年紀念」anniversary。kilometer（公里）、audience（觀眾）、pace（步調）都不能用來說學校的歲數。"
            },
            {
              "no": 2,
              "target": "take place",
              "options": [
                "take place",
                "be taken place",
                "take on",
                "takes place"
              ],
              "answer": "take place",
              "why": "派對「舉辦」是 take place，will 後接原形。take place 沒有被動，不能用 be taken place；take on（承擔；呈現）不合；takes 不是原形。"
            },
            {
              "no": 3,
              "target": "celebration",
              "options": [
                "celebrate",
                "kilometer",
                "celebrated",
                "celebration"
              ],
              "answer": "celebration",
              "why": "各班為「慶祝活動」做準備，the 後接名詞 celebration。celebrate、celebrated 是動詞；kilometer（公里）不合文意。"
            },
            {
              "no": 4,
              "target": "mark",
              "options": [
                "marking",
                "mark",
                "pace",
                "kick"
              ],
              "answer": "mark",
              "why": "用紅點把重要地點「標示」出來，mark 當 vt.。marking 不能單獨當主要動詞；pace（踱步）、kick（踢）都不能和 with red dots 搭配。"
            },
            {
              "no": 5,
              "target": "star",
              "options": [
                "starring",
                "star",
                "stars",
                "paces"
              ],
              "answer": "stars",
              "why": "影片「由……主演」是 star 當 vt.，which 代替單數的 film，用 stars。star 少了 s；starring 不能單獨當主要動詞；paces（踱步）不合文意。"
            },
            {
              "no": 6,
              "target": "take on",
              "options": [
                "taken on",
                "take place",
                "take on",
                "take off"
              ],
              "answer": "take on",
              "why": "體育館「呈現」宮殿的樣貌是 take on the look of...。take place（舉辦）不能接受詞；take off（脫下；起飛）不合；begun to 後接原形，不用 taken。"
            },
            {
              "no": 7,
              "target": "mark",
              "options": [
                "kilometer",
                "mark",
                "pace",
                "celebration"
              ],
              "answer": "mark",
              "why": "油漆滴在地板上留下的是「汙點」mark。pace（步調）、kilometer（公里）、celebration（慶祝）都不是能清掉的東西。"
            }
          ]
        },
        {
          "id": "2027-01-07-p2",
          "title": "The Last One to Arrive",
          "text": "Last fall, Ryan joined a charity walk of twenty {1} along the coast. The path was {2}, with steep hills and strong winds, and many people gave up. Ryan decided to {3} the challenge anyway. He started too fast, so a friend told him to slow down his {4}. His mother was so nervous at the finish line that she {5} back and forth for an hour. When night came, Ryan looked up at the brightest {6} in the sky and kept walking. He was the last to arrive, but people cheered and took pictures of him as if he were a movie {7}.",
          "sentences": [
            {
              "en": "Last fall, Ryan joined a charity walk of twenty kilometers along the coast.",
              "zh": "去年秋天，萊恩參加了一場沿著海岸走二十公里的慈善健走。"
            },
            {
              "en": "The path was tough, with steep hills and strong winds, and many people gave up.",
              "zh": "路線很艱苦，有陡坡和強風，許多人都放棄了。"
            },
            {
              "en": "Ryan decided to take on the challenge anyway.",
              "zh": "萊恩還是決定承擔這個挑戰。"
            },
            {
              "en": "He started too fast, so a friend told him to slow down his pace.",
              "zh": "他一開始走太快，所以朋友叫他放慢步調。"
            },
            {
              "en": "His mother was so nervous at the finish line that she paced back and forth for an hour.",
              "zh": "他的媽媽在終點線緊張得來回踱步了一個小時。"
            },
            {
              "en": "When night came, Ryan looked up at the brightest star in the sky and kept walking.",
              "zh": "夜晚來臨時，萊恩抬頭看著天空中最亮的恆星，繼續往前走。"
            },
            {
              "en": "He was the last to arrive, but people cheered and took pictures of him as if he were a movie star.",
              "zh": "他是最後一個抵達的，但大家歡呼並為他拍照，彷彿他是電影明星。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "kilometer",
              "options": [
                "anniversaries",
                "kilograms",
                "kilometers",
                "kilometer"
              ],
              "answer": "kilometers",
              "why": "健走的距離用「公里」kilometers，twenty 後接複數。kilometer 少了 s；kilograms（公斤）是重量單位，最容易看錯；anniversaries（週年紀念）不是距離。"
            },
            {
              "no": 2,
              "target": "tough",
              "options": [
                "easy",
                "toughly",
                "toughness",
                "tough"
              ],
              "answer": "tough",
              "why": "有陡坡、強風，許多人放棄，可見路線很「艱苦」tough。easy（簡單的）與文意相反；toughly 是副詞、toughness 是名詞，不能這樣形容 The path。"
            },
            {
              "no": 3,
              "target": "take on",
              "options": [
                "take on",
                "taking on",
                "take out",
                "take place"
              ],
              "answer": "take on",
              "why": "「承擔」挑戰是 take on the challenge。take place（舉辦）不能接受詞；take out（拿出）不合；decided to 後接原形，不用 taking。"
            },
            {
              "no": 4,
              "target": "pace",
              "options": [
                "star",
                "kilometer",
                "pace",
                "mark"
              ],
              "answer": "pace",
              "why": "走太快，所以要放慢「步調」slow down one's pace。star（明星）、mark（記號）、kilometer（公里）都不能「放慢」。"
            },
            {
              "no": 5,
              "target": "pace",
              "options": [
                "pacing",
                "marked",
                "starred",
                "paced"
              ],
              "answer": "paced",
              "why": "緊張時「來回踱步」是 pace back and forth，過去式 paced。pacing 不能單獨當主要動詞；marked（標示）、starred（主演）不能接 back and forth。"
            },
            {
              "no": 6,
              "target": "star",
              "options": [
                "kilometer",
                "star",
                "anniversary",
                "pace"
              ],
              "answer": "star",
              "why": "夜空中最亮的是「恆星」star。pace（步調）、kilometer（公里）、anniversary（週年紀念）都不在天空中。"
            },
            {
              "no": 7,
              "target": "star",
              "options": [
                "mark",
                "starring",
                "star",
                "stars"
              ],
              "answer": "star",
              "why": "大家歡呼又拍照，像對待電影「明星」a movie star，a 後接單數。stars 是複數；mark（記號）不合文意；starring 不是名詞。"
            }
          ]
        },
        {
          "id": "2027-01-07-p3",
          "title": "Our Drama Teacher",
          "text": "Ms. Wu, our drama teacher, is {1} on us; she never accepts any excuse for being late. But thanks to her strict rules, we have all improved a lot. This winter, I will {2} in the school play as a young sailor. My boots are made of {3} leather, so they will not wear out even after weeks of practice. The show will {4} at the city theater next month, and all our parents are coming.",
          "sentences": [
            {
              "en": "Ms. Wu, our drama teacher, is tough on us; she never accepts any excuse for being late.",
              "zh": "我們的戲劇老師吳老師對我們很嚴厲；她從不接受任何遲到的藉口。"
            },
            {
              "en": "But thanks to her strict rules, we have all improved a lot.",
              "zh": "但多虧她嚴格的規定，我們全都進步很多。"
            },
            {
              "en": "This winter, I will star in the school play as a young sailor.",
              "zh": "今年冬天，我將在學校的戲劇中主演一名年輕水手。"
            },
            {
              "en": "My boots are made of tough leather, so they will not wear out even after weeks of practice.",
              "zh": "我的靴子是用堅韌的皮革做的，所以即使練習好幾週也不會磨壞。"
            },
            {
              "en": "The show will take place at the city theater next month, and all our parents are coming.",
              "zh": "演出將於下個月在市立劇院舉辦，我們的爸媽全都會來。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "tough",
              "options": [
                "toughly",
                "tough",
                "toughness",
                "gentle"
              ],
              "answer": "tough",
              "why": "從不接受遲到的藉口、規定嚴格，是「嚴厲的」，be tough on sb。gentle（溫和的）與文意相反；toughly 是副詞、toughness 是名詞，都不能放在 is 後面形容老師。"
            },
            {
              "no": 2,
              "target": "star",
              "options": [
                "star",
                "pace",
                "stars",
                "mark"
              ],
              "answer": "star",
              "why": "在戲劇中「主演」是 star in a play，will 後接原形。stars 不是原形；mark（標示）、pace（踱步）都不能表示演出某個角色。"
            },
            {
              "no": 3,
              "target": "tough",
              "options": [
                "toughly",
                "toughness",
                "tough",
                "weak"
              ],
              "answer": "tough",
              "why": "練習好幾週也不會磨壞，是「堅韌的」皮革 tough leather。weak（脆弱的）與文意相反；toughly 是副詞、toughness 是名詞，都不能這樣修飾 leather。"
            },
            {
              "no": 4,
              "target": "take place",
              "options": [
                "take place",
                "take a place",
                "taken place",
                "take on"
              ],
              "answer": "take place",
              "why": "演出「舉辦」是 take place，中間不加 a。will 後接原形，不用 taken；take on（承擔；呈現）後面要接受詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-08",
      "label": "1/8",
      "words": [
        {
          "en": "freedom",
          "kk": "ˋfridəm",
          "pos": "n.",
          "zh": "自由"
        },
        {
          "en": "route",
          "kk": "rut",
          "pos": "vt. / n.",
          "zh": "vt. 運送；n. 途徑；路線"
        },
        {
          "en": "company",
          "kk": "ˋkʌmpənɪ",
          "pos": "n.",
          "zh": "公司（可數）；陪伴（不可數）"
        },
        {
          "en": "especially",
          "kk": "əˋspɛʃəlɪ",
          "pos": "adv.",
          "zh": "特別地；專門地"
        },
        {
          "en": "unfamiliar",
          "kk": "͵ʌnfəˋmɪljɚ",
          "pos": "a.",
          "zh": "不熟悉的，生疏的"
        },
        {
          "en": "meaningful",
          "kk": "ˋminɪŋfəl",
          "pos": "a.",
          "zh": "有意義的；意義深長的"
        },
        {
          "en": "suitcase",
          "kk": "ˋsut͵kes",
          "pos": "n.",
          "zh": "（有把手的）行李箱",
          "extra": true
        },
        {
          "en": "unexpected",
          "kk": "͵ʌnɪkˋspɛktɪd",
          "pos": "a.",
          "zh": "意料不到的",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "depending on...",
          "zh": "視⋯⋯而定（作片語介詞用）",
          "example": "House prices can vary, depending on where the house is located.",
          "exampleZh": "房價會視房屋地點有所變動。"
        },
        {
          "en": "agree on",
          "zh": "在⋯⋯方面意見一致",
          "example": "My brother and I couldn't agree on what to buy our parents for their wedding anniversary, so we just got them flowers.",
          "exampleZh": "我哥跟我對要買什麼結婚週年禮物給爸媽意見不一，所以我們只買了花給他們。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-08-p1",
          "title": "Lost in a Good Way",
          "text": "After graduation, Emma traveled alone for the first time, with only one small {1} full of clothes and books. What she loved most was the {2} to go anywhere she liked. She took a train or rode a bike, {3} the weather. One afternoon, she took the wrong {4} and ended up in an {5} village where she knew nobody. However, this {6} stop, which was not in her travel plans, became the best part of her trip. An old woman invited her in for tea, and Emma enjoyed her {7} for hours. It was a {8} day that taught her to trust the kindness of strangers.",
          "sentences": [
            {
              "en": "After graduation, Emma traveled alone for the first time, with only one small suitcase full of clothes and books.",
              "zh": "畢業後，艾瑪第一次獨自旅行，只帶了一個裝滿衣服和書的小行李箱。"
            },
            {
              "en": "What she loved most was the freedom to go anywhere she liked.",
              "zh": "她最喜歡的是能去任何想去的地方的自由。"
            },
            {
              "en": "She took a train or rode a bike, depending on the weather.",
              "zh": "她會視天氣而定，搭火車或騎腳踏車。"
            },
            {
              "en": "One afternoon, she took the wrong route and ended up in an unfamiliar village where she knew nobody.",
              "zh": "一天下午，她走錯路線，最後來到一個不熟悉的村莊，在那裡她誰也不認識。"
            },
            {
              "en": "However, this unexpected stop, which was not in her travel plans, became the best part of her trip.",
              "zh": "然而，這個不在旅行計畫中、意料不到的停留，卻成了她旅程中最棒的部分。"
            },
            {
              "en": "An old woman invited her in for tea, and Emma enjoyed her company for hours.",
              "zh": "一位老太太邀她進屋喝茶，艾瑪享受了她好幾個小時的陪伴。"
            },
            {
              "en": "It was a meaningful day that taught her to trust the kindness of strangers.",
              "zh": "那是有意義的一天，教會她相信陌生人的善意。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "suitcase",
              "options": [
                "freedom",
                "suitcase",
                "company",
                "route"
              ],
              "answer": "suitcase",
              "why": "裝滿衣服和書的是「行李箱」suitcase。route（路線）、company（公司）、freedom（自由）都不能用來裝行李。"
            },
            {
              "no": 2,
              "target": "freedom",
              "options": [
                "suitcase",
                "company",
                "freely",
                "freedom"
              ],
              "answer": "freedom",
              "why": "想去哪就去哪，是「自由」，the freedom to V。freely 是副詞，the 後面要名詞；suitcase（行李箱）、company（陪伴）後面接 to go anywhere 語意不通。"
            },
            {
              "no": 3,
              "target": "depending on...",
              "options": [
                "depend on",
                "depended on",
                "depending in",
                "depending on"
              ],
              "answer": "depending on",
              "why": "「視天氣而定」是 depending on the weather，當片語介詞用。depend on、depended on 是動詞，逗號後不能直接再接一個動詞；介詞 in 錯。"
            },
            {
              "no": 4,
              "target": "route",
              "options": [
                "freedom",
                "route",
                "company",
                "root"
              ],
              "answer": "route",
              "why": "走錯「路線」才到了別的村莊，take the wrong route。root（根）拼字相近最容易混淆；freedom（自由）、company（公司）不能和走錯路搭配。"
            },
            {
              "no": 5,
              "target": "unfamiliar",
              "options": [
                "unexpectedly",
                "unfamiliarly",
                "familiar",
                "unfamiliar"
              ],
              "answer": "unfamiliar",
              "why": "她在那裡誰也不認識，是「不熟悉的」村莊 unfamiliar。familiar（熟悉的）與文意相反；unfamiliarly、unexpectedly 是副詞，不能修飾名詞 village。"
            },
            {
              "no": 6,
              "target": "unexpected",
              "options": [
                "expected",
                "expect",
                "unexpectedly",
                "unexpected"
              ],
              "answer": "unexpected",
              "why": "不在旅行計畫中，所以是「意料不到的」停留 unexpected。expected（預期中的）與文意相反；unexpectedly 是副詞、expect 是動詞，都不能修飾 stop。"
            },
            {
              "no": 7,
              "target": "company",
              "options": [
                "suitcase",
                "route",
                "company",
                "companies"
              ],
              "answer": "company",
              "why": "和老太太喝茶聊了好幾個小時，享受的是她的「陪伴」company，此意不可數。companies 是「公司」的複數；suitcase（行李箱）、route（路線）不合文意。"
            },
            {
              "no": 8,
              "target": "meaningful",
              "options": [
                "meaning",
                "meaningless",
                "meaningfully",
                "meaningful"
              ],
              "answer": "meaningful",
              "why": "這天教會她相信陌生人的善意，是「有意義的」meaningful。meaningless（沒有意義的）與文意相反；meaning 是名詞、meaningfully 是副詞，都不能修飾 day。"
            }
          ]
        },
        {
          "id": "2027-01-08-p2",
          "title": "A Better Way to Deliver Lunch",
          "text": "Mr. Ho runs a small {1} that sells lunch boxes to busy office workers. Every morning, his drivers {2} the boxes to three parts of the city. Last month, a main road was closed, and the drivers could not {3} which road to use instead because everyone had a different idea. Finally, they tried a {4} along the river, and it saved ten minutes. Customers love the food, {5} the chicken rice, which sells out first every day. Last week, Mr. Ho got an {6} letter of thanks; he was so surprised that he read it twice.",
          "sentences": [
            {
              "en": "Mr. Ho runs a small company that sells lunch boxes to busy office workers.",
              "zh": "何先生經營一家小公司，販賣便當給忙碌的上班族。"
            },
            {
              "en": "Every morning, his drivers route the boxes to three parts of the city.",
              "zh": "每天早上，他的司機會把便當運送到城市的三個區域。"
            },
            {
              "en": "Last month, a main road was closed, and the drivers could not agree on which road to use instead because everyone had a different idea.",
              "zh": "上個月，一條主要道路封閉了，司機們對於改走哪條路意見無法一致，因為每個人的想法都不同。"
            },
            {
              "en": "Finally, they tried a route along the river, and it saved ten minutes.",
              "zh": "最後，他們試了一條沿著河邊的路線，結果省下了十分鐘。"
            },
            {
              "en": "Customers love the food, especially the chicken rice, which sells out first every day.",
              "zh": "顧客很喜歡他們的餐點，特別是雞肉飯，每天都最先賣完。"
            },
            {
              "en": "Last week, Mr. Ho got an unexpected letter of thanks; he was so surprised that he read it twice.",
              "zh": "上週，何先生收到一封意料不到的感謝信；他驚訝得把信讀了兩遍。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "company",
              "options": [
                "freedom",
                "companion",
                "suitcase",
                "company"
              ],
              "answer": "company",
              "why": "賣便當給上班族、由何先生經營的是「公司」company（可數）。companion（同伴）拼字相近但不能「經營」；freedom（自由）、suitcase（行李箱）不合文意。"
            },
            {
              "no": 2,
              "target": "route",
              "options": [
                "root",
                "route",
                "agree",
                "routing"
              ],
              "answer": "route",
              "why": "把便當「運送」到三個區域，route 當 vt.。root（生根）拼字相近但不合；routing 不能單獨當主要動詞；agree（同意）不能接 the boxes。"
            },
            {
              "no": 3,
              "target": "agree on",
              "options": [
                "agree on",
                "run out of",
                "agreed on",
                "agreeing on"
              ],
              "answer": "agree on",
              "why": "每個人想法都不同，所以無法「意見一致」agree on，could not 後接原形。agreed、agreeing 都不是原形；run out of（用完）語意不通。"
            },
            {
              "no": 4,
              "target": "route",
              "options": [
                "route",
                "suitcase",
                "company",
                "routine"
              ],
              "answer": "route",
              "why": "沿著河邊、省下十分鐘的是「路線」route。routine（例行公事）拼字相近但不合；company（公司）、suitcase（行李箱）都不是送貨走的路。"
            },
            {
              "no": 5,
              "target": "especially",
              "options": [
                "hardly",
                "especially",
                "unfamiliar",
                "especial"
              ],
              "answer": "especially",
              "why": "雞肉飯每天最先賣完，所以顧客「特別」喜歡它，especially 用來強調其中一項。hardly（幾乎不）與文意相反；especial、unfamiliar 是形容詞，不能放在 the 前面。"
            },
            {
              "no": 6,
              "target": "unexpected",
              "options": [
                "expect",
                "unexpectedly",
                "unexpected",
                "ordinary"
              ],
              "answer": "unexpected",
              "why": "他驚訝到讀了兩遍，可見是「意料不到的」信 unexpected。ordinary（普通的）不會讓人這麼驚訝；unexpectedly 是副詞、expect 是動詞，都不能修飾 letter。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-11",
      "label": "1/11",
      "words": [
        {
          "en": "basically",
          "kk": "ˋbesɪklɪ",
          "pos": "adv.",
          "zh": "基本上"
        },
        {
          "en": "fancy",
          "kk": "ˋfænsɪ",
          "pos": "a. / vt. / n.",
          "zh": "a. 別緻的；豪華的；很棒的；高檔的；vt. 想像；n. 愛好；想像力"
        },
        {
          "en": "local",
          "kk": "ˋlokl",
          "pos": "adj. / n.",
          "zh": "adj. 當地的，本地的；n. 當地人，本地人"
        },
        {
          "en": "appeal",
          "kk": "əˋpil",
          "pos": "vt. / n.",
          "zh": "吸引（力）／魅力；請求；上訴（均與介詞 to 並用）"
        },
        {
          "en": "sample",
          "kk": "ˋsæmpl",
          "pos": "adj. / vt. / n.",
          "zh": "adj. 作為例子的；vt. 抽樣檢查／研究／詢問；試吃；n. 樣品"
        },
        {
          "en": "plan",
          "kk": "plæn",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 計劃；n. 計畫"
        },
        {
          "en": "check",
          "kk": "tʃɛk",
          "pos": "n. / vt. / vi.",
          "zh": "n. 帳單（= bill）；支票；檢查；vt. & vi. 檢查，核對；確認"
        },
        {
          "en": "stall",
          "kk": "stɔl",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. （使）引擎熄火；（飛機的）失速；n. （尤指露天的）小攤位",
          "extra": true
        },
        {
          "en": "souvenir",
          "kk": "ˋsuvə͵nɪr",
          "pos": "n.",
          "zh": "紀念品；紀念物",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "with... in mind",
          "zh": "考慮到／有鑑於⋯⋯",
          "example": "With his weekend plans in mind, Davey decided not to work overtime on Friday.",
          "exampleZh": "考慮到週末的計畫，戴維決定星期五不加班。"
        },
        {
          "en": "plan on + V-ing",
          "zh": "計劃∕打算（做）……",
          "example": "I plan on traveling the world.",
          "exampleZh": "我計劃要環遊世界。"
        },
        {
          "en": "plan out... / plan... out",
          "zh": "精心安排／籌劃⋯⋯",
          "example": "Fred planned out the surprise party to celebrate my birthday.",
          "exampleZh": "弗瑞德籌劃了這場驚喜派對來慶祝我的生日。"
        },
        {
          "en": "check out... / check... out",
          "zh": "看一看，瞧一瞧；結帳離開",
          "example": "Would you like to check out our latest flat-screen TV?",
          "exampleZh": "您想要瞧瞧我們最新的平面電視嗎?",
          "example2": "When Luke was about to check out, he noticed that he didn't bring any money.",
          "example2Zh": "正當路克要去結帳時，他發現自己沒有帶一毛錢。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-11-p1",
          "title": "A Night Market Tour",
          "text": "When my cousin from Canada visited Taiwan, I took her to a night market, which is {1} a long street full of food and games. We stopped at a small {2} that sold fried chicken, and the owner let us {3} a piece for free. A {4} who has lived there for fifty years told us where to find the best tofu. The bright lights had a special {5}, and my cousin did not want to leave. We also {6} a shop with cute hats, and she bought a key ring there as a {7} of her trip. {8}, we went back to the hotel before ten.",
          "sentences": [
            {
              "en": "When my cousin from Canada visited Taiwan, I took her to a night market, which is basically a long street full of food and games.",
              "zh": "我的加拿大表妹來台灣玩時，我帶她去逛夜市，基本上那就是一條充滿食物和遊戲的長街。"
            },
            {
              "en": "We stopped at a small stall that sold fried chicken, and the owner let us sample a piece for free.",
              "zh": "我們在一個賣炸雞的小攤位停下來，老闆讓我們免費試吃一塊。"
            },
            {
              "en": "A local who has lived there for fifty years told us where to find the best tofu.",
              "zh": "一位在那裡住了五十年的當地人告訴我們哪裡有最好吃的豆腐。"
            },
            {
              "en": "The bright lights had a special appeal, and my cousin did not want to leave.",
              "zh": "明亮的燈光有種特別的魅力，讓我表妹捨不得離開。"
            },
            {
              "en": "We also checked out a shop with cute hats, and she bought a key ring there as a souvenir of her trip.",
              "zh": "我們也去看了看一家有可愛帽子的店，她在那裡買了一個鑰匙圈當作這趟旅行的紀念品。"
            },
            {
              "en": "With her early flight in mind, we went back to the hotel before ten.",
              "zh": "考慮到她的早班飛機，我們十點前就回飯店了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "basically",
              "options": [
                "barely",
                "basically",
                "basic",
                "basis"
              ],
              "answer": "basically",
              "why": "用一句話簡單說明夜市是什麼，是「基本上」basically。barely（幾乎不）與後面的 full of food and games 不合；basic 是形容詞、basis 是名詞，都不能放在這裡。"
            },
            {
              "no": 2,
              "target": "stall",
              "options": [
                "souvenir",
                "stall",
                "check",
                "stalls"
              ],
              "answer": "stall",
              "why": "賣炸雞的小「攤位」是 stall，a 後接單數。stalls 是複數；souvenir（紀念品）、check（帳單）都不會賣炸雞。"
            },
            {
              "no": 3,
              "target": "sample",
              "options": [
                "sample",
                "appeal",
                "stall",
                "samples"
              ],
              "answer": "sample",
              "why": "免費吃一塊是「試吃」，sample 當 vt.，let sb 後接原形。samples 不是原形；stall（使熄火）不合；appeal（請求）不能直接接 a piece。"
            },
            {
              "no": 4,
              "target": "local",
              "options": [
                "tourist",
                "locally",
                "souvenir",
                "local"
              ],
              "answer": "local",
              "why": "在那裡住了五十年，是「當地人」a local。tourist（觀光客）與住了五十年矛盾；locally 是副詞；souvenir（紀念品）不是人。"
            },
            {
              "no": 5,
              "target": "appeal",
              "options": [
                "stall",
                "appeal",
                "check",
                "appealing"
              ],
              "answer": "appeal",
              "why": "讓表妹捨不得離開，是燈光的「魅力」appeal。appealing 是形容詞，a special 後面要名詞；stall（攤位）、check（帳單）不是燈光會有的特質。"
            },
            {
              "no": 6,
              "target": "check out... / check... out",
              "options": [
                "check out",
                "checked in",
                "checked out",
                "planned out"
              ],
              "answer": "checked out",
              "why": "「看一看」一家店是 check out，配合過去式用 checked out。check out 時態錯；checked in 是「辦理入住／報到」；planned out（籌劃）不合文意。"
            },
            {
              "no": 7,
              "target": "souvenir",
              "options": [
                "check",
                "souvenir",
                "stall",
                "plan"
              ],
              "answer": "souvenir",
              "why": "旅行時買的鑰匙圈是「紀念品」a souvenir of her trip。stall（攤位）、check（支票）、plan（計畫）都不能用來說明鑰匙圈。"
            },
            {
              "no": 8,
              "target": "with... in mind",
              "options": [
                "With her early flight on mind",
                "Her early flight with in mind",
                "With her early flight in mind",
                "With in mind her early flight"
              ],
              "answer": "With her early flight in mind",
              "why": "「考慮到……」是 with＋事物＋in mind，所以十點前就回去。第二個和第四個選項字序錯；介詞要用 in，不是 on。"
            }
          ]
        },
        {
          "id": "2027-01-11-p2",
          "title": "The Birthday Dinner",
          "text": "For Mom's birthday, Dad {1} taking her to a {2} restaurant with candles and live music. He had {3} every detail, and he {4} the time of the reservation twice. But on the way, our old car {5}, and the engine would not start again. Dad could not {6} a worse start to the evening. When we finally arrived, the waiter showed us a {7} menu so that we could see what a usual dinner there was like. The meal was wonderful, but when the {8} came, Dad turned red. He had left his wallet at home, so Mom had to pay!",
          "sentences": [
            {
              "en": "For Mom's birthday, Dad planned on taking her to a fancy restaurant with candles and live music.",
              "zh": "媽媽生日時，爸爸打算帶她去一家有蠟燭和現場音樂的高檔餐廳。"
            },
            {
              "en": "He had planned out every detail, and he checked the time of the reservation twice.",
              "zh": "他精心安排了每個細節，還確認了訂位時間兩次。"
            },
            {
              "en": "But on the way, our old car stalled, and the engine would not start again.",
              "zh": "但在路上，我們的老車熄火了，引擎再也發不動。"
            },
            {
              "en": "Dad could not fancy a worse start to the evening.",
              "zh": "爸爸無法想像這個夜晚還有更糟的開始。"
            },
            {
              "en": "When we finally arrived, the waiter showed us a sample menu so that we could see what a usual dinner there was like.",
              "zh": "我們終於抵達時，服務生給我們看了一份作為例子的菜單，讓我們了解那裡平常的晚餐是什麼樣子。"
            },
            {
              "en": "The meal was wonderful, but when the check came, Dad turned red.",
              "zh": "餐點很棒，但帳單送來時，爸爸臉紅了。"
            },
            {
              "en": "He had left his wallet at home, so Mom had to pay!",
              "zh": "他把皮夾忘在家裡了，所以只好由媽媽付錢！"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "plan on + V-ing",
              "options": [
                "planned on",
                "planning on",
                "planned to",
                "planned out"
              ],
              "answer": "planned on",
              "why": "後面是 taking，「打算做……」用 plan on＋V-ing。planned to 後面要接原形 take；planning on 不能單獨當主要動詞；planned out（籌劃）後面接的是計畫內容，不表示打算做某事。"
            },
            {
              "no": 2,
              "target": "fancy",
              "options": [
                "fancy",
                "dirty",
                "basically",
                "fancily"
              ],
              "answer": "fancy",
              "why": "有蠟燭和現場音樂，是「高檔的」餐廳 fancy。dirty（骯髒的）不會是幫媽媽慶生的選擇；fancily、basically 是副詞，不能修飾 restaurant。"
            },
            {
              "no": 3,
              "target": "plan out... / plan... out",
              "options": [
                "run out",
                "plan out",
                "planning out",
                "planned out"
              ],
              "answer": "planned out",
              "why": "「精心安排」每個細節是 plan out，had 後接過去分詞 planned。plan、planning 形式錯；run out（用完）不能接受詞。"
            },
            {
              "no": 4,
              "target": "check",
              "options": [
                "sampled",
                "stalled",
                "checking",
                "checked"
              ],
              "answer": "checked",
              "why": "把訂位時間「確認」了兩次，check 當 vt.，過去式 checked。checking 不能單獨當主要動詞；stalled（熄火）、sampled（試吃）的受詞不會是時間。"
            },
            {
              "no": 5,
              "target": "stall",
              "options": [
                "stalling",
                "stalled",
                "sampled",
                "appealed"
              ],
              "answer": "stalled",
              "why": "引擎再也發不動，可見車子「熄火」了 stalled。stalling 不能單獨當主要動詞；sampled（試吃）、appealed（請求）的主詞不會是車子。"
            },
            {
              "no": 6,
              "target": "fancy",
              "options": [
                "fancy",
                "sample",
                "fancied",
                "stall"
              ],
              "answer": "fancy",
              "why": "fancy 當 vt. 是「想像」，無法想像更糟的開始，could not 後接原形。fancied 不是原形；sample（試吃）、stall（使熄火）都不能接 a worse start。"
            },
            {
              "no": 7,
              "target": "sample",
              "options": [
                "samples",
                "stall",
                "basically",
                "sample"
              ],
              "answer": "sample",
              "why": "讓客人了解平常的晚餐是什麼樣子，是「作為例子的」菜單 a sample menu。samples 不能這樣修飾名詞；stall（攤位）不合文意；basically 是副詞。"
            },
            {
              "no": 8,
              "target": "check",
              "options": [
                "souvenir",
                "stall",
                "local",
                "check"
              ],
              "answer": "check",
              "why": "爸爸沒帶皮夾，只好由媽媽付錢，可見送來的是「帳單」check。stall（攤位）、souvenir（紀念品）、local（當地人）都和付餐費無關。"
            }
          ]
        },
        {
          "id": "2027-01-11-p3",
          "title": "Saving the Old Bookshop",
          "text": "Students at our school have always had a {1} for old comics, and the bookshop on the corner sells thousands of them. When we heard that it might close, we made a {2} to help. We {3} the mayor for support, and we also visited {4} businesses in our neighborhood. Last week, one of them gave the owner a {5} for 50,000 dollars, and she took it to the bank right away. An engineer will do a safety {6} of the building soon. After that, we {7} to paint the walls ourselves.",
          "sentences": [
            {
              "en": "Students at our school have always had a fancy for old comics, and the bookshop on the corner sells thousands of them.",
              "zh": "我們學校的學生一直很愛好舊漫畫，而轉角的書店就賣了好幾千本。"
            },
            {
              "en": "When we heard that it might close, we made a plan to help.",
              "zh": "聽說它可能要關門時，我們擬了一個計畫來幫忙。"
            },
            {
              "en": "We appealed to the mayor for support, and we also visited local businesses in our neighborhood.",
              "zh": "我們向市長請求支持，也拜訪了我們社區裡的當地商家。"
            },
            {
              "en": "Last week, one of them gave the owner a check for 50,000 dollars, and she took it to the bank right away.",
              "zh": "上週，其中一家給了老闆一張五萬元的支票，她馬上拿去銀行。"
            },
            {
              "en": "An engineer will do a safety check of the building soon.",
              "zh": "不久後，工程師會為這棟建築做安全檢查。"
            },
            {
              "en": "After that, we plan to paint the walls ourselves.",
              "zh": "在那之後，我們計劃自己粉刷牆壁。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "fancy",
              "options": [
                "fancily",
                "anniversary",
                "fancy",
                "kilometer"
              ],
              "answer": "fancy",
              "why": "have a fancy for 是「對……有愛好」，fancy 當名詞。fancily 是副詞；kilometer（公里）、anniversary（週年紀念）都不能表示喜歡漫畫。"
            },
            {
              "no": 2,
              "target": "plan",
              "options": [
                "appealing",
                "planned",
                "plan",
                "kilometer"
              ],
              "answer": "plan",
              "why": "為了幫書店，「擬定計畫」是 make a plan to V。planned 是動詞、appealing 是形容詞，a 後面都缺名詞；kilometer（公里）不合文意。"
            },
            {
              "no": 3,
              "target": "appeal",
              "options": [
                "sampled",
                "appealed to",
                "appealed",
                "appealing to"
              ],
              "answer": "appealed to",
              "why": "「向某人請求」是 appeal to sb for sth，過去式 appealed to。appealed 少了 to；appealing to 不能單獨當主要動詞；sampled（試吃）不合文意。"
            },
            {
              "no": 4,
              "target": "local",
              "options": [
                "local",
                "locally",
                "foreign",
                "localize"
              ],
              "answer": "local",
              "why": "位在我們社區裡，所以是「當地的」商家 local businesses。foreign（外國的）與 in our neighborhood 不合；locally 是副詞、localize 是動詞，都不能修飾 businesses。"
            },
            {
              "no": 5,
              "target": "check",
              "options": [
                "souvenir",
                "sample",
                "stall",
                "check"
              ],
              "answer": "check",
              "why": "寫著五萬元、要拿去銀行的是「支票」check。stall（攤位）、souvenir（紀念品）、sample（樣品）都不會拿去銀行兌現。"
            },
            {
              "no": 6,
              "target": "check",
              "options": [
                "stall",
                "check",
                "souvenir",
                "checks"
              ],
              "answer": "check",
              "why": "工程師為建築做的是安全「檢查」a safety check，a 後接單數。checks 是複數；stall（攤位）、souvenir（紀念品）不合文意。"
            },
            {
              "no": 7,
              "target": "plan",
              "options": [
                "plan on",
                "stall",
                "plan",
                "sample"
              ],
              "answer": "plan",
              "why": "「計劃去做……」是 plan to V。plan on 後面要接 V-ing，不能再接 to；sample（試吃）、stall（熄火）語意不通。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-12",
      "label": "1/12",
      "words": [
        {
          "en": "belief",
          "kk": "bɪˋlif",
          "pos": "n.",
          "zh": "相信；信仰；信念，堅定的看法"
        },
        {
          "en": "religious",
          "kk": "rɪˋlɪdʒəs",
          "pos": "a.",
          "zh": "虔誠的；宗教的"
        },
        {
          "en": "follower",
          "kk": "ˋfɑləwɚ",
          "pos": "n.",
          "zh": "擁護者，信徒"
        },
        {
          "en": "supporter",
          "kk": "səˋportɚ",
          "pos": "n.",
          "zh": "支持者，擁護者"
        },
        {
          "en": "audience",
          "kk": "ˋɔdɪəns",
          "pos": "n.",
          "zh": "群眾；觀眾（集合名詞，通常不加 s，後接複數動詞）"
        },
        {
          "en": "opportunity",
          "kk": "͵ɑpɚˋtjunətɪ",
          "pos": "n.",
          "zh": "機會，良機"
        },
        {
          "en": "scientific",
          "kk": "͵saɪənˋtɪfɪk",
          "pos": "a.",
          "zh": "科學的；合乎科學的"
        },
        {
          "en": "philosophical",
          "kk": "͵fɪləˋsɑfɪkl",
          "pos": "a.",
          "zh": "哲學的；理智的，看得開的",
          "extra": true
        },
        {
          "en": "concept",
          "kk": "ˋkɑnsɛpt",
          "pos": "n.",
          "zh": "觀念，想法，概念",
          "extra": true
        },
        {
          "en": "evidence",
          "kk": "ˋɛvədəns",
          "pos": "n. / vi.",
          "zh": "n. 證明，證據（集合名詞，不可數）；vi. 證明，顯示；表明",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "become connected with",
          "zh": "和⋯⋯產生關聯",
          "example": "The city became connected with the film industry in the 1980s.",
          "exampleZh": "這座城市在 1980 年代開始和電影產業產生關聯。"
        },
        {
          "en": "take a step",
          "zh": "採取措施／行動（= take steps）",
          "example": "The problem will get worse if you don’t take steps to deal with it.",
          "exampleZh": "如果你不採取行動處理的話，問題會變得更嚴重。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-12-p1",
          "title": "The Girl Who Studied the Sunrise",
          "text": "In an old story, a village prayed to the sun god every morning. Their {1} leader said that the sun would not rise without prayers, and his {2} did whatever he told them. This {3} lasted for hundreds of years. Then a girl named Rita began to study the sky. She collected {4} that the sun rose even when nobody prayed. Her {5} method, based on careful tests and numbers, surprised everyone. At first, the {6} of a turning earth was hard to understand, so she {7} to change that by teaching children for free. Over time, her name {8} learning and courage.",
          "sentences": [
            {
              "en": "In an old story, a village prayed to the sun god every morning.",
              "zh": "在一個古老的故事裡，有座村莊每天早上都向太陽神祈禱。"
            },
            {
              "en": "Their religious leader said that the sun would not rise without prayers, and his followers did whatever he told them.",
              "zh": "他們的宗教領袖說，沒有祈禱太陽就不會升起，而他的信徒們對他言聽計從。"
            },
            {
              "en": "This belief lasted for hundreds of years.",
              "zh": "這個信仰持續了數百年。"
            },
            {
              "en": "Then a girl named Rita began to study the sky.",
              "zh": "後來，一個名叫麗塔的女孩開始研究天空。"
            },
            {
              "en": "She collected evidence that the sun rose even when nobody prayed.",
              "zh": "她蒐集證據，證明即使沒有人祈禱，太陽也會升起。"
            },
            {
              "en": "Her scientific method, based on careful tests and numbers, surprised everyone.",
              "zh": "她的科學方法以仔細的測試和數據為基礎，讓所有人都很驚訝。"
            },
            {
              "en": "At first, the concept of a turning earth was hard to understand, so she took a step to change that by teaching children for free.",
              "zh": "起初，地球會轉動的概念很難理解，所以她採取行動改變這個情況，免費教導孩子們。"
            },
            {
              "en": "Over time, her name became connected with learning and courage.",
              "zh": "隨著時間過去，她的名字和學習與勇氣產生了關聯。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "religious",
              "options": [
                "religion",
                "scientific",
                "religious",
                "religiously"
              ],
              "answer": "religious",
              "why": "領導大家向太陽神祈禱，是「宗教的」領袖 religious leader。scientific（科學的）與靠祈禱讓太陽升起矛盾；religion 是名詞、religiously 是副詞，不能這樣修飾 leader。"
            },
            {
              "no": 2,
              "target": "follower",
              "options": [
                "follows",
                "concepts",
                "follower",
                "followers"
              ],
              "answer": "followers",
              "why": "對領袖言聽計從的是他的「信徒」，後面的 them 是複數，用 followers。follower 是單數；follows 是動詞；concepts（概念）不是人。"
            },
            {
              "no": 3,
              "target": "belief",
              "options": [
                "believer",
                "believe",
                "belief",
                "audience"
              ],
              "answer": "belief",
              "why": "相信「沒有祈禱太陽就不會升起」，是一種「信仰」belief。believe 是動詞；believer（信徒）、audience（觀眾）是人，不會持續數百年。"
            },
            {
              "no": 4,
              "target": "evidence",
              "options": [
                "audience",
                "evidence",
                "evidences",
                "supporters"
              ],
              "answer": "evidence",
              "why": "用來證明太陽照樣升起的是「證據」evidence，不可數，不加 s。audience（觀眾）拼字相近但不合；supporters（支持者）是人，後面不能接這樣的 that 子句。"
            },
            {
              "no": 5,
              "target": "scientific",
              "options": [
                "science",
                "scientifically",
                "religious",
                "scientific"
              ],
              "answer": "scientific",
              "why": "以測試和數據為基礎，是「科學的」方法 scientific method。religious（宗教的）與測試和數據不合；science 是名詞、scientifically 是副詞，不能這樣修飾 method。"
            },
            {
              "no": 6,
              "target": "concept",
              "options": [
                "audience",
                "concert",
                "supporter",
                "concept"
              ],
              "answer": "concept",
              "why": "「地球會轉動」是一個「概念」concept。concert（音樂會）拼字相近最容易看錯；audience（觀眾）、supporter（支持者）都不會「很難理解」。"
            },
            {
              "no": 7,
              "target": "take a step",
              "options": [
                "took step",
                "takes a step",
                "took a place",
                "took a step"
              ],
              "answer": "took a step",
              "why": "「採取行動」是 take a step，過去式 took a step。step 可數，前面要有 a；takes 時態錯；took a place 沒有採取行動的意思。"
            },
            {
              "no": 8,
              "target": "become connected with",
              "options": [
                "became connected with",
                "became connected from",
                "become connected with",
                "became connecting with"
              ],
              "answer": "became connected with",
              "why": "「和……產生關聯」是 become connected with，過去式 became。介詞 from 錯；要用過去分詞 connected，不是 connecting；become 時態與單數主詞都不合。"
            }
          ]
        },
        {
          "id": "2027-01-12-p2",
          "title": "A Speech from the Heart",
          "text": "Last month, Jay got the {1} to speak at a national contest. His topic was a {2} question: What does it mean to live a good life? He felt nervous when he saw that the {3} were all looking at him from their seats. But his sister, his biggest {4}, smiled at him from the front row. Jay took a deep breath and began. His clear voice and calm face {5} months of hard practice. In the end, he did not win, but he was {6} about it. \"I learned a lot,\" he said, \"and there is always next year.\"",
          "sentences": [
            {
              "en": "Last month, Jay got the opportunity to speak at a national contest.",
              "zh": "上個月，傑得到了在全國比賽中演講的機會。"
            },
            {
              "en": "His topic was a philosophical question: What does it mean to live a good life?",
              "zh": "他的主題是一個哲學問題：過美好的生活是什麼意思？"
            },
            {
              "en": "He felt nervous when he saw that the audience were all looking at him from their seats.",
              "zh": "看到觀眾全都從座位上看著他，他感到很緊張。"
            },
            {
              "en": "But his sister, his biggest supporter, smiled at him from the front row.",
              "zh": "但他最大的支持者，也就是他的姊姊，在第一排對他微笑。"
            },
            {
              "en": "Jay took a deep breath and began.",
              "zh": "傑深吸一口氣，開始演講。"
            },
            {
              "en": "His clear voice and calm face evidenced months of hard practice.",
              "zh": "他清晰的聲音和冷靜的表情，顯示出他好幾個月的努力練習。"
            },
            {
              "en": "In the end, he did not win, but he was philosophical about it.",
              "zh": "最後他沒有獲勝，但他對此看得很開。"
            },
            {
              "en": "\"I learned a lot,\" he said, \"and there is always next year.\"",
              "zh": "「我學到很多，」他說，「而且永遠都還有明年。」"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "opportunity",
              "options": [
                "opportunity",
                "evidence",
                "belief",
                "opportunities"
              ],
              "answer": "opportunity",
              "why": "能到全國比賽演講是一個「機會」，the opportunity to V。只有這一次比賽，不用複數 opportunities；evidence（證據）、belief（信念）與獲得演講的情境不合。"
            },
            {
              "no": 2,
              "target": "philosophical",
              "options": [
                "philosophical",
                "philosopher",
                "chemical",
                "philosophically"
              ],
              "answer": "philosophical",
              "why": "「美好的生活是什麼」是「哲學的」問題 philosophical。chemical（化學的）與題目內容不合；philosophically 是副詞；philosopher（哲學家）是人。"
            },
            {
              "no": 3,
              "target": "audience",
              "options": [
                "concept",
                "opportunity",
                "evidence",
                "audience"
              ],
              "answer": "audience",
              "why": "坐在座位上看他演講的是「觀眾」audience，集合名詞，後接複數動詞 were。evidence（證據）拼字相近但不合；concept（概念）、opportunity（機會）都不是人。"
            },
            {
              "no": 4,
              "target": "supporter",
              "options": [
                "supporting",
                "concept",
                "evidence",
                "supporter"
              ],
              "answer": "supporter",
              "why": "姊姊在第一排對他微笑，是他最大的「支持者」supporter。supporting 不是名詞；concept（概念）、evidence（證據）都不能指人。"
            },
            {
              "no": 5,
              "target": "evidence",
              "options": [
                "evident",
                "evidencing",
                "evidenced",
                "audience"
              ],
              "answer": "evidenced",
              "why": "evidence 當動詞是「證明，顯示」，過去式 evidenced：聲音和表情顯示出他努力練習。evidencing 不能單獨當主要動詞；evident 是形容詞；audience（觀眾）是名詞。"
            },
            {
              "no": 6,
              "target": "philosophical",
              "options": [
                "philosophically",
                "philosopher",
                "angry",
                "philosophical"
              ],
              "answer": "philosophical",
              "why": "沒獲勝卻說「永遠都還有明年」，是「看得開的」be philosophical about。angry（生氣的）與他說的話矛盾；philosopher 是名詞、philosophically 是副詞，都不能放在這裡。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-13",
      "label": "1/13",
      "words": [
        {
          "en": "follow",
          "kk": "ˋfɑlo",
          "pos": "vt. / vi.",
          "zh": "跟隨；遵循"
        },
        {
          "en": "practice",
          "kk": "ˋpræktɪs",
          "pos": "vt. / n. / vi.",
          "zh": "vt. & n. （慣例）實行；n. & vi. & vt. 練習；vt. 信奉"
        },
        {
          "en": "general",
          "kk": "ˋdʒɛnərəl",
          "pos": "adj. / n.",
          "zh": "adj. 大致的；一般的，普遍的；n. 將軍"
        },
        {
          "en": "achieve",
          "kk": "əˋtʃiv",
          "pos": "vt.",
          "zh": "完成，達到（目標、任務等）"
        },
        {
          "en": "picture",
          "kk": "ˋpɪktʃɚ",
          "pos": "n. / vt.",
          "zh": "n. 圖畫；照片；vt. 想像、描繪"
        },
        {
          "en": "practical",
          "kk": "ˋpræktɪkl",
          "pos": "a.",
          "zh": "實際的，實用的，有效的"
        },
        {
          "en": "expectation",
          "kk": "͵ɛkspɛkˋteʃən",
          "pos": "n.",
          "zh": "期望，預期（常用複數）"
        },
        {
          "en": "alone",
          "kk": "əˋlon",
          "pos": "adv. / adj.",
          "zh": "adv. 單獨地；adj. 單獨的；僅僅，只有（此意置於名詞之後）"
        },
        {
          "en": "grateful",
          "kk": "ˋgretfəl",
          "pos": "a.",
          "zh": "感激的",
          "extra": true
        },
        {
          "en": "practitioner",
          "kk": "prækˋtɪʃənɚ",
          "pos": "n.",
          "zh": "執業醫生／律師",
          "extra": true
        },
        {
          "en": "lottery",
          "kk": "ˋlɑtərɪ",
          "pos": "n.",
          "zh": "樂透，抽獎",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be willing to V",
          "zh": "願意／樂意做⋯⋯",
          "example": "The teacher is willing to offer extra help to students who are struggling with the material.",
          "exampleZh": "那位老師願意為在教材上有困難的學生提供額外幫助。",
          "example2": "The shop owner is willing to give a discount if customers bring their own bags.",
          "example2Zh": "如果顧客自備購物袋，這位店主願意提供折扣。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-13-p1",
          "title": "The Man Who Won Ten Million",
          "text": "Mr. Gao won ten million dollars in the {1} last spring. Many people {2} him buying a big house and fast cars, but his life did not match their {3}. He still lives {4} in his old apartment, with no family or pets. He often says that money {5} cannot make a person happy. Last month, he gave half of the money to a health center in the mountains, where there was only one medical {6} for five villages. The villagers were so {7} that they sent him a big {8} drawn by their children.",
          "sentences": [
            {
              "en": "Mr. Gao won ten million dollars in the lottery last spring.",
              "zh": "高先生去年春天中了一千萬元的樂透。"
            },
            {
              "en": "Many people pictured him buying a big house and fast cars, but his life did not match their expectations.",
              "zh": "許多人想像他買下大房子和跑車，但他的生活並不符合他們的期望。"
            },
            {
              "en": "He still lives alone in his old apartment, with no family or pets.",
              "zh": "他仍然單獨住在舊公寓裡，沒有家人，也沒有寵物。"
            },
            {
              "en": "He often says that money alone cannot make a person happy.",
              "zh": "他常說，只有錢並不能讓人快樂。"
            },
            {
              "en": "Last month, he gave half of the money to a health center in the mountains, where there was only one medical practitioner for five villages.",
              "zh": "上個月，他把一半的錢捐給山上的一間衛生所，那裡五個村莊只有一位執業醫生。"
            },
            {
              "en": "The villagers were so grateful that they sent him a big picture drawn by their children.",
              "zh": "村民們非常感激，送給他一大幅孩子們畫的圖畫。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "lottery",
              "options": [
                "lottery",
                "battery",
                "practice",
                "general"
              ],
              "answer": "lottery",
              "why": "贏得一千萬元的是「樂透」lottery，win money in the lottery。battery（電池）拼字相近但不合；practice（練習）、general（將軍）都不能讓人這樣贏錢。"
            },
            {
              "no": 2,
              "target": "picture",
              "options": [
                "picture",
                "pictured",
                "practiced",
                "achieved"
              ],
              "answer": "pictured",
              "why": "picture 當 vt. 是「想像」，picture sb V-ing，過去式 pictured。picture 時態與後文不合；achieved（達成）、practiced（練習）不能接「人＋V-ing」。"
            },
            {
              "no": 3,
              "target": "expectation",
              "options": [
                "practitioners",
                "expectations",
                "lotteries",
                "expects"
              ],
              "answer": "expectations",
              "why": "他沒有買房買車，和大家的「期望」不同，常用複數 expectations。expects 是動詞；practitioners（執業醫生）、lotteries（樂透）與「符合」搭配不通。"
            },
            {
              "no": 4,
              "target": "alone",
              "options": [
                "alone",
                "along",
                "practical",
                "lonely"
              ],
              "answer": "alone",
              "why": "沒有家人和寵物，是「單獨地」住 live alone。lonely 是形容詞「寂寞的」，不能修飾動詞 lives；along（沿著）拼字相近但不合；practical（實用的）也是形容詞。"
            },
            {
              "no": 5,
              "target": "alone",
              "options": [
                "lonely",
                "along",
                "general",
                "alone"
              ],
              "answer": "alone",
              "why": "alone 放在名詞之後表示「僅僅，只有」：money alone「光有錢」。lonely（寂寞的）、general（一般的）不能這樣放在 money 後面；along（沿著）語意不通。"
            },
            {
              "no": 6,
              "target": "practitioner",
              "options": [
                "picture",
                "expectation",
                "practical",
                "practitioner"
              ],
              "answer": "practitioner",
              "why": "衛生所裡為五個村莊看病的是「執業醫生」medical practitioner。expectation（期望）、picture（圖畫）不能看病；practical 是形容詞。"
            },
            {
              "no": 7,
              "target": "grateful",
              "options": [
                "gratefully",
                "gratitude",
                "grateful",
                "angry"
              ],
              "answer": "grateful",
              "why": "收到捐款又回送禮物，可見村民很「感激」grateful。angry（生氣的）與文意相反；gratefully 是副詞、gratitude 是名詞，都不能放在 were so 後面。"
            },
            {
              "no": 8,
              "target": "picture",
              "options": [
                "expectation",
                "general",
                "practice",
                "picture"
              ],
              "answer": "picture",
              "why": "孩子們「畫」（drawn）出來的是「圖畫」picture。general（將軍）、practice（練習）、expectation（期望）都不能畫好寄給人。"
            }
          ]
        },
        {
          "id": "2027-01-13-p2",
          "title": "Never Too Late to Learn",
          "text": "Lily wants to play the violin on stage one day, and she knows that she must {1} every day to {2} this goal. Her teacher, Mr. Fang, gives her {3} advice that she can use right away. He tells her to {4} his steps closely and not to skip any of them. The {5} opinion is that music lessons are only for young children, but Mr. Fang does not agree. It is his {6} to give every new student, young or old, a free first lesson. He {7} stay late whenever someone needs extra help. Lily's grandfather, who was once a {8} in the army, has now joined the class, too.",
          "sentences": [
            {
              "en": "Lily wants to play the violin on stage one day, and she knows that she must practice every day to achieve this goal.",
              "zh": "莉莉希望有一天能在舞台上拉小提琴，她知道自己必須每天練習才能達到這個目標。"
            },
            {
              "en": "Her teacher, Mr. Fang, gives her practical advice that she can use right away.",
              "zh": "她的老師方先生給她馬上就能派上用場的實用建議。"
            },
            {
              "en": "He tells her to follow his steps closely and not to skip any of them.",
              "zh": "他要她仔細遵循他的步驟，不要跳過任何一個。"
            },
            {
              "en": "The general opinion is that music lessons are only for young children, but Mr. Fang does not agree.",
              "zh": "普遍的看法是音樂課只適合小孩子，但方先生並不同意。"
            },
            {
              "en": "It is his practice to give every new student, young or old, a free first lesson.",
              "zh": "不論年紀大小，他的慣例是讓每位新學生免費上第一堂課。"
            },
            {
              "en": "He is willing to stay late whenever someone needs extra help.",
              "zh": "只要有人需要額外幫助，他都願意留到很晚。"
            },
            {
              "en": "Lily's grandfather, who was once a general in the army, has now joined the class, too.",
              "zh": "莉莉的爺爺曾經是軍隊裡的將軍，現在也加入了這個班。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "practice",
              "options": [
                "practicing",
                "practice",
                "practitioner",
                "practical"
              ],
              "answer": "practice",
              "why": "想上台拉小提琴，必須每天「練習」，must 後接原形 practice。practicing 不是原形；practical（實用的）是形容詞；practitioner（執業醫生）是名詞。"
            },
            {
              "no": 2,
              "target": "achieve",
              "options": [
                "achieving",
                "achievement",
                "achieve",
                "achieved"
              ],
              "answer": "achieve",
              "why": "「達到」目標是 achieve a goal，這裡 to 表目的，後接原形。achievement 是名詞；achieved、achieving 都不是原形。"
            },
            {
              "no": 3,
              "target": "practical",
              "options": [
                "useless",
                "practice",
                "practical",
                "practically"
              ],
              "answer": "practical",
              "why": "馬上就能派上用場，是「實用的」建議 practical。useless（沒用的）與文意相反；practically 是副詞；practice 不能這樣修飾 advice。"
            },
            {
              "no": 4,
              "target": "follow",
              "options": [
                "forget",
                "following",
                "follow",
                "contact"
              ],
              "answer": "follow",
              "why": "不要跳過任何步驟，就是要仔細「遵循」follow his steps，tell sb to 後接原形。following 不是原形；forget（忘記）與文意相反；contact（聯繫）的對象不是步驟。"
            },
            {
              "no": 5,
              "target": "general",
              "options": [
                "general",
                "grateful",
                "generally",
                "generation"
              ],
              "answer": "general",
              "why": "「普遍的」看法是 the general opinion。generally 是副詞、generation（世代）是名詞，都不能這樣修飾 opinion；grateful（感激的）形容的是人。"
            },
            {
              "no": 6,
              "target": "practice",
              "options": [
                "practical",
                "picture",
                "practice",
                "practitioner"
              ],
              "answer": "practice",
              "why": "他對每位新學生都這樣做，是他的「慣例」practice，It is sb's practice to V。practitioner（執業醫生）、picture（圖畫）語意不通；practical 是形容詞，his 後面要名詞。"
            },
            {
              "no": 7,
              "target": "be willing to V",
              "options": [
                "willing to",
                "is willing to",
                "are willing to",
                "is willing"
              ],
              "answer": "is willing to",
              "why": "「願意做」是 be willing to＋原形動詞，主詞 He 用 is。is willing 少了 to；willing to 少了 be 動詞；are 與單數主詞不一致。"
            },
            {
              "no": 8,
              "target": "general",
              "options": [
                "expectation",
                "lottery",
                "practice",
                "general"
              ],
              "answer": "general",
              "why": "在軍隊裡的職位是「將軍」a general in the army。practice（練習）、lottery（樂透）、expectation（期望）都不是人。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-14",
      "label": "1/14",
      "words": [
        {
          "en": "loneliness",
          "kk": "ˋlonlɪnɪs",
          "pos": "n.",
          "zh": "孤單，寂寞"
        },
        {
          "en": "age",
          "kk": "edʒ",
          "pos": "vi. / vt. / n.",
          "zh": "vi. & vt. （使）老化；n. 年齡；時代，時期"
        },
        {
          "en": "location",
          "kk": "loˋkeʃən",
          "pos": "n.",
          "zh": "地點；（找到）位置"
        },
        {
          "en": "convenience",
          "kk": "kənˋvinjəns",
          "pos": "n.",
          "zh": "便利，方便（不可數）；便利設施（可數）",
          "extra": true
        },
        {
          "en": "cashier",
          "kk": "kæˋʃɪr",
          "pos": "n.",
          "zh": "（商店）收銀員",
          "extra": true
        },
        {
          "en": "interaction",
          "kk": "͵ɪntəˋrækʃən",
          "pos": "n.",
          "zh": "互動（常與介詞 with 或 between 並用）",
          "extra": true
        },
        {
          "en": "increasingly",
          "kk": "ɪnˋkrisɪŋlɪ",
          "pos": "adv.",
          "zh": "越來越多地，日益增加地",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "connect with...",
          "zh": "和⋯⋯建立連結／良好關係",
          "example": "Social media helps people connect with others.",
          "exampleZh": "社群媒體幫助人們與他人建立連結。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-14-p1",
          "title": "The Slow Line",
          "text": "Many stores now use machines because of their {1}, but one supermarket has opened a special slow line. There, the {2} chats with each customer while she counts the money. The idea came from the problem of {3} among old people who live by themselves. For some of them, a short talk at the store is the only {4} with another person all day. \"At my {5}, I have lost many friends,\" says a man who is eighty-five. \"Here I can {6} people again.\" The slow line has become {7} popular, and more customers use it every month. The store will soon open another one in a new {8} near the hospital.",
          "sentences": [
            {
              "en": "Many stores now use machines because of their convenience, but one supermarket has opened a special slow line.",
              "zh": "現在許多商店因為方便而使用機器，但有一家超市開設了一條特別的慢速結帳通道。"
            },
            {
              "en": "There, the cashier chats with each customer while she counts the money.",
              "zh": "在那裡，收銀員會一邊數錢，一邊和每位顧客聊天。"
            },
            {
              "en": "The idea came from the problem of loneliness among old people who live by themselves.",
              "zh": "這個點子來自獨居老人的孤單問題。"
            },
            {
              "en": "For some of them, a short talk at the store is the only interaction with another person all day.",
              "zh": "對其中一些人來說，在店裡的簡短交談，是他們一整天唯一與他人的互動。"
            },
            {
              "en": "\"At my age, I have lost many friends,\" says a man who is eighty-five.",
              "zh": "「到了我這個年齡，我已經失去很多朋友。」一位八十五歲的男士說。"
            },
            {
              "en": "\"Here I can connect with people again.\"",
              "zh": "「在這裡，我又能和人們建立連結。」"
            },
            {
              "en": "The slow line has become increasingly popular, and more customers use it every month.",
              "zh": "慢速通道越來越受歡迎，每個月都有更多顧客使用。"
            },
            {
              "en": "The store will soon open another one in a new location near the hospital.",
              "zh": "這家店很快會在醫院附近的新地點再開一條。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "convenience",
              "options": [
                "cashier",
                "inconvenience",
                "convenient",
                "convenience"
              ],
              "answer": "convenience",
              "why": "商店使用機器是因為「方便」convenience，their 後接名詞。inconvenience（不便）與文意相反；convenient 是形容詞；cashier（收銀員）語意不通。"
            },
            {
              "no": 2,
              "target": "cashier",
              "options": [
                "convenience",
                "location",
                "cashier",
                "cash"
              ],
              "answer": "cashier",
              "why": "邊數錢邊和顧客聊天的 she 是「收銀員」cashier。cash（現金）拼字相近但不是人；location（地點）、convenience（方便）也不是人。"
            },
            {
              "no": 3,
              "target": "loneliness",
              "options": [
                "alone",
                "convenience",
                "lonely",
                "loneliness"
              ],
              "answer": "loneliness",
              "why": "獨居老人的問題是「孤單」，介詞 of 後接名詞 loneliness。lonely 是形容詞、alone 是形容詞或副詞；convenience（方便）不是問題。"
            },
            {
              "no": 4,
              "target": "interaction",
              "options": [
                "location",
                "interaction",
                "cashier",
                "interactive"
              ],
              "answer": "interaction",
              "why": "和別人短暫交談是一種「互動」，interaction with sb。interactive 是形容詞；location（地點）、cashier（收銀員）都不能用來指交談。"
            },
            {
              "no": 5,
              "target": "age",
              "options": [
                "ages",
                "aged",
                "age",
                "interaction"
              ],
              "answer": "age",
              "why": "後面說他八十五歲，At my age 是「到了我這個年齡」。aged 不是名詞；一個人只有一個年齡，不用複數 ages；interaction（互動）語意不通。"
            },
            {
              "no": 6,
              "target": "connect with...",
              "options": [
                "connect",
                "connect with",
                "connect on",
                "connecting with"
              ],
              "answer": "connect with",
              "why": "「和人們建立連結」是 connect with people，can 後接原形。connect 少了 with 會變成「把人連接起來」；connecting 不是原形；介詞 on 錯。"
            },
            {
              "no": 7,
              "target": "increasingly",
              "options": [
                "increasing",
                "hardly",
                "increase",
                "increasingly"
              ],
              "answer": "increasingly",
              "why": "每個月都有更多人使用，是「越來越」受歡迎，修飾形容詞 popular 用副詞 increasingly。hardly（幾乎不）與文意相反；increasing、increase 不是副詞。"
            },
            {
              "no": 8,
              "target": "location",
              "options": [
                "location",
                "interaction",
                "age",
                "cashier"
              ],
              "answer": "location",
              "why": "醫院附近的是新「地點」location。age（年齡）、interaction（互動）、cashier（收銀員）都不能用 near the hospital 說明通道開在哪裡。"
            }
          ]
        },
        {
          "id": "2027-01-14-p2",
          "title": "The Café in the Old Station",
          "text": "My uncle runs a café in an old train station. The station was built in an {1} when people still traveled by steam train, and its wooden walls have {2} beautifully over the years. Its {3} next to the night market brings in many visitors. The station also has modern {4}, such as free Wi-Fi, lockers, and clean restrooms. My uncle used to work by himself at night and often felt sad. Now he says that his daily {5} with customers make him feel young again.",
          "sentences": [
            {
              "en": "My uncle runs a café in an old train station.",
              "zh": "我叔叔在一座舊火車站裡經營咖啡館。"
            },
            {
              "en": "The station was built in an age when people still traveled by steam train, and its wooden walls have aged beautifully over the years.",
              "zh": "這座車站建於人們仍搭蒸汽火車旅行的時代，木造牆面隨著歲月優美地老化。"
            },
            {
              "en": "Its location next to the night market brings in many visitors.",
              "zh": "它位在夜市旁邊的地點帶來了許多遊客。"
            },
            {
              "en": "The station also has modern conveniences, such as free Wi-Fi, lockers, and clean restrooms.",
              "zh": "車站也有現代化的便利設施，例如免費 Wi-Fi、置物櫃和乾淨的洗手間。"
            },
            {
              "en": "My uncle used to work by himself at night and often felt sad.",
              "zh": "我叔叔以前獨自在夜間工作，常常覺得難過。"
            },
            {
              "en": "Now he says that his daily interactions with customers make him feel young again.",
              "zh": "現在他說，每天和顧客的互動讓他覺得自己又變年輕了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "age",
              "options": [
                "cashier",
                "age",
                "interaction",
                "location"
              ],
              "answer": "age",
              "why": "人們還搭蒸汽火車的「時代」是 an age when...，when 說明的是時間。location（地點）要用 where 說明；cashier（收銀員）、interaction（互動）都不是時間。"
            },
            {
              "no": 2,
              "target": "age",
              "options": [
                "connected",
                "age",
                "aging",
                "aged"
              ],
              "answer": "aged",
              "why": "木牆隨歲月「老化」，have 後接過去分詞 aged。age、aging 形式錯；connected（連接）與 beautifully over the years 語意不通。"
            },
            {
              "no": 3,
              "target": "location",
              "options": [
                "age",
                "location",
                "cashier",
                "loneliness"
              ],
              "answer": "location",
              "why": "在夜市旁邊、能帶來遊客的是「地點」location。loneliness（孤單）、cashier（收銀員）、age（年齡）都不能說「位在夜市旁邊而帶來遊客」。"
            },
            {
              "no": 4,
              "target": "convenience",
              "options": [
                "ages",
                "cashiers",
                "conveniences",
                "convenient"
              ],
              "answer": "conveniences",
              "why": "免費 Wi-Fi、置物櫃、洗手間都是「便利設施」，可數，用複數 conveniences。convenient 是形容詞；cashiers（收銀員）、ages（年齡）與例子不符。"
            },
            {
              "no": 5,
              "target": "interaction",
              "options": [
                "interact",
                "interaction",
                "locations",
                "interactions"
              ],
              "answer": "interactions",
              "why": "每天和顧客的「互動」是 interactions with customers，動詞 make 是複數，所以用複數。interaction 是單數；interact 是動詞；locations（地點）不合文意。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-15",
      "label": "1/15",
      "words": [
        {
          "en": "outdoor",
          "kk": "ˋaʊt͵dor",
          "pos": "a.",
          "zh": "戶外的，露天的"
        },
        {
          "en": "prefer",
          "kk": "prɪˋfɝ",
          "pos": "vt.",
          "zh": "比較喜歡"
        },
        {
          "en": "enjoyable",
          "kk": "ɪnˋdʒɔɪəbl",
          "pos": "adj.",
          "zh": "愉快的，有樂趣的"
        },
        {
          "en": "gradually",
          "kk": "ˋgrædʒʊəlɪ",
          "pos": "adv.",
          "zh": "漸漸地"
        },
        {
          "en": "memory",
          "kk": "ˋmɛmərɪ",
          "pos": "n.",
          "zh": "記憶力；回憶"
        },
        {
          "en": "miss",
          "kk": "mɪs",
          "pos": "vt. / n.",
          "zh": "vt. 錯過；想念；n. 未擊中"
        }
      ],
      "phrases": [
        {
          "en": "make the most of... / get the most out of",
          "zh": "充分利用⋯⋯",
          "example": "We need to make the most of this beautiful day and take more photos.",
          "exampleZh": "我們必須好好把握今天的好天氣並多拍一點照片。"
        },
        {
          "en": "go by",
          "zh": "（時間）逝去",
          "example": "As time went by and I grew up, I learned to make decisions by myself.",
          "exampleZh": "隨著時間流逝我長大了，我學會了自己做決定。"
        },
        {
          "en": "look back on",
          "zh": "回顧／回憶⋯⋯",
          "example": "On the day he retired, Taylor couldn’t help but look back on his long career.",
          "exampleZh": "泰勒退休那天，他忍不住回顧自己漫長的職涯。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-15-p1",
          "title": "Summers on Grandpa's Farm",
          "text": "When I {1} my childhood, I think of the summers on my grandfather's farm. I still have a clear {2} of riding in his old blue truck. Many children {3} video games to fresh air, but my cousins and I loved {4} activities such as fishing and climbing trees. At first, I was afraid of the water, but I {5} learned to swim, a little more each day. As the years {6}, we all grew up and moved to different cities. I {7} those days very much and wish I could go back. Now I try to {8} every family trip, because time never waits.",
          "sentences": [
            {
              "en": "When I look back on my childhood, I think of the summers on my grandfather's farm.",
              "zh": "當我回顧童年時，我會想起在爺爺農場度過的夏天。"
            },
            {
              "en": "I still have a clear memory of riding in his old blue truck.",
              "zh": "我對坐在他那輛藍色舊卡車裡仍有清晰的回憶。"
            },
            {
              "en": "Many children prefer video games to fresh air, but my cousins and I loved outdoor activities such as fishing and climbing trees.",
              "zh": "許多孩子比起新鮮空氣更喜歡電玩，但我和表兄弟姊妹熱愛釣魚、爬樹等戶外活動。"
            },
            {
              "en": "At first, I was afraid of the water, but I gradually learned to swim, a little more each day.",
              "zh": "起初我很怕水，但我漸漸學會了游泳，每天進步一點點。"
            },
            {
              "en": "As the years went by, we all grew up and moved to different cities.",
              "zh": "隨著歲月逝去，我們都長大了，搬到不同的城市。"
            },
            {
              "en": "I miss those days very much and wish I could go back.",
              "zh": "我非常想念那些日子，真希望能回到過去。"
            },
            {
              "en": "Now I try to get the most out of every family trip, because time never waits.",
              "zh": "現在我會努力充分利用每次家庭旅行，因為時間從不等人。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "look back on",
              "options": [
                "look forward to",
                "looks back on",
                "look back",
                "look back on"
              ],
              "answer": "look back on",
              "why": "「回顧」童年是 look back on my childhood。look back 少了 on 不能接受詞；looks 與主詞 I 不一致；look forward to（期待）指未來，童年已經過去。"
            },
            {
              "no": 2,
              "target": "memory",
              "options": [
                "memories",
                "memorable",
                "memorize",
                "memory"
              ],
              "answer": "memory",
              "why": "仍清楚記得的是一段「回憶」，a clear memory of...。a 後面不能接複數 memories；memorize 是動詞；memorable 是形容詞。"
            },
            {
              "no": 3,
              "target": "prefer",
              "options": [
                "prefer",
                "miss",
                "avoid",
                "preferring"
              ],
              "answer": "prefer",
              "why": "prefer A to B 是「比起 B 更喜歡 A」。miss（想念）、avoid（避開）都沒有「A to B」的比較用法；preferring 不能單獨當主要動詞。"
            },
            {
              "no": 4,
              "target": "outdoor",
              "options": [
                "indoor",
                "gradually",
                "outdoors",
                "outdoor"
              ],
              "answer": "outdoor",
              "why": "釣魚、爬樹是「戶外的」活動 outdoor activities。indoor（室內的）與例子相反；outdoors 是副詞「在戶外」，最容易混淆；gradually（漸漸地）也是副詞。"
            },
            {
              "no": 5,
              "target": "gradually",
              "options": [
                "gradual",
                "grade",
                "suddenly",
                "gradually"
              ],
              "answer": "gradually",
              "why": "每天多學一點，是「漸漸地」學會 gradually。suddenly（突然）與文意相反；gradual 是形容詞、grade 是名詞，都不能修飾 learned。"
            },
            {
              "no": 6,
              "target": "go by",
              "options": [
                "were gone by",
                "went by",
                "go by",
                "went for"
              ],
              "answer": "went by",
              "why": "時間「逝去」是 go by，配合過去式 grew up 用 went by。go by 時態錯；go by 不用被動；went for（去做；喜歡）不合文意。"
            },
            {
              "no": 7,
              "target": "miss",
              "options": [
                "missing",
                "avoid",
                "miss",
                "forget"
              ],
              "answer": "miss",
              "why": "希望能回到過去，可見很「想念」那些日子 miss。forget（忘記）、avoid（避開）與文意相反；missing 不能單獨當主要動詞。"
            },
            {
              "no": 8,
              "target": "make the most of... / get the most out of",
              "options": [
                "get the most out of",
                "getting the most out of",
                "get most the out of",
                "get the most of out"
              ],
              "answer": "get the most out of",
              "why": "「充分利用」每次旅行是 get the most out of，try to 後接原形。第二、三種寫法字序錯；getting 不是原形。"
            }
          ]
        },
        {
          "id": "2027-01-15-p2",
          "title": "A Sunny Saturday Morning",
          "text": "Last Saturday, our class had a picnic in the park. Rain was coming in the evening, so we tried to {1} the sunny morning. We played basketball first, and my friend Owen took two shots in the last minute: one hit and one {2}. We lost by one point, but the game was still very {3}, and everyone was laughing. Owen has a great {4}, so he could tell us the score of every game we had played since last year. We had so much fun that we almost {5} the last bus home. Next time, we would {6} to ride our bikes instead of taking the bus.",
          "sentences": [
            {
              "en": "Last Saturday, our class had a picnic in the park.",
              "zh": "上星期六，我們班在公園野餐。"
            },
            {
              "en": "Rain was coming in the evening, so we tried to make the most of the sunny morning.",
              "zh": "傍晚會下雨，所以我們努力充分利用晴朗的早晨。"
            },
            {
              "en": "We played basketball first, and my friend Owen took two shots in the last minute: one hit and one miss.",
              "zh": "我們先打籃球，我的朋友歐文在最後一分鐘投了兩球：一球命中，一球沒進。"
            },
            {
              "en": "We lost by one point, but the game was still very enjoyable, and everyone was laughing.",
              "zh": "我們輸了一分，但比賽還是非常有樂趣，大家都笑得很開心。"
            },
            {
              "en": "Owen has a great memory, so he could tell us the score of every game we had played since last year.",
              "zh": "歐文的記憶力很好，所以他能告訴我們去年以來每場比賽的比數。"
            },
            {
              "en": "We had so much fun that we almost missed the last bus home.",
              "zh": "我們玩得太開心，差點錯過回家的末班公車。"
            },
            {
              "en": "Next time, we would prefer to ride our bikes instead of taking the bus.",
              "zh": "下次，我們比較喜歡騎腳踏車去，而不是搭公車。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "make the most of... / get the most out of",
              "options": [
                "making the most of",
                "make the most of",
                "make most of",
                "make the most on"
              ],
              "answer": "make the most of",
              "why": "傍晚會下雨，所以要「充分利用」晴朗的早晨 make the most of。make most of 少了 the；tried to 後接原形，不用 making；介詞 on 錯。"
            },
            {
              "no": 2,
              "target": "miss",
              "options": [
                "miss",
                "missing",
                "memory",
                "missed"
              ],
              "answer": "miss",
              "why": "一球命中（hit）、一球「未擊中」，miss 當名詞，和 one hit 並列。missing、missed 不是這個名詞；memory（回憶）與投籃結果無關。"
            },
            {
              "no": 3,
              "target": "enjoyable",
              "options": [
                "enjoy",
                "boring",
                "enjoyably",
                "enjoyable"
              ],
              "answer": "enjoyable",
              "why": "大家都在笑，可見比賽很「有樂趣」enjoyable。boring（無聊的）與文意相反；enjoy 是動詞、enjoyably 是副詞，都不能放在 was very 後面。"
            },
            {
              "no": 4,
              "target": "memory",
              "options": [
                "memories",
                "miss",
                "memorize",
                "memory"
              ],
              "answer": "memory",
              "why": "能記得每場比數，是「記憶力」很好 have a great memory。a 後面不能接複數 memories；memorize 是動詞；miss（未擊中）語意不通。"
            },
            {
              "no": 5,
              "target": "miss",
              "options": [
                "missed",
                "enjoyed",
                "missing",
                "preferred"
              ],
              "answer": "missed",
              "why": "玩得太開心，差點「錯過」末班車 missed。missing 不能單獨當主要動詞；preferred（比較喜歡）、enjoyed（享受）和 almost 及前因後果不合。"
            },
            {
              "no": 6,
              "target": "prefer",
              "options": [
                "preferred",
                "miss",
                "prefer",
                "preferring"
              ],
              "answer": "prefer",
              "why": "would prefer to V 是「比較喜歡做……」，would 後接原形。preferring、preferred 都不是原形；miss 後面不接 to V。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-18",
      "label": "1/18",
      "words": [
        {
          "en": "puzzling",
          "kk": "ˋpʌzlɪŋ",
          "pos": "a.",
          "zh": "令人不解的"
        },
        {
          "en": "purpose",
          "kk": "ˋpɝpəs",
          "pos": "n.",
          "zh": "目的"
        },
        {
          "en": "ordinary",
          "kk": "ˋɔrdn͵ɛrɪ",
          "pos": "adj.",
          "zh": "平常的，普通的，一般的"
        },
        {
          "en": "conversation",
          "kk": "͵kɑnvɚˋseʃən",
          "pos": "n.",
          "zh": "對話"
        },
        {
          "en": "erase",
          "kk": "ɪˋres",
          "pos": "vt.",
          "zh": "擦掉，消除"
        },
        {
          "en": "mutual",
          "kk": "ˋmjutʃʊəl",
          "pos": "a.",
          "zh": "互相的，彼此的",
          "extra": true
        },
        {
          "en": "fulfill",
          "kk": "fʊlˋfɪl",
          "pos": "vt.",
          "zh": "實現（= fulfil〔英〕）",
          "extra": true
        },
        {
          "en": "explanation",
          "kk": "͵ɛkspləˋneʃən",
          "pos": "n.",
          "zh": "解釋，說明",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "one´s paths cross",
          "zh": "某人不期而遇",
          "example": "David and Sarah’s paths crossed at a small bookstore last weekend.",
          "exampleZh": "大衛和莎拉上週末在一家小書店不期而遇。"
        },
        {
          "en": "cross paths (with sb)",
          "zh": "與某人相遇（通常指不期而遇）",
          "example": "It's been a privilege to meet you, and I do hope that we cross paths again.",
          "exampleZh": "能遇到你是我的榮幸，我希望我們能再次相遇。",
          "example2": "Megan crossed paths with Daniel at a bakery after school.",
          "example2Zh": "梅根放學後在麵包店巧遇丹尼爾。"
        },
        {
          "en": "come to an end",
          "zh": "結束（= come to a finish）",
          "example": "The exciting basketball tournament came to an end today.",
          "exampleZh": "這場精彩的籃球錦標賽於今天落幕。"
        },
        {
          "en": "let go (of sth)",
          "zh": "放開（某物）",
          "example": "Don't let go of the leash!",
          "exampleZh": "別放掉狗鍊！"
        }
      ],
      "passages": [
        {
          "id": "2027-01-18-p1",
          "title": "The Man on the Train",
          "text": "It was an {1} Monday morning, just like any other. Nina was on the train when she began a {2} with an old man beside her. They found out that they had a {3} friend, a writer they had both known for years. Then the man said something {4}: \"Look under this seat on Friday.\" She had no idea what he meant, and he gave no {5}. On Friday, she found a book there about following your dreams. His {6} was simple: he wanted young people to be brave. Years later, Nina {7} her dream of opening a bookshop, and she still hopes to {8} him again.",
          "sentences": [
            {
              "en": "It was an ordinary Monday morning, just like any other.",
              "zh": "那是個平常的星期一早晨，和其他日子沒什麼不同。"
            },
            {
              "en": "Nina was on the train when she began a conversation with an old man beside her.",
              "zh": "妮娜在火車上，和身旁的一位老先生開始了對話。"
            },
            {
              "en": "They found out that they had a mutual friend, a writer they had both known for years.",
              "zh": "他們發現彼此有一位共同的朋友，是兩人都認識多年的作家。"
            },
            {
              "en": "Then the man said something puzzling: \"Look under this seat on Friday.\"",
              "zh": "接著老先生說了一句令人不解的話：「星期五看看這個座位底下。」"
            },
            {
              "en": "She had no idea what he meant, and he gave no explanation.",
              "zh": "她完全不懂他的意思，而他也沒有解釋。"
            },
            {
              "en": "On Friday, she found a book there about following your dreams.",
              "zh": "星期五，她在那裡找到一本關於追尋夢想的書。"
            },
            {
              "en": "His purpose was simple: he wanted young people to be brave.",
              "zh": "他的目的很簡單：他希望年輕人勇敢。"
            },
            {
              "en": "Years later, Nina fulfilled her dream of opening a bookshop, and she still hopes to cross paths with him again.",
              "zh": "多年後，妮娜實現了開書店的夢想，而她仍希望能再次與他不期而遇。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "ordinary",
              "options": [
                "order",
                "unusual",
                "ordinarily",
                "ordinary"
              ],
              "answer": "ordinary",
              "why": "和其他日子一樣，是「平常的」早晨 ordinary。unusual（不尋常的）與文意相反；ordinarily 是副詞、order 是名詞，不能這樣修飾 Monday morning。"
            },
            {
              "no": 2,
              "target": "conversation",
              "options": [
                "conservation",
                "purpose",
                "converse",
                "conversation"
              ],
              "answer": "conversation",
              "why": "在火車上和旁邊的人開始「對話」a conversation with sb。conservation（保育）拼字相近最容易看錯；converse 是動詞；purpose（目的）不合文意。"
            },
            {
              "no": 3,
              "target": "mutual",
              "options": [
                "mutual",
                "manual",
                "mutually",
                "blurry"
              ],
              "answer": "mutual",
              "why": "兩人都認識的朋友是「共同的」朋友 a mutual friend。mutually 是副詞；manual（手動的）拼字相近但不合；blurry（模糊的）不能這樣形容朋友。"
            },
            {
              "no": 4,
              "target": "puzzling",
              "options": [
                "puzzling",
                "puzzle",
                "puzzled",
                "clear"
              ],
              "answer": "puzzling",
              "why": "她完全不懂意思，所以這句話「令人不解」puzzling。puzzled 是「（人）感到困惑的」，形容人；puzzle 不是形容詞；clear（清楚的）與文意相反。"
            },
            {
              "no": 5,
              "target": "explanation",
              "options": [
                "explain",
                "exhibition",
                "exploration",
                "explanation"
              ],
              "answer": "explanation",
              "why": "她不懂，他也沒有「解釋」give no explanation。explain 是動詞，no 後面要名詞；exploration（探索）、exhibition（展覽）拼字相近但不合。"
            },
            {
              "no": 6,
              "target": "purpose",
              "options": [
                "conversation",
                "purse",
                "purpose",
                "purposely"
              ],
              "answer": "purpose",
              "why": "冒號後說明他想要什麼，是他的「目的」purpose。purse（錢包）拼字相近但不合；purposely 是副詞；conversation（對話）不能用「希望年輕人勇敢」來說明。"
            },
            {
              "no": 7,
              "target": "fulfill",
              "options": [
                "crossed",
                "erased",
                "fulfilling",
                "fulfilled"
              ],
              "answer": "fulfilled",
              "why": "「實現」夢想是 fulfill a dream，過去式 fulfilled。fulfilling 不能單獨當主要動詞；erased（擦掉）、crossed（越過）都不能表示開成了書店。"
            },
            {
              "no": 8,
              "target": "cross paths (with sb)",
              "options": [
                "crossing paths with",
                "cross paths",
                "cross path with",
                "cross paths with"
              ],
              "answer": "cross paths with",
              "why": "「與某人相遇」是 cross paths with sb。cross paths 少了 with 不能接 him；paths 要用複數；hopes to 後接原形，不用 crossing。"
            }
          ]
        },
        {
          "id": "2027-01-18-p2",
          "title": "The Last Day of the Bakery",
          "text": "The story of our little bakery will {1} this Sunday, because the owner, Mrs. Tang, is moving away. Our {2} by chance one rainy day, when I ran into her shop without an umbrella. Since then, she has taught me how to bake bread. It is hard to {3} the past, but she says that goodbyes are part of life. Last night, she {4} the menu from the blackboard, and nothing was left on it. Our friendship is built on {5} trust, so I know that distance will not change it.",
          "sentences": [
            {
              "en": "The story of our little bakery will come to an end this Sunday, because the owner, Mrs. Tang, is moving away.",
              "zh": "我們這家小麵包店的故事將在這個星期天結束，因為老闆唐太太要搬走了。"
            },
            {
              "en": "Our paths crossed by chance one rainy day, when I ran into her shop without an umbrella.",
              "zh": "我們在某個雨天不期而遇，當時我沒帶傘，跑進了她的店裡。"
            },
            {
              "en": "Since then, she has taught me how to bake bread.",
              "zh": "從那之後，她教我怎麼烤麵包。"
            },
            {
              "en": "It is hard to let go of the past, but she says that goodbyes are part of life.",
              "zh": "要放開過去很難，但她說道別是人生的一部分。"
            },
            {
              "en": "Last night, she erased the menu from the blackboard, and nothing was left on it.",
              "zh": "昨晚，她把黑板上的菜單擦掉，上面什麼都沒留下。"
            },
            {
              "en": "Our friendship is built on mutual trust, so I know that distance will not change it.",
              "zh": "我們的友誼建立在互相信任之上，所以我知道距離不會改變它。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "come to an end",
              "options": [
                "come an end to",
                "come to an end",
                "comes to an end",
                "come to end"
              ],
              "answer": "come to an end",
              "why": "「結束」是 come to an end，will 後接原形。comes 不是原形；come to end 少了 an；come an end to 字序錯。"
            },
            {
              "no": 2,
              "target": "one´s paths cross",
              "options": [
                "path crossing",
                "paths crossing",
                "paths crossed",
                "crossed paths"
              ],
              "answer": "paths crossed",
              "why": "「某人不期而遇」是 one's paths cross，主詞是 Our paths，過去式 crossed。crossed paths 放在 Our 後面字序錯；crossing 不能單獨當主要動詞。"
            },
            {
              "no": 3,
              "target": "let go (of sth)",
              "options": [
                "let go of",
                "letting go of",
                "lets go of",
                "let go"
              ],
              "answer": "let go of",
              "why": "「放開」過去是 let go of the past。let go 少了 of 不能直接接受詞；It is hard to 後接原形，不用 lets 或 letting。"
            },
            {
              "no": 4,
              "target": "erase",
              "options": [
                "threaded",
                "erasing",
                "erased",
                "fulfilled"
              ],
              "answer": "erased",
              "why": "黑板上什麼都沒留下，可見菜單被「擦掉」了 erased。erasing 不能單獨當主要動詞；fulfilled（實現）、threaded（穿線）都不合。"
            },
            {
              "no": 5,
              "target": "mutual",
              "options": [
                "manual",
                "mutually",
                "puzzling",
                "mutual"
              ],
              "answer": "mutual",
              "why": "友誼建立在「互相的」信任上 mutual trust。mutually 是副詞；puzzling（令人不解的）與友誼穩固不合；manual（手動的）拼字相近但不合。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-19",
      "label": "1/19",
      "words": [
        {
          "en": "fade",
          "kk": "fed",
          "pos": "vi.",
          "zh": "褪色；漸弱；逐漸消失"
        },
        {
          "en": "professor",
          "kk": "prəˋfɛsɚ",
          "pos": "n.",
          "zh": "（大學）教授"
        },
        {
          "en": "recall",
          "kk": "rɪˋkɔl",
          "pos": "vt. / n.",
          "zh": "vt. 回想／使人想起，憶起，記得；召回；n. 回想（不可數）；收回"
        },
        {
          "en": "interrupt",
          "kk": "͵ɪntəˋrʌpt",
          "pos": "vt.",
          "zh": "干擾，打擾；（使）打斷"
        },
        {
          "en": "mind",
          "kk": "maɪnd",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 介意；n. 頭腦"
        },
        {
          "en": "contact",
          "kk": "ˋkɑntækt",
          "pos": "vt. / n.",
          "zh": "vt. 聯繫；n. 聯繫；接觸，碰到"
        },
        {
          "en": "breakup",
          "kk": "ˋbrekˋʌp",
          "pos": "n.",
          "zh": "（戀情）分手，終止；（關係）破裂",
          "extra": true
        },
        {
          "en": "psychologist",
          "kk": "saɪˋkɑlədʒɪst",
          "pos": "n.",
          "zh": "心理學家，心理師",
          "extra": true
        },
        {
          "en": "tension",
          "kk": "ˋtɛnʃən",
          "pos": "n.",
          "zh": "緊張（局勢）",
          "extra": true
        },
        {
          "en": "replay",
          "kk": "riˋple",
          "pos": "vi.",
          "zh": "重播",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "be due to...",
          "zh": "由於⋯⋯",
          "example": "Ted’s health problems are due to years of smoking.",
          "exampleZh": "泰德的健康問題是由於他抽菸多年。"
        },
        {
          "en": "put sth out of one´s mind",
          "zh": "把某事拋諸某人的腦後",
          "example": "Amy finds it difficult to put those bad memories out of her mind.",
          "exampleZh": "艾咪覺得很難把那些不好的回憶拋諸腦後。"
        },
        {
          "en": "in the absence of...",
          "zh": "沒有……",
          "example": "In the absence of evidence, we couldn’t prove the man’s guilty.",
          "exampleZh": "我們缺乏證據，無法證明該男子有罪。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-19-p1",
          "title": "Learning to Smile Again",
          "text": "After the {1} with her boyfriend, Kelly could not sleep. Their last fight {2} in her head again and again. She tried to {3}, but it did not work. Finally, she went to see a {4}, who helps people deal with their feelings. \"The sadness will {5} with time,\" he told her. \"For now, do not {6} him, not even by text message.\" {7} any new messages, Kelly slowly began to feel better. The {8} in her shoulders disappeared, and she could laugh again.",
          "sentences": [
            {
              "en": "After the breakup with her boyfriend, Kelly could not sleep.",
              "zh": "和男友分手之後，凱莉睡不著覺。"
            },
            {
              "en": "Their last fight replayed in her head again and again.",
              "zh": "他們最後一次吵架的畫面在她腦中一再重播。"
            },
            {
              "en": "She tried to put it out of her mind, but it did not work.",
              "zh": "她試著把它拋諸腦後，卻沒有用。"
            },
            {
              "en": "Finally, she went to see a psychologist, who helps people deal with their feelings.",
              "zh": "最後，她去找一位心理師，心理師會幫助人們處理自己的情緒。"
            },
            {
              "en": "\"The sadness will fade with time,\" he told her.",
              "zh": "「悲傷會隨著時間逐漸消失。」他告訴她。"
            },
            {
              "en": "\"For now, do not contact him, not even by text message.\"",
              "zh": "「目前先不要聯繫他，連傳簡訊也不要。」"
            },
            {
              "en": "In the absence of any new messages, Kelly slowly began to feel better.",
              "zh": "在沒有任何新訊息的情況下，凱莉慢慢開始好轉。"
            },
            {
              "en": "The tension in her shoulders disappeared, and she could laugh again.",
              "zh": "她肩膀的緊張消失了，她又能笑了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "breakup",
              "options": [
                "breakup",
                "breakfast",
                "breakthrough",
                "break up"
              ],
              "answer": "breakup",
              "why": "和男友「分手」，the 後接名詞 breakup（寫成一個字）。break up 分開寫是動詞片語；breakfast（早餐）、breakthrough（突破）拼字相近但不合。"
            },
            {
              "no": 2,
              "target": "replay",
              "options": [
                "replaying",
                "replied",
                "replayed",
                "replaced"
              ],
              "answer": "replayed",
              "why": "吵架的畫面在腦中一再「重播」replayed。replaying 不能單獨當主要動詞；replied（回覆）、replaced（取代）拼字相近但語意不通。"
            },
            {
              "no": 3,
              "target": "put sth out of one´s mind",
              "options": [
                "putting it out of her mind",
                "put it out her mind",
                "put out it of her mind",
                "put it out of her mind"
              ],
              "answer": "put it out of her mind",
              "why": "「把某事拋諸腦後」是 put sth out of one's mind，代名詞 it 放在 put 後面。第二個字序錯；第三個少了 of；tried to 後接原形，不用 putting。"
            },
            {
              "no": 4,
              "target": "psychologist",
              "options": [
                "cashier",
                "psychologist",
                "psychology",
                "tension"
              ],
              "answer": "psychologist",
              "why": "幫助人們處理情緒的是「心理師」psychologist。psychology（心理學）是學科，不能用 who；cashier（收銀員）工作不符；tension（緊張）不是人。"
            },
            {
              "no": 5,
              "target": "fade",
              "options": [
                "fade",
                "recall",
                "fading",
                "interrupt"
              ],
              "answer": "fade",
              "why": "悲傷會隨時間「逐漸消失」fade with time，will 後接原形。fading 不是原形；recall（回想）、interrupt（打斷）是及物動詞，語意也不合。"
            },
            {
              "no": 6,
              "target": "contact",
              "options": [
                "replay",
                "contacting",
                "contact",
                "contract"
              ],
              "answer": "contact",
              "why": "連傳簡訊也不要，就是不要「聯繫」他 contact。contacting 不是原形；contract（簽約；收縮）拼字相近最容易看錯；replay（重播）的對象不是人。"
            },
            {
              "no": 7,
              "target": "in the absence of...",
              "options": [
                "On the absence of",
                "In absence",
                "In the absent of",
                "In the absence of"
              ],
              "answer": "In the absence of",
              "why": "「在沒有……的情況下」是 In the absence of。absent 是形容詞；In absence 少了 the 和 of；介詞要用 In，不是 On。"
            },
            {
              "no": 8,
              "target": "tension",
              "options": [
                "tense",
                "intention",
                "tension",
                "breakup"
              ],
              "answer": "tension",
              "why": "肩膀放鬆了，消失的是「緊張」tension。tense 是形容詞；intention（意圖）拼字相近但不合；breakup（分手）不會在肩膀上。"
            }
          ]
        },
        {
          "id": "2027-01-19-p2",
          "title": "The Forgetful Professor",
          "text": "Dr. Lane, a university {1}, is famous for her sharp {2}; she can solve hard math problems in seconds. Strangely, she often cannot {3} where she parked her car. Her students feel free to ask questions because she does not {4} if they {5} her in the middle of a sentence. Last week, her class was moved to another room. This {6} a problem with the new desks: the company {7} all of them because the legs were weak. Dr. Lane also stays in {8} with her old students by email.",
          "sentences": [
            {
              "en": "Dr. Lane, a university professor, is famous for her sharp mind; she can solve hard math problems in seconds.",
              "zh": "藍恩博士是一位大學教授，以頭腦敏銳聞名；她能在幾秒內解出困難的數學題。"
            },
            {
              "en": "Strangely, she often cannot recall where she parked her car.",
              "zh": "奇怪的是，她常常想不起來車子停在哪裡。"
            },
            {
              "en": "Her students feel free to ask questions because she does not mind if they interrupt her in the middle of a sentence.",
              "zh": "學生們都能自在地發問，因為她不介意他們在她話說到一半時打斷她。"
            },
            {
              "en": "Last week, her class was moved to another room.",
              "zh": "上週，她的課換到了另一間教室。"
            },
            {
              "en": "This was due to a problem with the new desks: the company recalled all of them because the legs were weak.",
              "zh": "這是由於新桌子有問題：因為桌腳不穩，公司把桌子全部召回了。"
            },
            {
              "en": "Dr. Lane also stays in contact with her old students by email.",
              "zh": "藍恩博士也透過電子郵件和以前的學生保持聯繫。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "professor",
              "options": [
                "tension",
                "profession",
                "possessor",
                "professor"
              ],
              "answer": "professor",
              "why": "在大學教課的是「教授」professor。profession（職業）拼字相近但不是人；possessor（擁有者）、tension（緊張）都不合文意。"
            },
            {
              "no": 2,
              "target": "mind",
              "options": [
                "recalling",
                "mind",
                "mine",
                "contact"
              ],
              "answer": "mind",
              "why": "幾秒內就能解題，是「頭腦」敏銳 a sharp mind。mine（礦坑；我的）拼字相近但不合；contact（聯繫）不能用 sharp 形容；recalling 不是這裡需要的名詞。"
            },
            {
              "no": 3,
              "target": "recall",
              "options": [
                "replay",
                "recall",
                "recalling",
                "fade"
              ],
              "answer": "recall",
              "why": "車停在哪裡「想不起來」cannot recall，助動詞後接原形。recalling 不是原形；replay（重播）、fade（消失）後面不能接 where 子句。"
            },
            {
              "no": 4,
              "target": "mind",
              "options": [
                "mind",
                "fade",
                "minding",
                "contact"
              ],
              "answer": "mind",
              "why": "學生能自在發問，是因為她不「介意」does not mind if...。minding 不是原形；contact（聯繫）、fade（消失）後面接 if 子句語意不通。"
            },
            {
              "no": 5,
              "target": "interrupt",
              "options": [
                "fade",
                "erase",
                "interrupting",
                "interrupt"
              ],
              "answer": "interrupt",
              "why": "話說到一半提問就是「打斷」她 interrupt。interrupting 不能單獨當主要動詞；fade（消失）不能接受詞；erase（擦掉）的對象不是人。"
            },
            {
              "no": 6,
              "target": "be due to...",
              "options": [
                "were due to",
                "was due",
                "due to",
                "was due to"
              ],
              "answer": "was due to",
              "why": "「是由於……」是 be due to，主詞 This 單數、過去式用 was。was due 少了 to；due to 少了 be 動詞；were 與單數主詞不一致。"
            },
            {
              "no": 7,
              "target": "recall",
              "options": [
                "replayed",
                "minded",
                "recalled",
                "recalling"
              ],
              "answer": "recalled",
              "why": "桌腳不穩，公司把桌子「召回」recalled。recalling 不能單獨當主要動詞；replayed（重播）、minded（介意）的對象不會是有問題的桌子。"
            },
            {
              "no": 8,
              "target": "contact",
              "options": [
                "contact",
                "contract",
                "tension",
                "professor"
              ],
              "answer": "contact",
              "why": "透過電子郵件「保持聯繫」是 stay in contact with。contract（合約）拼字相近最容易看錯；tension（緊張）、professor（教授）都不能這樣搭配。"
            }
          ]
        },
        {
          "id": "2027-01-19-p3",
          "title": "Letters from a Soldier",
          "text": "The two countries were close to war, and the {1} between them grew every day. My great-grandfather, a young soldier, wrote home every week. The ink on his letters has {2} over the years, so some words are hard to read now. However, my grandmother has perfect {3} of every line and can say them all without looking at the paper. Whenever I hold these letters, I {4} the stories she used to tell me before bed.",
          "sentences": [
            {
              "en": "The two countries were close to war, and the tension between them grew every day.",
              "zh": "兩國瀕臨戰爭，彼此之間的緊張局勢與日俱增。"
            },
            {
              "en": "My great-grandfather, a young soldier, wrote home every week.",
              "zh": "我的曾祖父當時是個年輕士兵，每週都會寫信回家。"
            },
            {
              "en": "The ink on his letters has faded over the years, so some words are hard to read now.",
              "zh": "他信上的墨水多年來已經褪色，所以有些字現在很難辨認。"
            },
            {
              "en": "However, my grandmother has perfect recall of every line and can say them all without looking at the paper.",
              "zh": "然而，我奶奶能完美回想每一行字，不用看信紙就能全部背出來。"
            },
            {
              "en": "Whenever I hold these letters, I recall the stories she used to tell me before bed.",
              "zh": "每當我拿著這些信，就會想起她以前在睡前跟我說的故事。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "tension",
              "options": [
                "tension",
                "psychologist",
                "breakup",
                "tense"
              ],
              "answer": "tension",
              "why": "兩國快要開戰，彼此之間「緊張局勢」升高 tension between them。tense 是形容詞；psychologist（心理師）是人；breakup（破裂）不能「每天增加」。"
            },
            {
              "no": 2,
              "target": "fade",
              "options": [
                "minded",
                "fading",
                "interrupted",
                "faded"
              ],
              "answer": "faded",
              "why": "有些字很難辨認，是因為墨水「褪色」了，has 後接過去分詞 faded。fading 形式錯；interrupted（打斷）、minded（介意）的主詞不會是墨水。"
            },
            {
              "no": 3,
              "target": "recall",
              "options": [
                "contact",
                "recall",
                "tension",
                "recalling"
              ],
              "answer": "recall",
              "why": "不看信紙就能全部背出來，是能完美「回想」，recall 當名詞，have perfect recall of...。recalling 不能接在 perfect 後這樣用；tension（緊張）、contact（聯繫）語意不通。"
            },
            {
              "no": 4,
              "target": "recall",
              "options": [
                "fade",
                "recalls",
                "interrupt",
                "recall"
              ],
              "answer": "recall",
              "why": "拿著信就「想起」奶奶說的故事 recall。recalls 與主詞 I 不一致；interrupt（打斷）與從前說過的故事不合；fade（消失）不能接受詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-20",
      "label": "1/20",
      "words": [
        {
          "en": "bet",
          "kk": "bɛt",
          "pos": "vt. / vi. / n.",
          "zh": "vt. 打賭，敢肯定；vt. & vi. 打賭，下注；n. 賭注"
        },
        {
          "en": "sometime",
          "kk": "ˋsʌm͵taɪm",
          "pos": "adv.",
          "zh": "某個時候（與明確的時間並用）"
        },
        {
          "en": "dessert",
          "kk": "dɪˋzɝt",
          "pos": "n.",
          "zh": "甜點"
        },
        {
          "en": "grab",
          "kk": "græb",
          "pos": "vt. / n.",
          "zh": "vt. 拿，抓取、匆忙地做某事（如吃東西、睡覺等）；n. 攫取，搶奪"
        },
        {
          "en": "part-time",
          "kk": "ˋpɑrtˋtaɪm",
          "pos": "a. / adv.",
          "zh": "a. 兼職的；adv. 兼職地",
          "extra": true
        },
        {
          "en": "froth",
          "kk": "frɔθ",
          "pos": "vt.",
          "zh": "使起泡沫",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "have trouble + V-ing",
          "zh": "在做……方面有困難（= have difficulty (in) + V-ing）",
          "example": "I'm having trouble starting my car.",
          "exampleZh": "我的車子很難發動。"
        },
        {
          "en": "get the hang of",
          "zh": "熟悉某物的用法；掌握⋯的訣竅",
          "example": "My academic performance stood out while I was at college. I'm also a fast learner and will, in no time, get the hang of the job.",
          "exampleZh": "我大學時學業成績表現優異。我也是個學習速度很快的人，很快就會習得這份工作的訣竅。"
        },
        {
          "en": "stop by",
          "zh": "順道造訪，短暫停留",
          "example": "Stop by and see me when you have a chance.",
          "exampleZh": "有機會時，順道來看我。",
          "example2": "I was passing by Tom's house, so I stopped by for a chat.",
          "example2Zh": "我當時路過湯姆家，所以順道停下來聊了一會兒。"
        },
        {
          "en": "in action",
          "zh": "在運作／活動／工作中",
          "example": "At the race, I saw great professional drivers in action.",
          "exampleZh": "在那場賽車中，我看到了不起的專業車手大展身手。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-20-p1",
          "title": "My First Job",
          "text": "Last month, I got a {1} job at a café, where I work only three evenings a week. On my first day, I {2} the coffee machine because it had so many buttons. My boss, Rita, showed me how to {3} milk until it was full of tiny bubbles. \"I {4} you will do it well soon,\" she said with a smile. She was right: after a week, I {5} it. Now my friends often {6} to say hello and watch me {7} behind the counter. Before I go home, Rita always gives me a {8}, usually a piece of chocolate cake.",
          "sentences": [
            {
              "en": "Last month, I got a part-time job at a café, where I work only three evenings a week.",
              "zh": "上個月，我在一家咖啡館找到兼職工作，一週只上三個晚上的班。"
            },
            {
              "en": "On my first day, I had trouble using the coffee machine because it had so many buttons.",
              "zh": "第一天，我在使用咖啡機方面遇到困難，因為它的按鈕實在太多了。"
            },
            {
              "en": "My boss, Rita, showed me how to froth milk until it was full of tiny bubbles.",
              "zh": "老闆麗塔教我怎麼讓牛奶起泡沫，直到充滿細小的泡泡。"
            },
            {
              "en": "\"I bet you will do it well soon,\" she said with a smile.",
              "zh": "「我敢肯定你很快就能做得很好。」她微笑著說。"
            },
            {
              "en": "She was right: after a week, I got the hang of it.",
              "zh": "她說對了：一個星期後，我就掌握了訣竅。"
            },
            {
              "en": "Now my friends often stop by to say hello and watch me in action behind the counter.",
              "zh": "現在我的朋友們常順道來打招呼，看我在櫃檯後面工作的樣子。"
            },
            {
              "en": "Before I go home, Rita always gives me a dessert, usually a piece of chocolate cake.",
              "zh": "在我回家前，麗塔總會給我一份甜點，通常是一塊巧克力蛋糕。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "part-time",
              "options": [
                "full-time",
                "part-time",
                "sometime",
                "partly"
              ],
              "answer": "part-time",
              "why": "一週只上三個晚上的班，是「兼職的」工作 part-time。full-time（全職的）與文意相反；sometime（某個時候）、partly（部分地）是副詞，不能這樣修飾 job。"
            },
            {
              "no": 2,
              "target": "have trouble + V-ing",
              "options": [
                "have trouble using",
                "had trouble using",
                "had trouble to use",
                "had trouble use"
              ],
              "answer": "had trouble using",
              "why": "「在做……方面有困難」是 have trouble＋V-ing，第一天是過去，用 had trouble using。to use、use 形式錯；have 時態錯。"
            },
            {
              "no": 3,
              "target": "froth",
              "options": [
                "grab",
                "spill",
                "froth",
                "frothing"
              ],
              "answer": "froth",
              "why": "直到充滿細小泡泡，是讓牛奶「起泡沫」froth，how to 後接原形。frothing 不是原形；grab（抓取）、spill（打翻）不會產生泡泡。"
            },
            {
              "no": 4,
              "target": "bet",
              "options": [
                "bet",
                "grab",
                "bets",
                "froth"
              ],
              "answer": "bet",
              "why": "I bet＋子句是「我敢肯定……」。bets 與主詞 I 不一致；grab（抓取）、froth（使起泡沫）後面不能接這樣的子句。"
            },
            {
              "no": 5,
              "target": "get the hang of",
              "options": [
                "got the hang of",
                "got the hang on",
                "get the hang of",
                "got hang of"
              ],
              "answer": "got the hang of",
              "why": "一週後「掌握訣竅」是 get the hang of，過去式 got。get 時態錯；got hang of 少了 the；介詞 on 錯。"
            },
            {
              "no": 6,
              "target": "stop by",
              "options": [
                "stops by",
                "stop by",
                "stopping by",
                "stop with"
              ],
              "answer": "stop by",
              "why": "朋友「順道造訪」是 stop by，主詞 friends 複數。stops 是單數動詞；stopping 不能單獨當主要動詞；介副詞 with 錯。"
            },
            {
              "no": 7,
              "target": "in action",
              "options": [
                "in action",
                "in active",
                "in actions",
                "on action"
              ],
              "answer": "in action",
              "why": "看我「在工作中」的樣子是 watch sb in action，固定用單數 action。actions 多了 s；介詞 on 錯；active 是形容詞。"
            },
            {
              "no": 8,
              "target": "dessert",
              "options": [
                "desert",
                "bet",
                "froth",
                "dessert"
              ],
              "answer": "dessert",
              "why": "巧克力蛋糕是「甜點」dessert。desert（沙漠）只少一個 s，最容易看錯；bet（賭注）、froth（泡沫）都不是蛋糕。"
            }
          ]
        },
        {
          "id": "2027-01-20-p2",
          "title": "The Early Bird Wins",
          "text": "Last Friday, my brothers Ben and Joe made a {1}: whoever got up later on Sunday would wash the dishes for a month. They never {2} with money, because our parents do not allow it. On Sunday, Ben got up at six and {3} a quick sandwich before his morning run. Joe, who works {4} at a gym on Saturday nights, slept until ten. At breakfast, Joe saw the last cookie and made a {5} for it, but Ben was faster again. \"Let's do this again {6} next month,\" Ben said, laughing.",
          "sentences": [
            {
              "en": "Last Friday, my brothers Ben and Joe made a bet: whoever got up later on Sunday would wash the dishes for a month.",
              "zh": "上星期五，我的兄弟班和喬打了一個賭：星期天比較晚起床的人要洗一個月的碗。"
            },
            {
              "en": "They never bet with money, because our parents do not allow it.",
              "zh": "他們從不用錢打賭，因為爸媽不允許。"
            },
            {
              "en": "On Sunday, Ben got up at six and grabbed a quick sandwich before his morning run.",
              "zh": "星期天，班六點起床，在晨跑前匆忙地吃了個三明治。"
            },
            {
              "en": "Joe, who works part-time at a gym on Saturday nights, slept until ten.",
              "zh": "喬星期六晚上在健身房兼職工作，一直睡到十點。"
            },
            {
              "en": "At breakfast, Joe saw the last cookie and made a grab for it, but Ben was faster again.",
              "zh": "吃早餐時，喬看到最後一塊餅乾，伸手去搶，但班又比他快。"
            },
            {
              "en": "\"Let's do this again sometime next month,\" Ben said, laughing.",
              "zh": "「我們下個月找個時候再來一次吧。」班笑著說。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "bet",
              "options": [
                "dessert",
                "bets",
                "froth",
                "bet"
              ],
              "answer": "bet",
              "why": "冒號後說明輸的人要洗碗，是「打賭」make a bet。a 後面不能接複數 bets；dessert（甜點）、froth（泡沫）與後面的條件無關。"
            },
            {
              "no": 2,
              "target": "bet",
              "options": [
                "bet",
                "froth",
                "erase",
                "betting"
              ],
              "answer": "bet",
              "why": "不用錢「打賭」，bet 當 vi.，never 後用現在式 bet。betting 不能單獨當主要動詞；froth（使起泡沫）、erase（擦掉）語意不通。"
            },
            {
              "no": 3,
              "target": "grab",
              "options": [
                "grabbing",
                "grabbed",
                "grab",
                "frothed"
              ],
              "answer": "grabbed",
              "why": "晨跑前「匆忙地吃」三明治是 grab a sandwich，與 got 並列用過去式 grabbed。grab 時態錯、grabbing 形式錯；frothed（使起泡沫）不合。"
            },
            {
              "no": 4,
              "target": "part-time",
              "options": [
                "in action",
                "dessert",
                "part-time",
                "sometime"
              ],
              "answer": "part-time",
              "why": "只在星期六晚上工作，是「兼職地」工作 work part-time，修飾動詞 works。sometime（某個時候）要和明確的時間連用；dessert 是名詞；in action（在工作中）和 works 語意重複不通。"
            },
            {
              "no": 5,
              "target": "grab",
              "options": [
                "dessert",
                "grab",
                "froth",
                "grabbed"
              ],
              "answer": "grab",
              "why": "伸手去「搶」是 make a grab for，grab 當名詞。grabbed 是動詞過去式；dessert（甜點）、froth（泡沫）不能這樣和 made a ___ for it 搭配。"
            },
            {
              "no": 6,
              "target": "sometime",
              "options": [
                "part-time",
                "sometimes",
                "sometime",
                "some time"
              ],
              "answer": "sometime",
              "why": "「下個月的某個時候」是 sometime next month。sometimes（有時候）最容易混淆；some time 是「一段時間」；part-time（兼職地）不合文意。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-21",
      "label": "1/21",
      "words": [
        {
          "en": "environmental",
          "kk": "ɪn͵vaɪrənˋmɛntl",
          "pos": "adj.",
          "zh": "環境的"
        },
        {
          "en": "flood",
          "kk": "flʌd",
          "pos": "n. / vi. / vt.",
          "zh": "n. 洪水，水災；大批……；vi. & vt. 淹沒；湧入"
        },
        {
          "en": "seriously",
          "kk": "ˋsɪrɪəslɪ",
          "pos": "adv.",
          "zh": "認真地"
        },
        {
          "en": "arise",
          "kk": "əˋraɪz",
          "pos": "vi.",
          "zh": "產生，形成"
        },
        {
          "en": "emotional",
          "kk": "ɪˋmoʃənl",
          "pos": "a.",
          "zh": "感情激動的；情感上的；情緒的"
        },
        {
          "en": "concern",
          "kk": "kənˋsɝn",
          "pos": "vt. / n.",
          "zh": "vt. 使擔心；涉及到，關於；n. 關心，掛念"
        },
        {
          "en": "survey",
          "kk": "ˋsɝve",
          "pos": "n.",
          "zh": "調查"
        },
        {
          "en": "frightened",
          "kk": "ˋfraɪtnd",
          "pos": "a.",
          "zh": "受驚的，害怕的"
        },
        {
          "en": "physical",
          "kk": "ˋfɪzɪkl",
          "pos": "a. / n.",
          "zh": "a. 身體的，體能的，生理的；物理的；實體的，有形的；n. 健康檢查",
          "extra": true
        },
        {
          "en": "disaster",
          "kk": "dɪˋzæstɚ",
          "pos": "n.",
          "zh": "災害，災難（尤指天災）；大失敗",
          "extra": true
        },
        {
          "en": "indirect",
          "kk": "͵ɪndəˋrɛkt",
          "pos": "a.",
          "zh": "間接的；迂迴的",
          "extra": true
        },
        {
          "en": "powerless",
          "kk": "ˋpaʊɚlɪs",
          "pos": "a.",
          "zh": "無力的",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "take sth seriously",
          "zh": "嚴肅看待某事",
          "example": "You should take your health seriously and get more sleep at night.",
          "exampleZh": "你應該嚴肅看待自己的健康，在晚上睡得充足。"
        },
        {
          "en": "arise from...",
          "zh": "起因於……（= result from...）",
          "example": "Our misunderstandings arose from a lack of communication.",
          "exampleZh": "我們之間的誤會起因於缺乏溝通。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-21-p1",
          "title": "Worried about the Planet",
          "text": "Today, many young people worry about {1} problems such as dirty air and warmer seas. In a {2} of two thousand students, more than half said they felt {3} when they thought about the future. Some feel {4} because one person can do so little. These feelings often {5} news reports about fires and storms. Adults should {6} instead of laughing at them. Too much worry can also cause {7} problems, such as headaches and poor sleep. Joining a group that plants trees may ease this {8} pain, because helping makes people feel stronger.",
          "sentences": [
            {
              "en": "Today, many young people worry about environmental problems such as dirty air and warmer seas.",
              "zh": "現今，許多年輕人擔心環境問題，例如空氣汙染和海水變暖。"
            },
            {
              "en": "In a survey of two thousand students, more than half said they felt frightened when they thought about the future.",
              "zh": "在一項針對兩千名學生的調查中，超過一半的人說想到未來時會感到害怕。"
            },
            {
              "en": "Some feel powerless because one person can do so little.",
              "zh": "有些人覺得無力，因為一個人能做的太少了。"
            },
            {
              "en": "These feelings often arise from news reports about fires and storms.",
              "zh": "這些感受往往起因於火災和暴風雨的新聞報導。"
            },
            {
              "en": "Adults should take these feelings seriously instead of laughing at them.",
              "zh": "大人應該嚴肅看待這些感受，而不是取笑他們。"
            },
            {
              "en": "Too much worry can also cause physical problems, such as headaches and poor sleep.",
              "zh": "過度擔憂也可能造成身體的問題，例如頭痛和睡不好。"
            },
            {
              "en": "Joining a group that plants trees may ease this emotional pain, because helping makes people feel stronger.",
              "zh": "加入種樹的團體也許能減輕這種情緒上的痛苦，因為幫助他人會讓人覺得更堅強。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "environmental",
              "options": [
                "environment",
                "environmental",
                "frightened",
                "environmentally"
              ],
              "answer": "environmental",
              "why": "空氣汙染、海水變暖是「環境的」問題 environmental。environment 是名詞、environmentally 是副詞；frightened（害怕的）形容人，不能形容 problems。"
            },
            {
              "no": 2,
              "target": "survey",
              "options": [
                "flood",
                "surveys",
                "disaster",
                "survey"
              ],
              "answer": "survey",
              "why": "詢問兩千名學生的是一項「調查」a survey。a 後面不能接複數 surveys；disaster（災害）、flood（洪水）都不能用來得知學生的想法。"
            },
            {
              "no": 3,
              "target": "frightened",
              "options": [
                "frighten",
                "frightened",
                "frightening",
                "fearless"
              ],
              "answer": "frightened",
              "why": "想到未來而感到「害怕」，形容人的感受用 frightened。frightening 是「令人害怕的」，最容易混淆；frighten 是動詞；fearless（無畏的）與文意相反。"
            },
            {
              "no": 4,
              "target": "powerless",
              "options": [
                "powerless",
                "power",
                "powerful",
                "powerlessly"
              ],
              "answer": "powerless",
              "why": "一個人能做的太少，所以覺得「無力」powerless。powerful（強大的）與文意相反；power 是名詞、powerlessly 是副詞，都不能放在 feel 後面表示感受。"
            },
            {
              "no": 5,
              "target": "arise from...",
              "options": [
                "arising from",
                "arises from",
                "arise",
                "arise from"
              ],
              "answer": "arise from",
              "why": "「起因於」新聞報導是 arise from，主詞 feelings 複數。arise 少了 from 不能接受詞；arises 是單數動詞；arising 不能單獨當主要動詞。"
            },
            {
              "no": 6,
              "target": "take sth seriously",
              "options": [
                "take these feelings serious",
                "taking these feelings seriously",
                "take these feelings seriously",
                "take these feelings seriousness"
              ],
              "answer": "take these feelings seriously",
              "why": "「嚴肅看待某事」是 take sth seriously，用副詞。serious 是形容詞、seriousness 是名詞；should 後接原形，不用 taking。"
            },
            {
              "no": 7,
              "target": "physical",
              "options": [
                "physics",
                "environmental",
                "physically",
                "physical"
              ],
              "answer": "physical",
              "why": "頭痛、睡不好是「身體的」問題 physical。physics（物理學）拼字相近但不合；physically 是副詞；environmental（環境的）與例子不符。"
            },
            {
              "no": 8,
              "target": "emotional",
              "options": [
                "emotional",
                "emotion",
                "emotionally",
                "electrical"
              ],
              "answer": "emotional",
              "why": "前面談的是害怕、無力等感受，是「情緒的」痛苦 emotional。emotionally 是副詞、emotion 是名詞；electrical（與電有關的）不合文意。"
            }
          ]
        },
        {
          "id": "2027-01-21-p2",
          "title": "After the Storm",
          "text": "Last summer, a storm hit our town, and the river {1} the streets. The {2} reached the second floor of some houses. It was the worst {3} in fifty years. Some people lost their homes, while others suffered {4} effects, such as losing their jobs when shops closed. New problems {5} every day, but neighbors helped one another. What {6} the doctors most was the health of older people, so they gave everyone over sixty a free {7}. Children from other towns also sent cards to show their {8}.",
          "sentences": [
            {
              "en": "Last summer, a storm hit our town, and the river flooded the streets.",
              "zh": "去年夏天，一場暴風雨侵襲我們鎮上，河水淹沒了街道。"
            },
            {
              "en": "The flood reached the second floor of some houses.",
              "zh": "洪水淹到了部分房屋的二樓。"
            },
            {
              "en": "It was the worst disaster in fifty years.",
              "zh": "那是五十年來最嚴重的災害。"
            },
            {
              "en": "Some people lost their homes, while others suffered indirect effects, such as losing their jobs when shops closed.",
              "zh": "有些人失去家園，有些人則受到間接的影響，例如因商店關閉而失業。"
            },
            {
              "en": "New problems arose every day, but neighbors helped one another.",
              "zh": "每天都有新的問題產生，但鄰居們互相幫助。"
            },
            {
              "en": "What concerned the doctors most was the health of older people, so they gave everyone over sixty a free physical.",
              "zh": "最讓醫生擔心的是年長者的健康，所以他們為所有六十歲以上的人提供免費健康檢查。"
            },
            {
              "en": "Children from other towns also sent cards to show their concern.",
              "zh": "其他城鎮的孩子也寄來卡片表達關心。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "flood",
              "options": [
                "arose",
                "flooded",
                "flooding",
                "concerned"
              ],
              "answer": "flooded",
              "why": "河水「淹沒」街道，flood 當 vt.，過去式 flooded。flooding 不能單獨當主要動詞；arose（產生）是不及物動詞；concerned（使擔心）的對象是人。"
            },
            {
              "no": 2,
              "target": "flood",
              "options": [
                "concern",
                "physical",
                "flood",
                "survey"
              ],
              "answer": "flood",
              "why": "水淹到二樓，是「洪水」flood。survey（調查）、concern（關心）、physical（健康檢查）都不會淹到二樓。"
            },
            {
              "no": 3,
              "target": "disaster",
              "options": [
                "disaster",
                "disastrous",
                "survey",
                "concern"
              ],
              "answer": "disaster",
              "why": "水災是五十年來最嚴重的「災害」disaster。disastrous 是形容詞，the worst 後面缺名詞；survey（調查）、concern（關心）不能指這場水災。"
            },
            {
              "no": 4,
              "target": "indirect",
              "options": [
                "powerless",
                "indirectly",
                "frightened",
                "indirect"
              ],
              "answer": "indirect",
              "why": "房子沒被淹，而是因商店關閉才失業，是「間接的」影響 indirect effects。indirectly 是副詞；powerless（無力的）、frightened（害怕的）與失業的例子不符。"
            },
            {
              "no": 5,
              "target": "arise",
              "options": [
                "arisen",
                "arose",
                "arise",
                "aroused"
              ],
              "answer": "arose",
              "why": "新的問題「產生」，過去式 arose（arise / arose / arisen）。arise 時態錯；arisen 要和 have 連用；aroused（喚起）是及物動詞，最容易混淆。"
            },
            {
              "no": 6,
              "target": "concern",
              "options": [
                "concerning",
                "flooded",
                "surveyed",
                "concerned"
              ],
              "answer": "concerned",
              "why": "concern 當 vt. 是「使擔心」，What concerned the doctors most「最讓醫生擔心的」。concerning 不能單獨當主要動詞；flooded（淹沒）、surveyed（調查）語意不通。"
            },
            {
              "no": 7,
              "target": "physical",
              "options": [
                "disaster",
                "physical",
                "flood",
                "physics"
              ],
              "answer": "physical",
              "why": "醫生為年長者做的是「健康檢查」，physical 當名詞。physics（物理學）拼字相近但不合；flood（洪水）、disaster（災害）都不是醫生會提供的。"
            },
            {
              "no": 8,
              "target": "concern",
              "options": [
                "concerned",
                "survey",
                "concern",
                "disaster"
              ],
              "answer": "concern",
              "why": "寄卡片是表達「關心」show one's concern，their 後接名詞。concerned 是形容詞或動詞；survey（調查）、disaster（災害）不能用卡片表達。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-22",
      "label": "1/22",
      "words": [
        {
          "en": "relatively",
          "kk": "ˋrɛlətɪvlɪ",
          "pos": "adv.",
          "zh": "相對地"
        },
        {
          "en": "trail",
          "kk": "trel",
          "pos": "vt. / n.",
          "zh": "vt. 跟蹤；拖；落後；n. 步道，小徑"
        },
        {
          "en": "waste",
          "kk": "west",
          "pos": "vt. / n.",
          "zh": "vt. 浪費；n. 浪費；廢棄物"
        },
        {
          "en": "situation",
          "kk": "͵sɪtʃʊˋeʃən",
          "pos": "n.",
          "zh": "處境，情勢，情況"
        },
        {
          "en": "optimistic",
          "kk": "͵ɑptəˋmɪstɪk",
          "pos": "a.",
          "zh": "樂觀的（與介詞 about 並用）"
        },
        {
          "en": "scary",
          "kk": "ˋskɛrɪ",
          "pos": "a.",
          "zh": "可怕的"
        },
        {
          "en": "overwhelming",
          "kk": "͵ovɚˋhwɛlmɪŋ",
          "pos": "a.",
          "zh": "令人無法招架的；壓倒性的",
          "extra": true
        },
        {
          "en": "volunteer",
          "kk": "͵vɑlənˋtɪr",
          "pos": "vi. / n.",
          "zh": "vi. 自告奮勇；n. 自願者，義工／志工",
          "extra": true
        },
        {
          "en": "adjust",
          "kk": "əˋdʒʌst",
          "pos": "vt. / vi.",
          "zh": "vt. 調整，調節；vi. 適應（與介詞 to 並用）",
          "extra": true
        },
        {
          "en": "issue",
          "kk": "ˋɪʃjʊ",
          "pos": "n. / vt.",
          "zh": "n. （重大）議題；爭議；期刊；問題；vt. 發行，發佈",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "take action",
          "zh": "採取措施（= take measures）",
          "example": "Let’s take action before it is too late.",
          "exampleZh": "我們採取行動以免太遲。"
        },
        {
          "en": "do one´s part to + 原形動詞",
          "zh": "盡某人一己之力做⋯⋯",
          "example": "Kevin did his part to make the event successful.",
          "exampleZh": "凱文盡己之力讓這場活動成功。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-22-p1",
          "title": "Cleaning Up Eagle Lake",
          "text": "Every year, thousands of hikers walk the {1} to Eagle Lake. It is {2} easy compared with other mountain paths, so many families go there. Sadly, some visitors leave plastic bottles and other {3} along the way. Last year, the amount of trash was so {4} that the two park workers could not deal with it. They decided to {5} and asked the public for help. More than fifty people {6} to pick up trash on weekends. \"We all want to {7} protect this place,\" said one of them. Thanks to them, the {8} has improved a lot.",
          "sentences": [
            {
              "en": "Every year, thousands of hikers walk the trail to Eagle Lake.",
              "zh": "每年都有數千名登山客走這條步道前往老鷹湖。"
            },
            {
              "en": "It is relatively easy compared with other mountain paths, so many families go there.",
              "zh": "和其他山路相比，它相對地容易，所以許多家庭都會去。"
            },
            {
              "en": "Sadly, some visitors leave plastic bottles and other waste along the way.",
              "zh": "可惜的是，有些遊客會沿途留下塑膠瓶和其他廢棄物。"
            },
            {
              "en": "Last year, the amount of trash was so overwhelming that the two park workers could not deal with it.",
              "zh": "去年，垃圾量多到令人無法招架，兩名園區人員根本處理不來。"
            },
            {
              "en": "They decided to take action and asked the public for help.",
              "zh": "他們決定採取措施，向大眾求助。"
            },
            {
              "en": "More than fifty people volunteered to pick up trash on weekends.",
              "zh": "超過五十人自告奮勇在週末撿垃圾。"
            },
            {
              "en": "\"We all want to do our part to protect this place,\" said one of them.",
              "zh": "「我們都想盡一己之力保護這個地方。」其中一人說。"
            },
            {
              "en": "Thanks to them, the situation has improved a lot.",
              "zh": "多虧了他們，情況已經改善很多。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "trail",
              "options": [
                "trial",
                "issue",
                "volunteer",
                "trail"
              ],
              "answer": "trail",
              "why": "登山客走的是「步道」trail。trial（審判；試驗）字母順序不同，最容易看錯；issue（議題）、volunteer（志工）都不能「走」到湖邊。"
            },
            {
              "no": 2,
              "target": "relatively",
              "options": [
                "hardly",
                "relative",
                "relation",
                "relatively"
              ],
              "answer": "relatively",
              "why": "和其他山路「相比」（compared with），是「相對地」容易，修飾形容詞 easy 用副詞 relatively。hardly（幾乎不）與家庭常去矛盾；relative、relation 不是副詞。"
            },
            {
              "no": 3,
              "target": "waste",
              "options": [
                "waste",
                "situation",
                "wasted",
                "waist"
              ],
              "answer": "waste",
              "why": "塑膠瓶等被丟下的東西是「廢棄物」waste。waist（腰）發音相同但不合；wasted 不是名詞；situation（情況）不能被丟在路上。"
            },
            {
              "no": 4,
              "target": "overwhelming",
              "options": [
                "overwhelmed",
                "overwhelming",
                "overwhelmingly",
                "small"
              ],
              "answer": "overwhelming",
              "why": "垃圾量多到處理不來，是「令人無法招架的」overwhelming。overwhelmed 形容「感到招架不住的」人；overwhelmingly 是副詞；small（少的）與文意相反。"
            },
            {
              "no": 5,
              "target": "take action",
              "options": [
                "take active",
                "taking action",
                "take place",
                "take action"
              ],
              "answer": "take action",
              "why": "向大眾求助，是「採取措施」take action，decided to 後接原形。taking 不是原形；active 是形容詞；take place（發生；舉辦）語意不通。"
            },
            {
              "no": 6,
              "target": "volunteer",
              "options": [
                "volunteered",
                "wasted",
                "adjusted",
                "volunteering"
              ],
              "answer": "volunteered",
              "why": "「自告奮勇」去撿垃圾是 volunteer to V，過去式 volunteered。volunteering 不能單獨當主要動詞；wasted（浪費）、adjusted（調整）後面不這樣接 to V。"
            },
            {
              "no": 7,
              "target": "do one´s part to + 原形動詞",
              "options": [
                "doing our part to",
                "do our part to",
                "do our part for",
                "do our part"
              ],
              "answer": "do our part to",
              "why": "「盡一己之力做……」是 do one's part to＋原形動詞 protect。少了 to、或用介詞 for 都不能接原形動詞；want to 後接原形，不用 doing。"
            },
            {
              "no": 8,
              "target": "situation",
              "options": [
                "relatively",
                "situated",
                "volunteer",
                "situation"
              ],
              "answer": "situation",
              "why": "垃圾問題改善了，是整體「情況」situation 變好。situated（位於）是形容詞；volunteer（志工）與改善的對象不符；relatively 是副詞。"
            }
          ]
        },
        {
          "id": "2027-01-22-p2",
          "title": "The New Boy in Class",
          "text": "When Alan moved to a new city, the first week was {1}; he was afraid that nobody would talk to him. It took him a month to {2} the new school. In the first math test, he {3} his classmates by twenty points. He did not want to {4} any time, so he studied every afternoon. A student {5} named Joyce helped him twice a week for free. She even taught him how to {6} his desk lamp so that the light would not hurt his eyes. The school also {7} a small guidebook for new students. Now Alan is {8} about the future and believes that things will keep getting better.",
          "sentences": [
            {
              "en": "When Alan moved to a new city, the first week was scary; he was afraid that nobody would talk to him.",
              "zh": "亞倫搬到新城市時，第一週很可怕；他害怕沒有人會跟他說話。"
            },
            {
              "en": "It took him a month to adjust to the new school.",
              "zh": "他花了一個月適應新學校。"
            },
            {
              "en": "In the first math test, he trailed his classmates by twenty points.",
              "zh": "第一次數學考試，他落後同學二十分。"
            },
            {
              "en": "He did not want to waste any time, so he studied every afternoon.",
              "zh": "他不想浪費任何時間，所以每天下午都讀書。"
            },
            {
              "en": "A student volunteer named Joyce helped him twice a week for free.",
              "zh": "一位名叫喬伊絲的學生志工每週免費幫他兩次。"
            },
            {
              "en": "She even taught him how to adjust his desk lamp so that the light would not hurt his eyes.",
              "zh": "她甚至教他怎麼調整檯燈，讓光線不會傷眼睛。"
            },
            {
              "en": "The school also issued a small guidebook for new students.",
              "zh": "學校也發行了一本給新生的小手冊。"
            },
            {
              "en": "Now Alan is optimistic about the future and believes that things will keep getting better.",
              "zh": "現在亞倫對未來很樂觀，相信一切會越來越好。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "scary",
              "options": [
                "scary",
                "scare",
                "scared",
                "enjoyable"
              ],
              "answer": "scary",
              "why": "他很害怕，因為第一週很「可怕」，形容事物用 scary。scared 是「（人）感到害怕的」，最容易混淆；scare 是動詞；enjoyable（愉快的）與文意相反。"
            },
            {
              "no": 2,
              "target": "adjust",
              "options": [
                "adjusting to",
                "adjust to",
                "adjust with",
                "adjust"
              ],
              "answer": "adjust to",
              "why": "「適應」新學校是 adjust to，It took him a month to 後接原形。adjust 少了 to 會變成「調整學校」；adjusting 不是原形；介詞 with 錯。"
            },
            {
              "no": 3,
              "target": "trail",
              "options": [
                "issued",
                "volunteered",
                "trailed",
                "trailing"
              ],
              "answer": "trailed",
              "why": "「落後」同學二十分，trail 當 vt.，trail sb by...。trailing 不能單獨當主要動詞；issued（發行）、volunteered（自告奮勇）都不能和 by twenty points 搭配。"
            },
            {
              "no": 4,
              "target": "waste",
              "options": [
                "wasting",
                "save",
                "waste",
                "issue"
              ],
              "answer": "waste",
              "why": "每天下午都讀書，是不想「浪費」時間 waste time。save（節省）與文意相反；wasting 不是原形；issue（發行）的對象不是時間。"
            },
            {
              "no": 5,
              "target": "volunteer",
              "options": [
                "volunteer",
                "situation",
                "issue",
                "volunteers"
              ],
              "answer": "volunteer",
              "why": "免費幫忙的人是「志工」volunteer，A 後接單數。volunteers 是複數；situation（情況）、issue（議題）都不是人。"
            },
            {
              "no": 6,
              "target": "adjust",
              "options": [
                "waste",
                "trail",
                "adjusting",
                "adjust"
              ],
              "answer": "adjust",
              "why": "讓光線不傷眼睛，要「調整」檯燈 adjust，how to 後接原形。adjusting 不是原形；waste（浪費）、trail（拖；跟蹤）都不能讓光線變舒服。"
            },
            {
              "no": 7,
              "target": "issue",
              "options": [
                "trailed",
                "issued",
                "issuing",
                "wasted"
              ],
              "answer": "issued",
              "why": "學校「發行」手冊，issue 當 vt.，過去式 issued。issuing 不能單獨當主要動詞；trailed（落後；跟蹤）、wasted（浪費）的受詞不會是給新生的手冊。"
            },
            {
              "no": 8,
              "target": "optimistic",
              "options": [
                "hopeless",
                "optimistically",
                "optimistic",
                "scary"
              ],
              "answer": "optimistic",
              "why": "相信一切會更好，是「樂觀的」be optimistic about。hopeless（絕望的）與文意相反；optimistically 是副詞；scary（可怕的）不合文意。"
            }
          ]
        },
        {
          "id": "2027-01-22-p3",
          "title": "Clean Plates",
          "text": "Every day, our school used to throw away about forty kilograms of food. It was a {1} of money and of the farmers' hard work. Last month, the student newspaper wrote about this serious {2}, and people began to talk about it. The students came up with a simple plan: take only what you can eat. A few weeks later, only ten kilograms were thrown away each day. The students are {3} about reaching zero soon, and other schools now want to {4} save food, too.",
          "sentences": [
            {
              "en": "Every day, our school used to throw away about forty kilograms of food.",
              "zh": "我們學校以前每天都會丟掉大約四十公斤的食物。"
            },
            {
              "en": "It was a waste of money and of the farmers' hard work.",
              "zh": "這是在浪費金錢和農夫的辛勞。"
            },
            {
              "en": "Last month, the student newspaper wrote about this serious issue, and people began to talk about it.",
              "zh": "上個月，學生報紙報導了這個嚴肅的議題，大家也開始討論。"
            },
            {
              "en": "The students came up with a simple plan: take only what you can eat.",
              "zh": "學生們想出一個簡單的計畫：只拿你吃得完的份量。"
            },
            {
              "en": "A few weeks later, only ten kilograms were thrown away each day.",
              "zh": "幾週後，每天只有十公斤被丟掉。"
            },
            {
              "en": "The students are optimistic about reaching zero soon, and other schools now want to do their part to save food, too.",
              "zh": "學生們對很快就能降到零感到樂觀，而其他學校現在也想盡一己之力節省食物。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "waste",
              "options": [
                "waste",
                "trail",
                "wasting",
                "volunteer"
              ],
              "answer": "waste",
              "why": "丟掉食物是金錢的「浪費」，a waste of money，waste 當名詞。wasting 不能接在 a 後面這樣用；trail（步道）、volunteer（志工）語意不通。"
            },
            {
              "no": 2,
              "target": "issue",
              "options": [
                "tissue",
                "trail",
                "issue",
                "issued"
              ],
              "answer": "issue",
              "why": "報紙報導、大家討論的是「議題」issue。issued 是動詞過去式；tissue（面紙）拼字相近但不合；trail（步道）與丟棄食物無關。"
            },
            {
              "no": 3,
              "target": "optimistic",
              "options": [
                "hopeless",
                "optimistically",
                "frightened",
                "optimistic"
              ],
              "answer": "optimistic",
              "why": "丟棄量已大幅減少，所以對達成目標「樂觀」be optimistic about。hopeless（絕望的）、frightened（害怕的）與進展順利不合；optimistically 是副詞。"
            },
            {
              "no": 4,
              "target": "do one´s part to + 原形動詞",
              "options": [
                "do their part for",
                "do their part to",
                "doing their part to",
                "do their part"
              ],
              "answer": "do their part to",
              "why": "「盡一己之力做……」是 do one's part to＋原形動詞 save。少了 to、或用介詞 for 都不能接原形動詞；want to 後接原形，不用 doing。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-25",
      "label": "1/25",
      "words": [
        {
          "en": "exhibition",
          "kk": "͵ɛksəˋbɪʃən",
          "pos": "n.",
          "zh": "展覽會"
        },
        {
          "en": "temporary",
          "kk": "ˋtɛmpə͵rɛrɪ",
          "pos": "a.",
          "zh": "暫時的"
        },
        {
          "en": "poster",
          "kk": "ˋpostɚ",
          "pos": "n.",
          "zh": "海報"
        },
        {
          "en": "album",
          "kk": "ˋælbəm",
          "pos": "n.",
          "zh": "唱片專輯"
        },
        {
          "en": "courage",
          "kk": "ˋkɝɪdʒ",
          "pos": "n.",
          "zh": "勇氣（不可數）"
        },
        {
          "en": "rejection",
          "kk": "rɪˋdʒɛkʃən",
          "pos": "n.",
          "zh": "拒絕，推辭，排斥",
          "extra": true
        },
        {
          "en": "contribute",
          "kk": "kənˋtrɪbjut",
          "pos": "vt. / vi.",
          "zh": "vt. 捐助，貢獻；vi. 促成，導致（與介詞 to 並用）",
          "extra": true
        },
        {
          "en": "blurry",
          "kk": "ˋblɝɪ",
          "pos": "a.",
          "zh": "模糊的",
          "extra": true
        },
        {
          "en": "thread",
          "kk": "θrɛd",
          "pos": "vt. / n.",
          "zh": "vt. 穿線於；n. （縫衣服的）線；頭緒",
          "extra": true
        },
        {
          "en": "innocence",
          "kk": "ˋɪnəsns",
          "pos": "n.",
          "zh": "無罪，清白；純真",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "take shape",
          "zh": "成形，形成",
          "example": "Our plans to build a house started to take shape last spring.",
          "exampleZh": "我們的建屋計畫在去年春天開始成形。"
        },
        {
          "en": "put up... / put... up",
          "zh": "設立／建造⋯⋯；張貼⋯⋯（公告、圖片等）",
          "example": "Some volunteers came together to put up a slide in the local playground.",
          "exampleZh": "一些志願者一起在當地的一座遊樂場建造了溜滑梯。",
          "example2": "A group of volunteers put up signs to guide visitors through the charity market.",
          "example2Zh": "一群志工張貼告示牌為這個慈善市集的遊客指引方向。"
        },
        {
          "en": "from a + Adj. + point of view",
          "zh": "從⋯⋯觀點",
          "example": "From a cultural point of view, this festival holds deep significance for the city.",
          "exampleZh": "從文化觀點來看，這個節慶對該市有很深刻的意義。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-25-p1",
          "title": "Two Weeks at the Gallery",
          "text": "For three years, Zoe sent her photos to magazines, but she received nothing but {1}. It took a lot of {2} to keep trying. One day, a small gallery offered her a {3} space for just two weeks. Slowly, her plan for an {4} began to {5}. Her friends {6} signs all over town, and her brother designed a large {7} with her name and the dates on it. One of the photos was {8} because her hands had been shaking, but it became everyone's favorite.",
          "sentences": [
            {
              "en": "For three years, Zoe sent her photos to magazines, but she received nothing but rejections.",
              "zh": "三年來，柔伊一直把照片寄給雜誌社，但收到的全是拒絕。"
            },
            {
              "en": "It took a lot of courage to keep trying.",
              "zh": "要繼續嘗試需要很大的勇氣。"
            },
            {
              "en": "One day, a small gallery offered her a temporary space for just two weeks.",
              "zh": "有一天，一間小藝廊提供她一個只有兩週的暫時空間。"
            },
            {
              "en": "Slowly, her plan for an exhibition began to take shape.",
              "zh": "慢慢地，她舉辦展覽會的計畫開始成形。"
            },
            {
              "en": "Her friends put up signs all over town, and her brother designed a large poster with her name and the dates on it.",
              "zh": "她的朋友們在鎮上到處張貼告示，她的哥哥則設計了一張印有她名字和日期的大海報。"
            },
            {
              "en": "One of the photos was blurry because her hands had been shaking, but it became everyone's favorite.",
              "zh": "其中一張照片因為她當時手在抖而很模糊，卻成了大家的最愛。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "rejection",
              "options": [
                "directions",
                "rejections",
                "albums",
                "rejected"
              ],
              "answer": "rejections",
              "why": "寄了三年都沒成功，收到的全是「拒絕」rejections。rejected 是動詞形式；directions（方向；說明）拼字相近但不合；albums（唱片專輯）與投稿無關。"
            },
            {
              "no": 2,
              "target": "courage",
              "options": [
                "rejection",
                "courage",
                "courages",
                "encourage"
              ],
              "answer": "courage",
              "why": "一直被拒絕還要繼續嘗試，需要「勇氣」courage，不可數，不加 s。encourage（鼓勵）是動詞；rejection（拒絕）不是堅持下去所需要的。"
            },
            {
              "no": 3,
              "target": "temporary",
              "options": [
                "temporarily",
                "temporary",
                "permanent",
                "blurry"
              ],
              "answer": "temporary",
              "why": "只有兩週，是「暫時的」空間 temporary。permanent（永久的）與文意相反；temporarily 是副詞；blurry（模糊的）不能這樣形容場地。"
            },
            {
              "no": 4,
              "target": "exhibition",
              "options": [
                "exhibition",
                "explanation",
                "innocence",
                "exhibitions"
              ],
              "answer": "exhibition",
              "why": "攝影師在藝廊展出照片，是「展覽會」exhibition。an 後面不能接複數 exhibitions；explanation（解釋）、innocence（清白）都不是藝廊舉辦的活動。"
            },
            {
              "no": 5,
              "target": "take shape",
              "options": [
                "take a shape",
                "take shape of",
                "taking shape",
                "take shape"
              ],
              "answer": "take shape",
              "why": "計畫「成形」是 take shape，began to 後接原形。中間不加 a；taking 不是原形；後面沒有受詞，不加 of。"
            },
            {
              "no": 6,
              "target": "put up... / put... up",
              "options": [
                "putting up",
                "put off",
                "put up",
                "put up with"
              ],
              "answer": "put up",
              "why": "在鎮上到處「張貼」告示是 put up，過去式同形。putting 不能單獨當主要動詞；put off（延後）、put up with（忍受）最容易混淆，但都不合文意。"
            },
            {
              "no": 7,
              "target": "poster",
              "options": [
                "posture",
                "rejection",
                "courage",
                "poster"
              ],
              "answer": "poster",
              "why": "印有名字和日期、用來宣傳的是「海報」poster。posture（姿勢）拼字相近但不合；courage（勇氣）、rejection（拒絕）都不能設計出來。"
            },
            {
              "no": 8,
              "target": "blurry",
              "options": [
                "blurrily",
                "clear",
                "blurry",
                "temporary"
              ],
              "answer": "blurry",
              "why": "拍照時手在抖，照片會「模糊」blurry。clear（清楚的）與文意相反；blurrily 是副詞；temporary（暫時的）與手抖無關。"
            }
          ]
        },
        {
          "id": "2027-01-25-p2",
          "title": "The Tailor's Song",
          "text": "Finn's new {1} has ten songs, and each one tells a story. My favorite is about a tailor who sits by the window and {2} his needle every night. One day, he is wrongly accused of stealing a coat. In the end, a piece of red {3} on the real thief's shirt proves the tailor's {4}. {5}, the song is simple, with only a piano and one voice, but its quiet style may {6} its power. The last song celebrates the {7} of little children, who trust everyone they meet. Finn will {8} half of the money he makes to a children's hospital.",
          "sentences": [
            {
              "en": "Finn's new album has ten songs, and each one tells a story.",
              "zh": "芬恩的新專輯有十首歌，每一首都說了一個故事。"
            },
            {
              "en": "My favorite is about a tailor who sits by the window and threads his needle every night.",
              "zh": "我最喜歡的一首是關於一位裁縫師，他每晚坐在窗邊穿針引線。"
            },
            {
              "en": "One day, he is wrongly accused of stealing a coat.",
              "zh": "有一天，他被誤控偷了一件大衣。"
            },
            {
              "en": "In the end, a piece of red thread on the real thief's shirt proves the tailor's innocence.",
              "zh": "最後，真正小偷襯衫上的一段紅線證明了裁縫師的清白。"
            },
            {
              "en": "From a musical point of view, the song is simple, with only a piano and one voice, but its quiet style may contribute to its power.",
              "zh": "從音樂觀點來看，這首歌很簡單，只有鋼琴和一個人聲，但它安靜的風格或許促成了它的力量。"
            },
            {
              "en": "The last song celebrates the innocence of little children, who trust everyone they meet.",
              "zh": "最後一首歌頌揚小小孩的純真，他們信任遇到的每個人。"
            },
            {
              "en": "Finn will contribute half of the money he makes to a children's hospital.",
              "zh": "芬恩會把賺到的一半收入捐助給一家兒童醫院。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "album",
              "options": [
                "album",
                "poster",
                "thread",
                "albums"
              ],
              "answer": "album",
              "why": "收錄十首歌的是「唱片專輯」album，動詞 has 是單數。albums 是複數；poster（海報）、thread（線）都不會有十首歌。"
            },
            {
              "no": 2,
              "target": "thread",
              "options": [
                "thread",
                "threads",
                "contributes",
                "threading"
              ],
              "answer": "threads",
              "why": "裁縫師把線「穿過」針 thread a needle，與 sits 並列用第三人稱單數 threads。thread 少了 s；threading 形式錯；contributes（捐助）不合文意。"
            },
            {
              "no": 3,
              "target": "thread",
              "options": [
                "courage",
                "threat",
                "innocence",
                "thread"
              ],
              "answer": "thread",
              "why": "留在小偷襯衫上、紅色的是一段「線」a piece of thread。threat（威脅）只差一個字母，最容易看錯；courage（勇氣）、innocence（清白）沒有顏色。"
            },
            {
              "no": 4,
              "target": "innocence",
              "options": [
                "guilt",
                "rejection",
                "innocence",
                "innocent"
              ],
              "answer": "innocence",
              "why": "找到真正的小偷，就證明了裁縫師的「清白」innocence。guilt（有罪）與文意相反；innocent 是形容詞，tailor's 後面要名詞；rejection（拒絕）不合文意。"
            },
            {
              "no": 5,
              "target": "from a + Adj. + point of view",
              "options": [
                "In a musical point of view",
                "From musical a point of view",
                "From a musically point of view",
                "From a musical point of view"
              ],
              "answer": "From a musical point of view",
              "why": "「從音樂觀點來看」是 From a＋形容詞＋point of view。musically 是副詞；第三個字序錯；介詞要用 From，不是 In。"
            },
            {
              "no": 6,
              "target": "contribute",
              "options": [
                "contribute to",
                "contributing to",
                "contribute",
                "contributes to"
              ],
              "answer": "contribute to",
              "why": "contribute 當 vi. 是「促成」，要和 to 並用，may 後接原形。contribute 少了 to 會變成「捐出力量」；contributes、contributing 都不是原形。"
            },
            {
              "no": 7,
              "target": "innocence",
              "options": [
                "guilt",
                "innocently",
                "innocence",
                "innocent"
              ],
              "answer": "innocence",
              "why": "小小孩信任每個人，是「純真」innocence，the 後接名詞。innocent 是形容詞、innocently 是副詞；guilt（罪惡）與文意相反。"
            },
            {
              "no": 8,
              "target": "contribute",
              "options": [
                "contribution",
                "reject",
                "contributing",
                "contribute"
              ],
              "answer": "contribute",
              "why": "把一半收入「捐助」給醫院，contribute A to B，will 後接原形。contributing 不是原形；contribution 是名詞；reject（拒絕）沒有「A to B」的用法。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-26",
      "label": "1/26",
      "words": [
        {
          "en": "pull",
          "kk": "pʊl",
          "pos": "vt. / vi. / n.",
          "zh": "拉，拖"
        },
        {
          "en": "completely",
          "kk": "kəmˋplitlɪ",
          "pos": "adv.",
          "zh": "徹底地"
        },
        {
          "en": "properly",
          "kk": "ˋprɑpɚlɪ",
          "pos": "adv.",
          "zh": "恰當地，妥善地，正確地，適當地"
        },
        {
          "en": "practically",
          "kk": "ˋpræktɪklɪ",
          "pos": "adv.",
          "zh": "實際地，簡直，幾乎"
        },
        {
          "en": "work",
          "kk": "wɝk",
          "pos": "vt. / vi. / n.",
          "zh": "vt. & vi. 工作；n. 工作（不可數）；作品；vi. 運轉，運行；有效"
        },
        {
          "en": "addiction",
          "kk": "əˋdɪkʃən",
          "pos": "n.",
          "zh": "上癮（與介詞 to 並用）",
          "extra": true
        },
        {
          "en": "urge",
          "kk": "ɝdʒ",
          "pos": "vt. / n.",
          "zh": "vt. 力勸，激勵；n. 強烈的欲望，衝動",
          "extra": true
        },
        {
          "en": "scroll",
          "kk": "skrol",
          "pos": "vt. / n. / vi.",
          "zh": "vt. 使滾動或展開；n. 捲軸；vi. 捲動螢幕",
          "extra": true
        },
        {
          "en": "rhythm",
          "kk": "ˋrɪðəm",
          "pos": "n.",
          "zh": "韻律；節奏",
          "extra": true
        },
        {
          "en": "frustrating",
          "kk": "ˋfrʌstretɪŋ",
          "pos": "a.",
          "zh": "令人灰心的，令人沮喪的",
          "extra": true
        },
        {
          "en": "be addicted to",
          "kk": "bi əˋdɪktɪd tu",
          "pos": "phr.",
          "zh": "對⋯⋯上癮",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "pull sb in",
          "zh": "吸引某人",
          "example": "The first few seconds of the video pulled Amber in, so she kept watching.",
          "exampleZh": "這支影片開始的幾秒鐘吸引了安柏，所以她就一直看下去了。"
        },
        {
          "en": "By the time + S + 過去式動詞, S + 過去式∕過去完成式",
          "zh": "等到⋯⋯時，⋯⋯（已經⋯⋯）",
          "example": "By the time Colin made it to the station, the train had already left.",
          "exampleZh": "柯林趕到車站時，火車已經開走了。",
          "example2": "By the time her mom finally returned home, Sally had already fallen asleep.",
          "example2Zh": "等到媽媽終於回家的時候，莎莉已經睡著了。"
        },
        {
          "en": "fall behind",
          "zh": "落後",
          "example": "Sherry fell behind with her schoolwork.",
          "exampleZh": "雪莉的功課落後了。"
        },
        {
          "en": "be glued to sth",
          "zh": "目不轉睛地看某物",
          "example": "My son’s eyes are glued to the computer screen all day long.",
          "exampleZh": "我兒子的眼睛整天都盯著電腦螢幕看。",
          "example2": "The kids were glued to their tablets during dinner.",
          "example2Zh": "孩子們吃晚餐時一直目不轉睛地盯著平板看。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-26-p1",
          "title": "Just Five More Minutes",
          "text": "Every night, Eric plans to look at his phone for only five minutes. He {1} from one video to the next, and each one {2}. {3} he turned off the phone last night, the whole family had already fallen asleep. Eric {4} his phone, and this {5} is hurting his life. He feels sleepy in class, so he has {6} in math. His mother often {7} him to leave his phone in the living room at night. He knows she is right, but the {8} to check it is hard to fight.",
          "sentences": [
            {
              "en": "Every night, Eric plans to look at his phone for only five minutes.",
              "zh": "每天晚上，艾瑞克都打算只看五分鐘手機。"
            },
            {
              "en": "He scrolls from one video to the next, and each one pulls him in.",
              "zh": "他捲動螢幕，看完一支影片又看下一支，每一支都吸引著他。"
            },
            {
              "en": "By the time he turned off the phone last night, the whole family had already fallen asleep.",
              "zh": "昨晚等到他關掉手機時，全家人都已經睡著了。"
            },
            {
              "en": "Eric is addicted to his phone, and this addiction is hurting his life.",
              "zh": "艾瑞克對手機上癮，而這種上癮正在傷害他的生活。"
            },
            {
              "en": "He feels sleepy in class, so he has fallen behind in math.",
              "zh": "他上課時昏昏欲睡，所以數學已經落後了。"
            },
            {
              "en": "His mother often urges him to leave his phone in the living room at night.",
              "zh": "他媽媽常力勸他晚上把手機留在客廳。"
            },
            {
              "en": "He knows she is right, but the urge to check it is hard to fight.",
              "zh": "他知道媽媽是對的，但想查看手機的衝動很難抗拒。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "scroll",
              "options": [
                "urges",
                "scrolls",
                "scroll",
                "scrolling"
              ],
              "answer": "scrolls",
              "why": "看完一支又一支影片，是在「捲動螢幕」scroll，主詞 He 用 scrolls。scroll 少了 s；scrolling 不能單獨當主要動詞；urges（力勸）要接人當受詞。"
            },
            {
              "no": 2,
              "target": "pull sb in",
              "options": [
                "pulls him in",
                "pull him in",
                "pulls him on",
                "pulls in him"
              ],
              "answer": "pulls him in",
              "why": "「吸引某人」是 pull sb in，代名詞放中間；主詞 each one 是單數，用 pulls。pulls in him 字序錯；pull 少了 s；介副詞 on 錯。"
            },
            {
              "no": 3,
              "target": "By the time + S + 過去式動詞, S + 過去式∕過去完成式",
              "options": [
                "On time",
                "By the time",
                "By time",
                "In time"
              ],
              "answer": "By the time",
              "why": "「等到……時，已經……」是 By the time＋過去式，主要子句用過去完成式 had fallen。By time 少了 the；In time（及時）、On time（準時）後面都不能直接接子句。"
            },
            {
              "no": 4,
              "target": "be addicted to",
              "options": [
                "addicts to",
                "is addicted",
                "is addicted with",
                "is addicted to"
              ],
              "answer": "is addicted to",
              "why": "「對……上癮」是 be addicted to。is addicted 少了 to 不能接受詞；介詞 with 錯；addicts to 不是這個用法。"
            },
            {
              "no": 5,
              "target": "addiction",
              "options": [
                "addiction",
                "addition",
                "rhythm",
                "addicted"
              ],
              "answer": "addiction",
              "why": "this 後面要名詞，指前面說的「上癮」addiction。addicted 是形容詞；addition（增加；加法）拼字相近最容易看錯；rhythm（節奏）不合文意。"
            },
            {
              "no": 6,
              "target": "fall behind",
              "options": [
                "fallen behind",
                "falling behind",
                "fallen in",
                "fell behind"
              ],
              "answer": "fallen behind",
              "why": "上課想睡，所以數學「落後」，has 後接過去分詞 fallen behind。fell、falling 形式錯；fallen in（掉進去；塌陷）不合文意。"
            },
            {
              "no": 7,
              "target": "urge",
              "options": [
                "urging",
                "urge",
                "urges",
                "scrolls"
              ],
              "answer": "urges",
              "why": "媽媽「力勸」他，urge sb to V，主詞單數且有 often，用 urges。urge 少了 s；urging 不能單獨當主要動詞；scrolls（捲動）的受詞不是人。"
            },
            {
              "no": 8,
              "target": "urge",
              "options": [
                "urge",
                "rhythm",
                "urgent",
                "urges"
              ],
              "answer": "urge",
              "why": "很想查看手機的是「衝動」the urge to V，動詞 is 是單數。urges 是複數；urgent（緊急的）是形容詞；rhythm（節奏）語意不通。"
            }
          ]
        },
        {
          "id": "2027-01-26-p2",
          "title": "Learning the Drums",
          "text": "Mei wanted to learn the drums, but the first month was {1} because her hands would not do what she wanted. \"You are not holding the sticks {2},\" said her teacher, and he showed her the right way. He also told her to listen for the {3}, the steady beat under the song. His advice {4}, and she sounded much better within a week. Soon she was in the music room so often that she was {5} living there. One day, her teacher played a video of a famous {6} by a jazz drummer. Mei {7} the screen and {8} forgot about dinner.",
          "sentences": [
            {
              "en": "Mei wanted to learn the drums, but the first month was frustrating because her hands would not do what she wanted.",
              "zh": "小梅想學打鼓，但第一個月令人沮喪，因為她的手總是不聽使喚。"
            },
            {
              "en": "\"You are not holding the sticks properly,\" said her teacher, and he showed her the right way.",
              "zh": "「妳沒有正確地握鼓棒。」老師說，並示範了正確的方法。"
            },
            {
              "en": "He also told her to listen for the rhythm, the steady beat under the song.",
              "zh": "他還要她仔細聽節奏，也就是歌曲底下穩定的拍子。"
            },
            {
              "en": "His advice worked, and she sounded much better within a week.",
              "zh": "他的建議有效，不到一週她就打得好多了。"
            },
            {
              "en": "Soon she was in the music room so often that she was practically living there.",
              "zh": "很快地，她太常待在音樂教室，簡直就像住在那裡。"
            },
            {
              "en": "One day, her teacher played a video of a famous work by a jazz drummer.",
              "zh": "有一天，老師播放了一位爵士鼓手知名作品的影片。"
            },
            {
              "en": "Mei was glued to the screen and completely forgot about dinner.",
              "zh": "小梅目不轉睛地盯著螢幕，徹底忘了晚餐。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "frustrating",
              "options": [
                "frustrate",
                "relaxing",
                "frustrated",
                "frustrating"
              ],
              "answer": "frustrating",
              "why": "手不聽使喚，所以第一個月「令人沮喪」，形容事物用 frustrating。frustrated 形容「感到沮喪的」人，最容易混淆；frustrate 是動詞；relaxing（令人放鬆的）與文意相反。"
            },
            {
              "no": 2,
              "target": "properly",
              "options": [
                "proper",
                "property",
                "properly",
                "improperly"
              ],
              "answer": "properly",
              "why": "老師接著示範正確方法，可見她沒有「正確地」握鼓棒 not ... properly。improperly 與 not 合起來意思相反；proper 是形容詞；property（財產）拼字相近但不合。"
            },
            {
              "no": 3,
              "target": "rhythm",
              "options": [
                "urge",
                "addiction",
                "rhythm",
                "scroll"
              ],
              "answer": "rhythm",
              "why": "逗號後解釋是穩定的拍子，就是「節奏」rhythm。urge（衝動）、scroll（捲軸）、addiction（上癮）都不是歌曲裡能聽的拍子。"
            },
            {
              "no": 4,
              "target": "work",
              "options": [
                "worked",
                "urged",
                "working",
                "pulled"
              ],
              "answer": "worked",
              "why": "一週內就進步很多，可見建議「有效」，work 當 vi.，過去式 worked。working 不能單獨當主要動詞；pulled（拉）、urged（力勸）語意不通。"
            },
            {
              "no": 5,
              "target": "practically",
              "options": [
                "practical",
                "practically",
                "proper",
                "practice"
              ],
              "answer": "practically",
              "why": "太常待在那裡，「簡直」像住在那裡一樣 practically。practical、proper 是形容詞，不能修飾 living there；practice 是名詞或動詞。"
            },
            {
              "no": 6,
              "target": "work",
              "options": [
                "work",
                "works",
                "urge",
                "worker"
              ],
              "answer": "work",
              "why": "鼓手的「作品」，a 後接單數 a famous work by...。works 是複數；worker（工人）後面接 by a jazz drummer 語意不通；urge（衝動）不合文意。"
            },
            {
              "no": 7,
              "target": "be glued to sth",
              "options": [
                "glued to",
                "was glued to",
                "was glued on",
                "were glued to"
              ],
              "answer": "was glued to",
              "why": "「目不轉睛地看」是 be glued to，主詞 Mei 單數、過去式用 was。介詞 on 錯；were 與單數主詞不一致；glued to 少了 be 動詞。"
            },
            {
              "no": 8,
              "target": "completely",
              "options": [
                "complete",
                "completion",
                "incomplete",
                "completely"
              ],
              "answer": "completely",
              "why": "看得太入迷，「徹底」忘了晚餐，修飾動詞 forgot 用副詞 completely。complete、incomplete 是形容詞；completion 是名詞。"
            }
          ]
        },
        {
          "id": "2027-01-26-p3",
          "title": "Ten Meters of Paper",
          "text": "Last week, our class went to a museum to see a painted {1} that is more than ten meters long. It is kept rolled up in a heavy glass box. To open the box, the guard gave its handle a strong {2}. Then two people in white gloves slowly rolled out the paper for us. It shows a busy market, and the painter {3} on it for six years. \"Please do not {4} the paper,\" the guard told a boy who had reached out his hand, \"or it may tear.\"",
          "sentences": [
            {
              "en": "Last week, our class went to a museum to see a painted scroll that is more than ten meters long.",
              "zh": "上週，我們班去博物館看一幅超過十公尺長的彩繪捲軸。"
            },
            {
              "en": "It is kept rolled up in a heavy glass box.",
              "zh": "它平時捲起來收在一個厚重的玻璃箱裡。"
            },
            {
              "en": "To open the box, the guard gave its handle a strong pull.",
              "zh": "為了打開箱子，警衛用力拉了一下把手。"
            },
            {
              "en": "Then two people in white gloves slowly rolled out the paper for us.",
              "zh": "接著兩個戴白手套的人慢慢為我們展開紙張。"
            },
            {
              "en": "It shows a busy market, and the painter worked on it for six years.",
              "zh": "上面畫著熱鬧的市集，畫家花了六年的時間在這上面工作。"
            },
            {
              "en": "\"Please do not pull the paper,\" the guard told a boy who had reached out his hand, \"or it may tear.\"",
              "zh": "「請不要拉紙張，」警衛對一個伸出手的男孩說，「不然可能會破掉。」"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "scroll",
              "options": [
                "pull",
                "addiction",
                "rhythm",
                "scroll"
              ],
              "answer": "scroll",
              "why": "可以捲起來又展開、長達十公尺的是「捲軸」scroll。rhythm（節奏）、addiction（上癮）、pull（拉）都不能畫上圖案。"
            },
            {
              "no": 2,
              "target": "pull",
              "options": [
                "pull",
                "rhythm",
                "pulled",
                "scroll"
              ],
              "answer": "pull",
              "why": "為了打開箱子，用力「拉」把手一下，pull 當名詞，give sth a pull。pulled 是動詞過去式；rhythm（節奏）、scroll（捲軸）不能這樣給把手。"
            },
            {
              "no": 3,
              "target": "work",
              "options": [
                "working",
                "work",
                "worked",
                "urged"
              ],
              "answer": "worked",
              "why": "花六年「在這幅畫上工作」work on，過去式 worked。work 與單數主詞、時態都不合；working 不能單獨當主要動詞；urged（力勸）的受詞是人。"
            },
            {
              "no": 4,
              "target": "pull",
              "options": [
                "urge",
                "work",
                "pull",
                "pulling"
              ],
              "answer": "pull",
              "why": "會讓紙破掉的動作是「拉」pull，do not 後接原形。pulling 不是原形；urge（力勸）、work（工作）都不會把紙弄破。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-27",
      "label": "1/27",
      "words": [
        {
          "en": "anxious",
          "kk": "ˋæŋkʃəs",
          "pos": "a.",
          "zh": "焦慮的；渴望的"
        },
        {
          "en": "put",
          "kk": "pʊt",
          "pos": "vt.",
          "zh": "放置"
        },
        {
          "en": "interrupt",
          "kk": "͵ɪntəˋrʌpt",
          "pos": "vt.",
          "zh": "干擾，打擾；（使）打斷"
        },
        {
          "en": "set",
          "kk": "sɛt",
          "pos": "n. / vt.",
          "zh": "n. 一組／套；場景；vt. 放置；設定；（電影等）以⋯⋯為背景"
        },
        {
          "en": "schedule",
          "kk": "ˋskɛdʒʊl",
          "pos": "vt. / n.",
          "zh": "vt. 安排，計劃；n. 日程／計畫表"
        },
        {
          "en": "clever",
          "kk": "ˋklɛvɚ",
          "pos": "adj.",
          "zh": "聰明的；絕妙的，巧妙的"
        },
        {
          "en": "concentration",
          "kk": "͵kɑnsɛnˋtreʃən",
          "pos": "n.",
          "zh": "專心，聚集，專注（力）；集中、濃度",
          "extra": true
        },
        {
          "en": "concentrate",
          "kk": "ˋkɑnsɛn͵tret",
          "pos": "n. / vi. / vt.",
          "zh": "n. 濃縮物；vi. & vt. 集中；vi. 專注，專心，集中",
          "extra": true
        },
        {
          "en": "distraction",
          "kk": "dɪˋstrækʃən",
          "pos": "n.",
          "zh": "分散注意力的事物",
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
          "en": "put sth on",
          "zh": "將某物調成／設成⋯⋯（模式）",
          "example": "You should put your phone on silent mode before going to bed.",
          "exampleZh": "睡覺前，你應該將手機設成靜音模式。"
        },
        {
          "en": "face down",
          "zh": "正面朝下地",
          "example": "Jason put his phone face down on the table.",
          "exampleZh": "傑森把手機正面朝下放在桌上。"
        },
        {
          "en": "stay on track",
          "zh": "按計畫進行，保持正軌",
          "example": "Lisa makes a to-do list every morning to stay on track.",
          "exampleZh": "麗莎每天早上都會列待辦清單，讓自己按計畫做事。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-27-p1",
          "title": "One Quiet Hour at a Time",
          "text": "Final exams were coming, but Ivy could not {1} on her books. Every few minutes, a new message {2} her. Her brother told her that the phone was her biggest {3}. She decided to {4} silent mode and leave it {5} on a shelf so that she could not see the screen. She also made a {6} that showed what to study each hour, and it helped her {7}. After each hour, she {8} herself with a small piece of chocolate.",
          "sentences": [
            {
              "en": "Final exams were coming, but Ivy could not concentrate on her books.",
              "zh": "期末考快到了，但艾薇無法專心看書。"
            },
            {
              "en": "Every few minutes, a new message interrupted her.",
              "zh": "每隔幾分鐘就有新訊息打擾她。"
            },
            {
              "en": "Her brother told her that the phone was her biggest distraction.",
              "zh": "她哥哥告訴她，手機是最會分散她注意力的事物。"
            },
            {
              "en": "She decided to put it on silent mode and leave it face down on a shelf so that she could not see the screen.",
              "zh": "她決定把手機設成靜音模式，並正面朝下放在架子上，這樣就看不到螢幕。"
            },
            {
              "en": "She also made a schedule that showed what to study each hour, and it helped her stay on track.",
              "zh": "她還做了一張計畫表，列出每個小時要讀什麼，這幫助她按計畫進行。"
            },
            {
              "en": "After each hour, she rewarded herself with a small piece of chocolate.",
              "zh": "每過一個小時，她就用一小塊巧克力獎賞自己。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "concentrate",
              "options": [
                "interrupt",
                "concentrate",
                "concentration",
                "concentrating"
              ],
              "answer": "concentrate",
              "why": "「專心」看書是 concentrate on，could not 後接原形。concentrating 不是原形；concentration 是名詞；interrupt（打斷）不和 on 搭配。"
            },
            {
              "no": 2,
              "target": "interrupt",
              "options": [
                "interrupted",
                "rewarded",
                "interrupting",
                "concentrated"
              ],
              "answer": "interrupted",
              "why": "訊息一直來，「打擾」她讀書 interrupted。interrupting 不能單獨當主要動詞；concentrated（專注）的受詞不是人；rewarded（獎賞）與無法專心不合。"
            },
            {
              "no": 3,
              "target": "distraction",
              "options": [
                "distract",
                "distraction",
                "concentration",
                "direction"
              ],
              "answer": "distraction",
              "why": "手機害她不能專心，是「分散注意力的事物」distraction。concentration（專注力）與文意相反；direction（方向）拼字相近但不合；distract 是動詞。"
            },
            {
              "no": 4,
              "target": "put sth on",
              "options": [
                "putting it on",
                "put it on",
                "put it off",
                "put on it"
              ],
              "answer": "put it on",
              "why": "「把手機設成……模式」是 put sth on，代名詞 it 放中間。put on it 字序錯；decided to 後接原形，不用 putting；put it off（延後）最容易混淆，但不合文意。"
            },
            {
              "no": 5,
              "target": "face down",
              "options": [
                "faces down",
                "face down",
                "face downs",
                "down face"
              ],
              "answer": "face down",
              "why": "看不到螢幕，是「正面朝下地」放 face down，形式固定。down face 字序錯；faces、downs 都多了 s。"
            },
            {
              "no": 6,
              "target": "schedule",
              "options": [
                "distraction",
                "reward",
                "scheduled",
                "schedule"
              ],
              "answer": "schedule",
              "why": "列出每個小時要讀什麼的是「計畫表」schedule。scheduled 是動詞形式；reward（獎賞）、distraction（分散注意力的事物）都不會列出讀書內容。"
            },
            {
              "no": 7,
              "target": "stay on track",
              "options": [
                "stay in track",
                "stay on track",
                "stayed on track",
                "stay on a track"
              ],
              "answer": "stay on track",
              "why": "「按計畫進行」是 stay on track，中間不加 a。介詞 in 錯；help sb 後接原形，不用 stayed。"
            },
            {
              "no": 8,
              "target": "reward",
              "options": [
                "interrupted",
                "scheduled",
                "rewarding",
                "rewarded"
              ],
              "answer": "rewarded",
              "why": "讀完一小時吃巧克力，是「獎賞」自己 reward sb with sth。rewarding 不能單獨當主要動詞；interrupted（打斷）、scheduled（安排）不和 with chocolate 搭配。"
            }
          ]
        },
        {
          "id": "2027-01-27-p2",
          "title": "Quiet, Please!",
          "text": "Our drama club is making a short film that is {1} in the 1920s. The story begins in a café, so we built a small {2} in our classroom with old tables and lamps. The director has {3} the shooting for Saturday morning. Ken, who plays a doctor, was so {4} at practice that his hands shook. \"{5} your hands in your pockets, and nobody will notice,\" said the director. It was a {6} idea, and the problem was solved. Acting takes great {7}, because one small mistake can ruin a scene. When people laugh at our film, it will be the best {8} for our hard work.",
          "sentences": [
            {
              "en": "Our drama club is making a short film that is set in the 1920s.",
              "zh": "我們戲劇社正在製作一部以 1920 年代為背景的短片。"
            },
            {
              "en": "The story begins in a café, so we built a small set in our classroom with old tables and lamps.",
              "zh": "故事從一家咖啡館開始，所以我們在教室裡用舊桌子和檯燈搭了一個小場景。"
            },
            {
              "en": "The director has scheduled the shooting for Saturday morning.",
              "zh": "導演已經把拍攝安排在星期六早上。"
            },
            {
              "en": "Ken, who plays a doctor, was so anxious at practice that his hands shook.",
              "zh": "飾演醫生的肯在排練時焦慮到雙手發抖。"
            },
            {
              "en": "\"Put your hands in your pockets, and nobody will notice,\" said the director.",
              "zh": "「把手放進口袋裡，就不會有人注意到了。」導演說。"
            },
            {
              "en": "It was a clever idea, and the problem was solved.",
              "zh": "那是個絕妙的點子，問題也解決了。"
            },
            {
              "en": "Acting takes great concentration, because one small mistake can ruin a scene.",
              "zh": "演戲需要高度的專注力，因為一個小錯誤就可能毀掉一場戲。"
            },
            {
              "en": "When people laugh at our film, it will be the best reward for our hard work.",
              "zh": "當大家看我們的影片而開懷大笑時，那將是我們努力的最佳回報。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "set",
              "options": [
                "sat",
                "put",
                "set",
                "sets"
              ],
              "answer": "set",
              "why": "電影「以……為背景」是 be set in，過去分詞也是 set。sets 不是過去分詞；sat 是 sit 的過去式，最容易混淆；put（放置）沒有「以某年代為背景」的意思。"
            },
            {
              "no": 2,
              "target": "set",
              "options": [
                "set",
                "sat",
                "schedule",
                "reward"
              ],
              "answer": "set",
              "why": "用桌子和檯燈搭起來的是拍片「場景」a set。sat 是動詞；schedule（計畫表）、reward（回報）都不能用桌子和檯燈搭建。"
            },
            {
              "no": 3,
              "target": "schedule",
              "options": [
                "interrupted",
                "scheduling",
                "scheduled",
                "schedule"
              ],
              "answer": "scheduled",
              "why": "把拍攝「安排」在星期六 schedule sth for＋時間，has 後接過去分詞 scheduled。schedule、scheduling 形式錯；interrupted（打斷）不和 for Saturday 搭配。"
            },
            {
              "no": 4,
              "target": "anxious",
              "options": [
                "anxiety",
                "anxious",
                "anxiously",
                "relaxed"
              ],
              "answer": "anxious",
              "why": "雙手發抖，可見很「焦慮」anxious。relaxed（放鬆的）與文意相反；anxiously 是副詞、anxiety 是名詞，都不能放在 was so 後面。"
            },
            {
              "no": 5,
              "target": "put",
              "options": [
                "Interrupt",
                "Reward",
                "Putting",
                "Put"
              ],
              "answer": "Put",
              "why": "把手「放」進口袋是 put ... in，祈使句用原形。Putting 不是原形；Reward（獎賞）、Interrupt（打斷）的受詞不會是手。"
            },
            {
              "no": 6,
              "target": "clever",
              "options": [
                "clever",
                "cleverly",
                "foolish",
                "cleverness"
              ],
              "answer": "clever",
              "why": "問題解決了，是「絕妙的」點子 clever。foolish（愚蠢的）與文意相反；cleverly 是副詞、cleverness 是名詞，都不能修飾 idea。"
            },
            {
              "no": 7,
              "target": "concentration",
              "options": [
                "concentration",
                "anxious",
                "concentrated",
                "distraction"
              ],
              "answer": "concentration",
              "why": "一個小錯就會毀掉一場戲，所以需要「專注力」concentration。distraction（分散注意力的事物）與文意相反；concentrated、anxious 是形容詞，great 後面要名詞。"
            },
            {
              "no": 8,
              "target": "reward",
              "options": [
                "distraction",
                "reward",
                "schedule",
                "rewarded"
              ],
              "answer": "reward",
              "why": "觀眾的笑聲是努力的「回報」reward for...。rewarded 是動詞形式；distraction（分散注意力的事物）、schedule（計畫表）語意不通。"
            }
          ]
        },
        {
          "id": "2027-01-27-p3",
          "title": "Grandma's Lemonade",
          "text": "On hot days, Grandma makes lemonade from lemon {1}, a thick juice with most of the water taken out. My little sister is always {2} to help, so she runs to the kitchen as soon as she hears the glasses. First, Grandma {3} a big glass jar on the table. Then she pours in the thick juice, adds cold water, and lets my sister mix everything slowly. When the work is done, Grandma {4} her with the first glass.",
          "sentences": [
            {
              "en": "On hot days, Grandma makes lemonade from lemon concentrate, a thick juice with most of the water taken out.",
              "zh": "天氣熱的時候，奶奶會用檸檬濃縮液做檸檬水，那是一種去除大部分水分的濃稠果汁。"
            },
            {
              "en": "My little sister is always anxious to help, so she runs to the kitchen as soon as she hears the glasses.",
              "zh": "我妹妹總是渴望幫忙，所以一聽到玻璃杯的聲音就跑進廚房。"
            },
            {
              "en": "First, Grandma sets a big glass jar on the table.",
              "zh": "首先，奶奶把一個大玻璃罐放在桌上。"
            },
            {
              "en": "Then she pours in the thick juice, adds cold water, and lets my sister mix everything slowly.",
              "zh": "接著她倒入濃稠的果汁，加入冷水，讓妹妹慢慢攪拌均勻。"
            },
            {
              "en": "When the work is done, Grandma rewards her with the first glass.",
              "zh": "完成之後，奶奶會用第一杯檸檬水獎賞她。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "concentrate",
              "options": [
                "distraction",
                "concentrated",
                "concentrate",
                "concentration"
              ],
              "answer": "concentrate",
              "why": "去除水分的濃稠果汁是「濃縮物」，concentrate 當名詞。concentration 是「專注力；濃度」，最容易混淆；concentrated 是形容詞；distraction（分散注意力的事物）不是飲料。"
            },
            {
              "no": 2,
              "target": "anxious",
              "options": [
                "anxiety",
                "anxious",
                "afraid",
                "anxiously"
              ],
              "answer": "anxious",
              "why": "一聽到聲音就跑來，可見很「渴望」幫忙 be anxious to V。afraid（害怕）與文意相反；anxiously 是副詞、anxiety 是名詞，不能這樣放在 is always 後面。"
            },
            {
              "no": 3,
              "target": "set",
              "options": [
                "sits",
                "set",
                "sets",
                "setting"
              ],
              "answer": "sets",
              "why": "把罐子「放置」在桌上是 set，描述平常習慣，主詞單數用 sets。set 時態與前後不一致；setting 不能單獨當主要動詞；sits（坐）後面不能這樣接受詞。"
            },
            {
              "no": 4,
              "target": "reward",
              "options": [
                "reward",
                "interrupts",
                "rewards",
                "rewarding"
              ],
              "answer": "rewards",
              "why": "幫忙完成後得到第一杯，是「獎賞」她 rewards her with...。reward 少了 s；rewarding 不能單獨當主要動詞；interrupts（打斷）不合文意。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-28",
      "label": "1/28",
      "words": [
        {
          "en": "advance",
          "kk": "ədˋvæns",
          "pos": "vt. / vi. / n.",
          "zh": "vt. 促進；vi. 前進，行進；n. 進步；預付款"
        },
        {
          "en": "reduce",
          "kk": "rɪˋdjus",
          "pos": "vt.",
          "zh": "使減少；使淪為"
        },
        {
          "en": "designer",
          "kk": "dɪˋzaɪnɚ",
          "pos": "n.",
          "zh": "設計師"
        },
        {
          "en": "structure",
          "kk": "ˋstrʌktʃɚ",
          "pos": "n.",
          "zh": "結構；建築物"
        },
        {
          "en": "plastic",
          "kk": "ˋplæstɪk",
          "pos": "n. / a.",
          "zh": "n. 塑膠；a. 塑膠的"
        },
        {
          "en": "metal",
          "kk": "ˋmɛtl",
          "pos": "n. / adj.",
          "zh": "n. 金屬；adj. 堅強的"
        },
        {
          "en": "limb",
          "kk": "lɪm",
          "pos": "n.",
          "zh": "四肢之一；肢，腿"
        },
        {
          "en": "benefit",
          "kk": "ˋbɛnəfɪt",
          "pos": "n. / vt. / vi.",
          "zh": "n. 利益；益處；vt. 有益於；使受益；vi. 獲益（與介詞 from 並用）"
        },
        {
          "en": "digital",
          "kk": "ˋdɪdʒɪtl",
          "pos": "a.",
          "zh": "數位的",
          "extra": true
        },
        {
          "en": "concrete",
          "kk": "ˋkɑnkrit",
          "pos": "a. / n. / vt.",
          "zh": "a. 具體的；n. 混凝土；vt. 用混凝土覆蓋",
          "extra": true
        },
        {
          "en": "dental",
          "kk": "ˋdɛntl",
          "pos": "a.",
          "zh": "牙齒的",
          "extra": true
        },
        {
          "en": "equipment",
          "kk": "ɪˋkwɪpmənt",
          "pos": "n.",
          "zh": "裝備，設備；器材，配備（集合名詞，不可數）",
          "extra": true
        },
        {
          "en": "construction",
          "kk": "kənˋstrʌkʃən",
          "pos": "n.",
          "zh": "施工，建造；建築",
          "extra": true
        },
        {
          "en": "transportation",
          "kk": "͵trænspɚˋteʃən",
          "pos": "n.",
          "zh": "交通；交通運輸（工具）（不可數）",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "a range of...",
          "zh": "各種不同的⋯⋯",
          "example": "The restaurant serves a range of dishes, from local specialties to international cuisine.",
          "exampleZh": "這家餐廳提供各種菜餚，從地方名菜到國際料理都有。"
        },
        {
          "en": "benefit from...",
          "zh": "從……中獲益",
          "example": "Everyone will benefit from the new road.",
          "exampleZh": "那條新路會造福每個人。",
          "example2": "Local restaurants benefited from the increase in tourists.",
          "example2Zh": "當地餐廳受益於遊客數增加。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-28-p1",
          "title": "A New Arm for Sam",
          "text": "Three years ago, Sam lost his left arm in an accident, and losing a {1} changed his whole life. Last month, a {2} named Rosa made him a new arm with a 3D printer. First, she created a {3} model on her computer. Then the machine printed most of the parts in {4}, which is light and cheap. Only a few small parts were made of {5}, because they had to be as strong as steel. Thanks to this {6} in technology, Sam can now hold a cup by himself. The low price is another {7}, and Rosa hopes that more people will {8} her work.",
          "sentences": [
            {
              "en": "Three years ago, Sam lost his left arm in an accident, and losing a limb changed his whole life.",
              "zh": "三年前，山姆在一場意外中失去左臂，失去肢體改變了他的一生。"
            },
            {
              "en": "Last month, a designer named Rosa made him a new arm with a 3D printer.",
              "zh": "上個月，一位名叫蘿莎的設計師用 3D 列印機為他做了一隻新手臂。"
            },
            {
              "en": "First, she created a digital model on her computer.",
              "zh": "首先，她在電腦上建立了一個數位模型。"
            },
            {
              "en": "Then the machine printed most of the parts in plastic, which is light and cheap.",
              "zh": "接著機器用又輕又便宜的塑膠印出大部分零件。"
            },
            {
              "en": "Only a few small parts were made of metal, because they had to be as strong as steel.",
              "zh": "只有幾個小零件是用金屬做的，因為它們必須像鋼鐵一樣堅固。"
            },
            {
              "en": "Thanks to this advance in technology, Sam can now hold a cup by himself.",
              "zh": "多虧這項科技進步，山姆現在可以自己拿杯子了。"
            },
            {
              "en": "The low price is another benefit, and Rosa hopes that more people will benefit from her work.",
              "zh": "低廉的價格是另一項益處，蘿莎希望有更多人能從她的作品中獲益。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "limb",
              "options": [
                "metal",
                "limp",
                "climb",
                "limb"
              ],
              "answer": "limb",
              "why": "手臂是「四肢之一」limb。limp（跛行）、climb（攀爬）拼字相近但不合；metal（金屬）與失去手臂無關。"
            },
            {
              "no": 2,
              "target": "designer",
              "options": [
                "design",
                "designing",
                "structure",
                "designer"
              ],
              "answer": "designer",
              "why": "製作手臂的蘿莎是「設計師」designer。design（設計）、designing 不是人；structure（結構）不會有 Rosa 這個名字。"
            },
            {
              "no": 3,
              "target": "digital",
              "options": [
                "dental",
                "digitally",
                "digital",
                "digit"
              ],
              "answer": "digital",
              "why": "在電腦上建立的是「數位的」模型 digital model。dental（牙齒的）做的是手臂，所以不合；digitally 是副詞；digit（數字）是名詞。"
            },
            {
              "no": 4,
              "target": "plastic",
              "options": [
                "structure",
                "concrete",
                "plastic",
                "transportation"
              ],
              "answer": "plastic",
              "why": "又輕又便宜、能用來列印的材料是「塑膠」plastic。concrete（混凝土）很重；transportation（交通運輸）、structure（結構）都不是材料。"
            },
            {
              "no": 5,
              "target": "metal",
              "options": [
                "limb",
                "paper",
                "metal",
                "mental"
              ],
              "answer": "metal",
              "why": "要像鋼鐵一樣堅固，所以用「金屬」metal。mental（心理的）拼字相近最容易看錯；paper（紙）不堅固；limb（肢體）不是材料。"
            },
            {
              "no": 6,
              "target": "advance",
              "options": [
                "limb",
                "advance",
                "advanced",
                "advances"
              ],
              "answer": "advance",
              "why": "讓山姆能拿杯子的是科技的「進步」，advance 當名詞，this 後接單數。advances 是複數；advanced 是形容詞；limb（肢體）不和 in technology 搭配。"
            },
            {
              "no": 7,
              "target": "benefit",
              "options": [
                "beneficial",
                "limb",
                "benefits",
                "benefit"
              ],
              "answer": "benefit",
              "why": "價格低是另一項「益處」，another 後接單數名詞 benefit。benefits 是複數；beneficial 是形容詞；limb（肢體）語意不通。"
            },
            {
              "no": 8,
              "target": "benefit from...",
              "options": [
                "benefit from",
                "benefit",
                "benefits from",
                "benefit to"
              ],
              "answer": "benefit from",
              "why": "「從……中獲益」是 benefit from，will 後接原形。benefit 少了 from 會變成「有益於她的作品」；benefits 不是原形；介詞 to 錯。"
            }
          ]
        },
        {
          "id": "2027-01-28-p2",
          "title": "Houses from a Printer",
          "text": "Today, some builders use huge printers to make houses. The machine puts down layer after layer of wet {1}, which becomes as hard as stone when it dries. This method needs fewer workers, so it can {2} the cost of a house. The {3} of a small home may take only a few days. However, the {4} is large and heavy, so {5} by truck can be slow. Still, the finished {6} can be strong enough to stand up to storms. Some companies offer {7} styles, from simple cabins to homes with round walls. As the technology continues to {8}, more people may live in printed houses.",
          "sentences": [
            {
              "en": "Today, some builders use huge printers to make houses.",
              "zh": "現今，有些建築業者會用巨大的列印機來蓋房子。"
            },
            {
              "en": "The machine puts down layer after layer of wet concrete, which becomes as hard as stone when it dries.",
              "zh": "機器鋪上一層又一層濕的混凝土，乾了以後就像石頭一樣硬。"
            },
            {
              "en": "This method needs fewer workers, so it can reduce the cost of a house.",
              "zh": "這種方法需要的工人較少，所以可以減少房屋的成本。"
            },
            {
              "en": "The construction of a small home may take only a few days.",
              "zh": "建造一間小房子可能只需要幾天。"
            },
            {
              "en": "However, the equipment is large and heavy, so transportation by truck can be slow.",
              "zh": "不過，設備又大又重，所以用卡車運輸可能很慢。"
            },
            {
              "en": "Still, the finished structure can be strong enough to stand up to storms.",
              "zh": "儘管如此，完成的建築物可以堅固到足以抵擋暴風雨。"
            },
            {
              "en": "Some companies offer a range of styles, from simple cabins to homes with round walls.",
              "zh": "有些公司提供各種不同的風格，從簡單的小木屋到有圓弧牆面的住宅都有。"
            },
            {
              "en": "As the technology continues to advance, more people may live in printed houses.",
              "zh": "隨著這項科技持續前進，可能會有更多人住進列印出來的房子。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "concrete",
              "options": [
                "construction",
                "equipment",
                "transportation",
                "concrete"
              ],
              "answer": "concrete",
              "why": "濕的時候一層層鋪、乾了像石頭一樣硬的是「混凝土」concrete。equipment（設備）、construction（施工）、transportation（交通運輸）都不是會變乾的材料。"
            },
            {
              "no": 2,
              "target": "reduce",
              "options": [
                "raise",
                "reward",
                "reduce",
                "reducing"
              ],
              "answer": "reduce",
              "why": "工人較少，所以能「減少」成本 reduce the cost。raise（提高）與文意相反；reducing 不是原形；reward（獎賞）拼字開頭相近但不合。"
            },
            {
              "no": 3,
              "target": "construction",
              "options": [
                "construct",
                "constructed",
                "construction",
                "instruction"
              ],
              "answer": "construction",
              "why": "蓋房子只要幾天，是「建造」construction，the 後接名詞。construct、constructed 是動詞形式；instruction（指示）拼字相近最容易看錯。"
            },
            {
              "no": 4,
              "target": "equipment",
              "options": [
                "equip",
                "equipment",
                "limb",
                "equipments"
              ],
              "answer": "equipment",
              "why": "又大又重的是列印「設備」equipment，不可數，不加 s，動詞用 is。equip 是動詞；limb（肢體）不合文意。"
            },
            {
              "no": 5,
              "target": "transportation",
              "options": [
                "structure",
                "designer",
                "transportation",
                "translation"
              ],
              "answer": "transportation",
              "why": "用卡車載送是「運輸」transportation by truck。translation（翻譯）拼字相近但不合；structure（建築物）、designer（設計師）不能和 by truck 搭配。"
            },
            {
              "no": 6,
              "target": "structure",
              "options": [
                "structure",
                "lecture",
                "limb",
                "transportation"
              ],
              "answer": "structure",
              "why": "蓋好後能抵擋暴風雨的是「建築物」structure。lecture（演講）拼字相近但不合；limb（肢體）、transportation（交通運輸）都不是蓋出來的東西。"
            },
            {
              "no": 7,
              "target": "a range of...",
              "options": [
                "a range of",
                "a range in",
                "range of",
                "a range"
              ],
              "answer": "a range of",
              "why": "「各種不同的」是 a range of＋複數名詞，後面 from ... to ... 舉例。少了 of 或 a 都不對；介詞 in 錯。"
            },
            {
              "no": 8,
              "target": "advance",
              "options": [
                "advancing",
                "advanced",
                "reduce",
                "advance"
              ],
              "answer": "advance",
              "why": "科技持續「前進」，advance 當 vi.，continues to 後接原形。advancing、advanced 不是原形；reduce（使減少）是及物動詞，也與後文不合。"
            }
          ]
        },
        {
          "id": "2027-01-28-p3",
          "title": "Show Me an Example",
          "text": "Our science teacher asked us for {1} examples of 3D printing, not just general ideas. Lucy talked about her aunt's {2} clinic, where a machine prints false teeth in an hour. Ben showed us a light {3} cup that he had printed at the library. Our teacher said that sharing ideas like these can {4} science, because one person's work often helps another's. She also thinks that these printers {5} schools with little money, since broken parts can be made again at a low price.",
          "sentences": [
            {
              "en": "Our science teacher asked us for concrete examples of 3D printing, not just general ideas.",
              "zh": "自然老師要我們舉出 3D 列印的具體例子，而不只是籠統的想法。"
            },
            {
              "en": "Lucy talked about her aunt's dental clinic, where a machine prints false teeth in an hour.",
              "zh": "露西談到她阿姨的牙科診所，那裡有台機器一小時就能印出假牙。"
            },
            {
              "en": "Ben showed us a light plastic cup that he had printed at the library.",
              "zh": "班給我們看一個他在圖書館印的輕巧塑膠杯。"
            },
            {
              "en": "Our teacher said that sharing ideas like these can advance science, because one person's work often helps another's.",
              "zh": "老師說，分享這類想法能促進科學，因為一個人的成果常能幫助另一個人。"
            },
            {
              "en": "She also thinks that these printers benefit schools with little money, since broken parts can be made again at a low price.",
              "zh": "她也認為這些列印機有益於經費不多的學校，因為壞掉的零件可以用低廉的價格重新製作。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "concrete",
              "options": [
                "concrete",
                "concretely",
                "general",
                "dental"
              ],
              "answer": "concrete",
              "why": "不要籠統的想法，要「具體的」例子 concrete examples，concrete 當形容詞。general（籠統的）與文意相反；concretely 是副詞；dental（牙齒的）只符合其中一個例子，不是老師的要求。"
            },
            {
              "no": 2,
              "target": "dental",
              "options": [
                "mental",
                "rental",
                "dentist",
                "dental"
              ],
              "answer": "dental",
              "why": "做假牙的是「牙科的」診所 dental clinic。mental（心理的）、rental（租賃的）拼字相近但不合；dentist（牙醫）是人，這裡要形容詞。"
            },
            {
              "no": 3,
              "target": "plastic",
              "options": [
                "dental",
                "plastic",
                "limb",
                "designer"
              ],
              "answer": "plastic",
              "why": "又輕、能用 3D 列印機印出來的是「塑膠的」杯子 plastic cup，plastic 當形容詞。dental（牙齒的）、limb（肢體）、designer（設計師）都不能說明杯子的材質。"
            },
            {
              "no": 4,
              "target": "advance",
              "options": [
                "advancing",
                "reduce",
                "advanced",
                "advance"
              ],
              "answer": "advance",
              "why": "一個人的成果能幫助另一個人，所以是「促進」科學，advance 當 vt.，can 後接原形。advancing、advanced 不是原形；reduce（減少）與文意相反。"
            },
            {
              "no": 5,
              "target": "benefit",
              "options": [
                "benefit",
                "benefits",
                "reduce",
                "benefiting"
              ],
              "answer": "benefit",
              "why": "便宜重做零件對學校「有益」，benefit 當 vt.，主詞 printers 複數。benefits 是單數動詞；reduce（減少）與文意不合；benefiting 不能單獨當主要動詞。"
            }
          ]
        }
      ]
    },
    {
      "id": "2027-01-29",
      "label": "1/29",
      "words": [
        {
          "en": "global",
          "kk": "ˋglobl",
          "pos": "a.",
          "zh": "全球的，全世界的"
        },
        {
          "en": "indoor",
          "kk": "ˋɪn͵dor",
          "pos": "a.",
          "zh": "室內的"
        },
        {
          "en": "glance",
          "kk": "glæns",
          "pos": "vi. / n.",
          "zh": "vi. 匆匆瞥視（與介詞 at 並用）；n. 一瞥"
        },
        {
          "en": "reveal",
          "kk": "rɪˋvil",
          "pos": "vt.",
          "zh": "透露，揭露"
        },
        {
          "en": "advantage",
          "kk": "ədˋvæntɪdʒ",
          "pos": "n.",
          "zh": "優勢；優點；便利，益處"
        },
        {
          "en": "decrease",
          "kk": "dɪˋkris",
          "pos": "vt. / vi.",
          "zh": "減少"
        },
        {
          "en": "adopt",
          "kk": "əˋdɑpt",
          "pos": "vt. / vi.",
          "zh": "vt. 採用，採納；接受（新信仰）；vt. & vi. 收養，領養，認養",
          "extra": true
        },
        {
          "en": "stack",
          "kk": "stæk",
          "pos": "vi. / n. / vt.",
          "zh": "vi. （整齊地）堆／疊；n. （整齊的）一堆／疊；vt. 把⋯⋯（整齊地）堆疊起來",
          "extra": true
        },
        {
          "en": "robotic",
          "kk": "roˋbɑtɪk",
          "pos": "a.",
          "zh": "機械的，機器人的",
          "extra": true
        },
        {
          "en": "rectangular",
          "kk": "rɛkˋtæŋgjəlɚ",
          "pos": "a.",
          "zh": "長方形的",
          "extra": true
        },
        {
          "en": "futuristic",
          "kk": "͵fjutʃɚˋɪstɪk",
          "pos": "a.",
          "zh": "未來風格的，超現代的，極其新潮的",
          "extra": true
        }
      ],
      "phrases": [
        {
          "en": "Instead, S + V",
          "zh": "相反地，⋯⋯",
          "example": "Kevin didn’t stay home. Instead, he went out with his friends.",
          "exampleZh": "凱文沒有待在家。相反地，他和朋友出門了。"
        },
        {
          "en": "at first glance",
          "zh": "乍看之下",
          "example": "At first glance, the painting was average. But the more I looked at it, the more I liked it.",
          "exampleZh": "乍看之下，這幅畫沒啥了不起。不過，我越看則越愛。"
        },
        {
          "en": "speed up... / speed... up",
          "zh": "加速",
          "example": "Speed up, or we'll be late.",
          "exampleZh": "快一點，否則我們會遲到。",
          "example2": "The company is trying to speed up the delivery process.",
          "example2Zh": "這間公司正努力加快運送流程。"
        }
      ],
      "passages": [
        {
          "id": "2027-01-29-p1",
          "title": "A Farm without Fields",
          "text": "{1}, the building near the station looks like a big gray box. It is {2}, with two long sides and two short ones, and its plain walls do not {3} what is inside: a farm. There, boxes of vegetables are {4} on shelves from the floor to the ceiling. No sun or rain ever reaches this {5} farm. {6}, the plants grow under pink and blue lights. {7} arms pick the leaves and pack them. With its bright lights and moving machines, the place has a {8} look, like a movie about the year 2100.",
          "sentences": [
            {
              "en": "At first glance, the building near the station looks like a big gray box.",
              "zh": "乍看之下，車站附近的那棟建築物像個灰色的大箱子。"
            },
            {
              "en": "It is rectangular, with two long sides and two short ones, and its plain walls do not reveal what is inside: a farm.",
              "zh": "它是長方形的，有兩個長邊和兩個短邊，樸素的牆面並未透露裡面有什麼：一座農場。"
            },
            {
              "en": "There, boxes of vegetables are stacked on shelves from the floor to the ceiling.",
              "zh": "在那裡，一箱箱蔬菜堆疊在架上，從地板一直到天花板。"
            },
            {
              "en": "No sun or rain ever reaches this indoor farm.",
              "zh": "陽光和雨水都到不了這座室內農場。"
            },
            {
              "en": "Instead, the plants grow under pink and blue lights.",
              "zh": "相反地，植物是在粉紅色和藍色的燈光下生長。"
            },
            {
              "en": "Robotic arms pick the leaves and pack them.",
              "zh": "機械手臂會採收葉菜並包裝。"
            },
            {
              "en": "With its bright lights and moving machines, the place has a futuristic look, like a movie about the year 2100.",
              "zh": "這裡有明亮的燈光和運轉的機器，有種未來風格的樣貌，就像一部描述 2100 年的電影。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "at first glance",
              "options": [
                "At first glance",
                "At first glances",
                "In first glance",
                "At glance first"
              ],
              "answer": "At first glance",
              "why": "「乍看之下」是固定用語 at first glance。介詞要用 At；glance 用單數；第四個字序錯。"
            },
            {
              "no": 2,
              "target": "rectangular",
              "options": [
                "round",
                "rectangle",
                "rectangular",
                "rectangularly"
              ],
              "answer": "rectangular",
              "why": "兩個長邊、兩個短邊，是「長方形的」rectangular。round（圓形的）與描述不合；rectangle 是名詞，前面要有 a；rectangularly 是副詞。"
            },
            {
              "no": 3,
              "target": "reveal",
              "options": [
                "reveal",
                "decrease",
                "revealing",
                "adopt"
              ],
              "answer": "reveal",
              "why": "從外牆看不出裡面是農場，是沒有「透露」reveal，do not 後接原形。revealing 不是原形；adopt（採用）、decrease（減少）後面接 what is inside 語意不通。"
            },
            {
              "no": 4,
              "target": "stack",
              "options": [
                "stacking",
                "decreased",
                "stack",
                "stacked"
              ],
              "answer": "stacked",
              "why": "從地板「堆疊」到天花板，被動 are stacked。stack、stacking 形式不對；decreased（減少）與 on shelves 不能搭配。"
            },
            {
              "no": 5,
              "target": "indoor",
              "options": [
                "indoor",
                "indoors",
                "outdoor",
                "global"
              ],
              "answer": "indoor",
              "why": "陽光和雨水都到不了，是「室內的」農場 indoor。outdoor（戶外的）與文意相反；indoors 是副詞「在室內」，最容易混淆；global（全球的）不合文意。"
            },
            {
              "no": 6,
              "target": "Instead, S + V",
              "options": [
                "Because",
                "Such as",
                "Instead",
                "Instead of"
              ],
              "answer": "Instead",
              "why": "沒有陽光和雨水，「相反地」靠燈光生長，Instead 加逗號再接句子。Instead of 後面接名詞或 V-ing；Because、Such as 都不能單獨加逗號放在完整句子前。"
            },
            {
              "no": 7,
              "target": "robotic",
              "options": [
                "Robotically",
                "Robotic",
                "Global",
                "Robotics"
              ],
              "answer": "Robotic",
              "why": "採收並包裝的是「機械的」手臂 robotic arms。Robotics（機器人學）是名詞；Robotically 是副詞；Global（全球的）不能形容手臂。"
            },
            {
              "no": 8,
              "target": "futuristic",
              "options": [
                "rectangular",
                "traditional",
                "futuristically",
                "futuristic"
              ],
              "answer": "futuristic",
              "why": "像描述 2100 年的電影，是「未來風格的」futuristic。traditional（傳統的）與文意相反；futuristically 是副詞；rectangular（長方形的）和燈光、機器帶來的感覺無關。"
            }
          ]
        },
        {
          "id": "2027-01-29-p2",
          "title": "Vegetables from the Classroom",
          "text": "Feeding everyone on Earth is a {1} problem that no single country can solve alone. City farms have one clear {2}: fresh vegetables do not have to travel far. This can {3} the amount of fuel that trucks use. Special lights also {4} the growth of plants, so farmers can pick them earlier. Our school has {5} this idea and now grows its own salad. Yesterday, I {6} at the lunch menu for a second and saw the words \"from Class 2B.\" There was a {7} of clean plates on the table, and soon every plate was full.",
          "sentences": [
            {
              "en": "Feeding everyone on Earth is a global problem that no single country can solve alone.",
              "zh": "餵飽地球上的每個人是全球的問題，沒有任何一個國家能獨力解決。"
            },
            {
              "en": "City farms have one clear advantage: fresh vegetables do not have to travel far.",
              "zh": "城市農場有一個明顯的優點：新鮮蔬菜不必運送很遠。"
            },
            {
              "en": "This can decrease the amount of fuel that trucks use.",
              "zh": "這可以減少卡車使用的燃料量。"
            },
            {
              "en": "Special lights also speed up the growth of plants, so farmers can pick them earlier.",
              "zh": "特殊的燈光也能加速植物生長，讓農夫可以更早採收。"
            },
            {
              "en": "Our school has adopted this idea and now grows its own salad.",
              "zh": "我們學校已經採用這個點子，現在會自己種生菜。"
            },
            {
              "en": "Yesterday, I glanced at the lunch menu for a second and saw the words \"from Class 2B.\"",
              "zh": "昨天，我匆匆瞥了午餐菜單一眼，看到「來自 2B 班」的字樣。"
            },
            {
              "en": "There was a stack of clean plates on the table, and soon every plate was full.",
              "zh": "桌上有一疊乾淨的盤子，很快每個盤子都裝滿了。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "global",
              "options": [
                "globe",
                "globally",
                "global",
                "indoor"
              ],
              "answer": "global",
              "why": "地球上每個人都有關、一國無法解決，是「全球的」問題 global。globe（地球儀）是名詞、globally 是副詞；indoor（室內的）不合文意。"
            },
            {
              "no": 2,
              "target": "advantage",
              "options": [
                "advantages",
                "disadvantage",
                "advantageous",
                "advantage"
              ],
              "answer": "advantage",
              "why": "不必運送很遠是好處，所以是「優點」advantage，one 後接單數。disadvantage（缺點）與文意相反；advantages 是複數；advantageous 是形容詞。"
            },
            {
              "no": 3,
              "target": "decrease",
              "options": [
                "increase",
                "decreasing",
                "decrease",
                "glance"
              ],
              "answer": "decrease",
              "why": "不必運很遠，所以能「減少」燃料 decrease。increase（增加）與文意相反；decreasing 不是原形；glance（瞥視）不能直接接受詞。"
            },
            {
              "no": 4,
              "target": "speed up... / speed... up",
              "options": [
                "speeding up",
                "slow down",
                "speed up",
                "speeds up"
              ],
              "answer": "speed up",
              "why": "可以更早採收，是因為燈光「加速」生長 speed up，主詞 lights 複數。slow down（減慢）與文意相反；speeds 是單數動詞；speeding 不能單獨當主要動詞。"
            },
            {
              "no": 5,
              "target": "adopt",
              "options": [
                "adopting",
                "decreased",
                "adopted",
                "stacked"
              ],
              "answer": "adopted",
              "why": "學校「採用」這個點子 adopt an idea，has 後接過去分詞 adopted。adopting 形式錯；stacked（堆疊）、decreased（減少）的受詞不會是點子。"
            },
            {
              "no": 6,
              "target": "glance",
              "options": [
                "glancing",
                "glance",
                "revealed",
                "glanced"
              ],
              "answer": "glanced",
              "why": "只看了一秒，是「匆匆瞥視」glance at，Yesterday 用過去式。glance 時態錯；glancing 不能單獨當主要動詞；revealed（透露）不和 at 搭配。"
            },
            {
              "no": 7,
              "target": "stack",
              "options": [
                "glance",
                "stacks",
                "stack",
                "stacked"
              ],
              "answer": "stack",
              "why": "桌上是一「疊」盤子 a stack of plates，a 後接單數。stacks 是複數；glance（一瞥）語意不通；stacked 是動詞形式。"
            }
          ]
        },
        {
          "id": "2027-01-29-p3",
          "title": "The Cat by the Window",
          "text": "Last winter, my aunt {1} a little gray cat from an animal shelter. \"I took one {2} at him and knew he was the one,\" she said. Thanks to kind people like her, the number of homeless cats in our town has {3}. At first, the cat was afraid of everything and hid under the bed all day. Then my aunt {4} some boxes next to the window so that he could climb up and watch the birds. Now that is his favorite place in the house.",
          "sentences": [
            {
              "en": "Last winter, my aunt adopted a little gray cat from an animal shelter.",
              "zh": "去年冬天，我阿姨從動物收容所領養了一隻小灰貓。"
            },
            {
              "en": "\"I took one glance at him and knew he was the one,\" she said.",
              "zh": "「我看了他一眼，就知道是他了。」她說。"
            },
            {
              "en": "Thanks to kind people like her, the number of homeless cats in our town has decreased.",
              "zh": "多虧有像她這樣善良的人，我們鎮上流浪貓的數量已經減少了。"
            },
            {
              "en": "At first, the cat was afraid of everything and hid under the bed all day.",
              "zh": "一開始，這隻貓什麼都怕，整天躲在床底下。"
            },
            {
              "en": "Then my aunt stacked some boxes next to the window so that he could climb up and watch the birds.",
              "zh": "後來阿姨在窗邊把一些箱子堆疊起來，讓牠可以爬上去看小鳥。"
            },
            {
              "en": "Now that is his favorite place in the house.",
              "zh": "現在那裡是牠在家裡最喜歡的地方。"
            }
          ],
          "blanks": [
            {
              "no": 1,
              "target": "adopt",
              "options": [
                "adopting",
                "stacked",
                "adopted",
                "adapted"
              ],
              "answer": "adopted",
              "why": "從收容所「領養」貓是 adopt，過去式 adopted。adapted（改編；使適應）只差一個字母，最容易看錯；adopting 不能單獨當主要動詞；stacked（堆疊）不合文意。"
            },
            {
              "no": 2,
              "target": "glance",
              "options": [
                "reveal",
                "glances",
                "glance",
                "stack"
              ],
              "answer": "glance",
              "why": "看一眼是 take one glance at，one 後接單數。glances 是複數；stack（一疊）不和 at him 搭配；reveal（透露）是動詞。"
            },
            {
              "no": 3,
              "target": "decrease",
              "options": [
                "decreasing",
                "revealed",
                "increased",
                "decreased"
              ],
              "answer": "decreased",
              "why": "善心人士領養，所以流浪貓數量「減少」，decrease 當 vi.，has 後接 decreased。increased（增加）與文意相反；decreasing 形式錯；revealed（揭露）是及物動詞，後面缺受詞。"
            },
            {
              "no": 4,
              "target": "stack",
              "options": [
                "stacked",
                "glanced",
                "stacking",
                "stack"
              ],
              "answer": "stacked",
              "why": "讓貓能往上爬，要把箱子「堆疊起來」，stack 當 vt.，過去式 stacked。stack 時態與單數主詞都不合；stacking 不能單獨當主要動詞；glanced（瞥視）不能直接接受詞。"
            }
          ]
        }
      ]
    }
  ]
};
