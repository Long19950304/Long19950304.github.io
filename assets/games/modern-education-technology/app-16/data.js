/* =========================================================
   English Quest · 数据层
   五类学生 / 五站主题 / 题库 / 诊断 / 内联 SVG 插画
   每个类型题库 14–16 题，每局随机抽题并打乱选项
   ========================================================= */

const TYPES = [
  {
    id: 'foundation',
    no: '01',
    name: '基础薄弱型',
    tag: '输入地基',
    world: '拼读山谷',
    emoji: '🧱',
    accent: '#ff9a62',
    img: 'blocks',
    pick: 6,
    story: '第 1 站 · 拼读山谷：这里的单词都丢了声音。帮它们找回读音、拆开长句，山谷才会放行。',
    desc: '单词忘得快、音标不熟、基础断层。不是懒，是缺拼读和拆句的工具。',
    pains: [
      '看到单词不会读：不会音标，只会死记字母，听读跟不上',
      '背了很快忘，分不清名词 / 动词',
      '单词单独认识，拼成长句看不懂，分不清主干',
      '给中文，翻不出简单句子，不知道时态怎么套',
      '看得懂题干，但选项里的语法考点识别不出来'
    ],
    focus: ['音标拼读', '词性分辨', '句子主干', '中译英起步'],
    goal: '先补“输入底层”：能读、能拆、能写最简单的句子，再谈技巧。',
    nce: '对应上课卡点：跟读模仿跟不上、课文读不顺、背课文非常痛苦。',
    badge: '拼读启明星',
    rounds: [
      {
        kind: 'choice', label: '音标 · 认读', img: 'cat', audio: 'cat',
        prompt: '单词 cat 的正确音标是哪一个？',
        options: ['/kæt/', '/ket/', '/kɑːt/', '/sæt/'],
        answer: 0,
        explain: 'a 在“辅音 + a + 辅音”的闭音节里读 /æ/，所以 cat = /kæt/。点“听单词”跟读三遍：cat—cat—cat。'
      },
      {
        kind: 'choice', label: '拼读 · 词族', img: 'map', audio: 'map',
        prompt: '哪一个单词和 map 押韵（结尾音相同）？',
        options: ['cap', 'cup', 'mop'],
        answer: 0,
        explain: '-ap 家族：map, cap, nap, tap。抓住词尾 -ap 一起记，会读一个就会读一串。'
      },
      {
        kind: 'classify', label: '词性分辨', img: 'blocks',
        prompt: '把下面 6 个单词送进正确的词性盒子',
        buckets: [
          { id: 'n', label: '名词 n.' },
          { id: 'v', label: '动词 v.' },
          { id: 'adj', label: '形容词 adj.' }
        ],
        items: [
          { t: 'apple', b: 'n' },
          { t: 'run', b: 'v' },
          { t: 'happy', b: 'adj' },
          { t: 'river', b: 'n' },
          { t: 'jump', b: 'v' },
          { t: 'tall', b: 'adj' }
        ],
        explain: '名词 = 人 / 物 / 地点；动词 = 动作；形容词 = “……的”。先判断词性再记意思，背词才不会乱。'
      },
      {
        kind: 'tokens', label: '拆句 · 找主干', img: 'sentence',
        prompt: '点出句子的 ①主语 和 ②谓语（只选这两块）',
        tokens: ['My', 'sister', 'likes', 'music', 'very', 'much.'],
        answer: [0, 1, 2],
        explain: '主语 My sister + 谓语 likes + 宾语 music。先找“谁”，再找“做什么”，长句就不慌了。'
      },
      {
        kind: 'order', label: '造句 · 中译英', img: 'apple',
        prompt: '把词块排成正确的英文句子',
        zh: '我有一个苹果。',
        tokens: ['I', 'have', 'an', 'apple.'],
        answer: ['I', 'have', 'an', 'apple.'],
        explain: '中文→英文先定主干：I（主语）+ have（有）+ an apple（宾语）。a / an 看后面单词的第一个音。'
      },
      {
        kind: 'choice', label: '拼读 · 字母组合', img: 'chair', audio: 'chair',
        prompt: '哪个单词中 ch 读 /tʃ/？',
        options: ['chair', 'school', 'chemistry'],
        answer: 0,
        explain: 'chair 的 ch 读 /tʃ/；school 和 chemistry 的 ch 都读 /k/。同一字母组合读音可能不同，要听音记词。'
      }
    ]
  },
  {
    id: 'steady',
    no: '02',
    name: '中等普通型',
    tag: '中游突破',
    world: '搭配港口',
    emoji: '⚙️',
    accent: '#5cc8ff',
    img: 'shop',
    pick: 6,
    story: '第 2 站 · 搭配港口：船要靠“固定搭配”才能停稳。把散落的词块拼回船上，才能继续航行。',
    desc: '单词能背、简单题会做，稳定及格，但很难冲到优秀。',
    pains: [
      '单词背得出，但熟词僻义不知道，固定搭配记不全',
      '语法单独学听得懂，放进长句、完形、阅读就认不出来',
      '单词大多认识，整段理解跑偏，不会抓主旨',
      '口语 / 写作只会简单句，不会合并句子，中式英语',
      '错题订正只抄答案，分不清是单词问题还是语法问题'
    ],
    focus: ['熟词僻义', '固定搭配', '句型转换', '阅读主旨'],
    goal: '从“看得懂”升级到“用得对”：把词块和句型连成网络。',
    nce: '对应上课卡点：课文能读懂，一问同义替换、句型转换就卡；会读但说不灵活。',
    badge: '搭配炼金师',
    rounds: [
      {
        kind: 'choice', label: '熟词僻义', img: 'ticket',
        prompt: 'I want to <b>book</b> a ticket. 这里的 book 是什么意思？',
        options: ['书', '预订', '记账', '房间'],
        answer: 1,
        explain: 'book 不只是“书”，作动词是“预订”。熟词僻义是中等生最容易丢分的地方。'
      },
      {
        kind: 'choice', label: '固定搭配', img: 'mistake',
        prompt: 'Don’t ___ a mistake like that again.',
        options: ['make', 'do', 'take', 'get'],
        answer: 0,
        explain: 'make a mistake 是固定搭配“犯错”；同类的还有 make a decision, make progress。'
      },
      {
        kind: 'choice', label: '句型转换', img: 'boy',
        prompt: 'He is too young to go to school. 意思相同的句子是？',
        options: [
          'He is so young that he can’t go to school.',
          'He is young enough to go to school.',
          'He is too young that he can’t go to school.',
          'He isn’t old enough that he can go to school.'
        ],
        answer: 0,
        explain: 'too…to… = so…that + 否定句。转换时别丢否定，很多同学就错在这里。'
      },
      {
        kind: 'order', label: '合并句子', img: 'rain',
        prompt: '用 Although 把两句合并成一句',
        zh: '当时在下雨，但我们还是出去了。',
        tokens: ['Although', 'it', 'was', 'raining,', 'we', 'went', 'out.'],
        answer: ['Although', 'it', 'was', 'raining,', 'we', 'went', 'out.'],
        explain: 'Although 引导让步状语从句，后面不能再加 but；主句用一般过去时 went。'
      },
      {
        kind: 'choice', label: '阅读主旨', img: 'sports',
        passage: 'Tom gets up early every day. He runs for thirty minutes before breakfast. After school, he plays basketball with his friends. On weekends, he often goes swimming. He says sports make him happy and strong.',
        prompt: '这段话的主旨是？',
        options: ['Tom 每天起得很早', 'Tom 很喜欢运动', 'Tom 周末去游泳', 'Tom 和朋友打篮球'],
        answer: 1,
        explain: '首尾句常给主旨，中间全是支撑细节。选“能概括全部”的选项，不要选某一个细节。'
      },
      {
        kind: 'choice', label: '熟词僻义', img: 'sprout',
        prompt: 'She is a <b>green hand</b> in the kitchen. green hand 指？',
        options: ['绿色的手', '新手', '园艺高手', '环保人士'],
        answer: 1,
        explain: 'green hand = 新手、没经验的人。固定表达要整块记，不能逐词翻译。'
      },
      {
        kind: 'order', label: '翻译造句', img: 'clock',
        prompt: '把中文翻成英文（词块已打乱）',
        zh: '他每天花一小时读英语。',
        tokens: ['He', 'spends', 'an', 'hour', 'reading', 'English', 'every', 'day.'],
        answer: ['He', 'spends', 'an', 'hour', 'reading', 'English', 'every', 'day.'],
        explain: 'spend + 时间 + doing sth. 是固定结构，不能写成 to read 或 read。'
      }
    ]
  },
  {
    id: 'hasty',
    no: '03',
    name: '聪明浮躁型',
    tag: '细节稳定',
    world: '闪电擂台',
    emoji: '⚡',
    accent: '#ffd166',
    img: 'bolt',
    pick: 6,
    timed: 18,
    story: '第 3 站 · 闪电擂台：18 秒一回合，细节决定胜负。别急着按，先看清再出手。',
    desc: '一点就通、反应快，但讨厌重复，分数起伏大。',
    pains: [
      '一听就觉得“我会了”，跳过巩固练习',
      '忽略小考点：单复数、介词、时态标志、a/an',
      '学完很快忘，不爱复习，知识是“临时记忆”',
      '多考点叠加的综合题直接翻车',
      '愿意说，但错误多，不愿打磨细节'
    ],
    focus: ['细节考点', '限时速答', '稳定输出', '连续通关'],
    goal: '用限时闯关逼自己慢下来看细节，把“会”变成“对”。',
    nce: '对应上课卡点：不愿意反复跟读、背诵，句型运用漏洞多。',
    badge: '细节狙击手',
    rounds: [
      {
        kind: 'choice', label: '细节 · 限时', img: 'apple',
        prompt: 'There ___ two apples on the table.',
        options: ['is', 'are', 'was', 'has'],
        answer: 1,
        explain: 'two apples 是复数，There be 就近原则用 are。单复数细节最容易眼高手低。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'elephant',
        prompt: 'I saw ___ elephant in the zoo yesterday.',
        options: ['a', 'an', 'the', '不填'],
        answer: 1,
        explain: 'elephant 以元音音素 /e/ 开头，用 an。看音不看字母。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'ball',
        prompt: '<b>Look!</b> The children ___ football on the playground.',
        options: ['play', 'plays', 'are playing', 'played'],
        answer: 2,
        explain: 'Look! 是现在进行时的标志词 → are playing。抓标志词比逐字翻译快得多。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'clock',
        prompt: 'She ___ to school by bike every day.',
        options: ['go', 'goes', 'going', 'went'],
        answer: 1,
        explain: 'every day 用一般现在时，主语 She 是第三人称单数 → goes。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'balloons',
        prompt: 'We will have a party ___ Sunday morning.',
        options: ['in', 'on', 'at', 'for'],
        answer: 1,
        explain: '具体某一天的上午用 on；泛指“在早上”才用 in the morning。差别就在这个细节。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'hourglass',
        prompt: 'He has lived here ___ 2010.',
        options: ['for', 'since', 'in', 'from'],
        answer: 1,
        explain: 'since + 时间点，for + 时间段。看到 2010 这种“点”选 since。'
      },
      {
        kind: 'choice', label: '细节 · 限时', img: 'milk',
        prompt: 'There is ___ milk in the glass. You can drink it.',
        options: ['few', 'a few', 'little', 'a little'],
        answer: 3,
        explain: 'milk 不可数；句意是“还有一点，可以喝”，表肯定用 a little。'
      }
    ]
  },
  {
    id: 'shy',
    no: '04',
    name: '内向怕开口型',
    tag: '开口破冰',
    world: '回声剧场',
    emoji: '🫧',
    accent: '#b79bff',
    img: 'chat',
    pick: 5,
    story: '第 4 站 · 回声剧场：舞台只要求一件事——出声。哪怕只说一句，也算通关。',
    desc: '笔试尚可，心理卡点大于知识卡点。目标：先敢说第一句。',
    pains: [
      '其实听得懂，但大脑需要很久组织语言',
      '老师一问就卡壳，脑子空白——不是不会，是紧张',
      '被指出错误后更不敢说，容易自我否定',
      '课本原句能跟读，换一个词就不敢造句',
      '能默读，但拒绝主动表达'
    ],
    focus: ['跟读热身', '换词造句', '情景应答', '录音自检'],
    goal: '把开口拆成最小步骤：先跟读，再换词，最后说自己。',
    nce: '对应上课卡点：跟读小声、回避问答，能默读但拒绝主动表达。',
    badge: '开口破冰者',
    rounds: [
      {
        kind: 'speak', label: '跟读热身', img: 'hello',
        text: "I'm really happy to meet you.",
        zh: '见到你真的很高兴。',
        tip: '先小声跟读，再大声读一遍。读错也没关系，敢开口就是胜利。',
        explain: '能开口读出来，就已经赢过昨天那个不敢读的自己。'
      },
      {
        kind: 'speak', label: '跟读热身', img: 'headphones',
        text: 'Could you say that again, please?',
        zh: '你能再说一遍吗？',
        tip: '这是最实用的“救命句”：没听清或不会答时，用它争取思考时间。',
        explain: '把“救命句”练成本能，课堂紧张感会明显降低。'
      },
      {
        kind: 'order', label: '换词造句', img: 'banana',
        prompt: '把 apples 换成 banana，补全句子',
        zh: '我想要一根香蕉。',
        tokens: ['I', 'would', 'like', 'a', 'banana,', 'please.'],
        answer: ['I', 'would', 'like', 'a', 'banana,', 'please.'],
        explain: '只说“课本原句”不算会，能换一个词说出来才是真的会。'
      },
      {
        kind: 'speak', label: '情景开口', img: 'balloons',
        text: 'It was great, thanks!',
        zh: '（老师问 How was your weekend?）很好，谢谢！',
        tip: '回答短句也可以。先说 It was great，有余力再补一句 I watched a movie.',
        explain: '短句回答也算开口。下次试着多补一个细节，你的表达会越来越长。'
      },
      {
        kind: 'order', label: '表达自己', img: 'nervous',
        prompt: '把词块排成一句话，说出你的感受',
        zh: '我说英语慢，因为我很紧张。',
        tokens: ['I', 'speak', 'English', 'slowly', 'because', 'I', 'feel', 'nervous.'],
        answer: ['I', 'speak', 'English', 'slowly', 'because', 'I', 'feel', 'nervous.'],
        explain: '用 because 把两句连起来，比只说 I am nervous 更完整。慢慢说，说完整比说快更重要。'
      },
      {
        kind: 'speak', label: '收尾宣言', img: 'star',
        text: 'My English is getting better every day.',
        zh: '我的英语每天都在进步。',
        tip: '大声读三遍，把它当成你的口头禅。',
        explain: '把这句话当口头禅。每天读一遍，信心会一点点长出来。'
      }
    ]
  },
  {
    id: 'effort',
    no: '05',
    name: '努力低效型',
    tag: '方法升级',
    world: '记忆迷宫',
    emoji: '🧠',
    accent: '#4ade9b',
    img: 'bulb',
    pick: 6,
    story: '第 5 站 · 记忆迷宫：蛮力走不出去。用词块、框架和归因，才能找到出口。',
    desc: '很听话、肯花时间，笔记写满，但分数提升极慢。',
    pains: [
      '死记硬背，孤立背单词、抄单词，不结合句子',
      '知识点零散，不会建立框架（一堆时态混在一起）',
      '做题逐字翻译，不会抓考点，速度慢',
      '反复在同一类题型踩坑，不会总结错题规律',
      '单词背很久，放进课文还是反应不过来'
    ],
    focus: ['词块记忆', '时态框架', '错因归类', '句子整体记忆'],
    goal: '换方法，不换努力：用词块、框架、归因替代蛮力。',
    nce: '对应上课卡点：单词背很久，放到课文里还是反应不过来，背完很快清零。',
    badge: '记忆架构师',
    rounds: [
      {
        kind: 'choice', label: '词块记忆', img: 'bulb',
        prompt: '<b>make up one’s mind</b> 的意思是？',
        options: ['编造故事', '下定决心', '化妆', '整理房间'],
        answer: 1,
        explain: '把它当一个“词块”记：make up one’s mind = 下定决心。别拆成 make / up / mind 逐字背。'
      },
      {
        kind: 'classify', label: '框架归类', img: 'clock',
        prompt: '把时间标志词放进对应的时态框架',
        buckets: [
          { id: 'p', label: '一般现在' },
          { id: 'd', label: '一般过去' },
          { id: 'f', label: '现在完成' },
          { id: 'c', label: '现在进行' }
        ],
        items: [
          { t: 'every day', b: 'p' },
          { t: 'yesterday', b: 'd' },
          { t: 'already', b: 'f' },
          { t: 'now', b: 'c' },
          { t: 'last week', b: 'd' },
          { t: 'since 2010', b: 'f' },
          { t: 'usually', b: 'p' },
          { t: 'Look!', b: 'c' }
        ],
        explain: '标志词就是时态的“路标”。把路标归类记，比零散背规则高效得多。'
      },
      {
        kind: 'order', label: '句子记忆', img: 'hourglass',
        prompt: '按中文提示排出句子',
        zh: '他刚做完作业。',
        tokens: ['He', 'has', 'just', 'finished', 'his', 'homework.'],
        answer: ['He', 'has', 'just', 'finished', 'his', 'homework.'],
        explain: 'just 是现在完成时标志：have / has + 过去分词。把句子当整体背，比背单词表记得牢。'
      },
      {
        kind: 'choice', label: '错因归类', img: 'mistake',
        prompt: '题目：She ___ (go) to school yesterday. 学生填了 goes。最可能的错因是？',
        options: ['单词不认识', '没看到 yesterday，时态判断错', '拼写错误', '看错了主语'],
        answer: 1,
        explain: '订正不能只抄答案，要归因：这题错在“标志词 → 时态”。同类错题放一起，规律才会浮出来。'
      },
      {
        kind: 'choice', label: '同义替换', img: 'trophy',
        prompt: 'He is good at English. 意思最接近的是？',
        options: ['He does well in English.', 'He is good for English.', 'He is good to English.', 'He likes English good.'],
        answer: 0,
        explain: 'be good at = do well in。把同义替换成组记，阅读和写作都能直接用。'
      },
      {
        kind: 'order', label: '句子记忆', img: 'star',
        prompt: '排出这句经典谚语',
        zh: '熟能生巧。',
        tokens: ['Practice', 'makes', 'perfect.'],
        answer: ['Practice', 'makes', 'perfect.'],
        explain: 'Practice makes perfect. 三个词，一个结构：主语 + 谓语 + 宾语补足语。短句也能练结构。'
      }
    ]
  }
];

