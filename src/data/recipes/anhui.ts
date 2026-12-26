import type { Recipe } from '../../types/recipe';

export const ANHUI_RECIPES: Recipe[] = [
  {
    id: 'ah-sungan-shaorou',
    name: '黄山笋干烧肉',
    pinyin: 'huang shan sun gan shao rou',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'meat',
    subTag: '山野厚味',
    image: '/images/dishes/ah-sungan-shaorou.webp',
    summary: '黄山烟笋干泡发后脆韧吸汁，与酱红软糯的五花肉细细焖透，山林清香解腻又下饭。',
    prepTime: 60,
    cookTime: 45,
    servings: 3,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 5, sweet: 3, sour: 0 },
    keyIngredients: ['pork_belly', 'dried_bamboo', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '五花肉', amount: 400, unit: '克', note: '切块' },
          { name: '黄山笋干', amount: 80, unit: '克', note: '提前泡发撕段' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片' },
          { name: '大葱', amount: 1, unit: '段' },
          { name: '八角', amount: 1, unit: '颗' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 2, unit: '勺' },
          { name: '老抽', amount: 1, unit: '勺' },
          { name: '冰糖', amount: 15, unit: '克' },
          { name: '料酒', amount: 2, unit: '勺' },
          { name: '盐', amount: 2.5, unit: '克', note: '约 2–3 克，中途尝味微调' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发笋干',
        instruction: '笋干温水泡发 1 小时以上并洗净切段，建议沸水煮 10–15 分钟去涩增脆后捞出沥干。',
        durationSeconds: 720,
      },
      {
        title: '煸香五花肉',
        instruction: '五花肉焯水沥干，热锅少油中小火煎炒至四面微黄逼出油脂，放葱姜八角炒香。',
        durationSeconds: 240,
      },
      {
        title: '调味上色',
        instruction: '加入冰糖、料酒、生抽与老抽炒至肉块裹满琥珀红亮色泽。',
      },
      {
        title: '合焖收汁',
        instruction: '加入泡发笋干与没过食材的热水，大火煮沸转最小火加盖焖 38 分钟，中途尝味补 2–3 克盐，开盖大火略收浓即可。',
        durationSeconds: 2280,
      },
    ],
    chefTips: ['笋干最能吃油，和五花肉一起烧堪称天生绝配。'],
    imagePrompt: 'Anhui braised pork belly with Huangshan dried bamboo shoots (黄山笋干烧肉), glossy amber-mahogany tender pork belly cubes simmered with earthy caramel-brown chewy dried bamboo shoot strips in rich dark savory sauce inside a rustic stoneware casserole, tiny green scallion garnish, aged wood table, linen napkin, warm natural daylight, no text',
  },
  {
    id: 'ah-xianggu-youcai',
    name: '香菇扒油菜',
    pinyin: 'xiang gu pa you cai',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'veg',
    subTag: '宴客快菜',
    image: '/images/dishes/ah-xianggu-youcai.webp',
    summary: '鲜香菇切十字花吸饱浓厚蚝油芡汁，围上翠绿油嫩小油菜，颜值极高做法却只要八分钟。',
    prepTime: 8,
    cookTime: 6,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['shiitake', 'choi_sum', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鲜香菇', amount: 8, unit: '朵', note: '去蒂划十字或切片' },
          { name: '上海青（小油菜）', amount: 300, unit: '克', note: '洗净对半剖开' },
        ],
      },
      {
        group: '辅料',
        items: [{ name: '大蒜', amount: 3, unit: '瓣', note: '切末' }],
      },
      {
        group: '调料',
        items: [
          { name: '蚝油', amount: 1.5, unit: '勺' },
          { name: '生抽', amount: 1, unit: '勺' },
          { name: '白糖', amount: 2, unit: '克' },
          { name: '水淀粉', amount: 2, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '焯绿小油菜',
        instruction: '沸水中加半勺油与少许盐，先烫油菜根 20 秒再放叶烫 40 秒，捞出沥干整齐围盘摆放。',
        durationSeconds: 60,
      },
      {
        title: '焯烫去菇味',
        instruction: '鲜香菇放入沸水中焯烫 1 分钟捞出挤干水分。',
        durationSeconds: 60,
      },
      {
        title: '烩香菇浓汁',
        instruction: '热锅少油爆香蒜末，下香菇翻炒，加蚝油、生抽、白糖与 80 毫升清水煮 2 分钟，淋水淀粉收浓亮汁。',
        durationSeconds: 120,
      },
      {
        title: '浇汁装盘',
        instruction: '把油亮的蚝油香菇连同芡汁倒在油菜盘中央即可上桌。',
      },
    ],
    chefTips: ['油菜沥干后再码盘，蚝油芡汁才不会被水冲淡。'],
    imagePrompt: 'Classic Chinese braised shiitake mushrooms with baby bok choy (香菇扒油菜), glossy dark-brown scored plump shiitake mushrooms bathed in savory shimmering oyster glaze nestled neatly inside a circle of crisp bright emerald blanched baby bok choy on a pale celadon round plate, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'ah-hongshao-doufu',
    name: '徽州家常红烧豆腐',
    pinyin: 'hui zhou jia chang hong shao dou fu',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'veg',
    subTag: '外香里嫩',
    image: '/images/dishes/ah-hongshao-doufu.webp',
    summary: '煎得微起金壳的徽州老豆腐吸收微辣咸香酱汁，配几片青蒜苗，简单朴实却最抚凡人心。',
    prepTime: 6,
    cookTime: 10,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 4, spicy: 1, numbing: 0, savory: 4, sweet: 2, sour: 0 },
    keyIngredients: ['tofu', 'garlic', 'scallion', 'green_pepper'],
    ingredients: [
      {
        group: '主料',
        items: [{ name: '老豆腐', amount: 380, unit: '克', note: '切三角片' }],
      },
      {
        group: '辅料',
        items: [
          { name: '青椒或蒜苗', amount: 1, unit: '根', note: '切段' },
          { name: '大蒜', amount: 4, unit: '瓣', note: '切末' },
          { name: '小米辣', amount: 1, unit: '个', note: '切圈可选' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 2, unit: '勺' },
          { name: '老抽', amount: 0.5, unit: '勺' },
          { name: '蚝油', amount: 1, unit: '勺' },
          { name: '白糖', amount: 3, unit: '克' },
          { name: '水淀粉', amount: 2, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '双面煎豆腐',
        instruction: '豆腐切厚片擦干，不粘锅少油中小火煎至两面金黄微起脆皮，推至锅边。',
        durationSeconds: 240,
      },
      {
        title: '爆香蒜椒焖煮',
        instruction: '下蒜末与小米辣炒香，淋入生抽、老抽、蚝油、白糖与半碗清水，中小火焖 3 分钟。',
        durationSeconds: 180,
      },
      {
        title: '下青椒收薄芡',
        instruction: '放入青椒或蒜苗段翻匀，淋水淀粉收浓挂亮出锅。',
        durationSeconds: 45,
      },
    ],
    chefTips: ['先煎后烧，豆腐外皮金黄韧香、内芯嫩滑多汁。'],
    imagePrompt: 'Home-style Anhui red-braised firm tofu (徽州家常红烧豆腐), golden pan-seared triangular tofu slabs bathed in rich glossy amber-brown savory sauce with emerald green pepper slices and tiny red chili accents in a pale stoneware bowl, aged wood table, linen napkin, warm natural daylight, no text',
  },
  {
    id: 'ah-gandoujiao-paigu',
    name: '干豆角烧排骨',
    pinyin: 'gan dou jiao shao pai gu',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'meat',
    subTag: '醇香炖菜',
    image: '/images/dishes/ah-gandoujiao-paigu.webp',
    summary: '晒干的农家豆角自带阳光韧香，吸饱酱烧排骨的丰腴肉汁，越嚼越香拌饭一流。',
    prepTime: 35,
    cookTime: 45,
    servings: 3,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 4, spicy: 1, numbing: 0, savory: 5, sweet: 2, sour: 0 },
    keyIngredients: ['pork_ribs', 'green_bean', 'ginger', 'garlic', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '猪排骨', amount: 420, unit: '克', note: '剁段' },
          { name: '干豆角（或四季豆）', amount: 80, unit: '克', note: '干豆角提前泡软' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 3, unit: '片' },
          { name: '大葱', amount: 1, unit: '段' },
          { name: '大蒜', amount: 3, unit: '瓣' },
          { name: '干辣椒', amount: 2, unit: '个', note: '可选' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 2, unit: '勺' },
          { name: '老抽', amount: 0.8, unit: '勺' },
          { name: '冰糖', amount: 10, unit: '克' },
          { name: '料酒', amount: 1.5, unit: '勺' },
          { name: '盐', amount: 2.5, unit: '克', note: '约 2–3 克' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发豆角焯排骨',
        instruction: '干豆角提前温水泡软约 30 分钟洗净剪段；排骨冷水焯水撇沫捞出温水洗净。',
        durationSeconds: 1800,
      },
      {
        title: '炒香排骨调味',
        instruction: '热锅少油下排骨煎至微黄，放大葱段、姜蒜、干辣椒、冰糖、料酒、生抽与老抽炒匀。',
        durationSeconds: 240,
      },
      {
        title: '小火焖透',
        instruction: '加足量热水先炖排骨 15 分钟，再加入干豆角与 2–3 克盐同焖 20 分钟至软烂收浓即可。',
        durationSeconds: 2100,
      },
    ],
    chefTips: ['家里没有干豆角时直接用鲜四季豆替换，炖煮时间缩短为最后 12 分钟即可。'],
    imagePrompt: 'Home-style Anhui braised pork ribs with dried green beans (干豆角烧排骨), tender glossy deep-amber braised pork ribs tangled with flavorful savory brown chewy braised green beans inside a rustic stoneware casserole, subtle steam, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'ah-roumo-zhengdan',
    name: '肉末水蒸蛋',
    pinyin: 'rou mo shui zheng dan',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'veg',
    subTag: '嫩如布丁',
    image: '/images/dishes/ah-roumo-zhengdan.webp',
    summary: '细腻如布丁的平滑蛋羹顶上铺一层咸香肉末与葱花，老少咸宜、拌饭滑爽零失误。',
    prepTime: 6,
    cookTime: 10,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 4, sweet: 1, sour: 0 },
    keyIngredients: ['egg', 'ground_pork', 'scallion', 'ginger'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '鸡蛋', amount: 3, unit: '个' },
          { name: '猪肉末', amount: 80, unit: '克' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '小葱', amount: 1, unit: '根', note: '葱花' },
          { name: '生姜', amount: 4, unit: '克', note: '切末' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '温水', amount: 220, unit: '毫升', note: '约蛋液 1.5 倍' },
          { name: '生抽', amount: 1.5, unit: '勺' },
          { name: '盐', amount: 1.5, unit: '克' },
          { name: '香油', amount: 0.5, unit: '勺' },
        ],
      },
    ],
    steps: [
      {
        title: '调水蛋液过筛',
        instruction: '鸡蛋加盐打散，兑入 1.5 倍温开水搅匀，过筛撇去表面浮沫，碗口盖保鲜膜扎小孔或扣个浅盘。',
        tip: '过筛 + 扣盘防滴水，是蒸出零蜂窝镜面水蒸蛋的秘诀。',
      },
      {
        title: '中火上汽蒸羹',
        instruction: '水沸后转中小火蒸 9 分钟，关火焖 2 分钟至微微晃动如嫩布丁。',
        durationSeconds: 540,
      },
      {
        title: '炒香咸鲜肉末',
        instruction: '趁蒸蛋时炒香姜末与肉末，加生抽和 2 勺清水收汁成咸香肉燥。',
        durationSeconds: 120,
      },
      {
        title: '浇肉末出锅',
        instruction: '肉末铺在滑嫩蛋羹表面，滴几滴香油、撒上葱花即可勺着享用。',
      },
    ],
    chefTips: ['用 40°C 左右温开水兑蛋液，最不容易出现蛋水分离。'],
    imagePrompt: 'Silky Chinese steamed egg custard topped with savory minced pork (肉末水蒸蛋), mirror-smooth pale golden steamed egg custard inside a celadon porcelain bowl topped with glossy browned savory minced pork sauce and fresh green scallion flecks, delicate ceramic spoon beside it, aged wood table, linen napkin, calm morning light, no text',
  },
  {
    id: 'ah-qingjiao-tudoupian',
    name: '青椒土豆片',
    pinyin: 'qing jiao tu dou pian',
    cuisineId: 'anhui',
    category: 'dish',
    mealRole: 'veg',
    subTag: '五分钟快菜',
    image: '/images/dishes/ah-qingjiao-tudoupian.webp',
    summary: '切片土豆干香绵脆不粘锅，青椒提鲜增辣，十分钟不到搞定一道经济实惠的下饭好菜。',
    prepTime: 6,
    cookTime: 6,
    servings: 2,
    difficulty: '新手快手',
    flavorProfile: { umami: 3, spicy: 2, numbing: 0, savory: 4, sweet: 1, sour: 1 },
    keyIngredients: ['potato', 'green_pepper', 'garlic'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '土豆', amount: 2, unit: '个', note: '切薄片冲水' },
          { name: '青椒', amount: 2, unit: '个', note: '掰块或切片' },
        ],
      },
      {
        group: '辅料',
        items: [{ name: '大蒜', amount: 3, unit: '瓣', note: '切片' }],
      },
      {
        group: '调料',
        items: [
          { name: '生抽', amount: 1.5, unit: '勺' },
          { name: '蚝油', amount: 0.5, unit: '勺' },
          { name: '香醋', amount: 0.5, unit: '勺' },
          { name: '盐', amount: 2, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '土豆切片淘净',
        instruction: '土豆切 2 毫米均匀薄片，清水洗净表面淀粉沥干备用。',
      },
      {
        title: '煸炒土豆片微焦',
        instruction: '热锅倒油爆香蒜片，下土豆片中大火翻炒 2 分半钟至表面微微透明、边缘微黄。',
        durationSeconds: 150,
      },
      {
        title: '下青椒合味',
        instruction: '倒入青椒块与盐翻炒 45 秒，沿锅边淋生抽、蚝油和半勺香醋兜匀即可出锅。',
        durationSeconds: 45,
      },
    ],
    chefTips: ['片切得略厚一点吃起来外脆里粉，切薄片则脆爽利落，各有风味。'],
    imagePrompt: 'Home-style Chinese stir-fried potato slices with green peppers (青椒土豆片), lightly seared glossy golden-ivory potato slices tossed with vibrant crisp green bell pepper pieces and golden garlic flecks in a light soy glaze, served on a handmade pale stoneware plate, aged wood table, linen napkin, bright daylight, no text',
  },
  {
    id: 'ah-huotui-donggua-tang',
    name: '火腿冬瓜清汤',
    pinyin: 'huo tui dong gua qing tang',
    cuisineId: 'anhui',
    category: 'soup',
    mealRole: 'soup',
    subTag: '清鲜雅汤',
    image: '/images/dishes/ah-huotui-donggua-tang.webp',
    summary: '几片徽州火腿就足以吊出清澈鲜香的高汤，搭配软润透明冬瓜片，清爽解腻极易上手。',
    prepTime: 6,
    cookTime: 15,
    servings: 3,
    difficulty: '新手快手',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['ham', 'winter_melon', 'ginger', 'scallion'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '火腿或咸肉', amount: 80, unit: '克', note: '切薄片' },
          { name: '冬瓜', amount: 350, unit: '克', note: '去皮切薄片' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 2, unit: '片' },
          { name: '小葱', amount: 1, unit: '根', note: '葱花' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '清水', amount: 950, unit: '毫升', note: '900 毫升–1 升' },
          { name: '料酒', amount: 1, unit: '勺', note: '可选，去火腿哈喇味' },
          { name: '白胡椒粉', amount: 0.5, unit: '克' },
          { name: '盐', amount: 1, unit: '克', note: '先尝再放' },
        ],
      },
    ],
    steps: [
      {
        title: '煮火腿出鲜底',
        instruction: '火腿薄片与姜片、可选料酒同放入 900 毫升–1 升冷水中煮沸，转中火煮 8 分钟至火腿鲜味融进汤里。',
        durationSeconds: 480,
      },
      {
        title: '下冬瓜煮透明',
        instruction: '加入冬瓜片再煮 5 分钟至边缘半透明软润。',
        durationSeconds: 300,
      },
      {
        title: '调味出锅',
        instruction: '尝咸淡酌情微调盐量，撒白胡椒粉与翠绿葱花即成。',
      },
    ],
    chefTips: ['火腿本身偏咸，提前温水泡 10 分钟或少放一点点盐，汤感更加甘润清冽。'],
    imagePrompt: 'Delicate Anhui ham and winter melon clear soup (火腿冬瓜清汤), crystal-clear pale golden steaming broth featuring thin ruby-amber cured ham slices and translucent soft green-white winter melon pieces, tiny bright emerald scallion rings inside a pale celadon ceramic bowl with ceramic spoon, aged wood table, linen napkin, soft daylight, no text',
  },
  {
    id: 'ah-xianggu-jitang',
    name: '徽州香菇鸡汤',
    pinyin: 'hui zhou xiang gu ji tang',
    cuisineId: 'anhui',
    category: 'soup',
    mealRole: 'soup',
    subTag: '山林滋补',
    image: '/images/dishes/ah-xianggu-jitang.webp',
    summary: '皖南干香菇与鲜嫩鸡块小火慢炖，汤色金黄透亮、菌香四溢，暖胃补气又清澈不油腻。',
    prepTime: 25,
    cookTime: 55,
    servings: 4,
    difficulty: '慢炖好味',
    flavorProfile: { umami: 5, spicy: 0, numbing: 0, savory: 3, sweet: 2, sour: 0 },
    keyIngredients: ['chicken', 'shiitake', 'ginger', 'red_date'],
    ingredients: [
      {
        group: '主料',
        items: [
          { name: '土鸡腿或半只母鸡', amount: 500, unit: '克', note: '切块' },
          { name: '干香菇', amount: 12, unit: '朵', note: '泡发' },
        ],
      },
      {
        group: '辅料',
        items: [
          { name: '生姜', amount: 4, unit: '片' },
          { name: '红枣', amount: 3, unit: '颗', note: '去核' },
          { name: '枸杞', amount: 8, unit: '克' },
        ],
      },
      {
        group: '调料',
        items: [
          { name: '料酒', amount: 1.5, unit: '勺' },
          { name: '盐', amount: 4, unit: '克' },
        ],
      },
    ],
    steps: [
      {
        title: '泡发香菇留清汤',
        instruction: '干香菇洗净温水泡发 20 分钟，泡菇水静置沉淀后取上层清汤备用。',
        durationSeconds: 1200,
      },
      {
        title: '鸡块焯净',
        instruction: '鸡块冷水下锅放姜酒大火烧开，撇去浮沫后用温水洗净。',
        durationSeconds: 300,
      },
      {
        title: '慢炖菌香鸡汤',
        instruction: '砂锅放鸡块、香菇、澄清泡菇水、补足开水及姜片红枣，大火沸腾转最小火慢炖 45 分钟。',
        durationSeconds: 2700,
      },
      {
        title: '调味出锅',
        instruction: '撒枸杞与盐 4 克再焖 2 分钟，金黄飘香即可盛碗享用。',
      },
    ],
    chefTips: ['泡发干香菇的清汤是天然提鲜剂，千万不要倒掉。'],
    imagePrompt: 'Golden Chinese shiitake mushroom chicken soup (徽州香菇鸡汤), translucent rich amber-gold broth brimming with tender chicken pieces, plump whole brown shiitake mushrooms, red jujube dates and orange goji berries inside a rustic celadon clay pot with ceramic spoon, gentle steam, aged wood table, linen napkin, warm morning light, no text',
  },
];
