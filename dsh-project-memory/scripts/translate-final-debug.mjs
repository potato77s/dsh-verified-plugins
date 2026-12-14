#!/usr/bin/env node
/**
 * Debug translation pass
 */

import { readFileSync, writeFileSync } from 'fs';

const TRANSLATIONS = {
  '正文': 'body',
  '步骤': 'step',
  '失败必须给出口': 'failure must provide exit',
  '增量加载里': 'in incremental load',
  'cardholdnot move': 'cardholdnot move',
  'alreadyviaLoadcomplete': 'alreadyviaLoadcomplete',
  '外观一样': 'looks the same',
  '没有重试按钮': 'no retry button',
  '用户只能靠开关面板碰运气': 'user can only rely on toggle panel luck',
  '增量加载哨兵': 'incremental load sentinel',
  '页脚': 'footer',
  '预取由上面的': 'prefetch by above',
  '驱动': 'driven',
  '滚到底前': 'scroll to bottom before',
  '这里只负责': 'here only responsible for',
  '放哨兵': 'place sentinel',
  '把': 'put',
  'alreadydisplay': 'alreadydisplay',
  'totalnumber': 'totalnumber',
  '讲清楚': 'make clear',
  '让无限滚动可预期': 'make infinite scroll predictable',
  '环境没有': 'environment no',
  '时退化成手动按钮': 'degrades to manual button when',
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
  '同入队路径': 'same enqueue path',
  '文件没了不是故障': 'file gone is not failure',
  '安静跳过': 'silently skip',
  '兜': 'allow',
  '孤儿': 'orphan',
  '重新被使用': 'reused',
  '复活': 'revive',
  '曝': 'expose',
  '采纳': 'adopt',
  '标脏': 'mark dirty',
  '落盘由调用方决定': 'persist decided by caller',
  '除': 'except',
  '命中次数': 'hit count',
  '在': 'in',
  '中的出现次数': 'occurrence count in',
  '没有对应动作': 'no corresponding action',
  '恢复是意图': 'recovery is intent',
  '不是工具动作': 'not tool action',
  '吞': 'swallow',
  '弄': 'mess',
  '提交': 'commit',
  '推送': 'push',
  '发包': 'publish package',
  '发布': 'release',
  '到': 'to',
  '发版': 'release version',
  '发布版本': 'release version',
  '公开': 'public',
  '必须': 'must',
  '禁止': 'forbid',
  '不得': 'must not',
  '不要': 'do not',
  '铁律': 'iron law',
  '规约': 'convention',
  '规范': 'spec',
  '规则': 'rule',
  '编辑': 'edit',
  '写入': 'write',
  '兼容旧字段': 'compatible with old fields',
  '读': 'read',
  '写总数': 'write total',
  '保留': 'retain',
  '避免老任务语义漂移': 'avoid old task semantic drift',
  '校': 'check',
  '逻辑': 'logic',
  '宜': 'suitable',
  '挪': 'move',
  '迁': 'migrate',
  '垮': 'collapse',
  '望': 'hope',
  '尤': 'especially',
  '多行声明会推进': 'multi-line declarations advance',
  '符号行号要记声明的': 'symbol line numbers record declarations',
  '首行': 'first line',
  '侧若被删过才落盘': 'side only persists if deleted',
  '幂等确保': 'idempotent ensure',
  '文件结构就绪': 'file structure ready',
  '记账是旁路': 'accounting is side channel',
  '埋': 'bury',
  '门': 'door',
  '幂等': 'idempotent',
  '写入可能被自动提升到': 'write may be auto promoted to',
  '厉害': 'awesome',
  '尚': 'still',
  '改名': 'rename',
  '自动标题可能带指令前缀': 'auto title may have instruction prefix',
  '续接时可顺手改干净': 'can clean up when continuing',
  '任务级': 'task level',
  '旦': 'dawn',
  '遗': 'legacy',
  '吗': 'question',
  '范围': 'range',
  '特': 'special',
  '险': 'risk',
  '十': 'ten',
  '弃': 'discard',
  '滤': 'filter',
  '歪': 'crooked',
  '受': 'receive',
  '搬': 'move',
  '纲': 'outline',
  '扣': 'button',
  '滑': 'slide',
  '轴': 'axis',
  '恰': 'just',
  '瀑': 'waterfall',
  '搞': 'mess',
  '旁': 'side',
  '须': 'must',
  '歧': 'divergence',
  '考虑': 'consider',
  '石沉': 'stone sinks',
  '海': 'sea',
  '治': 'govern',
  '试': 'try',
  '忘': 'forget',
  '周': 'week',
  '杀': 'kill',
  '采': 'collect',
  '耦': 'couple',
  '刀': 'knife',
  '致': 'cause',
  '造': 'make',
  '减': 'reduce',
  '回滚失败不影响本步注入': 'rollback failure does not affect this step injection',
  '泄': 'leak',
  '耗': 'consume',
  '今': 'today',
  '忙': 'busy',
  '旋': 'spin',
  '闸': 'gate',
  '堵': 'block',
  '返': 'return',
  '交给下面的': 'pass to below',
  '报真实错误': 'report real error',
  '灾难': 'disaster',
  '概': 'summary',
  '安静': 'quiet',
  '俄': 'russian',
  '乌克兰': 'ukrainian',
  '希腊': 'greek',
  '希伯': 'hebrew',
  '阿': 'a',
  '伯': 'b',
  '音': 'sound',
  '纳': 'accept',
  '审': 'review',
  '削': 'trim',
  '淘汰': 'eliminate',
  '考': 'test',
  '分词尾条件不满足': 'suffix condition not met',
  '形容词尾已删': 'adjective suffix deleted',
  '分词尾保留': 'suffix retained',
  '参考实现的': 'reference implementation',
  '仍受': 'still subject to',
  '彼': 'other',
  '废': 'waste',
  '抵': 'resist',
  '罕': 'rare',
  '缓': 'slow',
  '难': 'difficult',
  '磁盘不可写等': 'disk not writable etc',
  '本次仍可用': 'still usable this time',
  '急': 'urgent',
  '闲': 'idle',
  '避': 'avoid',
  '磨': 'grind',
  '迟': 'late',
  '轮询期间被': 'during polling was',
  '了': 'done',
  '不能拖累注入': 'must not burden injection',
  '观': 'view',
  '一律标脏': 'all mark dirty',
  '都改了数组': 'all changed array',
  '覆盖字': 'override char',
  '废': 'waste',
  '懂': 'understand',
  '迟': 'late',
  '凭': 'rely on',
  '速': 'speed',
  '喂': 'feed',
  '不存在': 'not exist',
  '无权限': 'no permission',
  '巨': 'huge',
  '探': 'probe',
  '已知的子根不再往里下探': 'known subroots no longer probe deeper',
  '剪': 'cut',
  '撒谎': 'lie',
  '支': 'support',
  '播': 'broadcast',
  '充': 'charge',
  '负': 'negative',
  '锁': 'lock',
  '伸': 'extend',
  '粒': 'particle',
  '丁': 'ding',
  '尊': 'respect',
  '浅': 'shallow',
  '慢': 'slow',
  '缝': 'seam',
  '罚': 'penalty',
  '形状不保证': 'shape not guaranteed',
  '同上': 'same as above',
  '付': 'pay',
  '只是下次还要重算': 'just need to recalculate next time',
  '轮询期间被': 'during polling was',
  '不要再排下一轮': 'do not schedule next round',
  '柄': 'handle',
  '陈年': 'aged',
  '粹': 'pure',
  '约束': 'constraint',
  '未复原': 'not restored',
  '前一个是': 'previous is',
  '警': 'warn',
  '吵': 'noisy',
  '角': 'corner',
  '未安装也记下来': 'record even if not installed',
  '避免每步重复': 'avoid repeat every step',
  '的': 'of',
  '力': 'force',
  '继承': 'inherit',
  '灭': 'extinguish',
  '洞': 'hole',
  '签': 'sign',
  '底': 'bottom',
  '拟': 'draft',
  '伤': 'injury',
  '八': 'eight',
  '糊': 'blur',
  '钱': 'money',
  '眼': 'eye',
  '激': 'stimulate',
  '址': 'address',
  '桌': 'desk',
  '凡': 'ordinary',
  '休': 'rest',
  '念': 'thought',
  '躺': 'lie',
  '斥': 'rebuke',
  '矛盾': 'contradiction',
  '碍': 'obstacle',
  '马': 'horse',
  '老版本没有': 'old version does not have',
};

