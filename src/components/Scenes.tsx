import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import type { FamilyState } from '../types/family';

type Props = {
  recipes: Recipe[];
  family: FamilyState;
  open: (r: Recipe) => void;
  shop: (rs: Recipe[], people: number) => void;
};
const ingredients = (r: Recipe) => r.ingredients.flatMap((g) => g.items);
const amounts = [1, 2, 3, 4, 5, 6, 7, 8];
export function Prep({ recipes, open, shop }: Omit<Props, 'family'>) {
  const [days, d] = useState(3),
    [people, p] = useState(2),
    [offset, cycle] = useState(0),
    [done, msg] = useState(false);
  const opts = ['07', '10', '09', '18', '08', '15', '63', '64']
    .map((n) => recipes.find((r) => r.id === 'v7-' + n))
    .filter((r): r is Recipe => !!r);
  const plan = opts
    .concat(opts)
    .slice(offset % opts.length, (offset % opts.length) + Math.min(days, opts.length));
  const foods = new Map<string, number>();
  plan.forEach((r) =>
    ingredients(r).forEach((x) => foods.set(x.name, (foods.get(x.name) || 0) + (x.amount || 0) * people)),
  );
  const list = (re: RegExp) =>
    Array.from(foods)
      .filter(([n]) => re.test(n))
      .map(([n, v]) => n + ' ' + v + ' 克')
      .join('、');
  return (
    <details className="v7">
      <summary>周末备餐　·　一次做好几天的午餐</summary>
      <div className="v-actions" onChange={() => msg(false)}>
        <label>
          准备{' '}
          <select value={days} onChange={(e) => d(+e.target.value)}>
            {[1, 2, 3].map((i) => (
              <option key={i} value={i}>
                {i} 天
              </option>
            ))}
          </select>
        </label>
        <label>
          每餐{' '}
          <select value={people} onChange={(e) => p(+e.target.value)}>
            {amounts.map((i) => (
              <option key={i} value={i}>
                {i} 人
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            cycle(offset + 1);
            msg(false);
          }}
        >
          <RefreshCw size={16} />
          换一组
        </button>
      </div>
      {plan.length < days ? (
        <p>符合忌口的便当不足，请减少天数或分开备餐。</p>
      ) : (
        <>
          <div>
            <div>
              {plan.map((r, i) => (
                <button className="v-prep" key={r.id} onClick={() => open(r)}>
                  <img loading="lazy" src={r.image} alt="" />
                  <span>
                    <small>
                      第 {i + 1} 天 · {i ? '分装冷冻' : '现吃或 24 小时内冷藏食用'}
                    </small>
                    {r.name}
                  </span>
                </button>
              ))}
            </div>
            <div>
              <h3>按这个顺序做</h3>
              <p>一　先煮饭，按熟重分装。{list(/饭$/)}</p>
              <p>
                二　先洗切蔬菜。
                {list(/番茄|椒$|洋葱|西兰花|胡萝卜|玉米|香菇|土豆|南瓜|青豆|黄瓜|毛豆|菠菜|白菜/)}
                。叶菜、鸡蛋和凉拌配菜尽量当天现做。
              </p>
              <p>三　另用生肉砧板。{list(/肉|牛|虾|鸡胸/)}。先下锅炖焖，再逐份煎炒，点菜名查看火候。</p>
              <button
                className="v-primary"
                onClick={() => {
                  shop(plan, people);
                  msg(true);
                }}
              >
                {done ? '已更新采买清单' : '合并采买 · ' + people * days + ' 份'}
              </button>
            </div>
          </div>
          <p>
            <a href="https://www.food.gov.uk/print/pdf/node/4286">米饭保存</a>
            　尽快分浅盒，一小时内冷却冷藏或冷冻，冷藏米饭一天内吃完。其余份冷藏解冻，吃前热透，只复热一次。
          </p>
          <p>
            <a href="https://www.foodsafety.gov/blog/thanksgiving-leftovers-safe-keeping-weekend-grazing">
              剩菜安全
            </a>
            　其他熟菜两小时内冷藏（≤4℃），气温超过 32℃ 时限一小时。带饭全程保冷，复热中心达 74℃。
          </p>
        </>
      )}
    </details>
  );
}
export function Archive({ recipes, family, open, expanded }: Omit<Props, 'shop'> & { expanded: boolean }) {
  const [tab, select] = useState(0);
  const info = (r: Recipe) => family.notes[r.id];
  const elapsed = (r: Recipe) => (Date.now() - (info(r)?.lastCookedAt || 0)) / 86400000;
  const step = (r: Recipe) => Number(localStorage.getItem('wy-step-' + r.id));
  const pool = recipes
    .filter(
      (r) =>
        [
          info(r)?.note?.includes('常做'),
          elapsed(r) < 7,
          elapsed(r) >= 30 && family.savedIds.includes(r.id),
          info(r)?.cookedCount >= 3,
          info(r)?.note,
          tab === 5 && step(r) > 0,
        ][tab],
    )
    .sort((a, b) => elapsed(a) - elapsed(b));
  return (
    <details className="v7" id="kitchen-log" open={expanded}>
      <summary>下厨记录　·　收藏与笔记</summary>
      <div className="v-strip">
        {['常做', '近七天', '久未做的收藏', '拿手菜', '调整笔记', '接着做'].map((n, i) => (
          <button key={n} aria-pressed={tab === i} onClick={() => select(i)}>
            {n}
          </button>
        ))}
      </div>
      {!pool.length && (
        <p>
          {
            [
              '在菜谱备注中写下「常做」，就能在这里找到它。',
              '完成下厨后在此回顾。',
              '这里收录近 30 天没做过的收藏。',
              '做满三次就成为拿手菜。',
              '在菜谱中写下自己的调整。',
              '退出下厨后，从上次的步骤继续。',
            ][tab]
          }
        </p>
      )}
      {pool.map((r) => (
        <div className="v-line" key={r.id}>
          <button onClick={() => open(r)}>{r.name} →</button>
          <small>
            做过 {info(r)?.cookedCount || 0} 次 {step(r) ? '· 上次第 ' + (step(r) + 1) + ' 步' : ''}
          </small>
          {info(r)?.note}
        </div>
      ))}
    </details>
  );
}
