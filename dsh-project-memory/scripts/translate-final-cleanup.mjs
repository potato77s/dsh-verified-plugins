#!/usr/bin/env node
/**
 * Final cleanup pass for remaining Chinese
 */

import { readFileSync, writeFileSync } from 'fs';

const TRANSLATIONS = {
  // MemoryView.tsx
  '绝不静默停住': 'never stop silently',
  // insight-store.js
  '字': 'char',
  // readiness.js
  '开源': 'open source',
  '对外': 'external',
  '上线': 'go live',
  '删': 'delete',
  '清理': 'cleanup',
  '移': 'move',
  '部署': 'deploy',
  '网': 'net',
  // recall.js
  '约定': 'convention',
  '清单': 'checklist',
  '检查表': 'checklist',
  '汇': 'aggregate',
  '药': 'medicine',
  '露': 'dew',
  '向量层异常': 'vector layer exception',
  '影响召回': 'affect recall',
  // setup/taskbridge.js
  '人类消息戳记失败不影响主流程': 'human message stamping failure does not affect main flow',
  '铸': 'cast',
  '模型': 'model',
  '最近一次自维护时刻': 'last self-maintenance time',
  '补': 'patch',
  '没解析出文件头时': 'when file header not parsed',
  '变体': 'variant',
  '仍是写': 'still write',
  // util/ru.js
  '才删这个': 'only delete this',
  '后面是': 'after is',
  '时再': 'when again',
  '一个': 'one',
  // vector-index.js
  '任何异常都降级': 'any exception degrades',
  '纯词法': 'pure lexical',
  '绝不因为可选': 'never because optional',
  '向量层让召回失败': 'vector layer makes recall fail',
  '般': 'general',
  '陈': 'old',
  // CHANGELOG.md - remaining common chars
  '谎': 'lie',
  '禁': 'ban',
  '情': 'feeling',
  '红': 'red',
  '质': 'quality',
  '善': 'good',
  '棘': 'thorny',
  '趟': 'trip',
  '尖': 'sharp',
  '泰': 'thai',
  '议': 'discuss',
  '感觉': 'feeling',
  '突': 'breakthrough',
  '扔': 'throw',
  '疏': 'sparse',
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
  
  console.log(`Processing: ${filePath}`);
  let newContent = content;
  
  // 1. JSX comments {/* ... */} - handle multi-line
  newContent = newContent.replace(/\{\/\*([\s\S]*?)\*\/\}/g, (match, inner) => {
    const translated = translateText(inner);
    return '{/*' + translated + '*/}';
  });
  
  // 2. // single-line comments
  newContent = newContent.replace(/^(\s*\/\/.*?)$/gm, (match) => {
    return translateText(match);
  });
  
  // 3. /* ... */ block comments
  newContent = newContent.replace(/\/\*([\s\S]*?)\*\//g, (match, inner) => {
    const translated = translateText(inner);
    return '/*' + translated + '*/';
  });
  
  // 4. String literals with Chinese
  newContent = newContent.replace(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g, (match, q1, inner, q2) => {
    return q1 + translateText(inner) + q2;
  });
  
  // 5. Template literals
  newContent = newContent.replace(/`([^`]*[\u4e00-\u9fff][^`]*)`/g, (match, inner) => {
    return '`' + translateText(inner) + '`';
  });
  
  // 6. JSX text content >中文<
  newContent = newContent.replace(/(>)[^<]*[\u4e00-\u9fff][^<]*(<)/g, (match, gt, lt) => {
    const inner = match.slice(1, -1);
    return gt + translateText(inner) + lt;
  });
  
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
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\insight-store.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\readiness.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\recall.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\setup\\taskbridge.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\util\\ru.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\vector-index.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\CHANGELOG.md',
];

console.log(`Processing ${files.length} files...`);
let processed = 0;
for (const file of files) {
  if (processFile(file)) processed++;
}
console.log(`\nProcessed ${processed} files`);