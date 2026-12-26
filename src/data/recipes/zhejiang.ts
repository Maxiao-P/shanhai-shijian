import type { Recipe } from '../../types/recipe';

export const ZHEJIANG_RECIPES: Recipe[] = [
  {
    id: 'zj-qingzheng-luyu',
    name: '清蒸鲈鱼',
    pinyin: 'qing zheng lu yu',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'meat',
    subTag: '鲜嫩零刺',
    image: '/images/dishes/zj-qingzheng-luyu.webp',
    summary: '蒜瓣状洁白鲈鱼肉清蒸七分钟恰到好处，热油激香三丝与豉油，鲜甜滑嫩零门槛。',
    prepTime: 8,
    cookTime: 8,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['sea_bass', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [{ name: '鲜活海鲈鱼', amount: 1, unit: '条', note: '约 550 克，处理干净' }],
      },
      {
        group: '辅料',
        items: [
          { name: '大葱葱白', amount: 1, unit: '段', note: '切细丝' },
          { name: '生姜', amount: 25, unit: '克', note: '切片垫鱼+切细丝' },
          { name: '红彩椒', amount: 0.25, unit: '个', note: '切丝配色' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '蒸鱼豉油', amount: 3, unit: '勺' },
          { name: '料酒', amount: 1, unit: '勺' },
          { name: '食用油', amount: 2, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '去血去膜改刀',
        instruction: '鱼腹内黑膜和贴骨血冲洗干净，背部划两刀，鱼腹塞葱姜片，淋少许料酒擦匀。',
      },
      {
        title: '开水上汽大火蒸',
        instruction: '鱼盘底部垫两根筷子架空防积水，蒸锅水沸后大火上汽蒸 7–8 分钟，关火虚焖 2 分钟。',
        durationSeconds: 480,
        tip: '蒸鱼一定要水开后再上锅，锁住鲜嫩汁水。',
      },
      {
        title: '倒腥汤去旧葱姜',
        instruction: '端出后务必倒掉盘底蒸出来的腥水，夹掉垫底与鱼腹的旧葱姜。',
      },
      {
        title: '铺三丝泼热油',
        instruction: '鱼身铺满泡过凉水打卷的新鲜葱丝、姜丝与红椒丝，烧热 2 勺油均匀泼在三丝上激香。',
      },
      {
        title: '沿盘边淋豉油',
        instruction: '沿鱼盘边缘淋入 3 勺蒸鱼豉油即可端上桌享用。',
      },
    ],
    chefTips: ['先泼热油激葱丝、后沿盘边淋豉油，既不让鱼肉变咸又香气扑鼻。'],
    imagePrompt: 'Classic steamed sea bass with scallions and ginger (清蒸鲈鱼), whole glistening pearly-white tender steamed sea bass topped with delicate curled white scallion threads, fine ginger shreds and tiny red bell pepper strips glistening in hot oil and light soy sauce on an elongated celadon porcelain fish platter, subtle steam, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'zj-jiachang-hongshaorou',
    name: '家常东坡红烧肉',
    pinyin: 'jia chang dong po hong shao rou',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'meat',
    subTag: '入口即化',
    image: '/images/dishes/zj-jiachang-hongshaorou.webp',
    summary: '肥瘦相间的五花肉方块融进黄酒、酱油与冰糖慢焖，色泽玛瑙红亮，软糯香甜不腻口。',
    prepTime: 12,
    cookTime: 80,
    servings: 4,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 4, sour: 0 },
    keyIngredients: ['pork_belly', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [{ name: '带皮五花肉', amount: 550, unit: '克', note: '切 3.5 厘米方块' }],
      },
      {
        group: '辅料',
        items: [
          { name: '大葱', amount: 2, unit: '根', note: '铺锅底防粘增香' },
          { name: '生姜', amount: 5, unit: '片', note: '铺锅底' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '绍兴黄酒', amount: 180, unit: '毫升', note: '浙味灵魂去腻增香' },
          { name: '生抽', amount: 2.5, unit: '勺' },
          { name: '老抽', amount: 1, unit: '勺' },
          { name: '冰糖', amount: 25, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '焯水切方定型',
        instruction: '整块五花肉冷水下锅煮 5 分钟撇沫捞出，温水洗净切整齐见方大块。',
        durationSeconds: 300,
      },
      {
        title: '葱姜铺底码肉',
        instruction: '砂锅底部铺满大葱段与生姜片，把五花肉块皮朝下整齐码入锅中。',
        tip: '葱姜铺底不仅防糊锅，还会让整锅肉自带温柔清香。',
      },
      {
        title: '倒入黄酒酱油冰糖',
        instruction: '倒入绍兴黄酒、生抽、老抽与冰糖，再补适量温水刚没过肉块。',
      },
      {
        title: '最小火慢焖',
        instruction: '大火烧沸后转最小火加盖慢焖 60–75 分钟至肥肉软糯化口，期间将肉翻成皮朝上让色泽红亮均匀。',
        durationSeconds: 4200,
      },
      {
        title: '大火收亮汁',
        instruction: '开盖略收汁至琥珀浓亮、轻轻一晃微微颤动即可上桌。',
        durationSeconds: 300,
      },
    ],
    chefTips: ['用棉绳捆十字更能保持方正造型；平时家里吃不捆也同样软糯喷香。'],
    imagePrompt: 'Zhejiang Dongpo style braised pork belly (家常东坡红烧肉), square glossy mahogany-ruby caramelized pork belly cubes glistening gently in rich amber wine-soy glaze resting in a dark rustic stoneware clay pot with scallion accent, gentle steam, aged wood table, linen cloth, warm morning window light, no text',
  },
  {
    id: 'zj-meigancai-shaorou',
    name: '梅干菜烧肉',
    pinyin: 'mei gan cai shao rou',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'meat',
    subTag: '绍兴风味',
    image: '/images/dishes/zj-meigancai-shaorou.webp',
    summary: '梅干菜吸足五花肉的油脂醇香，肉块软烂化口不油腻，拌白米饭连吃两碗都不够。',
    prepTime: 25,
    cookTime: 55,
    servings: 3,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 5, sweet: 4, sour: 1 },
    keyIngredients: ['pork_belly', 'preserved_mustard', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '五花肉', amount: 400, unit: '克', note: '切块' },
          { name: '绍兴梅干菜', amount: 80, unit: '克', note: '提前泡发洗净' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片' },
          { name: '葱段', amount: 1, unit: '段' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '黄酒或料酒', amount: 2, unit: '勺' },
          { name: '生抽', amount: 2, unit: '勺' },
          { name: '老抽', amount: 1, unit: '勺' },
          { name: '冰糖', amount: 15, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发梅干菜',
        instruction: '梅干菜用温水泡发 20 分钟，多淘洗两遍去净细沙并攥干水分备用。',
        durationSeconds: 1200,
      },
      {
        title: '煸香五花肉',
        instruction: '五花肉冷水焯水沥干，热锅少油中小火把五花肉块煎至四面微黄出油。',
        durationSeconds: 240,
      },
      {
        title: '调味上色加梅干菜',
        instruction: '放姜片葱段炒香，加冰糖、黄酒、生抽与老抽翻炒红亮，倒入攥干的梅干菜拌炒 2 分钟。',
        durationSeconds: 120,
      },
      {
        title: '小火焖炖入味',
        instruction: '倒入没过肉块的开水，大火烧开转最小火加盖慢焖 40 分钟至肉烂菜香即可。',
        durationSeconds: 2400,
      },
    ],
    chefTips: ['梅干菜烧肉第二顿回锅更香，一次可以多烧一点分装冷藏。'],
    imagePrompt: 'Zhejiang braised pork belly with preserved mustard greens (梅干菜烧肉), tender glistening deep amber braised pork belly chunks nestled on savory dark roasted preserved mustard greens glistening subtly in rich sauce inside a rustic ceramic shallow bowl, aged wood table, linen napkin, warm natural daylight, no text',
  },
  {
    id: 'zj-xuecai-maodou',
    name: '雪菜肉丝毛豆',
    pinyin: 'xue cai rou si mao dou',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'veg',
    subTag: '拌饭拌面',
    image: '/images/dishes/zj-xuecai-maodou.webp',
    summary: '脆爽咸鲜的雪菜、粉甜嫩绿的毛豆与滑嫩肉丝一锅同炒，拌米饭或浇阳春面都绝妙。',
    prepTime: 10,
    cookTime: 8,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 1, numbing: 0, savory: 5, sweet: 2, sour: 1 },
    keyIngredients: ['pickled_cabbage', 'edamame', 'pork_loin', 'ginger'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜毛豆仁', amount: 180, unit: '克' },
          { name: '雪里蕻咸菜', amount: 120, unit: '克', note: '切碎挤水' },
          { name: '瘦肉丝', amount: 120, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 6, unit: '克', note: '切末' },
          { name: '小米辣', amount: 1, unit: '个', note: '可选' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒', amount: 1, unit: '勺' },
          { name: '白糖', amount: 4, unit: '克', note: '提鲜中和咸度' },
          { name: '淀粉', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '毛豆焯熟与肉丝上浆',
        instruction: '毛豆仁沸水煮 4–5 分钟至熟透保持翠绿捞出；肉丝加料酒、淀粉抓匀；雪菜冲水挤干。',
        durationSeconds: 270,
      },
      {
        title: '滑散肉丝',
        instruction: '热锅倒油下肉丝滑散变白立刻盛出备用。',
        durationSeconds: 60,
      },
      {
        title: '煸香雪菜与毛豆',
        instruction: '锅留底油爆香姜末与辣椒圈，下雪菜中小火炒干香气，倒入毛豆翻炒 1 分钟。',
        durationSeconds: 90,
      },
      {
        title: '合炒加少许糖',
        instruction: '倒回肉丝与白糖，加 2 勺清水快炒 30 秒收干即可出锅。',
        durationSeconds: 30,
      },
    ],
    chefTips: ['雪菜咸度足，一般不用再加盐，加一点点白糖鲜味立刻立体起来。'],
    imagePrompt: 'Zhejiang stir-fried pickled potherb mustard with edamame and shredded pork (雪菜肉丝毛豆), vibrant emerald green tender edamame beans tossed with finely chopped savory dark-olive pickled mustard greens and tender silky pork strips in a pale stoneware bowl, subtle red chili fleck, wood table, raw linen mat, soft daylight, no text',
  },
  {
    id: 'zj-xuecai-dongsun',
    name: '雪菜炒冬笋',
    pinyin: 'xue cai chao dong sun',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'veg',
    subTag: '江南素鲜',
    image: '/images/dishes/zj-xuecai-dongsun.webp',
    summary: '清甜脆嫩的冬笋薄片遇上咸香雪菜，纯素一盘却比肉还鲜美爽口，秋冬餐桌白月光。',
    prepTime: 8,
    cookTime: 6,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 2, sour: 1 },
    keyIngredients: ['pickled_cabbage', 'bamboo_shoot', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜冬笋（或春笋）', amount: 280, unit: '克', note: '切薄片' },
          { name: '雪菜', amount: 120, unit: '克', note: '淘洗挤干切碎' },
        ],
      },
      {
        group: '辅料',
        items: [{ name: '小葱', amount: 1, unit: '根', note: '葱花' }],
      },
      {
        group: '调料',
        items: [
          { name: '白糖', amount: 5, unit: '克' },
          { name: '生抽', amount: 0.5, unit: '勺' },
          { name: '香油', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '焯笋去涩',
        instruction: '冬笋切片冷水下锅加少许盐煮沸 3 分钟，捞出沥干水分。',
        durationSeconds: 180,
      },
      {
        title: '炒干雪菜香气',
        instruction: '热锅倒油下雪菜碎中小火煸炒 1 分钟至发出清新腌菜香。',
        durationSeconds: 60,
      },
      {
        title: '下笋片快炒合味',
        instruction: '倒入冬笋片、白糖与半勺生抽大火翻炒 90 秒，沿锅边加 2 勺清水略焖收干。',
        durationSeconds: 90,
      },
      {
        title: '淋香油出锅',
        instruction: '关火淋几滴香油、撒葱花即可装盘享用。',
      },
    ],
    chefTips: ['冬笋配雪菜是江南经典「咸鲜配」，加一小撮白糖能将笋的清甜彻底吊出。'],
    imagePrompt: 'Zhejiang stir-fried winter bamboo shoots with pickled mustard greens (雪菜炒冬笋), delicate pale ivory crisp bamboo shoot slices tossed with savory dark green chopped pickled mustard greens glistening lightly in oil, garnished with fresh scallions on a Song celadon porcelain plate, aged wood table, beige linen mat, natural window light, no text',
  },
  {
    id: 'zj-xiapi-donggua',
    name: '虾皮烧冬瓜',
    pinyin: 'xia pi shao dong gua',
    cuisineId: 'zhejiang',
    category: 'dish',
    mealRole: 'veg',
    subTag: '清甜家常',
    image: '/images/dishes/zj-xiapi-donggua.webp',
    summary: '软糯透明的冬瓜块吸透淡虾皮海味鲜汁，清淡少油，三伏天最解腻的清爽素菜。',
    prepTime: 6,
    cookTime: 8,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['winter_melon', 'dried_shrimp', 'scallion', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '冬瓜', amount: 400, unit: '克', note: '去皮切厚块' },
          { name: '淡干虾皮', amount: 15, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '大蒜', amount: 2, unit: '瓣', note: '切片' },
          { name: '小葱', amount: 2, unit: '根', note: '切葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1, unit: '勺' },
          { name: '盐', amount: 1.5, unit: '克' },
          { name: '白糖', amount: 2, unit: '克' },
          { name: '水淀粉', amount: 1.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '煸香虾皮蒜片',
        instruction: '热锅少油下淡虾皮和蒜片小火煸至虾皮微微金黄出鲜香。',
        durationSeconds: 45,
      },
      {
        title: '炒冬瓜加汁焖软',
        instruction: '下冬瓜块略炒，加生抽、白糖与 80 毫升清水加盖中火焖 5 分钟至冬瓜呈半透明状。',
        durationSeconds: 300,
      },
      {
        title: '薄芡收亮撒葱',
        instruction: '尝味补少许盐，淋水淀粉收出清透薄芡包裹冬瓜，撒一大把葱花出锅。',
      },
    ],
    chefTips: ['冬瓜表皮划几道十字刀纹，入味更快、夹起来也不容易滑。'],
    imagePrompt: 'Delicate Chinese braised winter melon with tiny dried shrimp (虾皮烧冬瓜), translucent soft ivory-green winter melon squares coated in a glossy light clear savory glaze speckled with golden dried shrimp and abundant fresh emerald chopped scallions inside a pale celadon ceramic bowl, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'zj-laoya-bianjian-tang',
    name: '老鸭扁尖笋汤',
    pinyin: 'lao ya bian jian sun tang',
    cuisineId: 'zhejiang',
    category: 'soup',
    mealRole: 'soup',
    subTag: '江南老鸭煲',
    image: '/images/dishes/zj-laoya-bianjian-tang.webp',
    summary: '老鸭与杭州天目山扁尖笋慢煲，咸鲜醇厚又清润不燥，满屋子都是温润鲜香。',
    prepTime: 35,
    cookTime: 85,
    servings: 4,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 2, sour: 0 },
    keyIngredients: ['duck', 'dried_bamboo', 'ham', 'ginger'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '老鸭块', amount: 550, unit: '克' },
          { name: '扁尖笋或嫩笋干', amount: 80, unit: '克', note: '提前泡发撕条' },
          { name: '火腿切片', amount: 30, unit: '克', note: '可选提鲜' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片' },
          { name: '小葱', amount: 2, unit: '根', note: '葱结' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '黄酒', amount: 2, unit: '勺' },
          { name: '盐', amount: 2, unit: '克', note: '酌情放' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发笋干与鸭块焯水',
        instruction: '扁尖笋温水浸泡 30 分钟换水洗去浮盐撕条；鸭块冷水加姜酒煮沸撇沫洗净。',
        durationSeconds: 360,
      },
      {
        title: '合炖出醇汤',
        instruction: '砂锅放鸭块、扁尖笋、火腿片、姜片与葱结，加足量开水大火沸腾转最小火加盖慢炖 75–90 分钟至鸭肉软烂。',
        durationSeconds: 4800,
      },
      {
        title: '撇油尝味',
        instruction: '捞出葱结撇去多余浮油，先尝鲜咸度（扁尖含盐）再微调盐量即可上桌。',
      },
    ],
    chefTips: ['杭州本地人家还会放一把泡开的干香菇或几颗红枣，鲜味更柔和丰满。'],
    imagePrompt: 'Classic Hangzhou duck and dried tender bamboo shoot clay pot soup (老鸭扁尖笋汤), rich pale golden clear broth brimming with tender duck pieces, silky translucent torn bamboo shoot ribbons and thin savory ham accents inside a rustic matte clay casserole, gentle rising steam, aged wood table, linen mat, soft morning window light, no text',
  },
  {
    id: 'zj-jungu-wanzi-tang',
    name: '菌菇豆腐肉丸汤',
    pinyin: 'jun gu dou fu rou wan tang',
    cuisineId: 'zhejiang',
    category: 'soup',
    mealRole: 'soup',
    subTag: '清鲜快汤',
    image: '/images/dishes/zj-jungu-wanzi-tang.webp',
    summary: '杂菌先煸出山野鲜气，煮沸后滑入鲜肉丸与嫩豆腐，十分钟端出一锅清鲜无负担好汤。',
    prepTime: 8,
    cookTime: 10,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['enoki', 'tofu', 'ground_pork', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜菌菇拼盘（杏鲍菇/海鲜菇/白玉菇）', amount: 180, unit: '克' },
          { name: '嫩豆腐', amount: 180, unit: '克', note: '切块' },
          { name: '猪肉末', amount: 160, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 8, unit: '克', note: '切末' },
          { name: '小葱', amount: 2, unit: '根', note: '葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '淀粉', amount: 1, unit: '勺' },
          { name: '生抽', amount: 0.5, unit: '勺', note: '腌肉丸馅用' },
          { name: '盐', amount: 4, unit: '克' },
          { name: '白胡椒粉', amount: 1, unit: '克' },
          { name: '香油', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '拌肉丸馅',
        instruction: '肉末加姜末、1 克盐、半勺生抽与 1 勺淀粉搅打上劲。',
      },
      {
        title: '煸香鲜菌菇',
        instruction: '热锅少油下菌菇中火煸炒 2 分钟至微软出菌香，倒入 1 升开水大火煮沸。',
        durationSeconds: 180,
      },
      {
        title: '下豆腐汆肉丸',
        instruction: '转小火挤入小肉丸与嫩豆腐块，待丸子浮起后再中火煮 2 分钟至全部熟透。',
        durationSeconds: 180,
      },
      {
        title: '调味出锅',
        instruction: '加剩余盐、白胡椒粉与香油，撒上葱花趁热饮用。',
      },
    ],
    chefTips: ['菌菇提前炒干一下再加水，鲜味释放程度远高于直接冷水煮。'],
    imagePrompt: 'Delicate Chinese mixed mushroom, silken tofu, and pork meatball clear soup (菌菇豆腐肉丸汤), crystal-clear golden steaming broth brimming with slender white beech mushrooms, soft snowy tofu cubes and plump light pork meatballs, topped with fresh finely chopped green scallions in a celadon stoneware soup bowl, aged wood table, linen napkin, soft daylight, no text',
  },
];
