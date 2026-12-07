import { Stage } from './cocoop-kit';
import { useMotionEnabled } from './cocoop-motion';
import { drawEarlyFilm } from './cocoop-early-films';
import { drawLateFilm } from './cocoop-plate-drawings';

const descriptions = [
  '同一张花图送往两份名单，缺少花的名单选出鸟，包含花的名单选出花。',
  '图像箭头在鸟与花两个文字方向之间连续转动。两条投影与对应的余弦读数同步变化。',
  '提示里两个 a 从同一嵌入出发，沿不同轨迹学成两个不同的上下文向量。',
  '一层透明套版带着四个位置一起平移。四支箭头等长且平行。',
  '两种方法面对同一列鸟图和花图，静态上下文保持一致，条件上下文跟随输入而变。',
  '麻雀和海鸥的两条提示共享同一张图像产生的四个上下文位置，右端的类别名不同。',
  '梯度从损失出发，经过冻结的文本编码器，回到提示。',
  '图像特征 x 分向两条路线，生成条件提示的路线与图像匹配的路线在末端汇合。',
  '三张图和四个类别。静态方法的十二次使用都指向同一排四条文本序列，条件方法有三排，共十二条。',
  '箭头从 CoOp 的空心点指向 CoCoOp 的实心点。训练类平均下降 2.22 个百分点，新类平均上升 8.47 个百分点。',
];

export function NotebookScene({chapterId}: {chapterId:string;moduleId?:string}) {
  const index = Math.min(descriptions.length - 1, Math.max(0, Number(chapterId.replace('chap-', '')) - 1));
  const motion = useMotionEnabled();
  const early = index < 5;
  return <div className="notebook-contact-sheet" data-film={early ? 'early' : 'late'}>
    <Stage height={early ? 248 : 210} animate={motion} label={descriptions[index]}
      draw={(c,w,h,frame)=>{
        if (early) drawEarlyFilm(c,w,h,index,frame.time,!motion);
        else drawLateFilm(c,w,h,index-5,frame.time,!motion);
      }} />
  </div>;
}
