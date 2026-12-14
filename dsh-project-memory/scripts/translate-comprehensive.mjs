#!/usr/bin/env node
/**
 * Comprehensive translation using LLM for remaining Chinese in source files
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

const TRANSLATIONS = {
  // Remaining common terms
  '负数': 'negative',
  '目录': 'directory',
  '项目根': 'project root',
  '上': 'up',
  '给': 'give',
  '路径': 'path',
  '用': 'use',
  '向量打分器': 'vector scorer',
  '惰性按': 'lazy by',
  '语义': 'semantic',
  '完全': 'fully',
  '含': 'contains',
  '末尾空': 'trailing empty',
  '为': 'for',
  '名': 'name',
  '本': 'this',
  '不用顶层': 'no top-level',
  '声明': 'declare',
  '客户端': 'client',
  '调用层': 'call layer',
  '所有': 'all',
  '只走这': 'only go this',
  '三件事必须集中在一处': 'three things must be centralized in one place',
  '类型声明': 'type declaration',
  '仅': 'only',
  '类型': 'type',
  '客户端样式由': 'client styles by',
  '在': 'in',
  '图标兼容层': 'icon compat layer',
  '命名': 'naming',
  '变过': 'changed',
  '尺寸写进名字': 'size written in name',
  '记忆': 'memory',
  '展示名': 'display name',
  '纯函数': 'pure function',
  '零': 'zero',
  '面板卡片': 'panel card',
  '记忆三作用域': 'memory three scopes',
  '草稿': 'draft',
  '通道': 'channel',
  '面板': 'panel',
  '取': 'take',
  '记忆': 'memory',
  '分页窗口': 'paging window',
  '决策边界由': 'decision boundary by',
  '钉住': 'pin',
  '软探测': 'soft probe',
  '顶层': 'top level',
  '是': 'is',
  '整半边静默消失': 'whole half silently disappears',
  '开关': 'switch',
  '快照': 'snapshot',
  '当前': 'current',
  '兼容层': 'compat layer',
  '快照结构被': 'snapshot structure',
  '改过': 'changed',
  '详情页上': 'detail page',
  '常用设置': 'common settings',
  '卡片': 'card',
  '座位是': 'seat is',
  '调用': 'call',
  '内': 'inner',
  '它': 'it',
  '作用就是': 'function is',
  '把面板': 'put panel',
  '自建': 'self-built',
  '器源': 'source',
  '三个': 'three',
  '入口合成一个': 'entries synthesized into one',
  '工作流': 'workflow',
  '仅管': 'only manage',
  '端': 'end',
  '向': 'toward',
  '流': 'flow',
  '结果': 'result',
  '骤拖拽交互逻辑': 'step drag interaction logic',
  '只': 'only',
  '不碰': 'dont touch',
  '骤拖拽重排': 'step drag reorder',
  '跨': 'cross',
  '页': 'page',
  '项目作用域': 'project scope',
  '判定': 'judge',
  '仅管本地': 'only local',
  '持久化到': 'persist to',
  '不跨': 'no cross',
  '每个': 'each',
  '渐进渲染窗口': 'progressive render window',
  '整份都在面板载荷': 'whole in panel payload',
  '骤': 'step',
  '含': 'contains',
  '旧版': 'old version',
  '节点': 'node',
  '渲染器': 'renderer',
  '型': 'type',
  '折叠迷你': 'fold mini',
  '卡': 'card',
  '纯渲染': 'pure render',
  '卡片局部': 'card local',
  '内编辑': 'internal edit',
  '浮动': 'float',
  '获取': 'get',
  '协调': 'coordinate',
  '器侧': 'side',
  '纯函数': 'pure function',
  '操作传入': 'operation passed',
  '器': 'device',
  '公共接线': 'public wiring',
  '三个定义': 'three definitions',
  '各自复制了': 'each copied',
  '和': 'and',
  '卡片': 'card',
  '不经': 'not via',
  '绑定当前': 'bind current',
  '到该': 'to that',
  '自动解归档': 'auto unarchive',
  '不经': 'not via',
  '直接展示本项目': 'directly show this project',
  '总览': 'overview',
  '非归档': 'non-archived',
  '归档计数': 'archive count',
  '一': 'one',
  '把': 'put',
  '前': 'front',
  '三': 'three',
  '收成一': 'harvest into one',
  '文档': 'document',
  '结构化词项': 'structured terms',
  '纯': 'pure',
  '确定性': 'deterministic',
  '期不调用任何': 'phase calls nothing',
  '文档分片': 'document shard',
  '目': 'item',
  '期不调用任何': 'phase calls nothing',
  '正则': 'regex',
  '增强': 'enhance',
  '上界': 'upper bound',
  '会对全部': 'will for all',
  '性入队': 'property enqueue',
  '幂等': 'idempotent',
  '种子': 'seed',
  '确保文档结构': 'ensure document structure',
  '存在': 'exists',
  '后台': 'background',
  '内账本': 'internal ledger',
  '只': 'only',
  '把静默': 'put silent',
  '报出来': 'report out',
  '一个': 'one',
  '唯一': 'unique',
  '实现': 'implement',
  '这段逻辑': 'this logic',
  '闸门': 'gate',
  '不是': 'not',
  '设置': 'setting',
  '要先整个物化': 'must first fully materialize',
  '对账': 'reconcile',
  '可': 'can',
  '性': 'property',
  '以': 'with',
  '为真相源': 'as truth source',
  '目': 'item',
  '对': 'pair',
  '余弦': 'cosine',
  '逐字级再记录': 'word-level record again',
  '提示': 'hint',
  '根推导': 'root derivation',
  '已收敛到': 'converged to',
  '唯一实现': 'unique implementation',
  '这': 'this',
  '重新': 're',
  '交叉引用': 'cross reference',
  '期解算': 'phase solve',
  '不再物化进': 'no longer materialize into',
  '旧实现': 'old implementation',
  '在每次': 'each time',
  '辅助': 'assist',
  '调用': 'call',
  '路由': 'route',
  '仅召回期': 'only recall phase',
  '扩展': 'extend',
  '辅助': 'assist',
  '调用': 'call',
  '仅召回期': 'only recall phase',
  '反思期': 'reflection phase',
  '按需': 'on demand',
  '平面': 'plane',
  '把': 'put',
  '这一': 'this',
  '在做什么': 'doing what',
  '从': 'from',
  '位置': 'position',
  '不到': 'not reach',
  '为什么必须': 'why must',
  '原生': 'native',
  '只有四个动词': 'only four verbs',
  '纯加法': 'pure addition',
  '全': 'full',
  '项目技术': 'project tech',
  '画像': 'profile',
  '用途': 'usage',
  '取交集为空则跳过': 'intersection empty then skip',
  '就绪引擎': 'readiness engine',
  '侧': 'side',
  '回答': 'answer',
  '有什么相关': 'what relevant',
  '统一召回核心': 'unified recall core',
  '每层一个': 'one per layer',
  '到同一': 'to same',
  '反思管线': 'reflection pipeline',
  '关': 'close',
  '切走旧': 'switch away old',
  '预留空闲': 'reserve idle',
  '时': 'time',
  '把': 'put',
  '调用': 'call',
  '进': 'into',
  '实体': 'entity',
  '团队': 'team',
  '本地记忆': 'local memory',
  '唯一': 'unique',
  '为什么需要这一层': 'why need this layer',
  '级记忆': 'level memory',
  '通用文本相似度': 'general text similarity',
  '双向': 'bidirectional',
  '归一化': 'normalize',
  '去重': 'dedup',
  '强化共用': 'reinforce shared',
  '怎么用': 'how to use',
  '作为': 'as',
  '暴露': 'expose',
  '而不是文档': 'not documentation',
  '增强结果': 'enhanced result',
  '起废弃并自愈': 'deprecate and self-heal',
  '空团队锚点': 'empty team anchor',
  '回收期': 'recycle period',
  '一': 'one',
  '声明': 'declare',
  '支持': 'support',
  '多': 'multiple',
  '入口': 'entry',
  '项目上下文': 'project context',
  '根': 'root',
  '记忆目录': 'memory directory',
  '必须在建目录之前': 'must before create directory',
  '回报用': 'report to user',
  '标题': 'title',
  '标题已在': 'title already in',
  '截断': 'truncate',
  '相对路径按': 'relative path by',
  '当前工作目录': 'current working directory',
  '直接用会落到': 'direct use falls to',
  '可能是': 'maybe',
  '先只做': 'first only do',
  '每批': 'per batch',
  '数': 'number',
  '旧实现把整棵树': 'old impl puts whole tree',
  '到最后': 'to end',
  '旧字段': 'old field',
  '历史': 'history',
  '旧调用仍可能带它们': 'old calls may still bring them',
  '保留形状但不占描述预算': 'keep shape but not description budget',
  '纯文本': 'plain text',
  '结果': 'result',
  '所有': 'all',
  '共用': 'shared',
  '本根未命中记忆层时': 'this root misses memory layer',
  '这': 'this',
  '有哪几个独立子': 'how many independent subs',
  '告诉': 'tell',
  '同一': 'same',
  '约束': 'constraint',
  '只收项目内相对路径': 'only collect project internal relative paths',
  '项目外': 'outside project',
  '逃出根': 'escape root',
  '读路径也要验根存在': 'read path also verify root exists',
  '向量层': 'vector layer',
  '时会落盘': 'will write disk',
  '于是': 'thus',
  '归档': 'archive',
  '团队': 'team',
  '板': 'board',
  '进度': 'progress',
  '根不写进': 'root not written into',
  '每轮会': 'each round will',
  '把它重新造出来': 'recreate it',
  '是': 'is',
  '时同样要拦': 'also block',
  '类型定义': 'type definition',
  '端一律': 'end all',
  '仅供编辑器': 'only for editor',
  '阅读共享心智': 'read shared mental model',
  '唯一入口': 'unique entry',
  '标了': 'marked',
  '字段由': 'field by',
  '成': 'become',
  '设置页': 'settings page',
  '路径': 'path',
  '必须是': 'must be',
  '射': 'emit',
  '为什么': 'why',
  '退出': 'exit',
  '前': 'before',
  '最后一道写盘兜底': 'last write disk fallback',
  '为什么需要': 'why need',
  '保存': 'save',
  '上杀毒': 'antivirus on',
  '会瞬时占用': 'instantly occupies',
  '码': 'code',
  '只有这些': 'only these',
  '得原样': 'get as-is',
  '短哈希': 'short hash',
  '位十六进制': 'bit hex',
  '项目标识': 'project id',
  '够用': 'enough',
  '也不把完整摘要塞进': 'not even put full digest into',
  '正文字段归属': 'body field ownership',
  '就地': 'in place',
  '面板': 'panel',
  '记忆': 'memory',
  '共用': 'shared',
  '跨': 'cross',
  '按': 'by',
  '同一份': 'same',
  '内嵌': 'embedded',
  '本': 'this',
  '者判据': 'criteria',
  '放在': 'place in',
  '对账': 'reconcile',
  '引擎': 'engine',
  '正文': 'body',
  '目标路径': 'target path',
  '这个': 'this',
  '没有': 'none',
  '路径只出现在补丁正文': 'path only appears in patch body',
  '路径': 'path',
  '抽取': 'extract',
  '零': 'zero',
  '落盘': 'write disk',
  '可': 'can',
  '静默': 'silent',
  '拿不到跨': 'cant get cross',
  '当前工作目录': 'current working directory',
  '唯一取': 'only take',
  '口': 'port',
  '为什么需要它': 'why need it',
  '引入了': 'introduced',
  '骤': 'step',
  '展示': 'display',
  '零': 'zero',
  '息': 'info',
  '纯文本块': 'plain text block',
  '多个': 'multiple',
  '块按换': 'blocks by line',
  '拼接': 'concat',
  '判定': 'judge',
  '时间': 'time',
  '形状': 'shape',
  '排序': 'sort',
  '比较在各层共用同一套语义': 'comparison shared same semantics across layers',
  '经验': 'experience',
  '洞察层': 'insight layer',
  '向量': 'vector',
  '持久化': 'persist',
  '逐': 'per',
  '把': 'put',
  '当前': 'current',
  '落到轮询器上': 'falls on poller',
  '只有': 'only',
  '其中三个也能在': 'three of which also can in',
  '项目记忆': 'project memory',
  '详情页': 'detail page',
  '可视化修改': 'visualize changes',
  '收起': 'collapse',
  '仓': 'repo',
  '虚拟': 'virtual',
  '用相对路径': 'use relative path',
  '避免': 'avoid',
  '已': 'already',
  '同样': 'same',
  '被': 'by',
  '成': 'become',
  '去刷': 'go refresh',
  '简体中文': 'Simplified Chinese',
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