import { useEffect, useState } from 'react';
import { groupNotes, topicGroups, topics, findTopics } from '../data/dietTopics';
import type { Recipe } from '../types/recipe';
const pairings = [
  '炖鸡 · 淡淡根香',
  '煲汤 · 回味微甜',
  '仅限香辛调味 · 浓郁根香',
  '蒸南瓜 · 枣香',
  '煮小米粥 · 甘甜',
  '磨粉拌粥 · 坚果香',
  '蒸饭 · 粉糯',
  '熟制糕点 · 味淡',
  '与莲子同煮 · 有嚼感',
  '煮粥 · 谷香',
  '煮熟配米饭 · 豆香',
  '煲汤 · 只选正规食品原料',
  '炖汤 · 淡甜',
  '图鉴收录 · 不提供家用配方',
  '炖汤 · 微甘',
  '南瓜汤 · 粉糯微苦',
  '炖雪梨 · 柔滑',
  '与小米同煮 · 去芯',
  '蒸鱼 · 柑橘香',
  '蒸蛋 · 微甜',
  '泡饮 · 清香',
  '烘焙后冲泡 · 微苦',
  '泡饮 · 甜味浓',
  '仅食用重瓣玫瑰 · 花香',
];
export const culinary = (id: string) =>
  pairings[
    'huangqi dangshen danggui hongzao guiyuan heizhima shanyao fuling qianshi yimi chixiaodou wuzhimaotao yuzhu shashen maidong baihe yiner lianzi chenpi gouqi juhua juemingzi luohanguo meigui'
      .split(' ')
      .indexOf(id)
  ];
