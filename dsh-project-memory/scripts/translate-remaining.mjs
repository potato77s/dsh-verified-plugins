#!/usr/bin/env node
/**
 * Translate remaining high-frequency Chinese characters
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Most frequent remaining characters
  '重': 'repeat',
  '清': 'clear',
  '自': 'self',
  '轮': 'round',
  '换': 'replace',
  '丢': 'discard',
  '输': 'io',
  '盘': 'disk',
  '跳': 'skip',
  '看': 'look',
  '集': 'collect',
  '补': 'patch',
  '脏': 'dirty',
  '持': 'hold',
  '更': 'more',
  '参': 'ref',
  '活': 'active',
  '判据': 'criteria',
  '池': 'pool',
  '外': 'external',
  '精': 'precise',
  '退': 'return',
  '既': 'already',
  '顺序': 'order',
  '副': 'deputy',
  '即': 'immediately',
  '手': 'manual',
  '判': 'judge',
  '径': 'path',
  '们': 'plural',
  '召': 'call',
  '片': 'slice',
  '跑': 'run',
  '冷': 'cold',
  '桶': 'bucket',
  '链': 'chain',
  '白': 'white',
  '据': 'evidence',
  '序': 'seq',
  '位': 'pos',
  '引': 'ref',
  '误': 'error',
  '阈': 'threshold',
  '续': 'continue',
  '属': 'attr',
  '修': 'fix',
  '中': 'mid',
  '效': 'effect',
  '找': 'find',
  '扫': 'scan',
  '热': 'hot',
  '各': 'each',
  '又': 'also',
  '哪': 'which',
  '登': 'log',
  '使': 'make',
  '排': 'queue',
  '若': 'if',
  '户': 'user',
  '影': 'shadow',
  '高': 'high',
  '管': 'manage',
  '查': 'query',
  '断言': 'assert',
  '设': 'set',
  '错': 'error',
  '基线': 'baseline',
  '享': 'share',
  '永': 'forever',
  '指': 'point',
  '尾': 'tail',
  '忽略': 'ignore',
  '超': 'exceed',
  '融': 'merge',
  '省': 'save',
  '裸': 'bare',
  '损': 'loss',
  '信': 'trust',
  '恒': 'const',
  '明': 'clear',
  '间': 'interval',
  '员': 'member',
  '准': 'standard',
  '笔': 'stroke',
  '则': 'rule',
  '互': 'mutual',
  '配': 'config',
  '约': 'agree',
  '估': 'estimate',
  '余': 'remainder',
  '什么': 'what',
  '节': 'section',
  '活跃': 'active',
  '案': 'case',
  '形': 'shape',
  '剥': 'strip',
  '顶': 'top',
  '允许': 'allow',
  '低': 'low',
  '隔': 'separate',
  // More from the list
  '顶': 'top',
  '结论': 'conclusion',
  '塞': 'fill',
  '更': 'more',
  '准': 'standard',
  '双': 'dual',
  '门槛': 'threshold',
  '间互': 'mutual',
  '达': 'reach',
  '必': 'must',
  '略': 'omit',
  '白': 'white',
  '节': 'section',
  '跳': 'skip',
  '软': 'soft',
  '择': 'choose',
  '半': 'half',
  '清楚': 'clear',
  '溃': 'collapse',
  '构': 'construct',
  '另': 'other',
  '抛': 'throw',
  '崩': 'crash',
  '图': 'chart',
  '接受': 'accept',
  '缀': 'suffix',
  '告警': 'alert',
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
  '再': 'again',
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
  '剩': 'remain',
  '手敲': 'manual',
  '车': 'car',
  '填': 'fill',
  '然': 'then',
  '覆盖': 'cover',
  '拉丁': 'latin',
  '频': 'freq',
  '化': 'transform',
  '构造': 'construct',
  '靠': 'rely',
  '计': 'calc',
  '挤': 'squeeze',
  '拒': 'reject',
  '队': 'queue',
  '证据': 'evidence',
  '平台': 'platform',
  '斜杠': 'slash',
  '覆盖': 'cover',
  '驻留': 'resident',
  '物化': 'materialize',
  '建索引': 'build index',
  '几 GB': 'few GB',
  '端径': 'path',
  '见': 'see',
  '每轮': 'each round',
  '补写': 'patch write',
  '少': 'few',
  '待压实': 'pending compact',
  '旧分片': 'old shard',
  '升级': 'upgrade',
  '重写': 'rewrite',
  '整库': 'whole library',
  '解析后': 'parsed',
  '真实目录': 'real dir',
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
  '未写入': 'unwritten',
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
  '告警只触发一次': 'alert fires once',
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
  '最多补写': 'max patch write',
  '少量条目': 'few entries',
  '待压实': 'pending compact',
  '旧分片': 'old shard',
  '有界': 'bounded',
  '避免': 'avoid',
  '升级后一次': 'after upgrade once',
  '重写整库': 'rewrite whole library',
  '解析后的': 'parsed',
  '真实目录': 'real dir',
  '它在缓存中的键': 'its key in cache',
  '大小写不敏感': 'case insensitive',
  '命中时': 'on hit',
  '是首次插入': 'is first insert',
  '该份写入方法': 'that write method',
  '精确计算': 'exact calc',
  '版本戳': 'version stamp',
  '条目构成': 'entry composition',
  '搜索文本': 'search text',
  '物化状态': 'materialized state',
  '辅助集合': 'aux collection',
  '内含': 'contains',
  '三维缺一不可': 'three dims all required',
  '精确计算': 'exact calc',
  '触发上界': 'trigger upper bound',
  '文本字符': 'text chars',
  '字符数量': 'char count',
  '骨架常量': 'skeleton const',
  '精确计算需要': 'exact calc needs',
  '遍历全库': 'traverse whole lib',
  '条目测量': 'entry measured',
  '离': 'away',
  '系统数量': 'system count',
  '取保守': 'take conservative',
  '宁可多算一次': 'rather calc once more',
  '精确计算也不能': 'even exact calc cannot',
  '预算计算松': 'budget calc loose',
  '真实语料': 'real corpus',
  '上界': 'upper bound',
  '精确值': 'exact value',
  '1.16到1.74倍': '1.16 to 1.74x',
  '两条腿': 'two legs',
  '条目替换式累计': 'entry replace-style accumulate',
  '辅助集合': 'aux collection',
  '加载后仍会写大': 'still writes large after load',
  '不计入上界': 'not in upper bound',
  '则会在已经超预算时': 'then when already over budget',
  '跳过计算': 'skip calc',
  '并发出': 'and emit',
  '驱逐存储缓存': 'evict store cache',
  '对整份条目缓存': 'for whole entry cache',
  '每个存储': 'each store',
  '求和': 'sum',
  '不缓存': 'no cache',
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