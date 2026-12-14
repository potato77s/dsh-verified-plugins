#!/usr/bin/env node
/**
 * Use LLM to translate Chinese in source files
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

async function translateWithLLM(text) {
  const prompt = `Translate the following Chinese text to English. Keep code identifiers, variable names, and technical terms as-is. Only translate natural language comments and strings. Return ONLY the translated text, no explanations.

Text to translate:
${text}`;

  try {
    const response = await fetch('http://localhost:12304/api/mcp/freellm-api/ask_freellmapi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        model: 'auto',
        temperature: 0.1,
        max_tokens: 4000
      })
    });
    const data = await response.json();
    return data.answer || text;
  } catch (e) {
    console.error('LLM translation failed:', e.message);
    return text;
  }
}

function extractTranslatable(content) {
  const segments = [];
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Full-line comments
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**')) {
      const chinese = line.match(/[\u4e00-\u9fff]+/g);
      if (chinese) {
        segments.push({ line: i, type: 'comment', text: line });
      }
    } else {
      // String literals with Chinese
      const stringMatches = [...line.matchAll(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g)];
      for (const match of stringMatches) {
        segments.push({ line: i, type: 'string', text: match[2], fullMatch: match[0], quote: match[1] });
      }
      // Template literals
      const templateMatches = [...line.matchAll(/`([^`]*[\u4e00-\u9fff][^`]*)`/g)];
      for (const match of templateMatches) {
        segments.push({ line: i, type: 'template', text: match[1], fullMatch: match[0] });
      }
    }
  }
  return segments;
}

async function processFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  if (!/[\u4e00-\u9fff]/.test(content)) return false;
  
  const segments = extractTranslatable(content);
  if (segments.length === 0) return false;
  
  // Group segments by line for context
  const byLine = {};
  for (const seg of segments) {
    if (!byLine[seg.line]) byLine[seg.line] = [];
    byLine[seg.line].push(seg);
  }
  
  let newContent = content;
  const lines = content.split('\n');
  
  for (const [lineNum, segs] of Object.entries(byLine)) {
    const lineIdx = parseInt(lineNum);
    let line = lines[lineIdx];
    const trimmed = line.trim();
    
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**')) {
      // Translate full comment line
      const translated = await translateWithLLM(line);
      if (translated !== line) {
        lines[lineIdx] = translated;
      }
    } else {
      // Translate string literals in the line
      for (const seg of segs) {
        if (seg.type === 'string') {
          const translated = await translateWithLLM(seg.text);
          if (translated !== seg.text) {
            line = line.replace(seg.fullMatch, seg.quote + translated + seg.quote);
          }
        } else if (seg.type === 'template') {
          const translated = await translateWithLLM(seg.text);
          if (translated !== seg.text) {
            line = line.replace(seg.fullMatch, '`' + translated + '`');
          }
        }
      }
      lines[lineIdx] = line;
    }
    
    // Small delay to avoid rate limits
    await new Promise(r => setTimeout(r, 50));
  }
  
  newContent = lines.join('\n');
  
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
      if (['.js', '.ts', '.tsx'].includes(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

async function main() {
  const rootDir = 'Q:\\DEVIN\\verified-plugins\\dsh-project-memory';
  const targetDirs = ['src', 'skills', 'client', 'scripts'];
  
  let allFiles = [];
  for (const dir of targetDirs) {
    allFiles.push(...walkDir(join(rootDir, dir)));
  }
  
  console.log(`Processing ${allFiles.length} files with LLM...`);
  let processed = 0;
  
  for (const file of allFiles) {
    try {
      if (await processFile(file)) processed++;
    } catch (e) {
      console.error(`Error processing ${file}:`, e.message);
    }
  }
  
  console.log(`Processed ${processed} files`);
}

main().catch(console.error);