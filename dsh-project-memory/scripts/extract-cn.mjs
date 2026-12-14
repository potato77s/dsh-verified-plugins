#!/usr/bin/env node
/**
 * Extract unique Chinese strings from source files
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

function walk(dir) {
  let results = [];
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'test', 'dsh-project-memory-cn-report', 'dsh-project-memory-locale-report'].includes(entry.name)) {
        results.push(...walk(full));
      }
    } else {
      const ext = extname(entry.name).toLowerCase();
      if (['.js', '.ts', '.tsx'].includes(ext)) {
        results.push(full);
      }
    }
  }
  return results;
}

const files = walk('Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src');
const allCN = new Set();

for (const f of files) {
  const content = readFileSync(f, 'utf-8');
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**')) {
      // Extract Chinese from comments
      const matches = trimmed.match(/[\u4e00-\u9fff][^\n]*[\u4e00-\u9fff]/g);
      if (matches) matches.forEach(m => allCN.add(m.trim()));
    }
    // Also string literals
    const strMatches = line.match(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g);
    if (strMatches) strMatches.forEach(m => allCN.add(m));
  }
}

console.log('Unique Chinese strings in comments/strings:', allCN.size);
let i = 0;
for (const s of allCN) {
  if (i++ < 100) console.log(s);
}