/* ---------------- 扩充题库（每局随机抽取） ---------------- */
const EXTRA_ROUNDS = {
  foundation: [
    {
      kind: 'choice', label: '音标 · 认读', img: 'sea', audio: 'see',
      prompt: '单词 see 的音标是哪一个？',
      options: ['/siː/', '/seɪ/', '/saɪ/', '/sɪ/'],
      answer: 0,
      explain: 'ee 通常读长元音 /iː/，see 读 /siː/，发音时把音拖长一点。'
    },
    {
      kind: 'choice', label: '拼读 · 短元音', img: 'whale', audio: 'big',
      prompt: '单词 big 中字母 i 读哪个音？',
      options: ['/ɪ/', '/aɪ/', '/iː/'],
      answer: 0,
      explain: 'big 是“辅音 + i + 辅音”的闭音节，i 读短音 /ɪ/；对比 bike 的 i 读 /aɪ/。'
    },
    {
      kind: 'choice', label: '词性 · 判断', img: 'water',
      prompt: '下面哪个单词是名词？',
      options: ['water', 'run', 'happy', 'quickly'],
      answer: 0,
      explain: 'water 水（名词）；run 跑（动词）；happy 开心的（形容词）；quickly 快速地（副词）。'
    },
    {
      kind: 'classify', label: '词性分辨', img: 'blocks',
      prompt: '把 6 个单词送进正确的词性盒子',
      buckets: [
        { id: 'n', label: '名词 n.' },
        { id: 'v', label: '动词 v.' },
        { id: 'adj', label: '形容词 adj.' }
      ],
      items: [
        { t: 'teacher', b: 'n' },
        { t: 'swim', b: 'v' },
        { t: 'cold', b: 'adj' },
        { t: 'bread', b: 'n' },
        { t: 'listen', b: 'v' },
        { t: 'small', b: 'adj' }
      ],
      explain: 'teacher、bread 是名词；swim、listen 是动词；cold、small 是形容词。'
    },
    {
      kind: 'tokens', label: '拆句 · 找主干', img: 'sentence',
      prompt: '点出句子的 ①主语 和 ②谓语（只选这两块）',
      tokens: ['The', 'tall', 'boy', 'runs', 'fast.'],
      answer: [0, 1, 2, 3],
      explain: '主语 The tall boy + 谓语 runs。fast 是副词，修饰 runs。先抓主谓，句子就立起来了。'
    },
    {
      kind: 'order', label: '造句 · 中译英', img: 'student',
      prompt: '把词块排成正确的英文句子',
      zh: '她是一名学生。',
      tokens: ['She', 'is', 'a', 'student.'],
      answer: ['She', 'is', 'a', 'student.'],
      explain: 'She is a student. 主语 + be 动词 + 表语，这是最基础的“主系表”结构。'
    },
    {
      kind: 'choice', label: '拼读 · 重音', img: 'school', audio: 'teacher',
      prompt: 'teacher 的重音在第几个音节？',
      options: ['第一音节', '第二音节', '第三音节'],
      answer: 0,
      explain: 'teacher 读 /ˈtiːtʃə/，重音在第一音节。长单词先找重音，读起来才有节奏。'
    },
    {
      kind: 'choice', label: '拼读 · 词族', img: 'cake', audio: 'cake',
      prompt: '哪个单词与 cake 押韵？',
      options: ['lake', 'cook', 'kick'],
      answer: 0,
      explain: '-ake 家族：cake, lake, make, take。押韵词一起记，见词能读。'
    },
    {
      kind: 'order', label: '造句 · 中译英', img: 'cat',
      prompt: '把词块排成正确的英文句子',
      zh: '这只猫很可爱。',
      tokens: ['The', 'cat', 'is', 'very', 'cute.'],
      answer: ['The', 'cat', 'is', 'very', 'cute.'],
      explain: 'The cat is very cute. 主语 + be + 形容词，very 放在形容词前面。'
    }
  ],
  steady: [
    {
      kind: 'choice', label: '熟词僻义', img: 'shop',
      prompt: 'He <b>runs</b> a small bookshop. 这里的 run 是什么意思？',
      options: ['跑步', '经营', '流动', '竞选'],
      answer: 1,
      explain: 'run 不只“跑步”，还可以是“经营”：run a shop 经营一家店。'
    },
    {
      kind: 'choice', label: '固定搭配', img: 'spider',
      prompt: 'She is afraid ___ spiders.',
      options: ['of', 'for', 'at', 'with'],
      answer: 0,
      explain: 'be afraid of 是固定搭配。同类：be proud of / be full of / be tired of。'
    },
    {
      kind: 'choice', label: '固定搭配', img: 'brother',
      prompt: 'Please take care ___ your little brother.',
      options: ['of', 'for', 'after', 'with'],
      answer: 0,
      explain: 'take care of = 照顾。介词 of 不能丢。'
    },
    {
      kind: 'order', label: '合并句子', img: 'rain',
      prompt: '用 Because 把两句合并成一句',
      zh: '因为下雨，我们待在家里。',
      tokens: ['Because', 'it', 'was', 'raining,', 'we', 'stayed', 'at', 'home.'],
      answer: ['Because', 'it', 'was', 'raining,', 'we', 'stayed', 'at', 'home.'],
      explain: 'Because 引导原因状语从句，主句用过去式 stayed；because 和 so 不能同时用。'
    },
    {
      kind: 'choice', label: '阅读主旨', img: 'library',
      passage: 'Our school has a small library. It opens every day after class. Students can borrow three books at a time. There are storybooks, science books and magazines. Many students say reading there is the best part of their day.',
      prompt: '这段话的主旨是？',
      options: ['学校图书馆的位置', '学校图书馆很受学生欢迎', '学生一次能借三本书', '图书馆里有很多杂志'],
      answer: 1,
      explain: '首尾句提示“best part of their day”，中间借书、书种都是细节。主旨要能盖住全文。'
    },
    {
      kind: 'choice', label: '同义替换', img: 'sprout',
      prompt: 'He gave up smoking last year. 意思最接近的是？',
      options: ['He stopped smoking last year.', 'He started smoking last year.', 'He gave smoking to others.', 'He smoked less last year.'],
      answer: 0,
      explain: 'give up = stop，放弃 / 停止。give up smoking 戒烟。'
    },
    {
      kind: 'order', label: '翻译造句', img: 'reading',
      prompt: '把中文翻成英文（词块已打乱）',
      zh: '这本书值得一读。',
      tokens: ['The', 'book', 'is', 'worth', 'reading.'],
      answer: ['The', 'book', 'is', 'worth', 'reading.'],
      explain: 'be worth doing sth. 值得做某事；worth 后接动名词，不接 to do。'
    },
    {
      kind: 'choice', label: '熟词僻义', img: 'meeting',
      prompt: 'The meeting <b>lasted</b> two hours. lasted 的意思是？',
      options: ['最后', '持续', '推迟', '结束'],
      answer: 1,
      explain: 'last 作动词是“持续”。The meeting lasted two hours. 会议持续了两小时。'
    },
    {
      kind: 'choice', label: '固定搭配', img: 'school',
      prompt: 'You should pay attention ___ the teacher.',
      options: ['to', 'at', 'for', 'on'],
      answer: 0,
      explain: 'pay attention to 注意……；to 是介词，后面接名词或 doing。'
    }
  ],
  hasty: [
    {
      kind: 'choice', label: '细节 · 限时', img: 'friends',
      prompt: 'Neither Tom nor his friends ___ coming.',
      options: ['is', 'are', 'was', 'be'],
      answer: 1,
      explain: 'neither…nor… 遵循就近原则，谓语看 friends，用 are。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'notebook',
      prompt: 'There ___ a pen and two books on the desk.',
      options: ['is', 'are', 'have', 'has'],
      answer: 0,
      explain: 'There be 就近原则：看最近的名词 a pen，用 is。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'homework',
      prompt: 'I have ___ finished my homework. I can play now.',
      options: ['already', 'yet', 'still', 'ever'],
      answer: 0,
      explain: 'already 用于肯定句，常与现在完成时连用；yet 多用于否定 / 疑问句。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'hourglass',
      prompt: 'He has been in China ___ three years.',
      options: ['for', 'since', 'in', 'at'],
      answer: 0,
      explain: 'for + 时间段（three years）；since + 时间点（2010）。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'book',
      prompt: '___ useful book it is!',
      options: ['What a', 'What an', 'How a', 'How'],
      answer: 0,
      explain: 'useful 以辅音音素 /j/ 开头，用 a 不用 an。感叹句结构：What a + 形容词 + 名词！'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'glasses',
      prompt: 'The boy ___ glasses is my brother.',
      options: ['with', 'in', 'on', 'of'],
      answer: 0,
      explain: 'with glasses 戴眼镜，with 表示伴随 / 携带。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'rain',
      prompt: 'If it ___ tomorrow, we will stay at home.',
      options: ['rains', 'will rain', 'rained', 'raining'],
      answer: 0,
      explain: 'if 引导条件状语从句，遵循“主将从现”：主句 will，从句用一般现在时 rains。'
    },
    {
      kind: 'choice', label: '细节 · 限时', img: 'trophy',
      prompt: 'She is one of the best ___ in our class.',
      options: ['student', 'students', 'student’s', 'students’'],
      answer: 1,
      explain: 'one of the + 形容词最高级 + 名词复数，所以用 students。'
    }
  ],
  shy: [
    {
      kind: 'speak', label: '跟读热身', img: 'hello',
      text: 'Nice to meet you!',
      zh: '很高兴认识你！',
      tip: '握手或打招呼时，看着对方说出来。',
      explain: '第一句不用完美，微笑 + 看着对方说出来就够了。'
    },
    {
      kind: 'speak', label: '跟读热身', img: 'headphones',
      text: 'Sorry, I didn’t catch that.',
      zh: '抱歉，我没听清。',
      tip: '没听清时，这句话比沉默更得体。',
      explain: '没听清时，这句话能帮你争取思考时间，也显得礼貌。'
    },
    {
      kind: 'speak', label: '情景开口', img: 'raisehand',
      text: 'Can I have a try?',
      zh: '我可以试一试吗？',
      tip: '想参与课堂活动时，主动争取一次。',
      explain: '主动说 Can I have a try? 是课堂参与的第一步，声音小一点也没关系。'
    },
    {
      kind: 'speak', label: '观点表达', img: 'bulb',
      text: 'I think it’s a good idea.',
      zh: '我觉得这是个好主意。',
      tip: '先给观点，再加理由：I think… because…',
      explain: '先给观点，再加理由，表达会立刻变完整。'
    },
    {
      kind: 'order', label: '表达自己', img: 'nervous',
      prompt: '把词块排成一句话，说出你的感受',
      zh: '我有点紧张，但我想试试。',
      tokens: ['I', 'am', 'a', 'little', 'nervous,', 'but', 'I', 'want', 'to', 'try.'],
      answer: ['I', 'am', 'a', 'little', 'nervous,', 'but', 'I', 'want', 'to', 'try.'],
      explain: 'nervous 不是丢人的事。把感受说出来，本身就是表达。'
    },
    {
      kind: 'order', label: '课堂求助', img: 'mic',
      prompt: '把词块排成一句礼貌的请求',
      zh: '你能说慢一点吗？',
      tokens: ['Could', 'you', 'speak', 'a', 'little', 'more', 'slowly?'],
      answer: ['Could', 'you', 'speak', 'a', 'little', 'more', 'slowly?'],
      explain: '请求别人说慢一点，是课堂里最实用的自救句。'
    },
    {
      kind: 'speak', label: '收尾表达', img: 'mic',
      text: 'Thank you for listening.',
      zh: '谢谢你的倾听。',
      tip: '说完一段话，用这句收尾，很自然。',
      explain: '说完一段话用这句收尾，会显得自然又礼貌。'
    },
    {
      kind: 'order', label: '表达喜好', img: 'book',
      prompt: '把词块排成一句话',
      zh: '我喜欢英语，因为它很有趣。',
      tokens: ['I', 'like', 'English', 'because', 'it', 'is', 'fun.'],
      answer: ['I', 'like', 'English', 'because', 'it', 'is', 'fun.'],
      explain: 'because 连接原因。先说自己喜欢什么，再说为什么。'
    }
  ],
  effort: [
    {
      kind: 'choice', label: '词块记忆', img: 'ball',
      prompt: '<b>take part in</b> 的意思是？',
      options: ['带走', '参加', '照顾', '放弃'],
      answer: 1,
      explain: 'take part in = 参加（活动）。固定搭配整块记：take part in a game。'
    },
    {
      kind: 'choice', label: '词块记忆', img: 'postcard',
      prompt: 'I look forward to ___ you.',
      options: ['see', 'seeing', 'saw', 'seen'],
      answer: 1,
      explain: 'look forward to 中的 to 是介词，后接 doing：look forward to seeing you。'
    },
    {
      kind: 'classify', label: '搭配归类', img: 'blocks',
      prompt: '把固定搭配送进正确的动词盒子',
      buckets: [
        { id: 'make', label: 'make' },
        { id: 'do', label: 'do' },
        { id: 'take', label: 'take' }
      ],
      items: [
        { t: 'make a decision', b: 'make' },
        { t: 'do homework', b: 'do' },
        { t: 'take a photo', b: 'take' },
        { t: 'make progress', b: 'make' },
        { t: 'do exercise', b: 'do' },
        { t: 'take a break', b: 'take' }
      ],
      explain: 'make a decision / make progress；do homework / do exercise；take a photo / take a break。按动词归类，比孤立背高效。'
    },
    {
      kind: 'order', label: '句子记忆', img: 'bulb',
      prompt: '按中文提示排出句子',
      zh: '每天复习很重要。',
      tokens: ['It', 'is', 'important', 'to', 'review', 'every', 'day.'],
      answer: ['It', 'is', 'important', 'to', 'review', 'every', 'day.'],
      explain: 'It is important to do sth.：it 是形式主语，真正主语是 to review every day。'
    },
    {
      kind: 'choice', label: '错因归类', img: 'bookshelf',
      prompt: '题目：There are a lot of ___ (book) on the desk. 学生写了 book。错因是？',
      options: ['单词拼错', '没注意可数名词要用复数', '时态判断错', '介词用错'],
      answer: 1,
      explain: 'a lot of 后接可数名词复数：a lot of books。先判断名词是否可数，再定单复数。'
    },
    {
      kind: 'choice', label: '同义替换', img: 'driver',
      prompt: 'He isn’t old enough to drive. 意思相同的是？',
      options: ['He is too young to drive.', 'He is old enough to drive.', 'He is too old to drive.', 'He doesn’t like driving.'],
      answer: 0,
      explain: 'not old enough to do = too young to do。两种句型可以互换。'
    },
    {
      kind: 'order', label: '句子记忆', img: 'mistake',
      prompt: '排出这句话',
      zh: '从错误中学习。',
      tokens: ['Learn', 'from', 'your', 'mistakes.'],
      answer: ['Learn', 'from', 'your', 'mistakes.'],
      explain: 'Learn from your mistakes. 把错题当资源，而不是负担。'
    },
    {
      kind: 'choice', label: '时态框架', img: 'calendar',
      prompt: 'I ___ English since 2022.',
      options: ['learn', 'learned', 'have learned', 'am learning'],
      answer: 2,
      explain: 'since 2022 是现在完成时标志：have learned。标志词一出现，先定时态。'
    }
  ]
};

