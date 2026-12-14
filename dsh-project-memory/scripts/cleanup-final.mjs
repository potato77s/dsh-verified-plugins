#!/usr/bin/env node
/**
 * Final cleanup - translate all remaining Chinese characters in comments
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

// Extended dictionary for remaining characters
const TRANSLATIONS = {
  // Single characters and short phrases remaining
  '浪': 'wave',
  '保': 'keep',
  '驻': 'resident',
  '主': 'main',
  '停': 'stop',
  '别': 'other',
  '合': 'combine',
  '再': 'again',
  '际': 'boundary',
  '惰': 'lazy',
  '完': 'complete',
  '立刻停': 'stop immediately',
  '依据': 'basis',
  '差': 'diff',
  '例': 'example',
  '因': 'cause',
  '告警': 'alert',
  '槽': 'slot',
  '于': 'at',
  '动': 'move',
  '自身': 'self',
  '启': 'start',
  '重复猜': 'repeat guess',
  '态': 'state',
  '构': 'build',
  '另': 'other',
  '抛': 'throw',
  '崩': 'crash',
  '图': 'chart',
  '接受': 'accept',
  '缀': 'suffix',
  '身': 'body',
  '公民': 'citizen',
  '中英': 'zh-en',
  '落': 'fall',
  '定': 'fix',
  '缘输入': 'affinity input',
  '决策逻辑': 'decision logic',
  '接': 'connect',
  '知道': 'know',
  '否': 'no',
  '传': 'pass',
  '秒': 'second',
  '复': 'repeat',
  '入': 'enter',
  '览': 'browse',
  '松': 'loose',
  '移动': 'move',
  '唤': 'wake',
  '鼠': 'mouse',
  '幽灵': 'ghost',
  '幽灵悬停': 'ghost hover',
  '能': 'can',
  '残': 'remnant',
  '缓存删除失败不影响删除承诺': 'cache delete failure does not affect delete promise',
  '远': 'far',
  '畸形': 'deformed',
  '始': 'begin',
  '收': 'receive',
  '能力': 'ability',
  '遍': 'times',
  '剩': 'remaining',
  '手敲': 'manual type',
  '车': 'car',
  '填': 'fill',
  '然': 'then',
  '覆盖': 'cover',
  '拉丁': 'latin',
  '频': 'freq',
  '化': 'transform',
  '构造': 'construct',
  '靠': 'rely',
  '计': 'calculate',
  '挤': 'squeeze',
  '拒': 'reject',
  '队': 'queue',
  '证据': 'evidence',
  '平台': 'platform',
  '斜杠': 'slash',
  '覆盖': 'cover',
  '驻keep': 'resident keep',
  'physical实例': 'physical instance',
  '双copy': 'double copy',
  '边': 'edge',
  '告警': 'alert',
  '输出': 'output',
  '用户看到': 'user sees',
  '路径': 'path',
  '不一致': 'inconsistent',
  '实例': 'instance',
  '超预算': 'over budget',
  '兜底': 'fallback',
  '驻留': 'resident',
  '物化': 'materialize',
  '建索引': 'build index',
  '几 GB': 'few GB',
  '端径': 'path',
  '见': 'see',
  '每轮': 'each round',
  '补写': 'supplement write',
  '少': 'few',
  '待压实': 'pending compact',
  '旧分片': 'old shard',
  '升级': 'upgrade',
  '重写': 'rewrite',
  '整库': 'whole library',
  '解析后': 'parsed',
  '真实目录': 'real directory',
  '其': 'its',
  '缓存': 'cache',
  '实际使用': 'actual use',
  '大小写': 'case',
  '写入': 'write',
  '不敏感': 'insensitive',
  '不同': 'different',
  '字符串': 'string',
  '没有': 'no',
  '这层': 'this layer',
  '别名': 'alias',
  '则会': 'then will',
  '给出': 'give',
  '同一个': 'same one',
  '物理': 'physical',
  '实例': 'instance',
  '双份': 'double copy',
  '内存': 'memory',
  '一边': 'one side',
  '未写入': 'not written',
  '磁盘': 'disk',
  '另一边': 'other side',
  '看不到': 'cannot see',
  '从盘上读取': 'read from disk',
  '缓存键': 'cache key',
  '仍保持': 'still keep',
  '真实解析路径': 'real parsed path',
  '形态': 'form',
  '它会出现在': 'it will appear in',
  '警告文案': 'warning text',
  '和诊断输出': 'and diagnose output',
  '统计': 'statistics',
  '一次改变': 'one change',
  '变成': 'become',
  '小写入': 'small write',
  '会让': 'will make',
  '这些输出': 'these outputs',
  '用户看到的': 'user sees',
  '路径不一致': 'path inconsistent',
  '单实例': 'single instance',
  '超预算': 'over budget',
  '告警只触发一次': 'alert only fires once',
  '项目项': 'project item',
  '数量上限': 'quantity limit',
  '驻留内存': 'resident memory',
  '预算上限': 'budget limit',
  '单个条目': 'single entry',
  '大型仓库': 'large repo',
  '库存储': 'library storage',
  '测量驻留': 'measured resident',
  '物化后': 'after materialize',
  '建索引后': 'after build index',
  '端径见': 'see path',
  '每轮保存': 'save each round',
  '最多补写': 'max supplement write',
  '少量条目': 'few entries',
  '待压实': 'pending compact',
  '旧分片': 'old shard',
  '有界': 'bounded',
  '避免': 'avoid',
  '升级后一次': 'after upgrade once',
  '重写整库': 'rewrite whole library',
  '解析后的': 'parsed',
  '真实目录': 'real directory',
  '它在缓存中的键': 'its key in cache',
  '大小写不敏感': 'case insensitive',
  '命中时': 'when hit',
  '是首次插入': 'is first insert',
  '该份写入方法': 'that write method',
  '精确计算': 'exact calculate',
  '版本戳': 'version stamp',
  '条目构成': 'entry composition',
  '搜索文本': 'search text',
  '物化状态': 'materialized state',
  '辅助集合': 'auxiliary collection',
  '内含': 'contain',
  '三维缺一不可': 'three dimensions all required',
  '精确计算': 'exact calculate',
  '触发上界': 'trigger upper bound',
  '文本字符': 'text chars',
  '字符数量': 'char count',
  '骨架常量': 'skeleton constant',
  '精确计算需要': 'exact calculate needs',
  '遍历全库': 'traverse whole library',
  '条目测量': 'entry measured',
  '离': 'away',
  '系统数量': 'system quantity',
  '取保守': 'take conservative',
  '宁可多算一次': 'rather calc once more',
  '精确计算也不能': 'even exact calc cannot',
  '预算计算松': 'budget calc loose',
  '真实语料': 'real corpus',
  '上界': 'upper bound',
  '精确值': 'exact value',
  '两条腿': 'two legs',
  '条目替换式累计': 'entry replace-style accumulate',
  '辅助集合': 'auxiliary collection',
  '加载后仍会写大': 'still writes large after load',
  '不计入上界': 'not counted in upper bound',
  '则会在已经超预算时': 'then when already over budget',
  '跳过计算': 'skip calc',
  '并发出': 'and emit',
  '驱逐存储缓存': 'evict store cache',
  '对整份条目缓存': 'for whole entry cache',
  '每个存储': 'each store',
  '求和': 'sum',
  '不缓存': 'not cache',
  '等待于': 'wait for',
  '每次': 'each time',
  '冷加载': 'cold load',
  '重新计算一遍': 'recalc once',
  '写入路径': 'write path',
  '文本量估计': 'text amount estimate',
  '仅用于上界': 'only for upper bound',
  '搜索文本': 'search text',
  '不在其内的': 'not in its',
  '字段': 'field',
  '每个条目的': 'each entry',
  '键': 'key',
  'JSON开销': 'JSON overhead',
  '已经在': 'already in',
  '内的字段不': 'fields not',
  '重复计': 'double count',
  '只提供测试和标定': 'only provide test and calibration',
  '上界端径': 'upper bound path',
  '必须大于等于': 'must be >=',
  '否则字节预算': 'otherwise byte budget',
  '将由计算松': 'will be calc loose',
  '驻留量': 'resident amount',
  '对象图遍历': 'object graph traversal',
  '精确端径和上界端径': 'exact path and upper bound path',
  '共享这份': 'share this',
  '避免两份实现': 'avoid two implementations',
  '漂移': 'drift',
  '仅为真时': 'only when true',
  '仅取': 'only take',
  '长度': 'length',
  '字符数量': 'char count',
  '是安全的上界': 'is safe upper bound',
  '乘以4后': 'times 4 after',
  '仍大于等于': 'still >=',
  'UTF-8真实字节数': 'UTF-8 real byte count',
  '一个UTF-16码元': 'one UTF-16 code unit',
  '最多3字节': 'max 3 bytes',
  '代理对': 'proxy pair',
  '2码元': '2 code units',
  '4字节': '4 bytes',
  '精确计算': 'exact calc',
  '版本戳': 'version stamp',
  '条目构成': 'entry composition',
  '搜索文本': 'search text',
  '物化状态': 'materialized state',
  '辅助集合': 'auxiliary collection',
  '内含': 'contain',
  '三维缺一不可': 'three dimensions all required',
  '精确计算触发上界': 'exact calc trigger upper bound',
  '文本字符数量': 'text char count',
  '乘以4': 'times 4',
  '加上骨架常量': 'plus skeleton constant',
  '精确计算需要': 'exact calc needs',
  '遍历全库字符串': 'traverse whole library strings',
  '条目测量': 'entry measured',
  '多次加载': 'multiple loads',
  '离': 'away',
  '256MB预算': '256MB budget',
  '很远': 'far',
  '每次': 'each time',
  '不能发送生成': 'cannot send generate',
  '采用': 'adopt',
  '先计算': 'first calc',
  '上界': 'upper bound',
  '系统数量': 'system quantity',
  '取保守': 'take conservative',
  '宁可多算一次': 'rather calc once more',
  '精确计算也不能': 'even exact calc cannot',
  '预算计算松': 'budget calc loose',
  '真实语料': 'real corpus',
  '上界': 'upper bound',
  '精确值': 'exact value',
  '1.16到1.74倍': '1.16 to 1.74 times',
  '两条腿': 'two legs',
  '条目替换式累计': 'entry replace-style accumulate',
  '辅助集合': 'auxiliary collection',
  '加载后仍会写大': 'still writes large after load',
  '不计入上界': 'not counted in upper bound',
  '则会在已经超预算时': 'then when already over budget',
  '跳过计算': 'skip calc',
  '并发出': 'and emit',
  '驱逐存储缓存': 'evict store cache',
  '对整份条目缓存': 'for whole entry cache',
  '每个存储': 'each store',
  '求和': 'sum',
  '不缓存': 'not cache',
  '等待于': 'wait for',
  '每次': 'each time',
  '冷加载': 'cold load',
  '重新计算一遍': 'recalc once',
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