function Sprig({ i }: { i: number }) {
  const leaf = (x: number, y: number, angle: number, scale = 1) => (
    <g
      key={x + ':' + y + ':' + angle}
      transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')'}
    >
      <path d="M0 0Q-12 -15 0 -31Q11 -14 0 0L0 -25M0 -13L5 -19M0 -9L-5 -15" />
    </g>
  );
  const bloom = (x: number, y: number, n: number, size = 1) => (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}>
      <circle r="4" fill="currentColor" fillOpacity=".18" />
      {Array.from({ length: n }, (_, j) => (
        <path
          key={j}
          d={'M0 -4 Q-' + (30 / n + 1) + ' -8 -2 -15 Q0 -18 2 -15 Q' + (30 / n + 1) + ' -8 0 -4'}
          transform={'rotate(' + (j * 360) / n + ')'}
        />
      ))}
    </g>
  );
  return (
    <svg
      viewBox="0 0 64 80"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      aria-hidden
    >
      {
        [
          <g>
            <path d="M21 74Q36 49 35 23" />
            {bloom(35, 21, 16)}
            {leaf(31, 49, -52, 0.88)}
            {leaf(27, 61, 60, 1.16)}
          </g>,
          <g>
            <path d="M37 75Q34 43 20 26M30 46Q43 42 46 23" />
            {bloom(19, 24, 6)}
            {bloom(46, 19, 5, 0.78)}
            {leaf(34, 57, 53, 0.95)}
            {leaf(36, 68, -69, 0.94)}
          </g>,
          <g>
            <path d="M32 73Q25 47 33 32" />
            {leaf(33, 33, 10, 0.9)}
            {leaf(30, 41, -55, 0.95)}
            {leaf(29, 49, 50, 1.2)}
            {leaf(30, 59, -62, 0.87)}
            {leaf(31, 67, 58, 1.05)}
          </g>,
          <g>
            <path d="M28 74Q38 57 32 38M32 38Q6 37 5 15Q26 22 32 38M32 38Q59 39 60 15Q40 22 32 38M32 38Q17 21 32 4Q47 21 32 38M12 20L24 32M52 20L40 32M32 12V32" />
            {leaf(33, 57, -57, 0.9)}
            {leaf(33, 61, 59, 0.76)}
          </g>,
          <g>
            <path d="M36 76Q24 46 38 18M34 29L14 33M31 44L52 38M30 51L16 55M32 60L49 54" />
            {leaf(36, 24, 37, 0.75)}
            {leaf(32, 39, -36, 1.1)}
            {[
              [14, 38],
              [24, 36],
              [50, 42],
              [43, 44],
              [15, 59],
              [25, 59],
              [46, 59],
            ].map(([x, y]) => (
              <ellipse key={x} cx={x} cy={y} rx="4" ry="6" />
            ))}
          </g>,
          <g>
            <path d="M27 74Q37 52 34 32M34 33Q15 30 9 13Q15 7 21 13Q22 3 31 6L36 12Q45 5 51 11L47 19L57 19Q55 30 34 33M34 33L17 16M34 33L27 12M34 33L36 13M34 33L46 15M34 33L50 22" />
            {leaf(33, 53, 55, 0.94)}
            {leaf(31, 63, -52, 1.13)}
          </g>,
          <g>
            <path d="M18 75Q35 52 39 10M29 58Q19 50 6 41Q23 42 29 58M26 62Q39 52 56 51Q41 60 26 62" />
            {Array.from({ length: 6 }, (_, j) => (
              <g
                key={j}
                transform={
                  'translate(' +
                  (38 - j * 1.32) +
                  ' ' +
                  (17 + j * 5.8) +
                  ') scale(' +
                  (j % 2 ? 1 : -1) +
                  ' 1)'
                }
              >
                <path d="M0 0Q0 -9 10 -12Q11 -2 0 0M10 -12L15 -18" />
              </g>
            ))}
          </g>,
        ][i]
      }
    </svg>
  );
}
export function Topics({
  recipes,
  open,
  initial,
  clear,
}: {
  recipes: Recipe[];
  open: (r: Recipe) => void;
  initial: string;
  clear: () => void;
}) {
  const [selected, select] = useState('经期饮食'),
    [tab, setTab] = useState(0),
    [query, setQ] = useState('');
  const [stars, star] = useState<string[]>(() => {
    try {
      const items = JSON.parse(localStorage.getItem('sj-topics') || '[]');
      return topics.filter((t) => Array.isArray(items) && items.includes(t.name)).map((t) => t.name);
    } catch {
      return [];
    }
  });
  const t = topics.find((x) => x.name === selected)!;
  function choose(name: string) {
    select(name);
    setTab(0);
    setQ('');
  }
  useEffect(() => {
    if (initial) {
      choose(initial);
      clear();
      requestAnimationFrame(() => document.getElementById('topic-start')?.scrollIntoView());
    }
  }, [initial, clear]);
  const list = t.ids.map((id) => recipes.find((r) => r.id === id)).filter((r): r is Recipe => !!r);
  const active = stars.includes(t.name);
  return (
    <section className="v7 v-shell" id="topic-start">
      <div className="v-row">
        <div>
          <small>壹　／　饮食指引</small>
          <h2>今日有何不适？</h2>
        </div>
        <input
          aria-label="查找专题"
          type="search"
          placeholder="试试「耳朵嗡嗡响」"
          value={query}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {stars.length > 0 && (
        <div className="v-actions">
          <small>本机收藏</small>
          {stars.map((n) => (
            <button key={n} onClick={() => choose(n)}>
              {n}
            </button>
          ))}
        </div>
      )}
      <div className="v-figure">
        {topicGroups.map((g, i) => (
          <button
            key={g}
            aria-pressed={t.group === i}
            onClick={() => choose(topics.find((x) => x.group === i)!.name)}
          >
            <Sprig i={i} />
            {g}
          </button>
        ))}
      </div>
      <div className="v-actions">
        {(query ? findTopics(query) : topics.filter((x) => x.group === t.group)).map((x) => (
          <button key={x.name} aria-pressed={selected === x.name} onClick={() => choose(x.name)}>
            {x.name}
          </button>
        ))}
        {query && !findTopics(query).length && '没有匹配的专题'}
      </div>
      <div className="v-paper v-reveal" key={selected}>
        <div className="v-row">
          <h3>{t.name}</h3>
          <button
            aria-pressed={active}
            onClick={() => {
              const next = active ? stars.filter((x) => x !== t.name) : [...stars, t.name];
              star(next);
              localStorage.setItem('sj-topics', JSON.stringify(next));
            }}
          >
            {active ? '已收藏' : '＋ 收藏专题'}
          </button>
        </div>
        <p className="v-note">{t.alert}</p>
        <div className="v-line">
          {['日常饮食', '传统食养', '注意事项'].map((s, i) => (
            <button key={s} aria-pressed={i === tab} onClick={() => setTab(i)}>
              {s}
            </button>
          ))}
        </div>
        {tab === 0 ? (
          <div className="v-lead">
            <div>
              <p>{t.guide}</p>
              <small>按食材与口感选餐，供日常参考，不用于治疗。</small>
              {list.length > 0 && (
                <p>
                  食材搭配　
                  {Array.from(
                    new Set(
                      list.flatMap((r) =>
                        r.ingredients
                          .filter((g) => g.group === '主料')
                          .flatMap((g) => g.items.map((x) => x.name)),
                      ),
                    ),
                  )
                    .slice(0, 5)
                    .join('、')}
                </p>
              )}
              {list[0] && (
                <button className="mt-4 v-primary" onClick={() => open(list[0])}>
                  {list[0].name} · {list[0].prepTime + list[0].cookTime} 分钟 →
                </button>
              )}
            </div>
            {list[0] && (
              <button onClick={() => open(list[0])}>
                <img src={list[0].image} alt={list[0].name} />
              </button>
            )}
          </div>
        ) : (
          <p key={tab} className="v-reveal">
            {tab === 1
              ? '饮食文化 · ' + groupNotes[t.group]
              : '特殊疾病、孕哺期、儿童及用药人群，请先咨询医生或药师。食物不能替代治疗，持续不适要查明原因。'}
          </p>
        )}
        <small>
          参考资料　
          <a href={t.url} target="_blank" rel="noreferrer">
            {new URL(t.url).hostname} ↗
          </a>
          {t.name === '经期饮食' && <a href="https://www.nhs.uk/conditions/heavy-periods/">　经量过多指引</a>}
          {t.name === '耳鸣' && <a href="https://www.nhs.uk/conditions/tinnitus/">　听力就医指引</a>}
        </small>
      </div>
      <h3>今天可以怎么吃</h3>
      <div className="v-grid">
        {list.slice(0, 8).map((r) => (
          <button key={r.id} onClick={() => open(r)} className="v-card">
            <img loading="lazy" src={r.image} alt="" />
            <h4>{r.name}</h4>
            <small>
              {r.prepTime + r.cookTime} 分钟 · {r.subTag}
            </small>
          </button>
        ))}
        {!list.length && '没有符合家庭忌口的推荐。'}
      </div>
      <small>点菜名查看做法或采买。专题收藏仅在本设备保存。</small>
    </section>
  );
}