/* 合并题库 */
TYPES.forEach(t => {
  t.rounds = t.rounds.concat(EXTRA_ROUNDS[t.id] || []);
});

const TYPE_MAP = {};
TYPES.forEach(t => { TYPE_MAP[t.id] = t; });

/* ---------------- 诊断题 ---------------- */
const DIAG = [
  {
    q: '读到没学过的新单词，你的第一反应是？',
    opts: [
      ['不会读，只能按字母顺序硬背', 'foundation'],
      ['能读出来，但放进句子就反应慢', 'steady'],
      ['一看就懂，不想再多练', 'hasty'],
      ['心里会读，但让我出声很紧张', 'shy'],
      ['抄很多遍，可过两天就忘', 'effort']
    ]
  },
  {
    q: '上完一节新概念课，你更像哪种状态？',
    opts: [
      ['跟读跟不上，课文读不顺', 'foundation'],
      ['课文能懂，一问同义替换、句型转换就卡', 'steady'],
      ['觉得太简单，回家基本不复习', 'hasty'],
      ['能默读，但拒绝主动发言', 'shy'],
      ['笔记写满，考试还是错同类题', 'effort']
    ]
  },
  {
    q: '做错题时，你通常卡在哪一步？',
    opts: [
      ['很多单词不认识，题目都看不懂', 'foundation'],
      ['单词认识，但选项里的语法考点认不出', 'steady'],
      ['小细节（a/an、单复数）总丢分', 'hasty'],
      ['会做，但让我讲出来就讲不清', 'shy'],
      ['订正只抄答案，不知道错在哪', 'effort']
    ]
  },
  {
    q: '听录音跟读时，你更像哪一种？',
    opts: [
      ['听不清连读，只能盯着字母看', 'foundation'],
      ['大概能听懂，一遇生词就断', 'steady'],
      ['听一遍就懂，不想再跟读', 'hasty'],
      ['听懂了，但不敢读出声', 'shy'],
      ['跟读很多遍，句子还是记不住', 'effort']
    ]
  },
  {
    q: '语法规则放到阅读、完形里，你会？',
    opts: [
      ['单词都不熟，根本顾不上语法', 'foundation'],
      ['规则背得出，放进长句就认不出', 'steady'],
      ['能看出考点，但小细节总错', 'hasty'],
      ['心里明白，让我讲解就说不清', 'shy'],
      ['笔记记了规则，做题还是套不对', 'effort']
    ]
  },
  {
    q: '检查作业或试卷时，你最常见的问题是？',
    opts: [
      ['很多题看不懂，只能空着', 'foundation'],
      ['会做的题因理解跑偏而丢分', 'steady'],
      ['明明会，却因 a/an、单复数丢分', 'hasty'],
      ['不敢问老师，错题就放着', 'shy'],
      ['错题抄了答案，下次还错', 'effort']
    ]
  },
  {
    q: '老师突然点名让你回答问题，你会？',
    opts: [
      ['题目都没听懂，更说不出', 'foundation'],
      ['知道答案，但组织语言很慢', 'steady'],
      ['抢着回答，说错也无所谓', 'hasty'],
      ['心跳加速，宁愿不举手', 'shy'],
      ['背过答案，换个问法就卡', 'effort']
    ]
  },
  {
    q: '让你用英语说“因为下雨，我们没去公园”，你会？',
    opts: [
      ['不知道从哪开始，单词也拼不出', 'foundation'],
      ['能说一句，但不会把两句连起来', 'steady'],
      ['张口就来，但错误多，也不想改', 'hasty'],
      ['脑子里有句子，但不敢开口', 'shy'],
      ['背过模板，换个场景又不会了', 'effort']
    ]
  },
  {
    q: '你花在英语上的时间，最像下面哪句？',
    opts: [
      ['想学但不知道从哪补，基础欠账多', 'foundation'],
      ['时间不少，分数卡在中游上不去', 'steady'],
      ['考前突击，平时不太重复', 'hasty'],
      ['主要花在读写，几乎不开口', 'shy'],
      ['每天背单词抄笔记，提升很慢', 'effort']
    ]
  },
  {
    q: '平时复习英语，你更接近哪种做法？',
    opts: [
      ['想复习但不知道从哪开始', 'foundation'],
      ['只看看错题，很少整理同类规律', 'steady'],
      ['考前突击一下，平时不复习', 'hasty'],
      ['只默默看，不开口读', 'shy'],
      ['抄写很多，但不结合句子记', 'effort']
    ]
  }
];

