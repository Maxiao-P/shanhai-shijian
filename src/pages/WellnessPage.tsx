import { VolumeCover } from '../components/VolumeCover';
import { useMemo, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { DailyMenu } from '../components/DailyMenu';
import type { Recipe } from '../types/recipe';
import type { FamilyState } from '../types/family';
import { groups } from '../data/recipes/wellness';
import './wellness.css';

type Props = {
  recipes: Recipe[];
  family: FamilyState;
  open: (r: Recipe) => void;
  save: (id: string) => void;
};
const pic = (n: number) => '/images/dishes/wy-' + n + '.webp';
export default function WellnessPage({ recipes, family, open, save }: Props) {
  const pool = useMemo(() => recipes.filter((r) => r.wellnessMeta), [recipes]);
  const [group, setGroup] = useState('');
  const [q, search] = useState('');
  const [fast, quick] = useState(false);
  const [soft, tender] = useState(false);
  const visible = pool.filter(
    (r) =>
      (!group || r.subTag === group) &&
      (!fast || r.prepTime + r.cookTime <= 20) &&
      (!soft || /[泥碎末]/.test(r.wellnessMeta!.soft)) &&
      (r.name + r.ingredients.flatMap((g) => g.items.map((i) => i.name)).join('')).includes(q.trim()),
  );
  const notes = [
    '从少量燕麦、蔬菜和水果开始，逐渐增加膳食纤维。腹胀时放慢速度，主食和鱼肉蛋豆也要保留。',
    '增加纤维时也要注意补充水分。饮水量因人而异，有心肾疾病或限水医嘱时先咨询医生。',
    '身体允许时保持日常活动，给如厕留足时间，有便意时别忍着。记录饮食变化，观察自己是否适应。',
  ];
  return (
    <div className="wy">
      <VolumeCover
        volume="wellness"
        primary={['安排一周饮食', 'wy-week']}
        secondary={['全部食谱', 'wy-index']}
      />
      <DailyMenu recipes={pool} open={open} kind="wellness" />
      <div className="wy-wrap">
        <section id="wy-index">
          <small>贰　／　按食材选菜</small>
          <h2>颐养食谱总目</h2>
          <div className="wy-tools">
            <input
              type="search"
              placeholder="食材或菜名"
              aria-label="颐养食材或菜名"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {['燕麦', '红薯', '菠菜', '南瓜', '豆腐'].map((x) => (
              <button key={x} aria-pressed={q === x} onClick={() => search(q === x ? '' : x)}>
                {x}
              </button>
            ))}
          </div>
          <div className="wy-tools">
            {['', ...groups].map((x) => (
              <button key={x} aria-pressed={group === x} onClick={() => setGroup(x)}>
                {x || '全部'}
              </button>
            ))}
            <button aria-pressed={fast} onClick={() => quick(!fast)}>
              20 分钟内
            </button>
            <button aria-pressed={soft} onClick={() => tender(!soft)}>
              可做泥碎
            </button>
          </div>
          <div className="wy-grid">
            {visible.map((r) => (
              <article key={r.id}>
                <button onClick={() => open(r)}>
                  <img src={r.image.replace('/dishes/', '/thumbs/')} loading="lazy" alt="" />
                  <h3>{r.name}</h3>
                  <small>
                    {r.subTag} · {r.cookTime + r.prepTime} 分钟
                  </small>
                </button>
                <button
                  aria-label={'收藏' + r.name}
                  aria-pressed={family.savedIds.includes(r.id)}
                  onClick={() => save(r.id)}
                >
                  <Bookmark fill={family.savedIds.includes(r.id) ? 'currentColor' : 'none'} />
                </button>
              </article>
            ))}
          </div>
          {!visible.length && (
            <p>
              没有符合条件的食谱。
              <button
                onClick={() => {
                  setGroup('');
                  search('');
                  quick(false);
                  tender(false);
                }}
              >
                清除筛选
              </button>
            </p>
          )}
        </section>
        <section className="v7" id="wy-learn">
          <small>叁　／　食养</small>
          <h2>长辈饮食小记</h2>
          {['日常饮食怎样增加膳食纤维？', '长辈的饭菜怎样做得更软烂？', '排便不畅时，饮食可以怎样调整？'].map(
            (title, i) => (
              <details key={title}>
                <summary>{title}</summary>
                <div className="v-lead">
                  <img loading="lazy" src={pic(54 + i)} alt="" />
                  <div>
                    {i === 0 ? (
                      <p>{notes[0]}</p>
                    ) : i === 1 ? (
                      <>
                        <p>
                          把蔬菜的老筋去掉，肉切小块或剁碎，炖至筷子能轻松夹开。米饭可以加水多焖一会儿。各道菜的详情里还有对应的软烂做法。
                        </p>
                        <p>{notes[1]}</p>
                      </>
                    ) : (
                      notes.map((n) => <p key={n}>{n}</p>)
                    )}
                    {[1, 11, 39, 46, 47]
                      .map((n) => pool.find((r) => r.id === 'wy-' + n))
                      .filter((r): r is Recipe => !!r)
                      .slice(i, i + 3)
                      .map((r) => (
                        <button key={r.id} style={{ marginRight: 20 }} onClick={() => open(r)}>
                          {r.name} →
                        </button>
                      ))}
                  </div>
                </div>
                <p className="wy-alert">
                  本卷供吞咽正常的长辈参考，软烂做法不适用于吞咽障碍的专业配餐。便秘伴便血、持续腹痛、无法排气或呕吐，应立即就医。调整后仍未改善也请咨询医生。
                </p>
                <small>
                  参考　<a href="https://wsbz.nhc.gov.cn/wsbzw/upload/news/1737366387836.pdf">国家卫健委</a>　
                  <a href="https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/eating-diet-nutrition">
                    NIDDK 饮食建议
                  </a>
                  　
                  <a href="https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/symptoms-causes">
                    就医提示
                  </a>
                </small>
              </details>
            ),
          )}
        </section>
      </div>
    </div>
  );
}
