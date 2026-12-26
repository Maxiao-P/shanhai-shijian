import type { Recipe } from '../../types/recipe';

export const HUNAN_RECIPES: Recipe[] = [
  {
    id: 'hn-lajiao-chaorou',
    name: '农家辣椒炒肉',
    pinyin: 'nong jia la jiao chao rou',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'meat',
    subTag: '湘菜招牌',
    image: '/images/dishes/hn-lajiao-chaorou.webp',
    summary: '青椒干煸出虎皮焦斑，搭配滑嫩带脂的五花前腿肉，蒜香豆豉扑鼻，米饭杀手第一名。',
    prepTime: 8,
    cookTime: 8,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 4, numbing: 0, savory: 5, sweet: 1, sour: 0 },
    keyIngredients: ['pork_belly', 'green_pepper', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '五花肉或前腿肉', amount: 280, unit: '克', note: '肥瘦分开切薄片' },
          { name: '青螺丝椒', amount: 250, unit: '克', note: '拍扁切滚刀段' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 5, unit: '瓣', note: '拍碎切粗末' },
          { name: '豆豉', amount: 10, unit: '克', note: '可选，湘味灵魂' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1.5, unit: '勺', note: '0.5 勺腌肉、1 勺炒锅' },
          { name: '老抽', amount: 0.5, unit: '勺' },
          { name: '蚝油', amount: 0.5, unit: '勺' },
          { name: '盐', amount: 1, unit: '克', note: '炒辣椒时放' },
        ],
      },
    ],
    steps: [
      {
        title: '肥瘦分开与腌瘦肉',
        instruction: '肥肉片单放，瘦肉片加半勺生抽和少许老抽抓匀入味；青椒拍扁去蒂切段。',
      },
      {
        title: '干煸虎皮青椒',
        instruction: '锅不放油直接烧热，下青椒中火边炒边压，撒 1 克盐煸至表皮起虎皮焦斑、微微变软后盛出。',
        durationSeconds: 180,
        tip: '空锅干煸加少许盐，青椒既去生辣又吸足底味。',
      },
      {
        title: '煸香肥肉出油',
        instruction: '锅中微油下肥肉片小火煸炒出香猪油、肥肉卷曲微焦。',
        durationSeconds: 120,
      },
      {
        title: '快炒瘦肉蒜豉',
        instruction: '转大火下蒜末与豆豉爆香，倒入瘦肉片快速滑炒至变色断生。',
        durationSeconds: 60,
      },
      {
        title: '合炒激锅气',
        instruction: '倒回虎皮青椒，沿锅边淋入剩余 1 勺生抽与蚝油，大火急炒 30 秒让辣椒彻底吸满肉汁即可出锅。',
        durationSeconds: 30,
      },
    ],
    chefTips: ['选皮薄褶皱多的螺丝椒最香辣脆爽；怕辣可换线椒或菜椒。'],
    imagePrompt: 'Authentic Hunan stir-fried pork with blistered green chilies (农家辣椒炒肉), glossy seared pork belly slices tossed with charred tiger-skinned green screw peppers, crushed garlic bits and fermented black beans in dark savory oil, served on a rustic pale cream stoneware plate, gentle steam, aged wood table, linen napkin, natural morning side light, no text',
  },
  {
    id: 'hn-waipocai-jidan',
    name: '外婆菜炒鸡蛋',
    pinyin: 'wai po cai chao ji dan',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'veg',
    subTag: '五分钟快菜',
    image: '/images/dishes/hn-waipocai-jidan.webp',
    summary: '蓬松金黄的嫩鸡蛋裹着脆韧咸香的外婆菜与碎椒，拌米饭或夹馒头都是瞬间光盘。',
    prepTime: 5,
    cookTime: 5,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 3, numbing: 0, savory: 5, sweet: 1, sour: 1 },
    keyIngredients: ['egg', 'pickled_cabbage', 'green_pepper', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鸡蛋', amount: 4, unit: '个' },
          { name: '湘味外婆菜/咸菜丁', amount: 150, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '青椒或小米辣', amount: 1, unit: '个', note: '切碎丁' },
          { name: '大蒜', amount: 3, unit: '瓣', note: '切末' },
          { name: '葱花', amount: 1, unit: '勺' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1, unit: '勺' },
          { name: '料酒', amount: 0.5, unit: '勺', note: '去蛋腥' },
          { name: '白糖', amount: 2, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '打散蛋液',
        instruction: '鸡蛋磕入碗中加半勺料酒与 1 勺清水打散（外婆菜有咸味，蛋液不另放盐）。',
      },
      {
        title: '炒香鸡蛋盛出',
        instruction: '热锅倒油稍多一点，下蛋液蓬起后划散成细嫩块，立即盛出备用。',
        durationSeconds: 45,
      },
      {
        title: '煸干外婆菜水汽',
        instruction: '锅留底油爆香蒜末和青椒丁，下外婆菜中大火翻炒 90 秒至干爽喷香。',
        durationSeconds: 90,
        tip: '一定要炒干水分，咸菜的香味才能彻底释放出来。',
      },
      {
        title: '合炒出锅',
        instruction: '倒回鸡蛋碎，沿锅边淋半勺至 1 勺生抽与少许白糖翻炒 30 秒，撒葱花出锅。',
        durationSeconds: 30,
      },
    ],
    chefTips: ['市售袋装外婆菜偏咸，建议少放或不放盐，先尝一口再决定生抽用量。'],
    imagePrompt: 'Hunan stir-fried scrambled eggs with savory preserved radish greens (外婆菜炒鸡蛋), fluffy golden scrambled egg curds mingled with finely chopped dark amber pickled vegetables, tiny bright green chili dice and scallion rings, served in a pale handmade ceramic bowl, warm wood table, raw linen mat, soft daylight, no text',
  },
  {
    id: 'hn-shousi-baocai',
    name: '干锅手撕包菜',
    pinyin: 'gan guo shou si bao cai',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'veg',
    subTag: '脆辣爽口',
    image: '/images/dishes/hn-shousi-baocai.webp',
    summary: '手撕嫩包菜在快火中锁住脆甜水分，配几片五花肉煸油、干辣椒与香醋，焦香脆辣超下饭。',
    prepTime: 8,
    cookTime: 5,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 3, numbing: 0, savory: 4, sweet: 2, sour: 2 },
    keyIngredients: ['cabbage', 'pork_belly', 'dried_chili', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '牛心包菜', amount: 400, unit: '克', note: '去掉硬梗手撕成片' },
          { name: '五花肉', amount: 60, unit: '克', note: '切薄片增香，可省做纯素' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '干辣椒', amount: 4, unit: '个', note: '剪段' },
          { name: '大蒜', amount: 4, unit: '瓣', note: '切片' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1.5, unit: '勺' },
          { name: '陈醋', amount: 1, unit: '勺', note: '沿锅边激香' },
          { name: '蚝油', amount: 0.5, unit: '勺' },
          { name: '白糖', amount: 2, unit: '克' },
          { name: '盐', amount: 2, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '手撕包菜彻底控干',
        instruction: '包菜去硬梗手撕成大块，洗净后彻底甩干水汽（否则炒出来变水煮）。',
      },
      {
        title: '煸香五花肉与椒蒜',
        instruction: '热锅下五花肉片小火煸出猪油至微焦，下蒜片与干辣椒段煸出呛香。',
        durationSeconds: 120,
      },
      {
        title: '旺火快炒包菜',
        instruction: '转最大火下包菜翻炒 1 分半钟，至叶片边缘微微起焦斑、色泽翠亮变软。',
        durationSeconds: 90,
        tip: '全程猛火不要盖锅盖，这是保持包菜爽脆的秘诀。',
      },
      {
        title: '淋汁烹醋出锅',
        instruction: '沿锅边倒入生抽、蚝油、盐与白糖翻匀，最后沿锅边淋 1 勺陈醋兜匀即刻出锅。',
        durationSeconds: 30,
      },
    ],
    chefTips: ['手撕的边缘不规则，能更好挂住酱汁和锅气。', '不吃五花肉时用少许素油直接炒蒜椒，同样脆甜可口。'],
    imagePrompt: 'Hunan wok-tossed hand-torn cabbage (干锅手撕包菜), glossy tender crisp pale green cabbage leaves with lightly charred smoky edges, tossed with crispy seared pork belly slivers, dried red chili segments and golden garlic slices, served in a shallow stoneware dish, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'hn-qingjiao-hebaodan',
    name: '青椒焖荷包蛋',
    pinyin: 'qing jiao men he bao dan',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'veg',
    subTag: '省心爆汁',
    image: '/images/dishes/hn-qingjiao-hebaodan.webp',
    summary: '煎出焦边裙的荷包蛋吸饱青椒豆豉酱汁，轻轻一戳蛋香爆汁，成本不到十块钱却抢着拌饭。',
    prepTime: 6,
    cookTime: 10,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 3, numbing: 0, savory: 4, sweet: 1, sour: 1 },
    keyIngredients: ['egg', 'green_pepper', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鸡蛋', amount: 4, unit: '个' },
          { name: '青椒', amount: 2, unit: '个', note: '切滚刀块或斜段' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 4, unit: '瓣', note: '切末' },
          { name: '小米辣', amount: 1, unit: '个', note: '切圈可选' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '豆豉', amount: 10, unit: '克', note: '增香灵魂' },
          { name: '生抽', amount: 1.5, unit: '勺' },
          { name: '蚝油', amount: 0.5, unit: '勺' },
          { name: '老抽', amount: 0.3, unit: '勺' },
          { name: '陈醋', amount: 0.5, unit: '勺', note: '出锅沿锅边淋' },
          { name: '白糖', amount: 3, unit: '克' },
          { name: '清水', amount: 120, unit: '毫升' },
        ],
      },
    ],
    steps: [
      {
        title: '煎焦边荷包蛋',
        instruction: '热锅倒油，逐个磕入鸡蛋中小火煎至两面金黄微起焦边，盛出稍晾后用铲子切大块。',
        durationSeconds: 180,
        tip: '焦香的蛋白边缘最容易吸收鲜浓酱汁。',
      },
      {
        title: '调好焖蛋料汁',
        instruction: '碗中混合生抽 1.5 勺、蚝油 0.5 勺、老抽 0.3 勺、白糖与 120 毫升清水搅匀备用。',
      },
      {
        title: '爆香蒜末豆豉青椒',
        instruction: '锅留底油爆香蒜末、豆豉与小米辣，下青椒块中大火翻炒 1 分钟至断生微起虎皮。',
        durationSeconds: 60,
      },
      {
        title: '入蛋咕嘟收汁',
        instruction: '放入荷包蛋块，倒入碗汁大火煮沸后转中火焖 2 分钟至鸡蛋蓬松吸足汤汁，沿锅边淋入 0.5 勺陈醋激香，大火收浓出锅。',
        durationSeconds: 120,
      },
    ],
    chefTips: ['煎好的荷包蛋改刀切半，切口处能更快吃透青椒酱汁。'],
    imagePrompt: 'Hunan braised fried eggs with green peppers (青椒焖荷包蛋), plump crispy-edged golden fried eggs simmered in rich glossy savory amber sauce with bright green blistered chili chunks, minced garlic and tiny red chili rings, served in a pale cream stoneware shallow bowl, gentle steam, aged wood table, linen cloth, natural daylight, no text',
  },
  {
    id: 'hn-larou-qingjiao',
    name: '湖南腊肉炒青椒',
    pinyin: 'hu nan la rou chao qing jiao',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'meat',
    subTag: '烟熏咸香',
    image: '/images/dishes/hn-larou-qingjiao.webp',
    summary: '晶莹透亮的湘西烟熏腊肉配脆辣青椒与蒜苗，油润不腻，一口满是过年的踏实香气。',
    prepTime: 10,
    cookTime: 22,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 4, numbing: 0, savory: 5, sweet: 0, sour: 0 },
    keyIngredients: ['cured_pork', 'green_pepper', 'garlic', 'ginger'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '烟熏腊肉', amount: 250, unit: '克', note: '肥瘦相间最佳' },
          { name: '青椒', amount: 200, unit: '克', note: '斜切块' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '青蒜苗', amount: 2, unit: '根', note: '斜切段' },
          { name: '大蒜', amount: 4, unit: '瓣', note: '切片' },
          { name: '生姜', amount: 8, unit: '克', note: '切丝' },
          { name: '干辣椒', amount: 2, unit: '个', note: '剪段' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1, unit: '勺', note: '腊肉偏咸酌情减' },
          { name: '白糖', amount: 2, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '煮洗腊肉去咸烟味',
        instruction: '腊肉表皮刮洗干净，冷水下锅煮 15–18 分钟去掉多余盐分与浮油并使肉质软糯，捞出晾凉切薄片。',
        durationSeconds: 960,
        tip: '提前水煮切片，炒出来肥肉晶莹透明而不发硬。',
      },
      {
        title: '小火煸出腊肉油',
        instruction: '锅中只需极少量底油，下腊肉片小火煸至肥肉变得透明卷曲、边缘微焦。',
        durationSeconds: 180,
      },
      {
        title: '下姜蒜干椒爆香',
        instruction: '倒入蒜片、姜丝与干辣椒翻炒出复合烟熏香。',
        durationSeconds: 40,
      },
      {
        title: '快炒青椒蒜苗合味',
        instruction: '倒入青椒块大火急炒 1 分钟至断生裹油，下青蒜苗段、沿锅边淋少许生抽与白糖提鲜，翻匀即可出锅。',
        durationSeconds: 60,
      },
    ],
    chefTips: ['腊肉本身咸味足，基本不用再额外放盐，尝一片再定生抽用量。'],
    imagePrompt: 'Hunan stir-fried smoked cured pork belly with green peppers (湖南腊肉炒青椒), translucent amber-fat smoked bacon slices with curled edges tossed with bright crisp green chili segments, ginger threads and garlic slices gleaming in savory oil, pale stoneware dish, wood table, raw linen mat, soft morning window light, no text',
  },
  {
    id: 'hn-leijiao-pidan',
    name: '擂椒皮蛋',
    pinyin: 'lei jiao pi dan',
    cuisineId: 'hunan',
    category: 'dish',
    mealRole: 'veg',
    subTag: '开胃凉菜',
    image: '/images/dishes/hn-leijiao-pidan.webp',
    summary: '煎出虎皮的青椒与蒜瓣捣出清香椒汁，拌进溏心皮蛋，香辣滑爽一秒唤醒味蕾。',
    prepTime: 8,
    cookTime: 5,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 4, numbing: 0, savory: 4, sweet: 1, sour: 2 },
    keyIngredients: ['preserved_egg', 'green_pepper', 'garlic', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '松花皮蛋', amount: 3, unit: '个', note: '选溏心更润' },
          { name: '青螺丝椒', amount: 5, unit: '根', note: '约 180 克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 4, unit: '瓣' },
          { name: '小葱', amount: 1, unit: '根', note: '切葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1.5, unit: '勺' },
          { name: '香醋', amount: 1, unit: '勺' },
          { name: '香油', amount: 1, unit: '勺' },
          { name: '盐', amount: 1.5, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '干煎虎皮青椒',
        instruction: '无油热锅放入完整青椒中小火不断按压干煎，至两面起黑褐色虎皮斑点变软后盛出。',
        durationSeconds: 240,
        tip: '用无油干煎激发出的焦香味最接近湘菜馆泥炉炭烤的口感。',
      },
      {
        title: '撕皮切碎',
        instruction: '稍晾后去掉青椒蒂与部分焦黑薄皮，撕成细条放入擂钵或厚实深碗中。',
      },
      {
        title: '捣出椒蒜汁',
        instruction: '加入大蒜瓣与少许盐，用擀面杖或捣蒜锤把青椒与蒜瓣轻轻擂碎成带颗粒的糊状。',
      },
      {
        title: '拌入皮蛋',
        instruction: '皮蛋去壳切大块放进去，淋生抽、香醋与香油，轻轻拌散至每块皮蛋都裹满青椒蒜香。',
      },
      {
        title: '撒葱上桌',
        instruction: '盛入浅陶碗，撒少许葱花点缀即可享用。',
      },
    ],
    chefTips: ['家里没有擂钵时，把青椒放菜板上用刀背反复轻拍剁碎同样出味。', '拌进热米饭里就是长沙超火的擂椒皮蛋拌饭。'],
    imagePrompt: 'Authentic Hunan smashed charred green chili and century egg (擂椒皮蛋), glossy dark amber translucent century egg wedges with creamy golden-grey yolks tossed with rustic smashed blistered green peppers, crushed garlic, soy-vinegar dressing and sesame oil shimmer in a pale textured stoneware bowl, aged wood table, linen napkin, diffused daylight, no text',
  },
  {
    id: 'hn-lapaigu-luobo-tang',
    name: '湘味腊排骨萝卜汤',
    pinyin: 'xiang wei la pai gu luo bo tang',
    cuisineId: 'hunan',
    category: 'soup',
    mealRole: 'soup',
    subTag: '醇厚煨汤',
    image: '/images/dishes/hn-lapaigu-luobo-tang.webp',
    summary: '烟熏腊排骨与清甜水白萝卜慢煨出琥珀浓汤，咸香与清甜交织，喝完浑身暖洋洋。',
    prepTime: 40,
    cookTime: 55,
    servings: 3,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 3, sour: 0 },
    keyIngredients: ['cured_pork', 'white_radish', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '湘味腊排骨', amount: 400, unit: '克', note: '剁段' },
          { name: '白萝卜', amount: 450, unit: '克', note: '去皮切大滚刀块' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片' },
          { name: '小葱', amount: 2, unit: '根', note: '切葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '白胡椒粉', amount: 1.5, unit: '克' },
          { name: '盐', amount: 2, unit: '克', note: '视腊排咸度决定' },
        ],
      },
    ],
    steps: [
      {
        title: '浸泡焯煮去多余咸味',
        instruction: '腊排骨提前用清水浸泡 30–60 分钟洗去部分盐分，冷水下锅煮沸 5 分钟去浮沫，捞出温水冲净。',
        durationSeconds: 300,
      },
      {
        title: '慢煨腊排汤底',
        instruction: '砂锅加 1.6 升开水、腊排骨与姜片，大火煮沸转最小火加盖慢炖 35 分钟。',
        durationSeconds: 2100,
      },
      {
        title: '下白萝卜煨透',
        instruction: '倒入大块白萝卜继续小火炖 15 分钟至萝卜半透明软糯、吸足腊香。',
        durationSeconds: 900,
        tip: '萝卜切大块慢煨，咬开时清甜爆汁不易散碎。',
      },
      {
        title: '尝味出锅',
        instruction: '先尝汤咸淡再酌情补盐，撒入白胡椒粉与翠绿葱花趁热盛碗。',
      },
    ],
    chefTips: ['汤面若浮油较多，用汤勺轻轻撇掉，喝起来更清亮温润。'],
    imagePrompt: 'Hunan cured pork rib and white radish soup (湘味腊排骨萝卜汤), rich pale golden smoky broth filled with tender amber cured pork ribs and glistening translucent chunks of sweet white radish, garnished with fresh chopped green scallions in a handcrafted clay stoneware soup pot, gentle steam, aged wood table, linen cloth, natural daylight, no text',
  },
  {
    id: 'hn-suanluobo-laoya-tang',
    name: '酸萝卜老鸭汤',
    pinyin: 'suan luo bo lao ya tang',
    cuisineId: 'hunan',
    category: 'soup',
    mealRole: 'soup',
    subTag: '开胃滋补',
    image: '/images/dishes/hn-suanluobo-laoya-tang.webp',
    summary: '老鸭慢熬的醇厚鲜味碰撞老坛酸萝卜的脆爽酸香，开胃解腻，一口喝出满满活力。',
    prepTime: 10,
    cookTime: 60,
    servings: 4,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 1, numbing: 0, savory: 4, sweet: 1, sour: 5 },
    keyIngredients: ['duck', 'pickled_radish', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鸭腿或半只老鸭', amount: 550, unit: '克', note: '切块' },
          { name: '老坛酸萝卜', amount: 250, unit: '克', note: '切条或薄片' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片', note: '2 片焯水、2 片煸炒' },
          { name: '泡野山椒', amount: 3, unit: '颗', note: '可选，微辣提神' },
          { name: '小葱', amount: 1, unit: '根', note: '切葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒', amount: 2, unit: '勺' },
          { name: '酸萝卜泡菜水', amount: 60, unit: '毫升' },
          { name: '盐', amount: 2, unit: '克', note: '酌情加' },
        ],
      },
    ],
    steps: [
      {
        title: '鸭块焯水洗净',
        instruction: '鸭块冷水下锅放 2 片姜与料酒大火煮沸 3 分钟，彻底撇去血沫捞出温水洗净。',
        durationSeconds: 300,
      },
      {
        title: '干煸鸭块与酸萝卜',
        instruction: '砂锅（或炒锅）烧热下焯过水的鸭块干煸 2–3 分钟逼出多余鸭油，盛掉浮油后下剩余 2 片姜、酸萝卜条和泡椒小火煸炒 2 分钟，激发出酸脆香气。',
        durationSeconds: 240,
      },
      {
        title: '合煮慢炖',
        instruction: '加入约 1.8 升开水，大火烧沸转最小火加盖慢炖 50 分钟至鸭肉软烂（若为老鸭需慢炖 70–90 分钟）。',
        durationSeconds: 3000,
      },
      {
        title: '淋泡菜水调味',
        instruction: '倒入少量酸萝卜泡菜水提亮酸香，尝咸淡酌情加盐，撒葱花出锅。',
      },
    ],
    chefTips: ['此菜经典渊源在川渝地区，湖南家常亦广受欢迎；老鸭肉质较韧，建议炖足 70–90 分钟。', '超市真空包装的酸萝卜老鸭汤底包也很方便，但自己炒一下酸萝卜味道层次会更好。'],
    imagePrompt: 'Chinese pickled radish and duck soup (酸萝卜老鸭汤), bright pale golden savory-sour broth brimming with tender duck pieces and translucent pale ivory pickled radish slices, delicate green scallion garnish inside a rustic pale celadon clay soup bowl with ceramic spoon, gentle rising steam, aged wood table, linen napkin, calm window daylight, no text',
  },
];