/* ---------------- 内联 SVG 插画 ---------------- */
const ART = {
  cat: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="124" rx="46" ry="8" fill="rgba(0,0,0,.18)"/>
    <path d="M64 52 L56 22 L84 34 Z" fill="#ffb27a"/>
    <path d="M136 52 L144 22 L116 34 Z" fill="#ffb27a"/>
    <circle cx="100" cy="78" r="42" fill="#ffc48f"/>
    <circle cx="85" cy="72" r="5.5" fill="#2b2338"/>
    <circle cx="115" cy="72" r="5.5" fill="#2b2338"/>
    <path d="M93 88 Q100 95 107 88" stroke="#2b2338" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M97 82 h6 l-3 5 z" fill="#ff6b8a"/>
    <path d="M65 82 L45 78 M66 90 L46 92 M135 82 L155 78 M134 90 L154 92" stroke="#ffd9bd" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  map: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="124" rx="58" ry="7" fill="rgba(0,0,0,.18)"/>
    <path d="M46 34 L86 24 L120 34 L156 24 L156 104 L120 114 L86 104 L46 114 Z" fill="#ffe6b8" stroke="#e0a95f" stroke-width="3" stroke-linejoin="round"/>
    <path d="M86 24 L86 104 M120 34 L120 114" stroke="#e0a95f" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="M60 88 C80 70 96 84 108 64 C116 50 132 52 142 40" stroke="#ff6b8a" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>
    <circle cx="142" cy="40" r="7" fill="#ff6b8a"/>
    <circle cx="142" cy="40" r="2.5" fill="#fff"/>
  </svg>`,
  blocks: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="122" rx="64" ry="8" fill="rgba(0,0,0,.18)"/>
    <rect x="26" y="42" width="46" height="46" rx="11" fill="#5cc8ff"/>
    <text x="49" y="72" text-anchor="middle" font-size="20" font-weight="700" fill="#082033" font-family="Segoe UI, sans-serif">n.</text>
    <rect x="77" y="42" width="46" height="46" rx="11" fill="#3ddc97"/>
    <text x="100" y="72" text-anchor="middle" font-size="20" font-weight="700" fill="#06231a" font-family="Segoe UI, sans-serif">v.</text>
    <rect x="128" y="42" width="46" height="46" rx="11" fill="#ffd166"/>
    <text x="151" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#3a2f14" font-family="Segoe UI, sans-serif">adj.</text>
    <rect x="30" y="98" width="140" height="10" rx="5" fill="#e6ebf5"/>
  </svg>`,
  sentence: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="120" rx="66" ry="8" fill="rgba(0,0,0,.18)"/>
    <rect x="16" y="48" width="66" height="40" rx="10" fill="#5cc8ff"/>
    <text x="49" y="74" text-anchor="middle" font-size="15" font-weight="700" fill="#082033" font-family="Segoe UI, sans-serif">主语</text>
    <text x="88" y="74" text-anchor="middle" font-size="18" fill="#9aa4cf" font-family="Segoe UI, sans-serif">+</text>
    <rect x="96" y="48" width="56" height="40" rx="10" fill="#3ddc97"/>
    <text x="124" y="74" text-anchor="middle" font-size="15" font-weight="700" fill="#06231a" font-family="Segoe UI, sans-serif">谓语</text>
    <text x="158" y="74" text-anchor="middle" font-size="18" fill="#9aa4cf" font-family="Segoe UI, sans-serif">+</text>
    <rect x="166" y="48" width="34" height="40" rx="10" fill="#ffd166"/>
    <text x="183" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="#3a2f14" font-family="Segoe UI, sans-serif">宾</text>
    <path d="M49 92 v14 M124 92 v14 M183 92 v14" stroke="#9aa4cf" stroke-width="2" stroke-dasharray="4 4"/>
  </svg>`,
  apple: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="124" rx="34" ry="7" fill="rgba(0,0,0,.18)"/>
    <path d="M100 38 C70 18 42 44 46 78 C50 110 76 126 100 118 C124 126 150 110 154 78 C158 44 130 18 100 38 Z" fill="#ff5c7a"/>
    <path d="M100 36 C98 26 104 18 112 14" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M108 30 C124 14 146 20 148 34 C132 42 116 40 108 30 Z" fill="#4ade9b"/>
    <ellipse cx="76" cy="66" rx="9" ry="14" fill="rgba(255,255,255,.3)" transform="rotate(-20 76 66)"/>
  </svg>`,
  chair: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="40" ry="7" fill="rgba(0,0,0,.18)"/>
    <rect x="62" y="26" width="16" height="84" rx="6" fill="#ffd166"/>
    <rect x="58" y="64" width="84" height="16" rx="6" fill="#ffb84d"/>
    <rect x="126" y="26" width="16" height="84" rx="6" fill="#ffd166"/>
    <rect x="66" y="110" width="10" height="18" rx="4" fill="#c98b2e"/>
    <rect x="124" y="110" width="10" height="18" rx="4" fill="#c98b2e"/>
  </svg>`,
  ticket: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="122" rx="52" ry="7" fill="rgba(0,0,0,.18)"/>
    <g transform="rotate(-8 100 70)">
      <rect x="34" y="44" width="132" height="52" rx="12" fill="#5cc8ff"/>
      <circle cx="34" cy="70" r="9" fill="#121634"/>
      <circle cx="166" cy="70" r="9" fill="#121634"/>
      <path d="M112 46 v48" stroke="#082033" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="72" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#082033" font-family="Segoe UI, sans-serif">TICKET</text>
    </g>
  </svg>`,
  mistake: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="46" ry="7" fill="rgba(0,0,0,.18)"/>
    <rect x="50" y="16" width="88" height="104" rx="10" fill="#f3f6ff" transform="rotate(-4 94 68)"/>
    <path d="M86 54 L120 88 M120 54 L86 88" stroke="#ff5c7a" stroke-width="9" stroke-linecap="round"/>
    <rect x="128" y="82" width="40" height="12" rx="6" fill="#ffd166" transform="rotate(38 148 88)"/>
    <path d="M134 102 l-6 14 14-6 z" fill="#e0b04a"/>
  </svg>`,
  kid: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="38" ry="7" fill="rgba(0,0,0,.18)"/>
    <circle cx="100" cy="46" r="24" fill="#ffd9bd"/>
    <path d="M78 42 q22 -26 44 0 q-8 -10 -22 -10 q-14 0 -22 10" fill="#3a2b4f"/>
    <circle cx="92" cy="48" r="3" fill="#2b2338"/>
    <circle cx="108" cy="48" r="3" fill="#2b2338"/>
    <path d="M94 57 q6 5 12 0" stroke="#2b2338" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="82" y="72" width="36" height="34" rx="10" fill="#5cc8ff"/>
    <rect x="70" y="74" width="14" height="26" rx="7" fill="#ff9a62"/>
    <rect x="116" y="74" width="14" height="26" rx="7" fill="#ff9a62"/>
    <rect x="88" y="106" width="10" height="16" rx="4" fill="#3a2b4f"/>
    <rect x="104" y="106" width="10" height="16" rx="4" fill="#3a2b4f"/>
  </svg>`,
  rain: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="52" ry="7" fill="rgba(0,0,0,.18)"/>
    <g fill="#c7d2ff">
      <circle cx="78" cy="52" r="20"/>
      <circle cx="104" cy="44" r="26"/>
      <circle cx="128" cy="56" r="18"/>
      <rect x="66" y="52" width="72" height="20" rx="10"/>
    </g>
    <g stroke="#5cc8ff" stroke-width="5" stroke-linecap="round">
      <path d="M74 84 l-6 16"/>
      <path d="M96 88 l-6 16"/>
      <path d="M118 86 l-6 16"/>
      <path d="M138 82 l-6 16"/>
    </g>
  </svg>`,
  book: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="122" rx="58" ry="7" fill="rgba(0,0,0,.18)"/>
    <path d="M30 96 q34 -14 70 0 v-56 q-36 -12 -70 0 z" fill="#5cc8ff"/>
    <path d="M170 96 q-34 -14 -70 0 v-56 q36 -12 70 0 z" fill="#8ad9ff"/>
    <path d="M100 40 v56" stroke="#082033" stroke-width="3"/>
    <path d="M44 62 q20 -6 42 0 M44 76 q20 -6 42 0 M114 62 q20 -6 42 0 M114 76 q20 -6 42 0" stroke="rgba(8,32,51,.4)" stroke-width="3" fill="none"/>
  </svg>`,
  sprout: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="36" ry="7" fill="rgba(0,0,0,.18)"/>
    <path d="M72 96 h56 l-8 28 h-40 z" fill="#ff9a62"/>
    <rect x="68" y="90" width="64" height="10" rx="5" fill="#ffb27a"/>
    <path d="M100 90 V54" stroke="#4ade9b" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 66 C82 66 72 54 72 42 C88 42 100 52 100 66 Z" fill="#3ddc97"/>
    <path d="M100 58 C116 58 128 48 128 34 C110 34 100 44 100 58 Z" fill="#4ade9b"/>
  </svg>`,
  clock: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="36" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M70 30 L58 14 M130 30 L142 14" stroke="#ffd166" stroke-width="8" stroke-linecap="round"/>
    <circle cx="68" cy="16" r="8" fill="#ffd166"/>
    <circle cx="132" cy="16" r="8" fill="#ffd166"/>
    <circle cx="100" cy="72" r="44" fill="#f3f6ff"/>
    <circle cx="100" cy="72" r="36" fill="#dfe6ff"/>
    <path d="M100 72 V48 M100 72 l18 10" stroke="#2b2338" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="72" r="4" fill="#ff5c7a"/>
  </svg>`,
  elephant: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="106" cy="126" rx="52" ry="7" fill="rgba(0,0,0,.18)"/>
    <ellipse cx="112" cy="72" rx="50" ry="38" fill="#b9c2ee"/>
    <circle cx="74" cy="62" r="33" fill="#cfd6ff"/>
    <path d="M58 84 q-8 26 10 32 q16 6 18 -14" stroke="#cfd6ff" stroke-width="16" fill="none" stroke-linecap="round"/>
    <ellipse cx="88" cy="54" rx="15" ry="21" fill="#b9c2ee"/>
    <circle cx="66" cy="56" r="4" fill="#2b2338"/>
    <path d="M46 70 q10 6 18 2" stroke="#8f9bd6" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="122" y="104" width="16" height="14" rx="5" fill="#8f9bd6"/>
    <rect x="146" y="104" width="16" height="14" rx="5" fill="#8f9bd6"/>
  </svg>`,
  ball: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="124" rx="34" ry="7" fill="rgba(0,0,0,.18)"/>
    <circle cx="100" cy="70" r="46" fill="#f3f6ff"/>
    <path d="M100 52 l16 12 -6 20 h-20 l-6 -20 z" fill="#2b2338"/>
    <path d="M100 24 l10 14 M54 82 l-4 -16 M146 82 l4 -16 M78 108 l-10 10 M122 108 l10 10" stroke="#2b2338" stroke-width="6" stroke-linecap="round"/>
  </svg>`,
  balloons: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="46" ry="6" fill="rgba(0,0,0,.18)"/>
    <ellipse cx="72" cy="52" rx="20" ry="24" fill="#ff6b8a"/>
    <path d="M72 76 q-10 22 6 38" stroke="#ffd166" stroke-width="2" fill="none"/>
    <ellipse cx="108" cy="40" rx="20" ry="24" fill="#5cc8ff"/>
    <path d="M108 64 q8 24 -4 44" stroke="#ffd166" stroke-width="2" fill="none"/>
    <ellipse cx="140" cy="56" rx="18" ry="22" fill="#ffd166"/>
    <path d="M140 78 q12 18 2 32" stroke="#ffd166" stroke-width="2" fill="none"/>
  </svg>`,
  milk: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="30" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M74 36 h52 l-6 76 h-40 z" fill="#eef6fb" stroke="#a9cbe8" stroke-width="3"/>
    <path d="M78 62 h44 l-4 46 h-36 z" fill="#ffffff"/>
    <path d="M74 36 l-8 -12 h68 l-8 12" fill="none" stroke="#a9cbe8" stroke-width="3"/>
    <path d="M96 24 l6 -16" stroke="#5cc8ff" stroke-width="6" stroke-linecap="round"/>
  </svg>`,
  mic: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="34" ry="6" fill="rgba(0,0,0,.18)"/>
    <rect x="82" y="24" width="36" height="60" rx="18" fill="#b79bff"/>
    <rect x="92" y="34" width="16" height="40" rx="8" fill="rgba(255,255,255,.35)"/>
    <path d="M62 66 q0 34 38 34 q38 0 38 -34" stroke="#b79bff" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M100 100 v18 M82 120 h36" stroke="#b79bff" stroke-width="7" stroke-linecap="round"/>
  </svg>`,
  chat: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <path d="M28 30 h92 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-58 l-20 16 v-16 h-14 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14 z" fill="#5cc8ff"/>
    <text x="81" y="72" text-anchor="middle" font-size="26" fill="#082033" font-family="Segoe UI, sans-serif">Hi!</text>
    <path d="M116 78 h42 a12 12 0 0 1 12 12 v22 a12 12 0 0 1 -12 12 h-8 l-14 12 v-12 h-20 a12 12 0 0 1 -12 -12 v-22 a12 12 0 0 1 12 -12 z" fill="#3ddc97"/>
  </svg>`,
  bulb: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <circle cx="100" cy="54" r="30" fill="#ffd166"/>
    <rect x="88" y="82" width="24" height="10" rx="4" fill="#c9a23d"/>
    <rect x="88" y="96" width="24" height="8" rx="4" fill="#c9a23d"/>
    <rect x="90" y="108" width="20" height="8" rx="4" fill="rgba(255,255,255,.3)"/>
    <path d="M100 10 v12 M56 26 l9 9 M144 26 l-9 9 M44 62 h-14 M156 62 h14" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  hourglass: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="30" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M66 20 h68 v14 c0 20 -14 30 -22 36 c8 6 22 16 22 36 v14 h-68 v-14 c0 -20 14 -30 22 -36 c-8 -6 -22 -16 -22 -36 z" fill="rgba(255,255,255,.1)" stroke="#5cc8ff" stroke-width="4"/>
    <path d="M78 110 h44 c-4 -14 -14 -20 -22 -24 c-8 4 -18 10 -22 24 z" fill="#ffd166"/>
    <path d="M78 30 h44 c-4 12 -14 16 -22 20 c-8 -4 -18 -8 -22 -20 z" fill="#ffd166"/>
  </svg>`,
  trophy: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="32" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M70 22 h60 v26 c0 24 -14 38 -30 38 c-16 0 -30 -14 -30 -38 z" fill="#ffd166"/>
    <path d="M70 30 h-16 a16 16 0 0 0 16 24 M130 30 h16 a16 16 0 0 1 -16 24" fill="none" stroke="#ffd166" stroke-width="6"/>
    <rect x="94" y="84" width="12" height="20" rx="4" fill="#c9a23d"/>
    <rect x="76" y="104" width="48" height="12" rx="6" fill="#c9a23d"/>
    <path d="M100 40 l4 8 9 1 -7 7 2 9 -8 -4 -8 4 2 -9 -7 -7 9 -1 z" fill="#fff4c9"/>
  </svg>`,
  shop: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="52" ry="7" fill="rgba(0,0,0,.18)"/>
    <rect x="46" y="58" width="108" height="60" rx="8" fill="#ffb27a"/>
    <rect x="38" y="34" width="124" height="24" rx="8" fill="#ff6b8a"/>
    <path d="M50 58 v-24 M66 58 v-24 M82 58 v-24 M98 58 v-24 M114 58 v-24 M130 58 v-24 M146 58 v-24" stroke="#ffd166" stroke-width="8"/>
    <rect x="82" y="82" width="36" height="36" rx="6" fill="#2b2338" opacity=".35"/>
  </svg>`,
  school: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="60" ry="7" fill="rgba(0,0,0,.18)"/>
    <rect x="44" y="52" width="112" height="68" rx="8" fill="#cfd6ff"/>
    <path d="M38 52 l62 -34 62 34 z" fill="#ff9a62"/>
    <rect x="88" y="86" width="24" height="34" rx="4" fill="#5cc8ff"/>
    <rect x="56" y="70" width="20" height="18" rx="3" fill="#5cc8ff"/>
    <rect x="124" y="70" width="20" height="18" rx="3" fill="#5cc8ff"/>
    <path d="M100 18 v-10 h26 v18" stroke="#ffd166" stroke-width="4" fill="none"/>
  </svg>`,
  cake: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="46" ry="7" fill="rgba(0,0,0,.18)"/>
    <rect x="52" y="70" width="96" height="46" rx="10" fill="#ffb27a"/>
    <path d="M52 82 q12 10 24 0 q12 10 24 0 q12 10 24 0 q12 10 24 0 v-12 h-96 z" fill="#fff4e6"/>
    <rect x="94" y="46" width="12" height="24" rx="4" fill="#5cc8ff"/>
    <path d="M100 34 q8 6 0 12 q-8 -6 0 -12" fill="#ffd166"/>
    <circle cx="70" cy="100" r="4" fill="#ff6b8a"/>
    <circle cx="100" cy="104" r="4" fill="#3ddc97"/>
    <circle cx="130" cy="98" r="4" fill="#ffd166"/>
  </svg>`,
  water: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="26" ry="6" fill="rgba(0,0,0,.18)"/>
    <path d="M100 14 C100 14 58 68 58 92 a42 42 0 0 0 84 0 C142 68 100 14 100 14 Z" fill="#5cc8ff"/>
    <path d="M82 94 a18 18 0 0 0 16 18" stroke="rgba(255,255,255,.6)" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`,
  star: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <path d="M100 12 l19 40 44 6 -32 30 8 43 -39 -22 -39 22 8 -43 -32 -30 44 -6 z" fill="#ffd166"/>
    <path d="M100 38 l11 23 25 3 -18 18 5 25 -23 -13 -23 13 5 -25 -18 -18 25 -3 z" fill="#fff4c9" opacity=".35"/>
  </svg>`,
  spider: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <g stroke="rgba(90,110,96,.22)" stroke-width="2" fill="none">
      <circle cx="100" cy="70" r="54"/>
      <circle cx="100" cy="70" r="38"/>
      <path d="M100 16 v108 M46 70 h108 M62 32 l76 76 M138 32 l-76 76"/>
    </g>
    <ellipse cx="100" cy="74" rx="23" ry="19" fill="#b79bff"/>
    <circle cx="100" cy="57" r="12" fill="#b79bff"/>
    <circle cx="95" cy="56" r="2.5" fill="#2b2338"/>
    <circle cx="105" cy="56" r="2.5" fill="#2b2338"/>
    <g stroke="#b79bff" stroke-width="4" stroke-linecap="round">
      <path d="M79 68 l-18 -8 M79 76 l-20 4 M81 84 l-16 12"/>
      <path d="M121 68 l18 -8 M121 76 l20 4 M119 84 l16 12"/>
    </g>
  </svg>`,
  banana: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="122" rx="42" ry="7" fill="rgba(0,0,0,.18)"/>
    <path d="M52 42 C58 94 106 122 150 96 C118 102 88 82 76 42 Z" fill="#ffd166"/>
    <path d="M52 42 q-4 -12 8 -14 q10 2 10 12" fill="#8a6d1f"/>
    <path d="M150 96 q6 6 0 10" stroke="#8a6d1f" stroke-width="4" fill="none"/>
  </svg>`,
  bolt: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <circle cx="100" cy="70" r="52" fill="rgba(255,209,102,.16)"/>
    <path d="M112 14 L58 80 h28 l-10 46 58 -66 h-30 z" fill="#ffd166"/>
  </svg>`,
  sea: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="56" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="150" cy="38" r="19" fill="#ffd166"/>
    <rect x="10" y="92" width="180" height="34" rx="10" fill="#5cc8ff"/>
    <path d="M18 104 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="#8ad9ff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M48 92 l18 -32 18 32 z" fill="#ff9a62"/>
    <path d="M66 92 v16" stroke="#8a6d3f" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  whale: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="52" ry="7" fill="rgba(60,80,70,.12)"/>
    <path d="M34 80 C44 52 92 44 126 60 C146 70 156 88 150 100 C142 114 110 118 86 110 C62 102 40 98 34 80 Z" fill="#6f9ec9"/>
    <path d="M148 100 C162 94 172 82 176 68 C166 70 156 78 148 86 Z" fill="#5b88b3"/>
    <circle cx="64" cy="76" r="4" fill="#20313f"/>
    <path d="M80 92 q10 6 20 2" stroke="#20313f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M72 44 q-4 -16 8 -22 M72 44 q12 -14 26 -12" stroke="#8fd3f4" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`,
  boy: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="34" ry="6" fill="rgba(60,80,70,.12)"/>
    <rect x="64" y="72" width="22" height="34" rx="8" fill="#ff9a62"/>
    <circle cx="100" cy="42" r="23" fill="#ffd9bd"/>
    <path d="M77 40 q23 -26 46 0 q-8 -10 -23 -10 q-15 0 -23 10" fill="#3a2b4f"/>
    <circle cx="92" cy="45" r="3" fill="#2b2338"/>
    <circle cx="108" cy="45" r="3" fill="#2b2338"/>
    <path d="M95 54 q5 4 10 0" stroke="#2b2338" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="82" y="68" width="36" height="36" rx="10" fill="#7fb7c9"/>
    <rect x="118" y="74" width="12" height="26" rx="6" fill="#ffd9bd"/>
    <rect x="70" y="74" width="12" height="26" rx="6" fill="#ffd9bd"/>
    <rect x="88" y="104" width="10" height="18" rx="4" fill="#3a2b4f"/>
    <rect x="104" y="104" width="10" height="18" rx="4" fill="#3a2b4f"/>
  </svg>`,
  student: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="34" ry="6" fill="rgba(60,80,70,.12)"/>
    <circle cx="100" cy="42" r="22" fill="#ffd9bd"/>
    <path d="M74 48 q-6 -34 26 -34 q32 0 26 34 q-8 -14 -26 -14 q-18 0 -26 14" fill="#4a3b2f"/>
    <circle cx="92" cy="44" r="3" fill="#2b2338"/>
    <circle cx="108" cy="44" r="3" fill="#2b2338"/>
    <path d="M95 53 q5 4 10 0" stroke="#2b2338" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="82" y="66" width="36" height="38" rx="11" fill="#b79bff"/>
    <rect x="66" y="84" width="14" height="26" rx="7" fill="#ffd9bd"/>
    <rect x="120" y="84" width="14" height="26" rx="7" fill="#ffd9bd"/>
    <rect x="70" y="86" width="60" height="24" rx="5" fill="#5cc8ff"/>
    <path d="M100 86 v24" stroke="#082033" stroke-width="2" opacity=".35"/>
    <rect x="88" y="104" width="10" height="18" rx="4" fill="#2b2338"/>
    <rect x="104" y="104" width="10" height="18" rx="4" fill="#2b2338"/>
  </svg>`,
  brother: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="130" rx="58" ry="6" fill="rgba(60,80,70,.12)"/>
    <circle cx="76" cy="38" r="18" fill="#ffd9bd"/>
    <path d="M58 34 q18 -20 36 0 q-6 -8 -18 -8 q-12 0 -18 8" fill="#3a2b4f"/>
    <circle cx="70" cy="40" r="2.5" fill="#2b2338"/>
    <circle cx="82" cy="40" r="2.5" fill="#2b2338"/>
    <path d="M72 47 q4 3 8 0" stroke="#2b2338" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="62" y="56" width="28" height="36" rx="9" fill="#5cc8ff"/>
    <rect x="58" y="64" width="10" height="22" rx="5" fill="#ffd9bd"/>
    <rect x="86" y="64" width="10" height="22" rx="5" fill="#ffd9bd"/>
    <rect x="66" y="92" width="9" height="20" rx="4" fill="#3a2b4f"/>
    <rect x="79" y="92" width="9" height="20" rx="4" fill="#3a2b4f"/>
    <circle cx="132" cy="76" r="14" fill="#ffd9bd"/>
    <path d="M118 72 q14 -16 28 0 q-6 -6 -14 -6 q-8 0 -14 6" fill="#6b4a35"/>
    <circle cx="127" cy="77" r="2" fill="#2b2338"/>
    <circle cx="137" cy="77" r="2" fill="#2b2338"/>
    <path d="M129 82 q3 2 6 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="120" y="90" width="24" height="24" rx="8" fill="#ff9a62"/>
    <rect x="124" y="112" width="8" height="14" rx="4" fill="#3a2b4f"/>
    <rect x="134" y="112" width="8" height="14" rx="4" fill="#3a2b4f"/>
    <path d="M92 70 q16 4 26 10" stroke="#ffd9bd" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`,
  friends: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="130" rx="62" ry="6" fill="rgba(60,80,70,.12)"/>
    <circle cx="58" cy="52" r="16" fill="#ffd9bd"/>
    <path d="M43 50 q15 -18 30 0 q-5 -7 -15 -7 q-10 0 -15 7" fill="#3a2b4f"/>
    <circle cx="53" cy="53" r="2.5" fill="#2b2338"/>
    <circle cx="63" cy="53" r="2.5" fill="#2b2338"/>
    <path d="M55 59 q3 2 6 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="46" y="68" width="24" height="34" rx="9" fill="#7fb7c9"/>
    <rect x="50" y="100" width="8" height="18" rx="4" fill="#3a2b4f"/>
    <rect x="59" y="100" width="8" height="18" rx="4" fill="#3a2b4f"/>
    <circle cx="100" cy="40" r="17" fill="#ffd9bd"/>
    <path d="M84 38 q16 -19 32 0 q-5 -8 -16 -8 q-11 0 -16 8" fill="#4a3b2f"/>
    <circle cx="94" cy="41" r="2.5" fill="#2b2338"/>
    <circle cx="106" cy="41" r="2.5" fill="#2b2338"/>
    <path d="M96 48 q4 3 8 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="87" y="57" width="26" height="36" rx="9" fill="#3ddc97"/>
    <rect x="91" y="90" width="8" height="20" rx="4" fill="#2b2338"/>
    <rect x="101" y="90" width="8" height="20" rx="4" fill="#2b2338"/>
    <circle cx="142" cy="52" r="16" fill="#ffd9bd"/>
    <path d="M127 50 q15 -18 30 0 q-5 -7 -15 -7 q-10 0 -15 7" fill="#6b4a35"/>
    <circle cx="137" cy="53" r="2.5" fill="#2b2338"/>
    <circle cx="147" cy="53" r="2.5" fill="#2b2338"/>
    <path d="M139 59 q3 2 6 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="130" y="68" width="24" height="34" rx="9" fill="#ffd166"/>
    <rect x="134" y="100" width="8" height="18" rx="4" fill="#3a2b4f"/>
    <rect x="143" y="100" width="8" height="18" rx="4" fill="#3a2b4f"/>
  </svg>`,
  glasses: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="46" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="100" cy="76" r="46" fill="#ffd9bd"/>
    <path d="M58 66 q6 -40 46 -40 q40 0 46 40 q-14 -18 -46 -18 q-32 0 -46 18" fill="#3a2b4f"/>
    <circle cx="82" cy="72" r="16" fill="none" stroke="#3a2b4f" stroke-width="4"/>
    <circle cx="118" cy="72" r="16" fill="none" stroke="#3a2b4f" stroke-width="4"/>
    <path d="M98 72 h4 M66 68 l-10 -4 M134 68 l10 -4" stroke="#3a2b4f" stroke-width="3" stroke-linecap="round"/>
    <circle cx="82" cy="72" r="3" fill="#2b2338"/>
    <circle cx="118" cy="72" r="3" fill="#2b2338"/>
    <path d="M90 96 q10 7 20 0" stroke="#2b2338" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`,
  driver: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="132" rx="70" ry="6" fill="rgba(60,80,70,.12)"/>
    <path d="M22 96 h156 v18 a8 8 0 0 1 -8 8 H30 a8 8 0 0 1 -8 -8 z" fill="#7fb7c9"/>
    <path d="M48 96 l16 -26 h60 l20 26 z" fill="#a9cbe8"/>
    <path d="M70 96 l10 -18 h18 l-6 18 z" fill="#eef6fb"/>
    <circle cx="52" cy="122" r="11" fill="#3a2b4f"/>
    <circle cx="148" cy="122" r="11" fill="#3a2b4f"/>
    <circle cx="52" cy="122" r="4" fill="#c6dcd3"/>
    <circle cx="148" cy="122" r="4" fill="#c6dcd3"/>
    <circle cx="104" cy="66" r="9" fill="#ffd9bd"/>
    <path d="M96 64 q8 -10 16 0" fill="#3a2b4f"/>
    <rect x="100" y="78" width="8" height="10" rx="3" fill="#ff9a62"/>
    <text x="100" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#7f9d8f" font-family="Segoe UI, sans-serif">16+</text>
  </svg>`,
  sports: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="130" rx="62" ry="6" fill="rgba(60,80,70,.12)"/>
    <path d="M30 118 h140" stroke="#c6dcd3" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="44" r="14" fill="#ffd9bd"/>
    <path d="M78 42 q10 -12 20 0" fill="#3a2b4f"/>
    <circle cx="84" cy="46" r="2" fill="#2b2338"/>
    <circle cx="94" cy="46" r="2" fill="#2b2338"/>
    <path d="M86 52 q3 2 6 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M84 58 L72 80 L56 70 M72 80 L60 104 M88 60 L104 78 L122 66 M104 78 L112 104" stroke="#7fb7c9" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="140" cy="94" r="20" fill="#ff9a62"/>
    <path d="M122 88 q18 6 34 10 M126 108 q16 -8 28 -22 M140 74 v40" stroke="#8a4a2a" stroke-width="2" fill="none"/>
  </svg>`,
  library: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="62" ry="7" fill="rgba(60,80,70,.12)"/>
    <rect x="24" y="24" width="152" height="96" rx="8" fill="#f3f6ff"/>
    <rect x="24" y="24" width="152" height="8" fill="#c9d5e8"/>
    <rect x="28" y="68" width="144" height="6" fill="#c9d5e8"/>
    <g>
      <rect x="36" y="38" width="10" height="28" rx="2" fill="#ff6b8a"/>
      <rect x="50" y="34" width="9" height="32" rx="2" fill="#5cc8ff"/>
      <rect x="63" y="40" width="11" height="26" rx="2" fill="#ffd166"/>
      <rect x="78" y="36" width="8" height="30" rx="2" fill="#3ddc97"/>
      <rect x="90" y="42" width="12" height="24" rx="2" fill="#b79bff"/>
      <rect x="106" y="34" width="9" height="32" rx="2" fill="#ff9a62"/>
      <rect x="119" y="40" width="10" height="26" rx="2" fill="#7fb7c9"/>
      <rect x="133" y="36" width="9" height="30" rx="2" fill="#e8a0a0"/>
      <rect x="146" y="42" width="12" height="24" rx="2" fill="#3ddc97"/>
    </g>
    <g>
      <rect x="36" y="80" width="12" height="28" rx="2" fill="#5cc8ff"/>
      <rect x="52" y="84" width="9" height="24" rx="2" fill="#ffd166"/>
      <rect x="65" y="78" width="10" height="30" rx="2" fill="#ff6b8a"/>
      <rect x="79" y="86" width="12" height="22" rx="2" fill="#3ddc97"/>
      <rect x="95" y="80" width="9" height="28" rx="2" fill="#b79bff"/>
      <rect x="108" y="84" width="11" height="24" rx="2" fill="#ff9a62"/>
      <rect x="123" y="78" width="9" height="30" rx="2" fill="#7fb7c9"/>
      <rect x="136" y="86" width="12" height="22" rx="2" fill="#e8a0a0"/>
    </g>
  </svg>`,
  reading: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="60" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="74" cy="42" r="16" fill="#ffd9bd"/>
    <path d="M60 40 q14 -18 28 0 q-5 -7 -14 -7 q-9 0 -14 7" fill="#3a2b4f"/>
    <circle cx="69" cy="44" r="2.2" fill="#2b2338"/>
    <circle cx="79" cy="44" r="2.2" fill="#2b2338"/>
    <path d="M71 50 q3 2 6 0" stroke="#2b2338" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M62 58 L54 86 L78 96" stroke="#7fb7c9" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M54 86 L42 106 M78 96 L94 106" stroke="#3a2b4f" stroke-width="9" stroke-linecap="round"/>
    <path d="M90 72 q30 -10 54 0 v34 q-26 -10 -54 0 z" fill="#5cc8ff"/>
    <path d="M90 72 v34" stroke="#082033" stroke-width="3"/>
    <path d="M96 82 q18 -6 38 0 M96 92 q18 -6 38 0" stroke="#082033" stroke-width="2" opacity=".35" fill="none"/>
  </svg>`,
  notebook: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="62" ry="7" fill="rgba(60,80,70,.12)"/>
    <rect x="44" y="26" width="112" height="88" rx="8" fill="#f3f6ff" stroke="#c9d5e8" stroke-width="3"/>
    <g fill="#c9d5e8">
      <circle cx="44" cy="38" r="4"/><circle cx="44" cy="54" r="4"/><circle cx="44" cy="70" r="4"/><circle cx="44" cy="86" r="4"/><circle cx="44" cy="102" r="4"/>
    </g>
    <path d="M62 46 h76 M62 62 h76 M62 78 h56 M62 94 h64" stroke="#cfd8ee" stroke-width="4" stroke-linecap="round"/>
    <rect x="120" y="86" width="46" height="10" rx="5" fill="#ffd166" transform="rotate(38 143 91)"/>
    <path d="M164 72 l10 6 -10 6 z" fill="#ff9a62"/>
  </svg>`,
  bookshelf: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="58" ry="7" fill="rgba(60,80,70,.12)"/>
    <rect x="48" y="98" width="104" height="18" rx="5" fill="#ff6b8a"/>
    <rect x="40" y="82" width="118" height="18" rx="5" fill="#5cc8ff"/>
    <rect x="54" y="66" width="94" height="18" rx="5" fill="#ffd166"/>
    <rect x="46" y="50" width="104" height="18" rx="5" fill="#3ddc97"/>
    <rect x="62" y="34" width="78" height="18" rx="5" fill="#b79bff"/>
    <path d="M64 58 v8 M132 58 v8 M64 74 v8 M132 74 v8 M64 90 v8 M132 90 v8" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  </svg>`,
  meeting: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="62" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="46" cy="62" r="15" fill="#ffd9bd"/>
    <path d="M34 60 q12 -16 24 0 q-4 -6 -12 -6 q-8 0 -12 6" fill="#3a2b4f"/>
    <rect x="34" y="78" width="24" height="30" rx="9" fill="#7fb7c9"/>
    <circle cx="154" cy="62" r="15" fill="#ffd9bd"/>
    <path d="M142 60 q12 -16 24 0 q-4 -6 -12 -6 q-8 0 -12 6" fill="#6b4a35"/>
    <rect x="142" y="78" width="24" height="30" rx="9" fill="#ffd166"/>
    <ellipse cx="100" cy="104" rx="62" ry="14" fill="#e2d3b4"/>
    <ellipse cx="100" cy="100" rx="62" ry="12" fill="#efe3c8"/>
    <circle cx="100" cy="34" r="13" fill="#f3f6ff" stroke="#8fa89c" stroke-width="3"/>
    <path d="M100 34 v-8 M100 34 l6 4" stroke="#8fa89c" stroke-width="2" stroke-linecap="round"/>
    <path d="M98 78 q-8 -6 -14 -2 M102 78 q8 -6 14 -2" stroke="#8fa89c" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`,
  homework: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="62" ry="6" fill="rgba(60,80,70,.12)"/>
    <rect x="30" y="90" width="140" height="10" rx="5" fill="#c9b081"/>
    <rect x="42" y="100" width="10" height="22" rx="4" fill="#a98f63"/>
    <rect x="148" y="100" width="10" height="22" rx="4" fill="#a98f63"/>
    <rect x="62" y="40" width="76" height="50" rx="5" fill="#f3f6ff" stroke="#cfd8ee" stroke-width="3" transform="rotate(-6 100 65)"/>
    <path d="M76 54 h46 M76 64 h46 M76 74 h30" stroke="#cfd8ee" stroke-width="4" stroke-linecap="round" transform="rotate(-6 100 65)"/>
    <rect x="118" y="78" width="52" height="9" rx="4" fill="#ffd166" transform="rotate(34 144 82)"/>
    <path d="M166 64 l9 6 -10 5 z" fill="#ff9a62"/>
  </svg>`,
  calendar: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="58" ry="7" fill="rgba(60,80,70,.12)"/>
    <rect x="44" y="30" width="112" height="94" rx="10" fill="#f3f6ff" stroke="#cfd8ee" stroke-width="3"/>
    <rect x="44" y="30" width="112" height="24" rx="10" fill="#ff9a62"/>
    <rect x="44" y="44" width="112" height="10" fill="#ff9a62"/>
    <rect x="64" y="22" width="8" height="18" rx="4" fill="#8fa89c"/>
    <rect x="128" y="22" width="8" height="18" rx="4" fill="#8fa89c"/>
    <text x="100" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="Segoe UI, sans-serif">2022</text>
    <g fill="#cfd8ee">
      <rect x="58" y="66" width="12" height="10" rx="2"/><rect x="76" y="66" width="12" height="10" rx="2"/><rect x="94" y="66" width="12" height="10" rx="2"/><rect x="112" y="66" width="12" height="10" rx="2"/><rect x="130" y="66" width="12" height="10" rx="2"/>
      <rect x="58" y="84" width="12" height="10" rx="2"/><rect x="76" y="84" width="12" height="10" rx="2"/><rect x="94" y="84" width="12" height="10" rx="2"/><rect x="112" y="84" width="12" height="10" rx="2"/><rect x="130" y="84" width="12" height="10" rx="2"/>
      <rect x="58" y="102" width="12" height="10" rx="2"/><rect x="76" y="102" width="12" height="10" rx="2"/><rect x="94" y="102" width="12" height="10" rx="2"/>
    </g>
    <circle cx="118" cy="107" r="7" fill="#ff6b8a"/>
  </svg>`,
  nervous: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="46" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="100" cy="76" r="42" fill="#ffd9bd"/>
    <path d="M62 66 q8 -38 38 -38 q30 0 38 38 q-12 -16 -38 -16 q-26 0 -38 16" fill="#3a2b4f"/>
    <circle cx="86" cy="72" r="5" fill="#2b2338"/>
    <circle cx="114" cy="72" r="5" fill="#2b2338"/>
    <path d="M90 94 q10 -5 20 0" stroke="#2b2338" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M140 46 q0 12 8 16 q8 -4 8 -16 q-8 4 -16 0 z" fill="#8fd3f4"/>
    <path d="M138 36 q6 -8 14 -4" stroke="#8fd3f4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M44 24 h34 a10 10 0 0 1 10 10 v10 a10 10 0 0 1 -10 10 h-14 l-10 9 v-9 h-10 a10 10 0 0 1 -10 -10 v-10 a10 10 0 0 1 10 -10 z" fill="#fff" stroke="#cfd8ee" stroke-width="2"/>
    <text x="61" y="48" text-anchor="middle" font-size="16" fill="#8fa89c" font-family="Segoe UI, sans-serif">...</text>
  </svg>`,
  hello: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="62" ry="7" fill="rgba(60,80,70,.12)"/>
    <circle cx="76" cy="52" r="18" fill="#ffd9bd"/>
    <path d="M58 50 q18 -20 36 0 q-6 -8 -18 -8 q-12 0 -18 8" fill="#3a2b4f"/>
    <circle cx="70" cy="54" r="2.5" fill="#2b2338"/>
    <circle cx="82" cy="54" r="2.5" fill="#2b2338"/>
    <path d="M72 61 q4 3 8 0" stroke="#2b2338" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="60" y="70" width="32" height="36" rx="10" fill="#7fb7c9"/>
    <path d="M88 74 L108 58" stroke="#ffd9bd" stroke-width="8" stroke-linecap="round"/>
    <circle cx="118" cy="54" r="18" fill="#ffd9bd"/>
    <path d="M100 52 q18 -20 36 0 q-6 -8 -18 -8 q-12 0 -18 8" fill="#6b4a35"/>
    <circle cx="112" cy="56" r="2.5" fill="#2b2338"/>
    <circle cx="124" cy="56" r="2.5" fill="#2b2338"/>
    <path d="M114 63 q4 3 8 0" stroke="#2b2338" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="102" y="72" width="32" height="34" rx="10" fill="#3ddc97"/>
    <path d="M102 76 L84 60" stroke="#ffd9bd" stroke-width="8" stroke-linecap="round"/>
    <path d="M52 34 q8 -12 18 -8 M148 34 q-8 -12 -18 -8" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`,
  raisehand: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="132" rx="58" ry="6" fill="rgba(60,80,70,.12)"/>
    <rect x="56" y="104" width="88" height="10" rx="5" fill="#c9b081"/>
    <rect x="66" y="114" width="8" height="16" rx="4" fill="#a98f63"/>
    <rect x="126" y="114" width="8" height="16" rx="4" fill="#a98f63"/>
    <circle cx="100" cy="48" r="18" fill="#ffd9bd"/>
    <path d="M82 46 q18 -20 36 0 q-6 -8 -18 -8 q-12 0 -18 8" fill="#3a2b4f"/>
    <circle cx="94" cy="50" r="2.5" fill="#2b2338"/>
    <circle cx="106" cy="50" r="2.5" fill="#2b2338"/>
    <path d="M96 57 q4 3 8 0" stroke="#2b2338" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="82" y="66" width="36" height="34" rx="10" fill="#5cc8ff"/>
    <path d="M118 70 L134 34" stroke="#ffd9bd" stroke-width="9" stroke-linecap="round"/>
    <path d="M134 34 l4 -8" stroke="#ffd9bd" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 22 q8 -12 16 0 q4 10 -8 18 q-12 -8 -8 -18 z" fill="#ffd166"/>
  </svg>`,
  headphones: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="58" ry="7" fill="rgba(60,80,70,.12)"/>
    <path d="M46 84 v-14 a54 54 0 0 1 108 0 v14" fill="none" stroke="#7fb7c9" stroke-width="10" stroke-linecap="round"/>
    <rect x="34" y="76" width="24" height="40" rx="10" fill="#3a2b4f"/>
    <rect x="142" y="76" width="24" height="40" rx="10" fill="#3a2b4f"/>
    <rect x="40" y="84" width="12" height="24" rx="6" fill="#8fd3f4"/>
    <rect x="148" y="84" width="12" height="24" rx="6" fill="#8fd3f4"/>
    <path d="M166 82 q10 0 10 12 q0 12 -10 12 M176 68 q18 4 18 26 q0 22 -18 26" stroke="#8fae9f" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`,
  postcard: `<svg viewBox="0 0 200 140" aria-hidden="true">
    <ellipse cx="100" cy="126" rx="62" ry="7" fill="rgba(60,80,70,.12)"/>
    <g transform="rotate(-6 100 78)">
      <rect x="30" y="42" width="140" height="72" rx="8" fill="#fffdf6" stroke="#d9cdb4" stroke-width="3"/>
      <rect x="40" y="52" width="54" height="40" rx="4" fill="#a9cbe8"/>
      <circle cx="54" cy="64" r="7" fill="#ffd166"/>
      <path d="M42 86 l18 -18 12 10 14 -16" stroke="#fff" stroke-width="3" fill="none"/>
      <path d="M108 58 h48 M108 70 h48 M108 82 h34" stroke="#cfd8ee" stroke-width="4" stroke-linecap="round"/>
      <rect x="142" y="48" width="18" height="22" rx="3" fill="#ff9a62"/>
    </g>
    <path d="M120 30 q16 -6 30 2 l-6 8 -12 -4 z" fill="#8fa89c" opacity=".7"/>
  </svg>`
};