import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import type { FamilyState } from '../types/family';
import { DAY_META } from '../types/family';
import { calendar, fitnessDay, elderDay, homeTable, tableFor, type Plate } from '../utils/dailyMenu';
import '../styles/daily.css';

function useLocalDate() {
  const [date, set] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    function check() {
      const now = new Date();
      set((old) => (calendar(old).serial === calendar(now).serial ? old : now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      clearTimeout(timer);
      timer = window.setTimeout(check, midnight.getTime() - now.getTime() + 20);
    }
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    window.addEventListener('focus', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return date;
}
type Rotation = { week: number; turns: number[]; people?: number; ids?: string[] };
function useRotation(key: string, week: number) {
  const id = 'sj-daily-' + key;
  const [state, update] = useState<Rotation>(() => {
    try {
      const value = JSON.parse(localStorage.getItem(id) || 'null');
      if (value?.week === week && Array.isArray(value.turns)) return value;
    } catch {
      /* In private browsing the menu still works for this visit. */
    }
    return { week, turns: [] };
  });
  const current = state.week === week ? state : { week, turns: [] };
  useEffect(() => {
    if (state.week !== week) update({ week, turns: [] });
  }, [state.week, week]);
  useEffect(() => {
    if (state.week === week)
      try {
        localStorage.setItem(id, JSON.stringify(state));
      } catch {
        /* memory only */
      }
  }, [state, id, week]);
  return [current, update] as const;
}
type Props = { recipes: Recipe[]; open: (r: Recipe) => void };
function Dish({
  r,
  open,
  kcal = false,
  small = false,
}: {
  r: Plate;
  open: Props['open'];
  kcal?: boolean;
  small?: boolean;
}) {
  if (!r) return <p className="missing">暂无符合忌口的搭配</p>;
  return (
    <button className={'daily-dish' + (small ? ' compact' : '')} onClick={() => open(r)}>
      <img src={r.image} alt="" loading="lazy" />
      <span>
        <b>{r.name}</b>
        <small>
          {kcal ? '单份约 ' + r.nutrition!.calories + ' kcal' : r.prepTime + r.cookTime + ' 分钟'}
        </small>
      </span>
    </button>
  );
}
function Change({ change, home = false }: { change: () => void; home?: boolean }) {
  return (
    <button className="daily-change" onClick={change}>
      <RefreshCw size={17} />
      {home ? '换一桌' : '换一组'}
    </button>
  );
}
export function DailyMenu({ recipes, open, kind }: { kind: 'fitness' | 'wellness' } & Props) {
  const { week, serial, day, monday } = calendar(useLocalDate());
  const [selected, select] = useState({ serial, day });
  const active = selected.serial === serial ? selected.day : day;
  const [record, save] = useRotation(kind, week);
  const turn = record.turns[active] || 0;
  const fit = kind === 'fitness';
  const rows = fit ? fitnessDay(recipes, monday + active, turn) : elderDay(recipes, week, active, turn);
  const labels = fit ? ['早餐', '午餐', '晚餐', '加餐'] : ['早餐建议', '午餐', '晚餐'];
  function change() {
    const turns = record.turns.slice();
    turns[active] = turn + 1;
    save({ week, turns });
  }
  return (
    <section className="v7 v-shell daily" id={fit ? 'fitness-plan' : 'wy-week'}>
      <div className="daily-head">
        <div>
          <small>壹　／　{fit ? '轻膳日历' : '七日搭配'}</small>
          <h2>{fit ? '我的一日三餐' : '给爸妈安排一周'}</h2>
        </div>
        <Change change={change} />
      </div>
      <div className="daily-days">
        {DAY_META.map((d, i) => (
          <button
            key={d.key}
            aria-current={i === day ? 'date' : undefined}
            aria-pressed={active === i}
            onClick={() => select({ serial, day: i })}
          >
            {d.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={'daily-grid ' + kind} key={serial + '-' + active + '-' + turn}>
        {rows.map(([first, ...rest], i) => (
          <article key={labels[i]}>
            <h3>{labels[i]}</h3>
            <Dish r={first} open={open} kcal={fit} />
            {rest.map((r, j) => (
              <Dish key={j} r={r} open={open} small />
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
export function Scenes({
  recipes,
  family,
  open,
}: {
  recipes: Recipe[];
  family: FamilyState;
  open: (r: Recipe, n: number) => void;
}) {
  const date = useLocalDate();
  const { week, day, serial } = calendar(date);
  const [record, save] = useRotation('home', week);
  const people = record.people || 3;
  const recent = new Set(
    Object.keys(family.notes).filter(
      (id) => date.getTime() - (family.notes[id].lastCookedAt || 0) < 604800000,
    ),
  );
  const turn = record.turns[day] || 0;
  const stored = record.ids?.[0] === String(serial) ? record.ids.slice(1) : [];
  const plates = homeTable(recipes, date, recent, turn, stored, true);
  const ids = plates.map((r) => r?.id || '');
  const [main, ...rest] = tableFor(plates, people);
  const show = (r: Recipe) => open(r, people);
  useEffect(() => {
    if (stored.length !== ids.length || ids.some((x, i) => stored[i] !== x))
      save({ ...record, ids: [String(serial), ...ids] });
  }, [stored, ids, serial, record, save]);
  function change() {
    const turns = record.turns.slice();
    turns[day] = turn + 1;
    const next = homeTable(recipes, date, recent, turn + 1, ids);
    save({ week, people, turns, ids: [String(serial), ...next.map((r) => r?.id || '')] });
  }
  return (
    <section id="today-scenes" className="v7 v-shell daily">
      <div className="daily-head home-head">
        <div>
          <small>壹　／　今日推荐</small>
          <h2>今天怎么吃？</h2>
        </div>
        <div className="party">
          {[1, 2, 3, 4].map((n) => (
            <button key={n} aria-pressed={people === n} onClick={() => save({ ...record, people: n })}>
              {n}人
            </button>
          ))}
        </div>
        <Change home change={change} />
      </div>
      <div className={'table-for size-' + people} aria-live="polite">
        <Dish key={main?.id} r={main} open={show} />
        {!!rest.length && (
          <div className="table-rest">
            {rest.map((r, i) => (
              <Dish key={r?.id || i} r={r} open={show} small />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
