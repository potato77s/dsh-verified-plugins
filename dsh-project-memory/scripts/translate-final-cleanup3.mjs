#!/usr/bin/env node
/**
 * Final cleanup pass 3 for remaining Chinese
 */

import { readFileSync, writeFileSync } from 'fs';

const TRANSLATIONS = {
  // readiness.js
  '溯': 'trace back',
  '泛': 'wildcard',
  '已是新': 'already new',
  '已是新 schema': 'already new schema',
  // CHANGELOG.md - remaining common chars
  '贫': 'poor',
  '年': 'year',
  '债': 'debt',
  '益': 'benefit',
  '买': 'buy',
  '逼': 'force',
  '瘦': 'thin',
  '粗': 'coarse',
  '冒烟': 'smoke',
  '病': 'disease',
  '五': 'five',
  '楚': 'clear',
  '醒': 'awake',
  '扇': 'fan',
  '矩': 'square',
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
  '帮': 'help',
  '措辞': 'wording',
  '巧': 'clever',
  '锚': 'anchor',
  '研': 'research',
  '碎': 'fragment',
  '与多查询': 'with multi query',
  '合并同语义': 'merge same semantic',
  '取最高': 'take highest',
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
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\readiness.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\CHANGELOG.md',
];

console.log(`Processing ${files.length} files...`);
let processed = 0;
for (const file of files) {
  if (processFile(file)) processed++;
}
console.log(`\nProcessed ${processed} files`);