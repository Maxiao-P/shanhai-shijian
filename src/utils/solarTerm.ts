import type { Recipe } from '../types/recipe';

export interface SolarTermInfo {
  name: string;
  month: number;
  day: number;
  poem: string;
  dietNote: string;
  seasonTone: 'spring' | 'summer' | 'autumn' | 'winter';
  recommendedIds: string[];
}

export const SOLAR_TERMS: SolarTermInfo[] = [
  { name: '小寒', month: 1, day: 5, poem: '冰寒凝岁晚，一锅热汤暖', dietNote: '宜温润散寒、多喝热粥老汤', seasonTone: 'winter', recommendedIds: ['hr-shanyao-xiaomi-zhou', 'bj-congbao-yangrou', 'gd-zhudu-jitang'] },
  { name: '大寒', month: 1, day: 20, poem: '岁寒围炉火，粥饭生微香', dietNote: '宜温补健脾，为来年蓄力', seasonTone: 'winter', recommendedIds: ['db-xiaoji-dun-mogu', 'hr-huangqi-wuji', 'ft-yanmai-nangua-zhou'] },
  { name: '立春', month: 2, day: 4, poem: '东风解冻初，咬春食嫩绿', dietNote: '宜少酸增甘、尝鲜春韭青菜', seasonTone: 'spring', recommendedIds: ['ps-jiucai-hezi', 'js-youmen-chunsun', 'gd-baizhuo-caixin'] },
  { name: '雨水', month: 2, day: 19, poem: '润雨细无声，健脾正当时', dietNote: '宜清淡养脾、少油温润', seasonTone: 'spring', recommendedIds: ['hr-sishen-paigu', 'hr-shanyao-xiaomi-zhou', 'zj-qingzheng-luyu'] },
  { name: '惊蛰', month: 3, day: 5, poem: '春雷唤万物，润燥食梨汤', dietNote: '宜清肺润燥、多吃应季时蔬', seasonTone: 'spring', recommendedIds: ['hr-luohanguo-chali', 'js-yanduxian', 'bj-muxu-rou'] },
  { name: '春分', month: 3, day: 20, poem: '昼夜平分日，阴阳宜调和', dietNote: '宜寒热均衡，野菜鲜笋上桌', seasonTone: 'spring', recommendedIds: ['ps-jicai-dahuntun', 'js-youmen-chunsun', 'hr-baihe-xiaren'] },
  { name: '清明', month: 4, day: 4, poem: '烟雨杏花天，清淡抚脾胃', dietNote: '宜清疏平和、搭配明目清茶', seasonTone: 'spring', recommendedIds: ['hr-juhua-mingmu-cha', 'js-qingchao-xiaren', 'ah-xianggu-youcai'] },
  { name: '谷雨', month: 4, day: 20, poem: '雨生百谷嫩，祛湿轻身安', dietNote: '宜健脾利湿、兼顾鲜笋菜蔬', seasonTone: 'spring', recommendedIds: ['hr-chixiaodou-fuling', 'hb-wuzhimaotao-jitang', 'ft-jixiong-lusun'] },
  { name: '立夏', month: 5, day: 5, poem: '初夏熏风暖，酸甜最开胃', dietNote: '宜清淡易消化、增酸解乏', seasonTone: 'summer', recommendedIds: ['bj-majiang-liangmian', 'fj-huaha-donggua-tang', 'gd-suanrong-sigua'] },
  { name: '小满', month: 5, day: 21, poem: '麦穗将满日，清苦消湿热', dietNote: '宜清润利湿、少辛辣重油', seasonTone: 'summer', recommendedIds: ['gd-donggua-laoya-tang', 'gd-suanrong-sigua', 'bj-qianlong-baicai'] },
  { name: '芒种', month: 6, day: 5, poem: '梅熟雨正浓，轻食多补水', dietNote: '宜清爽凉拌、多饮酸梅消积', seasonTone: 'summer', recommendedIds: ['bj-guodong-suanmeitang', 'db-dalapi', 'ft-shousi-jixiong'] },
  { name: '夏至', month: 6, day: 21, poem: '日长至极时，一碗面最宜', dietNote: '宜清暑解渴，麻酱凉面开胃', seasonTone: 'summer', recommendedIds: ['bj-majiang-liangmian', 'gd-donggua-laoya-tang', 'hb-suanla-ouding'] },
  { name: '小暑', month: 7, day: 7, poem: '蝉鸣夏意浓，清汤润心脾', dietNote: '宜少油清蒸、搭配丝瓜冬瓜', seasonTone: 'summer', recommendedIds: ['hb-sigua-jidan-tang', 'zj-xiapi-donggua', 'gd-suanrong-xia'] },
  { name: '大暑', month: 7, day: 22, poem: '伏天汗如雨，清补勿贪凉', dietNote: '宜温清并济，冬瓜老鸭正合', seasonTone: 'summer', recommendedIds: ['gd-donggua-laoya-tang', 'hr-chenpi-hongdousha', 'nw-jiaoma-shousiji'] },
  { name: '立秋', month: 8, day: 7, poem: '一叶知秋至，滋阴贴温和', dietNote: '宜微补气血，兼顾润燥不腻', seasonTone: 'autumn', recommendedIds: ['hr-yuzhu-shashen-ya', 'hb-fenzheng-paigu', 'gd-baiqie-ji'] },
  { name: '处暑', month: 8, day: 23, poem: '暑气渐消散，百合银耳润', dietNote: '宜润肺防燥、少煎炸辛辣', seasonTone: 'autumn', recommendedIds: ['hr-yiner-baihe-geng', 'hr-baihe-xiaren', 'gd-yumi-paigu-tang'] },
  { name: '白露', month: 9, day: 7, poem: '露从今夜白，温粥养中焦', dietNote: '宜温热滋润，慎贪生冷瓜果', seasonTone: 'autumn', recommendedIds: ['hr-shanyao-xiaomi-zhou', 'hr-luohanguo-chali', 'sc-shanyao-jitang'] },
  { name: '秋分', month: 9, day: 23, poem: '桂香满庭院，温润恰平衡', dietNote: '宜清润平补，应季桂花莲藕', seasonTone: 'autumn', recommendedIds: ['ps-guihua-mantou', 'hb-lianou-paigu-tang', 'hr-yuzhu-shashen-ya'] },
  { name: '寒露', month: 10, day: 8, poem: '露重渐生寒，山药芝麻温', dietNote: '宜润燥温中，多食根茎菌菇', seasonTone: 'autumn', recommendedIds: ['hr-shanyao-xiaomi-zhou', 'sc-shanyao-jitang', 'gd-huadan-niurou'] },
  { name: '霜降', month: 10, day: 23, poem: '霜染柿子红，煲汤暖秋深', dietNote: '宜平补脾胃，排骨萝卜正鲜', seasonTone: 'autumn', recommendedIds: ['gd-qinghong-luobo-tang', 'ah-xianggu-jitang', 'hb-fenzheng-paigu'] },
  { name: '立冬', month: 11, day: 7, poem: '水始冰凝初，饺子暖团圆', dietNote: '宜温补驱寒，热量适度加足', seasonTone: 'winter', recommendedIds: ['ps-baicai-shuijiao', 'nw-qingdun-yangrou-tang', 'db-zhurou-fentiao'] },
  { name: '小雪', month: 11, day: 22, poem: '檐下初落雪，酸菜排骨香', dietNote: '宜暖汤炖菜、搭配陈皮解腻', seasonTone: 'winter', recommendedIds: ['db-suancai-paigu-tang', 'hr-chenpi-ya', 'hn-lapaigu-luobo-tang'] },
  { name: '大雪', month: 12, day: 7, poem: '雪深天地静，进补正当时', dietNote: '宜温补肾脾、羊肉莲藕煨汤', seasonTone: 'winter', recommendedIds: ['hr-danggui-yangrou', 'hb-lianou-paigu-tang', 'gd-zhudu-jitang'] },
  { name: '冬至', month: 12, day: 21, poem: '冬至大如年，汤暖饺飘香', dietNote: '宜温中散寒、饺子姜枣暖身', seasonTone: 'winter', recommendedIds: ['hr-danggui-yangrou', 'ps-baicai-shuijiao', 'hr-hongtang-jiang-cha'] },
];

export function getCurrentSolarTerm(date = new Date()): SolarTermInfo {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  let chosen = SOLAR_TERMS[SOLAR_TERMS.length - 1];
  for (const term of SOLAR_TERMS) {
    if (md >= term.month * 100 + term.day) {
      chosen = term;
    }
  }
  return chosen;
}

export function resolveSolarRecipes(info: SolarTermInfo, recipeMap: Map<string, Recipe>): Recipe[] {
  return info.recommendedIds
    .map((id) => recipeMap.get(id))
    .filter((r): r is Recipe => Boolean(r));
}
