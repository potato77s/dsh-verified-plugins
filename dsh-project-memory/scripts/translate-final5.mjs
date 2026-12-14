#!/usr/bin/env node
/**
 * Aggressive final pass for remaining Chinese
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Long phrases first
  '旧判据路径不产出影子候选': 'old criteria path does not produce shadow candidates',
  '向量层任何异常都不得影响注入': 'vector layer any exception must not affect injection',
  '浮层顺序': 'float layer order',
  '低于': 'below',
  '弹窗即可': 'popup is enough',
  '越高越靠后渲染': 'higher renders later',
  '缓存删除失败不影响删除承诺': 'cache delete failure does not affect delete promise',
  '已知可见但': 'known visible but',
  '未知': 'unknown',
  '旧': 'old',
  '的整块文本指纹': 'whole text fingerprint',
  '正文没有': 'body has no',
  '非': 'non',
  '时按原样取': 'take as-is when',
  '会解归档': 'will resolve archive',
  '这条也要落进': 'this also falls into',
  '不只是': 'not only',
  '已有预览': 'already has preview',
  '拖拽会话': 'drag session',
  '彻底隐藏': 'completely hidden',
  '迷你': 'mini',
  '视图循环图标': 'view cycle icon',
  '项目侧': 'project side',
  '落盘': 'persist',
  '侧若有变更落盘': 'side if changed persist',
  '是缓存': 'is cache',
  '不是真相源': 'not source of truth',
  '命中既有知识': 'hit existing knowledge',
  '噪声': 'noise',
  '廉价': 'cheap',
  '路径可能链到': 'path may link to',
  '高热点': 'hotspot',
  '血缘': 'lineage',
  '洞察': 'insight',
  '僵尸': 'zombie',
  '正文': 'body',
  '步骤': 'step',
  '失败必须给出口': 'failure must provide exit',
  '增量加载里': 'in incremental load',
  '和': 'and',
  '外观一样': 'looks the same',
  '没有重试按钮': 'no retry button',
  '团队任务卡不渲染空的': 'team task card does not render empty',
  '段': 'segment',
  '步骤由宿主团队任务板维护': 'steps maintained by host team task board',
  '其余卡片保持原样': 'other cards remain unchanged',
  '共': 'total',
  '个': 'pieces',
  '会话服务本身缺失时': 'when session service itself missing',
  '是误导': 'is misleading',
  '上面那行的降级说明才是原因': 'the fallback note above is the reason',
  '老浏览器': 'old browser',
  '测试替身没有': 'test stub has no',
  '给个按钮': 'give a button',
  '绝不静默停住': 'never stop silently',
  '极': 'extreme',
  '破': 'break',
  '平': 'flat',
  '紧': 'tight',
  '教训': 'lesson',
  '没有对应动作': 'no corresponding action',
  '恢复是意图': 'recovery is intent',
  '不是工具动作': 'not tool action',
  '族': 'family',
  '递': 'recursive',
  '壳': 'shell',
  '尝试': 'try',
  '提交': 'commit',
  '推送': 'push',
  '发包': 'publish package',
  '发布': 'release',
  '到': 'to',
  '英': 'english',
  '发版': 'release version',
  '发布版本': 'release version',
  '恰恰': 'exactly',
  '筛': 'filter',
  '价': 'price',
  '砍': 'cut',
  '规': 'rule',
  '必须': 'must',
  '禁止': 'forbid',
  '编辑': 'edit',
  '写入': 'write',
  '闲聊': 'chat',
  '意': 'intent',
  '触': 'touch',
  '兼容旧字段': 'compatible with old fields',
  '读': 'read',
  '工': 'work',
  '冲': 'rush',
  '垃圾': 'garbage',
  '销': 'eliminate',
  '递': 'recursive',
  '深': 'deep',
  '环': 'loop',
  '骨架': 'skeleton',
  '历': 'history',
  '彻底': 'thorough',
  '多行声明会推进': 'multi-line declarations advance',
  '符号行号要记声明的': 'symbol line numbers record declarations',
  '首行': 'first line',
  '址递': 'address recursive',
  '侧若被删过才落盘': 'side only persists if deleted',
  '均': 'equal',
  '服': 'serve',
  '逃': 'escape',
  '愈': 'heal',
  '骗': 'deceive',
  '拦': 'block',
  '情况': 'situation',
  '意味': 'imply',
  '透': 'transparent',
  '风': 'wind',
  '疑': 'doubt',
  '私钥': 'private key',
  '久': 'long',
  '往': 'towards',
  '幂等确保': 'idempotent ensure',
  '文件结构就绪': 'file structure ready',
  '道': 'way',
  '措辞漂': 'wording drift',
  '抹平': 'smooth out',
  '竞争': 'compete',
  '佳': 'good',
  '阻': 'block',
  '洁癖': 'cleanliness',
  '扩': 'expand',
  '衰减': 'decay',
  '记账是旁路': 'accounting is side channel',
  '中的出现次数': 'occurrence count in',
  '命中次数': 'hit count',
  '在': 'in',
  '六': 'six',
  '七': 'seven',
  '圈': 'circle',
  '很': 'very',
  '强': 'strong',
  '杂': 'mixed',
  '拦': 'block',
  '筛': 'filter',
  '临': 'temporary',
  '障': 'obstacle',
  '状': 'state',
  '万': 'ten thousand',
  '同入队路径': 'same enqueue path',
  '文件没了不是故障': 'file gone is not failure',
  '尽': 'exhaust',
  '踪': 'trace',
  '拍': 'beat',
  '策': 'strategy',
};

function translateText(text) {
  let result = text;
  const sorted = Object.entries(TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
  for (const [cn, en] of sorted) {
    if (!en) continue;
    const escaped = cn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(escaped, 'g'), en);
  }
  return result;
}

function processFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  if (!/[\u4e00-\u9fff]/.test(content)) return false;
  
  const ext = extname(filePath).toLowerCase();
  let newContent;
  
  if (['.js', '.ts', '.tsx'].includes(ext)) {
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**')) {
        lines[i] = translateText(line);
      } else {
        lines[i] = line.replace(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g, (match, q1, inner, q2) => {
          return q1 + translateText(inner) + q2;
        });
        lines[i] = lines[i].replace(/`([^`]*[\u4e00-\u9fff][^`]*)`/g, (match, inner) => {
          return '`' + translateText(inner) + '`';
        });
      }
    }
    newContent = lines.join('\n');
  } else {
    newContent = translateText(content);
  }
  
  if (newContent !== content) {
    writeFileSync(filePath, newContent, 'utf-8');
    console.log(`Processed: ${filePath}`);
    return true;
  }
  return false;
}

function walkDir(dir) {
  let results = [];
  if (!existsSync(dir)) return results;
  
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'test', 'dsh-project-memory-cn-report', 'dsh-project-memory-locale-report'].includes(entry.name)) {
        results.push(...walkDir(fullPath));
      }
    } else {
      const ext = extname(entry.name).toLowerCase();
      if (['.js', '.ts', '.tsx', '.json', '.md', '.yml', '.yaml'].includes(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

const rootDir = 'Q:\\DEVIN\\verified-plugins\\dsh-project-memory';
const targetDirs = ['src', 'skills', 'client', 'scripts'];
const rootFiles = ['cordis.patch.yml', 'tsdown.config.ts', 'CHANGELOG.md', 'README.md'];

let allFiles = [];
for (const dir of targetDirs) {
  allFiles.push(...walkDir(join(rootDir, dir)));
}
for (const f of rootFiles) {
  const fp = join(rootDir, f);
  if (existsSync(fp)) allFiles.push(fp);
}
const localeDir = join(rootDir, 'locale');
if (existsSync(localeDir)) {
  allFiles.push(...walkDir(localeDir));
}

console.log(`Processing ${allFiles.length} files...`);
let processed = 0;
for (const file of allFiles) {
  if (processFile(file)) processed++;
}
console.log(`Processed ${processed} files`);