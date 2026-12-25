// Curated kaomoji (颜表情 / text emoticons), grouped into browse categories.
// Every item carries labels for all five site locales; loadKaomoji() validates
// them at build time, so adding an item without a translation fails loudly.

const loc = (en, ja, zhCn, zhTw, ko) => ({ en, ja, 'zh-cn': zhCn, 'zh-tw': zhTw, ko });

const item = (text, en, ja, zhCn, zhTw, ko) => ({
  text,
  labels: loc(en, ja, zhCn, zhTw, ko),
});

export const KAOMOJI_LOCALES = ['en', 'ja', 'zh-cn', 'zh-tw', 'ko'];

export const KAOMOJI_CATEGORIES = [
  {
    key: 'happy',
    icon: '😄',
    color: '#f59e0b',
    names: loc('Happy', '嬉しい', '开心', '開心', '기쁨'),
    taglines: loc(
      'Smiles, laughs and little celebrations',
      '笑顔と大笑い、小さな喜び',
      '开怀大笑与小小的庆祝',
      '開懷大笑與小小的慶祝',
      '환하게 웃고 작게 축하할 때',
    ),
    items: [
      item('(≧▽≦)', 'Big grin', 'ニコニコ', '开心大笑', '開心大笑', '활짝 웃음'),
      item('(๑˃̵ᴗ˂̵)', 'Blissful smile', 'にっこり', '满足微笑', '滿足微笑', '흐뭇한 미소'),
      item('(｡•̀ᴗ-)✧', 'Wink and sparkle', 'ウインク', '俏皮眨眼', '俏皮眨眼', '윙크 반짝'),
      item('ヽ(✿ﾟ▽ﾟ)ノ', 'Cheerful cheer', 'わーい', '欢呼雀跃', '歡呼雀躍', '신나서 환호'),
      item('(*^▽^*)', 'Happy face', '嬉しい顔', '开开心心', '開開心心', '기쁜 얼굴'),
      item('(☆▽☆)', 'Starry-eyed joy', 'キラキラ', '星星眼', '星星眼', '반짝이는 눈'),
      item('(≧∇≦)ﾉ', 'Excited hello', 'やっほー', '兴奋招呼', '興奮招呼', '신난 인사'),
      item('(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', 'Magic sparkle', '魔法キラキラ', '撒花魔法', '撒花魔法', '마법 반짝'),
      item('(o´▽`o)', 'Contented grin', 'ごきげん', '心情大好', '心情大好', '기분 좋음'),
      item('(＾▽＾)', 'Simple smile', 'ほほえみ', '温柔微笑', '溫柔微笑', '부드러운 미소'),
    ],
  },
  {
    key: 'love',
    icon: '💕',
    color: '#ec4899',
    names: loc('Love', 'ラブ', '恋爱', '戀愛', '사랑'),
    taglines: loc(
      'Hearts, kisses and sweet nothings',
      'ハート、キス、甘い言葉',
      '爱心、亲亲与甜蜜告白',
      '愛心、親親與甜蜜告白',
      '하트, 뽀뽀, 달콤한 고백',
    ),
    items: [
      item('(｡♥‿♥｡)', 'Heart eyes', 'ハート目', '爱心眼', '愛心眼', '하트 눈'),
      item('(´,,•ω•,,)♡', 'Blushing love', '照れハート', '害羞示爱', '害羞示愛', '수줍은 사랑'),
      item('(๑•́ ₃ •̀๑)', 'Kissy face', 'ちゅっ', '嘟嘴亲亲', '嘟嘴親親', '뽀뽀'),
      item('(*˘︶˘*).｡*♡', 'Sweet kiss', '甘いキス', '甜蜜飞吻', '甜蜜飛吻', '달콤한 키스'),
      item('(´ε｀ )♡', 'Little kiss', 'キス顔', '亲一口', '親一口', '쪽'),
      item('(ღ˘⌣˘ღ)', 'Loving smile', 'ラブラブ', '满眼爱意', '滿眼愛意', '사랑 가득'),
      item('(っ˘з(˘⌣˘ )', 'Cuddle kiss', 'ぎゅっとキス', '抱抱亲亲', '抱抱親親', '안고 뽀뽀'),
      item('♡(˃͈ દ ˂͈ ༶ )', 'Shy heartbeat', 'ドキドキ', '小鹿乱撞', '小鹿亂撞', '두근두근'),
      item('(灬º‿º灬)♡', 'Warm love', 'ぽかぽか', '暖心来袭', '暖心來襲', '따뜻한 마음'),
      item('(◍•ᴗ•◍)❤', 'Love you', '大好き', '喜欢你', '喜歡你', '너 좋아'),
    ],
  },
  {
    key: 'shy',
    icon: '☺️',
    color: '#f472b6',
    names: loc('Shy', '照れ', '害羞', '害羞', '수줍음'),
    taglines: loc(
      'Blushes, bashful peeks and stolen glances',
      '照れ顔とちらり視線',
      '脸红、捂脸与偷偷看你',
      '臉紅、摀臉與偷偷看你',
      '볼 빨개짐, 수줍은 시선',
    ),
    items: [
      item('(⁄ ⁄•⁄ω⁄•⁄ ⁄)', 'Super shy', 'すごく照れ', '超级害羞', '超級害羞', '몹시 수줍음'),
      item('(*/ω＼*)', 'Covering face', '顔を隠す', '捂脸害羞', '摀臉害羞', '얼굴 가림'),
      item('(｡>﹏<｡)', 'Shy fidget', 'もじもじ', '害羞扭捏', '害羞扭捏', '수줍게 꼼지락'),
      item('(〃▽〃)', 'Blushing smile', '赤ら顔', '脸红微笑', '臉紅微笑', '빨개진 미소'),
      item('(〃ω〃)', 'Blushing cheeks', '照れ顔', '脸红红', '臉紅紅', '볼 빨개짐'),
      item('(〃ﾉωﾉ)', 'Shy wave', '照れ手', '害羞招手', '害羞招手', '수줍은 손짓'),
      item('(●´ω｀●)', 'Soft blush', 'ほんわか', '软萌脸红', '軟萌臉紅', '몽글몽글'),
      item('(´∀｀)', 'Awkward grin', 'てれ笑い', '不好意思', '不好意思', '멋쩍은 웃음'),
      item('(つω`｡)', 'Bashful peek', 'ちら見', '偷偷看你', '偷偷看你', '몰래 엿보기'),
      item('(*/▽＼*)', 'Shy giggle', '照れ笑い', '害羞偷笑', '害羞偷笑', '수줍은 웃음'),
    ],
  },
  {
    key: 'sad',
    icon: '😢',
    color: '#60a5fa',
    names: loc('Sad', '悲しい', '难过', '難過', '슬픔'),
    taglines: loc(
      'Tears, sighs and comforting sympathy',
      '涙、ため息、寄り添う気持ち',
      '眼泪、叹气与委屈巴巴',
      '眼淚、嘆氣與委屈巴巴',
      '눈물, 한숨, 위로가 필요할 때',
    ),
    items: [
      item('(╥﹏╥)', 'Streaming tears', '大泣き', '泪流满面', '淚流滿面', '펑펑 울기'),
      item('(´；ω；`)', 'Holding back tears', '涙ぐむ', '强忍泪水', '強忍淚水', '눈물 참기'),
      item('(T_T)', 'Crying face', '泣き顔', '呜呜哭泣', '嗚嗚哭泣', '엉엉 울기'),
      item('(ToT)', 'Wailing', '号泣', '哇哇大哭', '哇哇大哭', '대성통곡'),
      item('(ノД`)・゜・。', 'Running away crying', '泣きながら逃げる', '哭着跑开', '哭著跑開', '울며 도망'),
      item('(；д；)', 'Sobbing', 'しくしく', '抽泣不止', '抽泣不止', '흐느끼기'),
      item('(｡╯︵╰｡)', 'Heartbroken', '悲しみ', '心碎难过', '心碎難過', '슬픔에 잠김'),
      item('(´;Д;`)', 'Despair', '絶望', '绝望叹气', '絕望嘆氣', '절망'),
      item('(｡•́︿•̀｡)', 'Downcast', 'しょんぼり', '委屈巴巴', '委屈巴巴', '시무룩'),
      item('(╯︵╰,)', 'Teary sigh', 'ため息', '委屈落泪', '委屈落淚', '눈물 나는 한숨'),
    ],
  },
  {
    key: 'angry',
    icon: '😤',
    color: '#ef4444',
    names: loc('Angry', '怒り', '生气', '生氣', '화남'),
    taglines: loc(
      'Table flips, side-eyes and huffing',
      '机返し、ジト目、ぷんぷん',
      '掀桌、斜眼与气鼓鼓',
      '掀桌、斜眼與氣鼓鼓',
      '책상 뒤집기, 째려보기, 삐침',
    ),
    items: [
      item('(╯°□°)╯︵ ┻━┻', 'Flip the table', '机をひっくり返す', '掀桌', '掀桌', '책상 뒤집기'),
      item('(ノಠ益ಠ)ノ彡┻━┻', 'Furious table flip', '激おこ机返し', '暴怒掀桌', '暴怒掀桌', '격분 책상 뒤집기'),
      item('(＃`д´)', 'Grinding teeth', '怒り顔', '咬牙切齿', '咬牙切齒', '이 갈기'),
      item('(｀皿´＃)', 'Raging', 'ぷんぷん', '气愤不已', '氣憤不已', '화가 잔뜩'),
      item('(｀へ´)', 'Sulking', 'すねる', '赌气', '賭氣', '삐침'),
      item('(￣^￣)', 'Huffy', 'ふんっ', '不服气', '不服氣', '콧방귀'),
      item('(눈_눈)', 'Annoyed stare', 'ジト目', '无语凝视', '無語凝視', '째려보기'),
      item('(￢_￢)', 'Side-eye', '横目', '斜眼嫌弃', '斜眼嫌棄', '곁눈질'),
      item('(¬_¬)', 'Suspicious look', '疑いの目', '怀疑眼神', '懷疑眼神', '의심의 눈초리'),
      item('(•̀へ •́ ╮ )', 'Pouting threat', '怒り構え', '气呼呼', '氣呼呼', '부글부글'),
    ],
  },
  {
    key: 'surprised',
    icon: '😲',
    color: '#8b5cf6',
    names: loc('Surprised', 'びっくり', '惊讶', '驚訝', '놀람'),
    taglines: loc(
      'Shocked faces and wide-eyed gasps',
      'びっくり顔と目を丸くする瞬間',
      '目瞪口呆与吃惊的瞬间',
      '目瞪口呆與吃驚的瞬間',
      '깜짝 놀라고 눈이 커질 때',
    ),
    items: [
      item('(⊙_⊙)', 'Wide-eyed', '目を丸くする', '目瞪口呆', '目瞪口呆', '눈이 동그래짐'),
      item('(°ロ°)', 'Jaw dropped', '口あんぐり', '大吃一惊', '大吃一驚', '입이 쩍'),
      item('Σ(°Д°;)', 'Shocked', '衝撃', '震惊了', '震驚了', '충격'),
      item('(o_O)', 'Confused surprise', 'ぽかん', '一脸懵', '一臉懵', '멍때림'),
      item('(O_O)', 'Stunned', '呆然', '惊呆了', '驚呆了', '어리둥절'),
      item('(ﾟдﾟ;)', 'Startled', 'びっくり顔', '吓了一跳', '嚇了一跳', '깜짝'),
      item('(⊙o⊙)', 'Oh wow', 'おおっ', '哇哦', '哇喔', '우와'),
      item('(・□・;)', 'Speechless shock', '言葉を失う', '吃惊语塞', '吃驚語塞', '말 잃음'),
      item('(ﾟ◇ﾟ)', 'Dumbfounded', 'あぜん', '愕然', '愕然', '어안벙벙'),
      item('(°o°)', 'Little gasp', '小さな驚き', '小小惊讶', '小小驚訝', '살짝 놀람'),
    ],
  },
  {
    key: 'cute',
    icon: '🧸',
    color: '#fb923c',
    names: loc('Cute', 'かわいい', '卖萌', '賣萌', '귀여움'),
    taglines: loc(
      'Soft, huggable and adorable',
      'もふもふで愛らしい',
      '软萌可爱，想抱抱',
      '軟萌可愛，想抱抱',
      '폭신하고 사랑스러운',
    ),
    items: [
      item('ʕ•ᴥ•ʔ', 'Bear cub', 'くま', '小熊', '小熊', '곰돌이'),
      item('(◕ᴗ◕✿)', 'Flower smile', 'お花スマイル', '花花微笑', '花花微笑', '꽃 미소'),
      item('(｡･ω･｡)', 'Soft and cozy', 'もふもふ', '软乎乎', '軟呼呼', '폭신폭신'),
      item('(づ｡◕‿‿◕｡)づ', 'Big hug', 'ぎゅーっ', '求抱抱', '求抱抱', '안아줘'),
      item('(❁´◡`❁)', 'Blossom joy', '花マル', '萌化微笑', '萌化微笑', '꽃처럼 미소'),
      item('(•ө•)♡', 'Tiny heart', 'ちっちゃなハート', '小小心心', '小小心心', '작은 하트'),
      item('≧ω≦', 'Giggling', 'くすくす', '偷笑', '偷笑', '킥킥'),
      item('(๑•◡•๑)', 'Sweet eyes', 'つぶらな瞳', '水汪汪', '水汪汪', '초롱초롱'),
      item('(ﾉ´ヮ`)ﾉ*: ･ﾟ', 'Happy sprinkle', 'ぱらぱら', '开心转圈', '開心轉圈', '신나게 빙글빙글'),
      item('(´｡• ᵕ •｡`)', 'Gentle smile', 'やさしい笑顔', '乖巧微笑', '乖巧微笑', '순한 미소'),
    ],
  },
  {
    key: 'animal',
    icon: '🐱',
    color: '#22c55e',
    names: loc('Animals', '動物', '动物', '動物', '동물'),
    taglines: loc(
      'Cats, bears, bunnies and other little friends',
      'ネコ、クマ、うさぎたち',
      '猫咪、小熊、兔兔和小动物',
      '貓咪、小熊、兔兔和小動物',
      '고양이, 곰, 토끼 친구들',
    ),
    items: [
      item('(=^･ω･^=)', 'Happy cat', 'ネコ', '开心猫咪', '開心貓咪', '행복한 고양이'),
      item('(ฅ´ω`ฅ)', 'Cat paws', 'ネコの手', '猫咪招手', '貓咪招手', '고양이 앞발'),
      item('(・(ｪ)・)', 'Little bear', 'こぐま', '呆萌小熊', '呆萌小熊', '아기 곰'),
      item('(´・(oo)・｀)', 'Piggy snout', 'ブタ', '小猪哼哼', '小豬哼哼', '꿀꿀 돼지'),
      item('(•ㅅ•)', 'Bunny face', 'うさぎ', '兔兔', '兔兔', '토끼'),
      item('(ↀ Д ↀ)', 'Grumpy cat', '不機嫌なネコ', '凶凶猫', '兇兇貓', '심통난 고양이'),
      item('≽^•⩊•^≼', 'Content cat', 'ご満悦ネコ', '得意猫咪', '得意貓咪', '흐뭇한 고양이'),
      item('(ᵔᴥᵔ)', 'Puppy smile', '子犬', '狗狗微笑', '狗狗微笑', '강아지 미소'),
      item('(・⊝・)', 'Sheepish', 'ヒツジ', '小绵羊', '小綿羊', '양'),
      item('(ΦωΦ)', 'Cheeky cat', 'にやけネコ', '坏笑猫猫', '壞笑貓貓', '씨익 웃는 고양이'),
    ],
  },
  {
    key: 'cheer',
    icon: '💪',
    color: '#0ea5e9',
    names: loc('Cheer', '応援', '加油', '加油', '응원'),
    taglines: loc(
      'Fighting spirit, salutes and pep talks',
      'やる気、敬礼、応援',
      '打气、敬礼与元气满满',
      '打氣、敬禮與元氣滿滿',
      '응원, 경례, 힘내기',
    ),
    items: [
      item('(ง •̀_•́)ง', 'Fists up', 'やる気', '加油鼓劲', '加油鼓勁', '파이팅'),
      item('(๑•̀ㅂ•́)و✧', 'Determined', '頑張るぞ', '干劲满满', '幹勁滿滿', '의욕 충만'),
      item('ᕦ(ò_óˇ)ᕤ', 'Flexing', '力こぶ', '秀肌肉', '秀肌肉', '근육 자랑'),
      item('＼(^o^)／', 'Yay', 'やったー', '太棒啦', '太棒啦', '만세'),
      item('(•̀ᴗ•́)و', 'You can do it', 'できる', '一定可以', '一定可以', '할 수 있어'),
      item("(ง'̀-'́)ง", 'Ready to fight', '闘志', '冲呀', '衝呀', '덤벼'),
      item('(ﾉ>ω<)ﾉ', 'Cheering jump', '応援ジャンプ', '开心加油', '開心加油', '응원 점프'),
      item('(๑•̀ㅁ•́๑)✧', 'Confident wink', '自信満々', '自信满满', '自信滿滿', '자신만만'),
      item('(￣^￣)ゞ', 'Salute', '敬礼', '敬礼', '敬禮', '경례'),
      item('٩(ˊᗜˋ*)و', 'Go for it', 'いっくぞー', '冲鸭', '衝鴨', '가자'),
    ],
  },
  {
    key: 'daily',
    icon: '☕',
    color: '#64748b',
    names: loc('Everyday', '日常', '日常', '日常', '일상'),
    taglines: loc(
      'Shrugs, yawns, apologies and everyday moods',
      '肩をすくめたり、あくびしたり',
      '摊手、打盹、道歉与日常心情',
      '攤手、打盹、道歉與日常心情',
      '어깨 으쓱, 하품, 사과, 일상 표정',
    ),
    items: [
      item('¯\\_(ツ)_/¯', 'Shrug', 'お手上げ', '摊手耸肩', '攤手聳肩', '어깨 으쓱'),
      item('( ͡° ͜ʖ ͡°)', 'Lenny face', 'ニヤリ', '意味深长', '意味深長', '의미심장'),
      item('(・_・)', 'Blank look', '無表情', '面无表情', '面無表情', '무표정'),
      item('(￣▽￣)', 'Relaxed', 'のんびり', '悠闲自在', '悠閒自在', '여유로움'),
      item('(￣▽￣)ノ', 'Casual wave', 'じゃあね', '挥手再见', '揮手再見', '손 흔들기'),
      item('(^_^;)', 'Awkward laugh', '苦笑い', '尴尬笑笑', '尷尬笑笑', '쓴웃음'),
      item('(=_=)', 'Speechless', 'あきれ顔', '无语', '無語', '어이없음'),
      item('(－_－) zzZ', 'Sleepy', '眠たい', '犯困打盹', '犯困打盹', '졸림'),
      item('(～﹃～)~zZ', 'Fast asleep', 'すやすや', '呼呼大睡', '呼呼大睡', '쿨쿨 잠'),
      item('m(_ _)m', 'Apology', 'ごめんなさい', '鞠躬道歉', '鞠躬道歉', '사과'),
    ],
  },
];

