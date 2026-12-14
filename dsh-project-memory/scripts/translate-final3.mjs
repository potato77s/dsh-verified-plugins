#!/usr/bin/env node
/**
 * Final pass for remaining Chinese
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Remaining terms from scan
  '旧判据路径不产出影子候选': 'old criteria path does not produce shadow candidates',
  '沉默': 'silent',
  '缩': 'shrink',
  '剔除': 'remove',
  '景': 'scene',
  '区': 'zone',
  '叠': 'stack',
  '浮层顺序': 'float layer order',
  '低于': 'below',
  '弹窗即可': 'popup is enough',
  '越高越靠后渲染': 'higher renders later',
  '领': 'collar',
  '宽': 'wide',
  '硬': 'hard',
  '四': 'four',
  '语言': 'language',
  '翻译': 'translate',
  '严格模': 'strict mode',
  '逆': 'reverse',
  '掌': 'master',
  '证': 'prove',
  '绑': 'bind',
  '游': 'roam',
  '移': 'move',
  '观察': 'observe',
  '武装': 'arm',
  '几十毫': 'tens ms',
  '立刻': 'immediately',
  '闪': 'flash',
  '途': 'path',
  '布': 'layout',
  '守卫': 'guard',
  '翻': 'flip',
  '志': 'log',
  '拉': 'pull',
  '刷': 'brush',
  '立': 'stand',
  '脚': 'foot',
  '总': 'total',
  '几': 'few',
  '飞': 'fly',
  '扁平': 'flat',
  '叫': 'call',
  '路': 'path',
  '官': 'official',
  '故障很': 'failure very',
  '易': 'easy',
  '格': 'format',
  '光': 'light',
  '款': 'model',
  '威': 'prestige',
  '品': 'product',
  '想': 'think',
  '诉求': 'demand',
  '好': 'good',
  '率': 'rate',
  '监': 'monitor',
  '越': 'more',
  '详': 'detail',
  '阶': 'stage',
  '弹': 'bounce',
  '识': 'recognize',
  '技': 'skill',
  '智': 'wisdom',
  '我': 'me',
  '近': 'near',
  '折': 'fold',
  '乱': 'chaos',
  '导致': 'cause',
  '知': 'know',
  '借': 'borrow',
  '钟': 'clock',
  '晚': 'late',
  '盖': 'cover',
  '顺': 'smooth',
  '蓝色插': 'blue insert',
  '线': 'line',
  '插': 'insert',
  '控件': 'control',
  '已有预览': 'already has preview',
  '莫': 'do not',
  '严格': 'strict',
  '宁': 'rather',
  '暂': 'temp',
  '敏感': 'sensitive',
  '规范': 'spec',
  '谁': 'who',
  '敛': 'collect',
  '悬': 'hover',
  '气泡': 'bubble',
  '功': 'function',
  '弹': 'bounce',
  '局': 'bureau',
  '寻址': 'addressing',
  '钩': 'hook',
  '故意': 'intentional',
  '折叠': 'fold',
  '几': 'few',
  '总': 'total',
  '感知': 'perceive',
  '太': 'too',
  '慢速': 'slow',
  '显': 'show',
  '肉': 'flesh',
  '适': 'adapt',
  '摆': 'swing',
  '困惑': 'confused',
  '闭': 'close',
  '渐': 'gradual',
  '邻': 'neighbor',
  '降': 'lower',
  '符': 'symbol',
  '学': 'study',
  '右': 'right',
  '非': 'non',
  '时按原样取': 'take as-is when',
  '水': 'water',
  '核': 'core',
  '会解归档': 'will resolve archive',
  '这条也要落进': 'this also falls into',
  '告知': 'inform',
  '件': 'piece',
  '注': 'note',
  '涉及': 'involve',
  '威': 'prestige',
  '及': 'and',
  '塌': 'collapse',
  '脆弱': 'fragile',
  '终': 'end',
  '刷': 'brush',
  '末': 'end',
  '控': 'control',
  '千': 'thousand',
  '舍': 'give up',
  '察觉': 'perceive',
  '命': 'life',
  '基': 'base',
  '好': 'good',
  '系': 'system',
  '豁': 'exempt',
  '告': 'tell',
  '裁剪': 'trim',
  '故抬': 'therefore raise',
  '优': 'excellent',
  '显': 'show',
  '近': 'near',
  '检': 'check',
  '已知可见但': 'known visible but',
  '未知': 'unknown',
  '旧': 'old',
  '的整块文本指纹': 'whole text fingerprint',
  '正文没有': 'body has no',
  '撤销': 'undo',
  '粘': 'stick',
  '转述': 'paraphrase',
  '痕迹': 'traces',
  '重新被使用': 'reused',
  '复活': 'revive',
  '件': 'piece',
  '祖': 'ancestor',
  '断': 'break',
  '舍': 'give up',
  '答': 'answer',
  '区': 'zone',
  '倍': 'times',
  '固': 'solid',
  '决': 'decide',
  '天': 'day',
  '映': 'map',
  '倒': 'reverse',
  '挡': 'block',
  '累': 'tired',
  '悄悄': 'quietly',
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