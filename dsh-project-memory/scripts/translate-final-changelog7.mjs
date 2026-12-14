#!/usr/bin/env node
/**
 * Final pass for CHANGELOG.md - remaining Chinese
 */

import { readFileSync, writeFileSync } from 'fs';

const TRANSLATIONS = {
  // CHANGELOG.md remaining
  '市': 'market',
  '杜': 'block',
  '他': 'he',
  '钳': 'clamp',
  '承': 'bear',
  '获': 'get',
  '鲜': 'fresh',
  '储': 'store',
  '沉淀': 'precipitate',
  '丰富': 'enrich',
  '介绍': 'introduce',
  '务': 'task',
  '健壮': 'robust',
  '况': 'condition',
  '掩': 'mask',
  '暗': 'dark',
  '嘛': 'ma',
  '玻璃': 'glass',
  '野': 'wild',
  '材': 'material',
  '何': 'what',
  '颜色': 'color',
  '裂': 'split',
  '穿': 'pass through',
  '矮': 'short',
  '军': 'army',
  '隙': 'gap',
  '训练': 'training',
  '黑盒': 'black box',
  '藏': 'hide',
  '声': 'sound',
  '凑': 'piece together',
  '普': 'general',
  '笼': 'cage',
  '觉': 'realize',
  '兄弟': 'brother',
  '订': 'fix',
  '职责': 'responsibility',
  '晋': 'promote',
  '灯': 'light',
  '淹': 'drown',
  '惯': 'habit',
  '运气': 'luck',
  '辨': 'distinguish',
  '抱怨': 'complaint',
  '梯': 'ladder',
  '贵': 'expensive',
  '携': 'carry',
  '冗': 'redundant',
  '盲': 'blind',
  '阀': 'valve',
  '牌': 'brand',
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
  '贫': 'poor',
  '年': 'year',
  '债': 'debt',
  '益': 'benefit',
  '买': 'buy',
  '逼': 'force',
  '瘦': 'thin',
  '粗': 'coarse',
  '溯': 'trace back',
  '泛': 'wildcard',
  '已是新': 'already new',
  '已是新 schema': 'already new schema',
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
  
  // Apply translation to entire content for markdown
  newContent = translateText(newContent);
  
  if (newContent !== content) {
    writeFileSync(filePath, newContent, 'utf-8');
    console.log(`  SAVED`);
    return true;
  }
  console.log(`  No changes made`);
  return false;
}

const files = [
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\CHANGELOG.md',
];

console.log(`Processing ${files.length} files...`);
let processed = 0;
for (const file of files) {
  if (processFile(file)) processed++;
}
console.log(`\nProcessed ${processed} files`);