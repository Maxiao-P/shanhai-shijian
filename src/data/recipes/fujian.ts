import type { Recipe } from '../../types/recipe';

export const FUJIAN_RECIPES: Recipe[] = [
  {
    id: 'fj-haili-jian',
    name: '闽南家常海蛎煎',
    pinyin: 'min nan jia chang hai li jian',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'meat',
    subTag: '夜市经典',
    image: '/images/dishes/fj-haili-jian.webp',
    summary: '饱满鲜甜的小海蛎包裹在微酥弹软的地瓜粉蛋饼里，蘸一点甜辣酱，在家还原地道闽南味。',
    prepTime: 10,
    cookTime: 8,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['oyster', 'egg', 'scallion', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜海蛎肉', amount: 220, unit: '克', note: '加盐或淀粉轻抓洗净' },
          { name: '鸡蛋', amount: 3, unit: '个', note: '打散' },
          { name: '青蒜苗或小葱', amount: 3, unit: '根', note: '切细碎' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '地瓜粉（红薯淀粉）', amount: 50, unit: '克' },
          { name: '清水', amount: 110, unit: '毫升' },
          { name: '盐', amount: 2.5, unit: '克' },
          { name: '白胡椒粉', amount: 1, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '调红薯粉浆',
        instruction: '地瓜粉加 110 毫升清水、盐与白胡椒粉拌匀，下蒜苗碎搅成清亮稀浆。',
      },
      {
        title: '煎香海蛎',
        instruction: '平底锅少油中火烧热，倒入沥干的海蛎快速煎至表面微微收缩定型出鲜香。',
        durationSeconds: 90,
      },
      {
        title: '浇粉浆半透明',
        instruction: '转中小火把搅匀的地瓜粉浆均匀淋在海蛎上，煎 1 分半钟至边缘透明带微脆边。',
        durationSeconds: 90,
      },
      {
        title: '淋蛋液双面煎金黄',
        instruction: '把蛋液绕圈淋满粉饼，底部凝固后翻面煎 1 分钟至金黄微酥，铲成块装盘即可。',
        durationSeconds: 90,
      },
    ],
    chefTips: ['地瓜粉浆沉淀很快，下锅前务必重新搅匀；搭配闽南甜辣酱风味一秒还原厦门夜市。'],
    imagePrompt: 'Photorealistic editorial Chinese food photography, Fujian oyster omelette (闽南家常海蛎煎), flat round pan-fried golden egg pancake with crisp chewy translucent sweet potato starch edges, completely mixed with small plump shucked shell-free oyster meats and chopped green garlic chives baked directly inside the egg batter (ABSOLUTELY NO oyster shells!), served on a pale handmade stoneware plate with a tiny dipping saucer of orange-red sweet chili sauce beside it, aged elm wood table, beige linen napkin, morning window side light, DSLR 50mm f/2.8, NO seashells, NO text',
  },
  {
    id: 'fj-shacha-doufubao',
    name: '沙茶肉片豆腐煲',
    pinyin: 'sha cha rou pian dou fu bao',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'meat',
    subTag: '闽味沙茶',
    image: '/images/dishes/fj-shacha-doufubao.webp',
    summary: '煎嫩豆腐与滑嫩瘦肉浸在醇香浓郁的闽南沙茶汤汁里，咸鲜微甜带淡淡花生海味香。',
    prepTime: 8,
    cookTime: 12,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 1, numbing: 0, savory: 4, sweet: 2, sour: 0 },
    keyIngredients: ['pork_loin', 'tofu', 'enoki', 'garlic', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '老豆腐或玉子豆腐', amount: 300, unit: '克', note: '切厚块' },
          { name: '猪里脊肉片', amount: 150, unit: '克' },
          { name: '金针菇或鲜菌菇', amount: 100, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 3, unit: '瓣', note: '切末' },
          { name: '小葱', amount: 2, unit: '根', note: '切段' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '闽南沙茶酱', amount: 2, unit: '勺' },
          { name: '生抽', amount: 1, unit: '勺', note: '半勺腌肉、半勺调味' },
          { name: '蚝油', amount: 0.5, unit: '勺' },
          { name: '白糖', amount: 3.5, unit: '克', note: '约 3–4 克提鲜' },
          { name: '淀粉', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '腌肉与煎豆腐',
        instruction: '肉片加半勺生抽与淀粉抓匀；老豆腐切厚片直接煎至两面金黄定型（若用嫩滑易碎的玉子豆腐，需先薄裹一层干淀粉再下锅轻煎）。',
        durationSeconds: 180,
      },
      {
        title: '炒香沙茶酱底',
        instruction: '砂锅少油爆香蒜末，下 2 勺沙茶酱小火炒散出香，倒入 250 毫升开水煮沸。',
        durationSeconds: 60,
      },
      {
        title: '入锅咕嘟焖透',
        instruction: '放入菌菇与煎豆腐中火煮 4 分钟，再逐片滑入肉片煮 1 分半钟至熟透。',
        durationSeconds: 330,
      },
      {
        title: '撒葱出锅',
        instruction: '调入剩余半勺生抽、蚝油与白糖微微收浓，撒上葱段连砂锅热腾腾上桌。',
      },
    ],
    chefTips: ['沙茶酱本身鲜度高，也可以顺便烫两颗娃娃菜或粉丝垫在砂锅底，一锅解决晚饭。'],
    imagePrompt: 'Fujian satay pork and tofu clay pot (沙茶肉片豆腐煲), golden pan-seared tofu squares, silky pork slices and tender enoki mushrooms simmering gently in rich glossy amber-brown aromatic shacha sauce topped with fresh green scallion segments inside a rustic clay pot, subtle steam, aged wood table, linen cloth, natural daylight, no text',
  },
  {
    id: 'fj-baizhuo-xia',
    name: '白灼基围虾',
    pinyin: 'bai zhuo ji wei xia',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'meat',
    subTag: '原味极鲜',
    image: '/images/dishes/fj-baizhuo-xia.webp',
    summary: '只加姜葱黄酒滚煮两分钟，虾肉紧实清甜脆弹，配一碟滚油姜葱生抽蘸水，鲜美至极。',
    prepTime: 5,
    cookTime: 5,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['shrimp', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [{ name: '鲜活基围虾', amount: 400, unit: '克' }],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 15, unit: '克', note: '一半切片煮虾，一半切末' },
          { name: '小葱', amount: 3, unit: '根', note: '葱结+葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒或黄酒', amount: 2, unit: '勺' },
          { name: '生抽或蒸鱼豉油', amount: 2, unit: '勺' },
          { name: '食用油', amount: 1, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '煮姜葱去腥水',
        instruction: '锅中倒清水，放入姜片、葱结与料酒大火烧沸 1 分钟出味。',
        durationSeconds: 60,
      },
      {
        title: '大火快灼基围虾',
        instruction: '倒入洗净的基围虾，大火煮约 90–120 秒至虾身变红弯曲紧实立即捞出。',
        durationSeconds: 105,
        tip: '久煮虾肉会变面变柴，刚卷曲透红立刻离火。',
      },
      {
        title: '调蘸汁上桌',
        instruction: '小碟放姜末葱花，淋滚热食用油激香后兑入生抽或豉油，搭配鲜虾即刻开吃。',
      },
    ],
    chefTips: ['喜欢更Q弹脆爽的，出锅后过一下饮用冰水半分钟即可。'],
    imagePrompt: 'Classic poached live prawns (白灼基围虾), glossy vibrant coral-red whole poached prawns neatly arranged around a shallow celadon ceramic dish, accompanied by a tiny stoneware dipping saucer of soy sauce glistening with finely minced scallion and ginger, aged wood table, linen napkin, bright morning window light, no text',
  },
  {
    id: 'fj-lizhi-rou',
    name: '快手荔枝肉',
    pinyin: 'kuai shou li zhi rou',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'meat',
    subTag: '福州酸甜',
    image: '/images/dishes/fj-lizhi-rou.webp',
    summary: '改良家常少油版福州经典：猪瘦肉划花刀煎炸卷如荔枝，酸甜红亮，配土豆块酥糯超好吃。',
    prepTime: 12,
    cookTime: 12,
    servings: 3,
    difficulty: '家常经典',
    flavorProfile: { umami: 4, spicy: 0, numbing: 0, savory: 3, sweet: 5, sour: 4 },
    keyIngredients: ['pork_loin', 'potato', 'garlic', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '猪里脊或梅花肉', amount: 280, unit: '克', note: '切片打花刀' },
          { name: '土豆', amount: 1, unit: '个', note: '切滚刀小块' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 3, unit: '瓣', note: '切末' },
          { name: '小葱', amount: 1, unit: '根', note: '葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '番茄酱', amount: 2, unit: '勺' },
          { name: '香醋', amount: 2, unit: '勺' },
          { name: '白糖', amount: 18, unit: '克' },
          { name: '生抽', amount: 1, unit: '勺' },
          { name: '料酒', amount: 1, unit: '勺', note: '腌肉去腥' },
          { name: '盐', amount: 1, unit: '克', note: '腌肉底味' },
          { name: '红薯淀粉', amount: 2.5, unit: '勺' },
          { name: '水淀粉', amount: 1.5, unit: '勺', note: '糖醋汁勾芡' },
        ],
      },
    ],
    steps: [
      {
        title: '改花刀腌肉',
        instruction: '肉片斜切十字花刀（别切断），加生抽半勺、料酒 1 勺、盐 1 克与红薯淀粉抓匀。',
      },
      {
        title: '煎酥土豆与肉卷',
        instruction: '锅中油烧温，先煎炸土豆块至金黄熟透捞出；再下肉片中小火煎炸至卷曲金黄酥脆捞出。',
        durationSeconds: 300,
      },
      {
        title: '熬制红亮糖醋汁',
        instruction: '锅留底油爆香蒜末，加番茄酱、香醋、白糖、半勺生抽、3 勺清水与 1.5 勺水淀粉熬至冒泡粘稠。',
        durationSeconds: 60,
      },
      {
        title: '裹汁出锅',
        instruction: '倒入肉卷与土豆块快速翻匀包裹一层莹亮红汁，撒葱花装盘。',
      },
    ],
    chefTips: ['家里没有时间改十字花刀直接切小厚块做，酸甜外酥里嫩同样特别下饭。'],
    imagePrompt: 'Traditional Fuzhou lychee pork (快手荔枝肉), glossy deep ruby sweet-and-sour scored curled pork bites tossed with golden tender potato wedges in a shimmering crimson lacquer glaze, tiny emerald scallion specks, served in a pale ivory ceramic plate, aged wood table, linen napkin, warm natural daylight, no text',
  },
  {
    id: 'fj-jiangcong-jichi',
    name: '姜葱豉油鸡翅',
    pinyin: 'jiang cong chi you ji chi',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'meat',
    subTag: '免烤箱嫩滑',
    image: '/images/dishes/fj-jiangcong-jichi.webp',
    summary: '煎得金黄鼓胀的鸡翅在豉油黄酒与满锅葱姜里焖收红亮，皮滑肉嫩咸甜适口，一盘秒光。',
    prepTime: 8,
    cookTime: 18,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 3, sour: 0 },
    keyIngredients: ['chicken_wing', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [{ name: '鸡中翅', amount: 10, unit: '只', note: '两面划刀' }],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 25, unit: '克', note: '切片' },
          { name: '小葱', amount: 3, unit: '根', note: '葱白切段、葱绿切花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽或豉油', amount: 2.5, unit: '勺' },
          { name: '老抽', amount: 0.5, unit: '勺' },
          { name: '黄酒或料酒', amount: 2, unit: '勺' },
          { name: '冰糖', amount: 10, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '鸡翅划刀擦干',
        instruction: '鸡中翅两面各划两刀更易入味，用厨房纸彻底吸干水分。',
      },
      {
        title: '煎金黄逼出鸡油',
        instruction: '热锅极少油，皮朝下放入鸡翅中小火煎至两面金黄微焦。',
        durationSeconds: 300,
      },
      {
        title: '爆香葱姜调汁',
        instruction: '下姜片与葱白段煎出香味，淋黄酒、生抽、老抽与冰糖，加半碗温水。',
      },
      {
        title: '加盖焖煮收汁',
        instruction: '加盖中小火焖 10 分钟至鸡翅软嫩熟透，开盖大火翻炒收亮挂汁，撒葱绿出锅。',
        durationSeconds: 600,
      },
    ],
    chefTips: ['先干煎鸡皮至金黄再焖，多余油脂已化出，酱汁浓郁却不油腻。'],
    imagePrompt: 'Glossy soy sauce braised chicken wings with ginger and scallions (姜葱豉油鸡翅), plump caramelized mahogany-amber chicken wings glistening in rich sweet soy lacquer alongside braised ginger slices and emerald green scallions, served on a handmade pale stoneware plate, aged wood table, beige linen mat, natural window light, no text',
  },
  {
    id: 'fj-baocai-fensi',
    name: '包菜炒粉丝',
    pinyin: 'bao cai chao fen si',
    cuisineId: 'fujian',
    category: 'dish',
    mealRole: 'veg',
    subTag: '菜饭一体',
    image: '/images/dishes/fj-baocai-fensi.webp',
    summary: '根根分明不粘锅的弹爽粉丝搭配脆甜包菜与金黄蛋丝，简单快手又能当半碗主食。',
    prepTime: 8,
    cookTime: 6,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 0, numbing: 0, savory: 4, sweet: 2, sour: 0 },
    keyIngredients: ['cabbage', 'vermicelli', 'egg', 'carrot', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '龙口粉丝', amount: 2, unit: '扎', note: '温水泡软剪短' },
          { name: '包菜', amount: 250, unit: '克', note: '切细丝' },
          { name: '鸡蛋', amount: 2, unit: '个' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '胡萝卜', amount: 0.5, unit: '根', note: '切丝' },
          { name: '大蒜', amount: 3, unit: '瓣', note: '切末' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1.5, unit: '勺', note: '半勺拌粉丝、1 勺翻炒' },
          { name: '老抽', amount: 0.5, unit: '勺' },
          { name: '蚝油', amount: 1, unit: '勺' },
          { name: '盐', amount: 0.5, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '粉丝防粘小妙招',
        instruction: '粉丝用温水泡软沥干，提前拌入半勺老抽、半勺生抽和 1 勺食用油拌匀。',
        durationSeconds: 300,
        tip: '提前拌油拌老抽，下锅翻炒绝不粘锅结团且色泽均匀。',
      },
      {
        title: '炒鸡蛋盛出',
        instruction: '热锅下蛋液炒熟划成嫩块盛出备用。',
        durationSeconds: 45,
      },
      {
        title: '快炒包菜与胡萝卜',
        instruction: '爆香蒜末，下胡萝卜丝与包菜丝大火快炒至微微变软断生。',
        durationSeconds: 90,
      },
      {
        title: '汇合筷子抖炒',
        instruction: '倒入粉丝与鸡蛋，用筷子挑抖着翻炒，加剩余 1 勺生抽、蚝油与 0.5 克盐兜匀 1 分钟出锅。',
        durationSeconds: 60,
      },
    ],
    chefTips: ['用筷子替代锅铲炒粉丝，受热更均匀还不容易把粉丝铲断。'],
    imagePrompt: 'Home-style Chinese stir-fried cabbage with glass noodles and egg (包菜炒粉丝), glossy savory amber-tinted springy vermicelli noodles tangled with tender pale green cabbage shreds, bright orange carrot threads and golden scrambled egg chunks in a pale celadon stoneware dish, aged wood table, linen napkin, warm natural daylight, no text',
  },
  {
    id: 'fj-chashugu-laoya-tang',
    name: '茶树菇老鸭汤',
    pinyin: 'cha shu gu lao ya tang',
    cuisineId: 'fujian',
    category: 'soup',
    mealRole: 'soup',
    subTag: '山珍清补',
    image: '/images/dishes/fj-chashugu-laoya-tang.webp',
    summary: '闽山干茶树菇自带独特坚果菌香，和老鸭同煲一锅清甜琥珀汤，暖身滋补不燥热。',
    prepTime: 25,
    cookTime: 60,
    servings: 4,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['duck', 'tea_tree_mushroom', 'red_date', 'ginger'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '老鸭块', amount: 550, unit: '克' },
          { name: '干茶树菇', amount: 50, unit: '克', note: '剪蒂泡发' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '红枣', amount: 4, unit: '颗', note: '去核' },
          { name: '生姜', amount: 4, unit: '片' },
          { name: '枸杞', amount: 8, unit: '克', note: '出锅前放' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒', amount: 2, unit: '勺' },
          { name: '盐', amount: 4, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发茶树菇',
        instruction: '干茶树菇剪去老根，温水浸泡 20 分钟至舒展柔软，挤干洗净。',
        durationSeconds: 1200,
      },
      {
        title: '鸭块焯水煸香',
        instruction: '鸭块冷水下锅加姜酒煮沸撇沫洗净，砂锅中小火煸干 2 分钟逼去多余油脂。',
        durationSeconds: 360,
      },
      {
        title: '小火慢煲',
        instruction: '放入茶树菇、姜片、红枣与足量开水，大火烧沸转最小火加盖慢煲 50 分钟。',
        durationSeconds: 3000,
      },
      {
        title: '枸杞调味',
        instruction: '撇去表面浮油，撒入枸杞与盐 4 克再焖 2 分钟即可盛碗享用。',
      },
    ],
    chefTips: ['干茶树菇比鲜茶树菇香气浓郁得多，煲出来的汤呈迷人茶金色。'],
    imagePrompt: 'Fujian tea tree mushroom and duck clear soup (茶树菇老鸭汤), luminous amber-gold broth filled with tender braised duck chunks, slender earthy brown tea tree mushrooms, ruby jujube dates and bright orange goji berries inside a rustic celadon clay pot with ceramic spoon, delicate wisps of steam, aged wood table, linen mat, soft daylight, no text',
  },
  {
    id: 'fj-huaha-donggua-tang',
    name: '花蛤冬瓜姜丝汤',
    pinyin: 'hua ha dong gua jiang si tang',
    cuisineId: 'fujian',
    category: 'soup',
    mealRole: 'soup',
    subTag: '极鲜快汤',
    image: '/images/dishes/fj-huaha-donggua-tang.webp',
    summary: '鲜活花蛤开口吐尽鲜甜，撞上清嫩薄冬瓜与驱寒姜丝，零鸡精也能喝出大海的清爽甘鲜。',
    prepTime: 35,
    cookTime: 8,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 3, sour: 0 },
    keyIngredients: ['clam', 'winter_melon', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜活花蛤', amount: 400, unit: '克', note: '盐水吐沙干净' },
          { name: '冬瓜', amount: 260, unit: '克', note: '切薄片' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 15, unit: '克', note: '切细丝' },
          { name: '小葱', amount: 2, unit: '根', note: '切葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒', amount: 1, unit: '勺' },
          { name: '盐', amount: 1.5, unit: '克', note: '花蛤自带微咸，少放' },
          { name: '白胡椒粉', amount: 1, unit: '克' },
          { name: '香油', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '花蛤吐沙洗净',
        instruction: '花蛤放入加了 1 勺盐与几滴油的清水中浸泡 30 分钟吐沙，随后反复搓洗干净。',
      },
      {
        title: '姜丝冬瓜煮沸',
        instruction: '锅中加 900 毫升清水、姜丝与冬瓜薄片大火煮 4 分钟至冬瓜呈半透明状。',
        durationSeconds: 240,
      },
      {
        title: '下花蛤煮开口',
        instruction: '倒入花蛤与料酒大火煮约 2 分钟，见花蛤全部开口立刻关火。',
        durationSeconds: 120,
        tip: '开口即停火，煮过头贝肉会缩成小疙瘩且变老。',
      },
      {
        title: '调味出锅',
        instruction: '尝味补极少许盐、白胡椒粉与香油，撒上翠绿葱花即刻端桌。',
      },
    ],
    chefTips: ['先尝汤再放盐，海贝类自带天然海洋咸鲜味。'],
    imagePrompt: 'Delicate Fujian clam and winter melon clear soup (花蛤冬瓜姜丝汤), crystal-clear light milky broth filled with opened glossy marbled-shell clams showing plump tender meat, translucent pale green winter melon slices and fine ginger threads, garnished with fresh green scallions in a pale celadon ceramic bowl, gentle steam, aged wood table, linen napkin, crisp morning light, no text',
  },
];
