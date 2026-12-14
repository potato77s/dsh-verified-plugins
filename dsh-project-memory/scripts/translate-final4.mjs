#!/usr/bin/env node
/**
 * Aggressive final pass for remaining Chinese
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Remaining terms from scan - longer phrases first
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
  '模': 'model',
  '救': 'rescue',
  '专': 'special',
  '正文': 'body',
  '步骤': 'step',
  '拥': 'own',
  '操': 'operate',
  '截': 'screenshot',
  '申': 'apply',
  '访': 'visit',
  '百': 'hundred',
  '延': 'delay',
  '拖': 'drag',
  '花': 'flower',
  '细': 'fine',
  '物': 'object',
  '备': 'prepare',
  '炸': 'explode',
  '初': 'initial',
  '绿': 'green',
  '沿': 'along',
  '称': 'name',
  '额': 'quota',
  '便': 'convenient',
  '公': 'public',
  '屏': 'screen',
  '拔': 'pull out',
  '坐': 'sit',
  '隐藏': 'hide',
  '题': 'title',
  '验': 'verify',
  '焦': 'focus',
  '横': 'horizontal',
  '绘': 'draw',
  '箭': 'arrow',
  '元': 'element',
  '巡': 'patrol',
  '聚': 'gather',
  '附': 'attach',
  '维': 'maintain',
  '割': 'cut',
  '护': 'protect',
  '载': 'load',
  '导': 'guide',
  '撑': 'support',
  '爬': 'crawl',
  '紧急': 'urgent',
  '救援': 'rescue',
  '乎': 'almost',
  '怎': 'how',
  '转': 'turn',
  '故': 'therefore',
  '遇': 'encounter',
  '循环': 'loop',
  '结': 'end',
  '止': 'stop',
  '转述': 'paraphrase',
  '痕迹': 'traces',
  '重新被使用': 'reused',
  '复活': 'revive',
  '导': 'guide',
  '谓': 'predicate',
  '捷': 'shortcut',
  '础': 'foundation',
  '涨': 'rise',
  '母': 'mother',
  '划': 'plan',
  '混': 'mix',
  '命中次数': 'hit count',
  '在': 'in',
  '冒充': 'impersonate',
  '枚举': 'enumerate',
  '污染': 'pollution',
  '题': 'problem',
  '弱': 'weak',
  '日': 'day',
  '初': 'initial',
  '操': 'operate',
  '求': 'request',
  '将': 'will',
  '任': 'task',
  '额': 'quota',
  '你': 'you',
  '便': 'convenient',
  '提交': 'commit',
  '推送': 'push',
  '发包': 'publish package',
  '发布': 'release',
  '到': 'to',
  '乘': 'multiply',
  '稀': 'sparse',
  '义': 'meaning',
  '具': 'tool',
  '割': 'cut',
  '编辑': 'edit',
  '写入': 'write',
  '台': 'platform',
  '隐': 'hide',
  '转': 'turn',
  '友': 'friend',
  '抬': 'lift',
  '吸': 'absorb',
  '刻': 'carve',
  '尺': 'size',
  '似': 'similar',
  '资': 'resource',
  '么': 'what',
  '么杀': 'what kill',
  '污染': 'pollution',
  '混': 'mix',
  '假': 'fake',
  '救援': 'rescue',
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