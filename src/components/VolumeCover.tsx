import { ArrowDown, ArrowRight } from 'lucide-react';
import type { VolumeId } from '../types/recipe';
import { HERO_IMAGES } from '../utils/assetUrl';
import './volume-cover.css';

const volumes = {
  home: ['卷壹', '十二方味', '烟火家常', '两菜一汤，趁热上桌。', '红烧肉、白米饭与一碟青菜', '#963a2c'],
  pastry: ['卷贰', '中式面点', '麦香面点', '揉一团面，蒸一笼香。', '竹笼里刚刚蒸好的包子', '#865022'],
  fitness: ['卷叁', '一日三餐', '轻膳体态', '一荤一素，吃得轻快。', '清蒸鱼柳、西兰花与杂粮饭', '#365e5d'],
  herbs: ['卷肆', '四时茶膳', '本草食养', '随四时，煮一盏清香。', '菊花茶、红枣百合与陶壶', '#70462d'],
  wellness: [
    '卷伍',
    '长者饮食',
    '颐养食笺',
    '为家人，好好做一顿饭。',
    '晨光中的南瓜燕麦粥、蒸蛋与青菜',
    '#405c45',
  ],
} satisfies Record<VolumeId, string[]>;
type Action = [string, string | (() => void)];
function activate(target: Action[1]) {
  if (typeof target === 'function') target();
  else document.getElementById(target)?.scrollIntoView({ block: 'start' });
}
export function VolumeCover({
  volume,
  primary,
  secondary,
}: {
  volume: VolumeId;
  primary: Action;
  secondary: Action;
}) {
  const [index, subject, title, caption, alt, color] = volumes[volume];
  return (
    <section
      className="volume-cover"
      data-cover={volume}
      aria-label={title}
      id={volume === 'home' ? 'hero-top' : undefined}
    >
      <img src={HERO_IMAGES[volume]} alt={alt} fetchPriority="high" />
      <div>
        <small style={{ color }}>
          {index}　／　{subject}
        </small>
        <h1>{title}</h1>
        <p>{caption}</p>
        <div className="cover-actions">
          <button type="button" style={{ backgroundColor: color }} onClick={() => activate(primary[1])}>
            {primary[0]}
            {typeof primary[1] === 'string' ? <ArrowDown /> : <ArrowRight />}
          </button>
          <button type="button" onClick={() => activate(secondary[1])}>
            {secondary[0]}
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