// One highlight from each category, shown in the home page preview.
export const KAOMOJI_FEATURED = [
  'happy-01',
  'love-01',
  'shy-01',
  'sad-01',
  'angry-01',
  'surprised-01',
  'cute-01',
  'animal-01',
  'cheer-01',
  'daily-01',
];

export function loadKaomoji() {
  const seenText = new Set();
  const categories = KAOMOJI_CATEGORIES.map((cat, idx) => {
    for (const code of KAOMOJI_LOCALES) {
      if (!cat.names?.[code]) throw new Error(`[kaomoji:${cat.key}] missing name for ${code}`);
      if (!cat.taglines?.[code]) throw new Error(`[kaomoji:${cat.key}] missing tagline for ${code}`);
    }
    const items = cat.items.map((it, i) => {
      for (const code of KAOMOJI_LOCALES) {
        if (!it.labels?.[code]) {
          throw new Error(`[kaomoji:${cat.key}] missing label for ${code}: ${it.text}`);
        }
      }
      if (seenText.has(it.text)) throw new Error(`[kaomoji:${cat.key}] duplicate text: ${it.text}`);
      seenText.add(it.text);
      return {
        id: `${cat.key}-${String(i + 1).padStart(2, '0')}`,
        text: it.text,
        labels: it.labels,
        categoryKey: cat.key,
      };
    });
    return {
      key: cat.key,
      icon: cat.icon,
      color: cat.color,
      kind: 'kaomoji',
      names: cat.names,
      taglines: cat.taglines,
      items,
      seq: idx,
    };
  });

  const all = categories.flatMap((c) => c.items);
  const byId = new Map(all.map((k) => [k.id, k]));
  const featured = KAOMOJI_FEATURED.map((id) => {
    const k = byId.get(id);
    if (!k) throw new Error(`[kaomoji] featured id not found: ${id}`);
    return k;
  });

  return { categories, all, byId, featured };
}