function translateText(text) {
  let result = text;
  const sorted = Object.entries(TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
  for (const [cn, en] of sorted) {
    if (!en) continue;
    const escaped = cn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    const before = result;
    result = result.replace(regex, en);
    if (result !== before) {
      console.log(`  Replaced: "${cn}" -> "${en}"`);
    }
  }
  return result;
}

function processFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  if (!/[\u4e00-\u9fff]/.test(content)) {
    console.log(`No Chinese in: ${filePath}`);
    return false;
  }
  
  console.log(`\nProcessing: ${filePath}`);
  const lines = content.split('\n');
  let changed = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let newLine = line;
    let lineChanged = false;
    
    // Handle JSX comments {/* ... */} - multi-line
    const jsxCommentRegex = /\{\/\*([\s\S]*?)\*\/}/g;
    newLine = newLine.replace(jsxCommentRegex, (match, inner) => {
      const translated = translateText(inner);
      if (translated !== inner) lineChanged = true;
      return '{/*' + translated + '*/}';
    });
    
    // Handle // comments
    if (newLine.trim().startsWith('//')) {
      const translated = translateText(newLine);
      if (translated !== newLine) lineChanged = true;
      newLine = translated;
    }
    
    // Handle string literals with Chinese (single/double/backtick quotes)
    newLine = newLine.replace(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g, (match, q1, inner, q2) => {
      const translated = translateText(inner);
      if (translated !== inner) lineChanged = true;
      return q1 + translated + q2;
    });
    
    // Handle template literals
    newLine = newLine.replace(/`([^`]*[\u4e00-\u9fff][^`]*)`/g, (match, inner) => {
      const translated = translateText(inner);
      if (translated !== inner) lineChanged = true;
      return '`' + translated + '`';
    });
    
    // Handle /* ... */ block comments
    newLine = newLine.replace(/\/\*([\s\S]*?)\*\//g, (match, inner) => {
      const translated = translateText(inner);
      if (translated !== inner) lineChanged = true;
      return '/*' + translated + '*/';
    });
    
    if (newLine !== line) {
      console.log(`  Line ${i+1} changed`);
      lines[i] = newLine;
      changed = true;
    }
  }
  
  const newContent = lines.join('\n');
  if (newContent !== content) {
    writeFileSync(filePath, newContent, 'utf-8');
    console.log(`  SAVED`);
    return true;
  }
  console.log(`  No changes made`);
  return false;
}

const files = [
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\client\\MemoryView.tsx',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\client\\TaskPanel.tsx',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\client\\TaskComponents.tsx',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\client\\client.ts',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\client\\task-hooks.ts',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\auto-inject.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\insight-store.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\readiness.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\recall.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\reflection-pipeline.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\setup\\taskbridge.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\symbols.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\tools\\forget.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\tools\\lesson-tools.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\tools\\query-memory.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\tools\\remember.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\tools\\task-tools.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\util\\fs.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\util\\ru.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\vector-index.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\watch.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\commands\\insight-actions.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\commands\\task-actions.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\enhancer.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\inject-visible.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\link.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\ops.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\project-memory-service.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\CHANGELOG.md',
];

console.log(`Processing ${files.length} files...`);
let processed = 0;
for (const file of files) {
  if (processFile(file)) processed++;
}
console.log(`\nProcessed ${processed} files`);