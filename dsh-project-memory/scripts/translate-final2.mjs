#!/usr/bin/env node
/**
 * Final pass for remaining Chinese
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Remaining terms from scan
  '论': 'discuss',
  '免': 'exempt',
  '静音': 'mute',
  '辨力': 'discernment',
  '移植': 'port',
  '稳': 'stable',
  '评': 'evaluate',
  '特征': 'feature',
  '偏': 'bias',
  '累积': 'accumulate',
  '足': 'sufficient',
  '绕': 'bypass',
  '浮': 'float',
  '门控': 'gate',
  '释': 'release',
  '拆': 'split',
  '浮层顺序': 'float layer order',
  '低于': 'below',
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
  '几十毫': 'tens of ms',
  '立刻': 'immediately',
  '叉': 'cross',
  '钉': 'pin',
  '夹': 'clip',
  '哨兵': 'sentinel',
  '视': 'view',
  '毫': 'ms',
  '踩': 'step on',
  '坑': 'pit',
  '档': 'archive',
  '意义': 'meaning',
  '框': 'frame',
  '规划': 'plan',
  '非': 'non',
  '时按原样取': 'take as-is when',
  '派': 'dispatch',
  '幅': 'amplitude',
  '权': 'weight',
  '替': 'replace',
  '书': 'book',
  '快': 'fast',
  '积': 'accumulate',
  '编': 'compile',
  '汇总': 'summarize',
  '印': 'print',
  '覆': 'overwrite',
  '偏好': 'preference',
  '危险': 'danger',
  '护栏': 'guardrail',
  '装': 'install',
  '厂': 'factory',
  '防': 'prevent',
  '摊': 'spread',
  '已知可见但': 'known visible but',
  '未知': 'unknown',
  '旧': 'old',
  '的整块文本指纹': 'whole text fingerprint',
  '正文没有': 'body has no',
  '乐观': 'optimistic',
  '抑': 'suppress',
  '猜': 'guess',
  '较': 'compare',
  '滥': 'abuse',
  '抓': 'grab',
  '镜': 'mirror',
  '早': 'early',
  '至': 'to',
  '净': 'net',
  '缓存删除失败不影响删除承诺': 'cache delete failure does not affect delete promise',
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