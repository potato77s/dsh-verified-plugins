#!/usr/bin/env node
/**
 * Final cleanup pass 2 for remaining Chinese
 */

import { readFileSync, writeFileSync } from 'fs';

const TRANSLATIONS = {
  // readiness.js
  '帮': 'help',
  '措辞': 'wording',
  '巧': 'clever',
  '锚': 'anchor',
  '研': 'research',
  '碎': 'fragment',
  '意图': 'intent',
  '移': 'move',
  '部署': 'deploy',
  '网': 'net',
  '删': 'delete',
  '清理': 'cleanup',
  '上线': 'go live',
  '对外': 'external',
  '开源': 'open source',
  '撰写': 'write',
  '重构': 'refactor',
  '测试': 'test',
  '构建': 'build',
  '发布': 'release',
  '版本': 'version',
  '依赖': 'dependency',
  '配置': 'config',
  '环境': 'environment',
  '生产': 'production',
  '开发': 'development',
  '调试': 'debug',
  '部署': 'deploy',
  '监控': 'monitor',
  '日志': 'log',
  '错误': 'error',
  '警告': 'warning',
  '信息': 'info',
  '成功': 'success',
  '失败': 'failure',
  '重试': 'retry',
  '超时': 'timeout',
  '取消': 'cancel',
  '继续': 'continue',
  '暂停': 'pause',
  '停止': 'stop',
  '开始': 'start',
  '结束': 'end',
  '完成': 'complete',
  '进行': 'in progress',
  '等待': 'wait',
  '处理': 'process',
  '执行': 'execute',
  '运行': 'run',
  '加载': 'load',
  '保存': 'save',
  '读取': 'read',
  '写入': 'write',
  '删除': 'delete',
  '更新': 'update',
  '创建': 'create',
  '修改': 'modify',
  '查询': 'query',
  '搜索': 'search',
  '过滤': 'filter',
  '排序': 'sort',
  '分组': 'group',
  '聚合': 'aggregate',
  '统计': 'statistics',
  '分析': 'analysis',
  '报告': 'report',
  '导出': 'export',
  '导入': 'import',
  '备份': 'backup',
  '恢复': 'restore',
  '迁移': 'migrate',
  '同步': 'sync',
  '验证': 'verify',
  '检查': 'check',
  '校验': 'validate',
  '修复': 'fix',
  '优化': 'optimize',
  '性能': 'performance',
  '内存': 'memory',
  '磁盘': 'disk',
  '网络': 'network',
  '带宽': 'bandwidth',
  '延迟': 'latency',
  '吞吐': 'throughput',
  '并发': 'concurrency',
  '锁': 'lock',
  '死锁': 'deadlock',
  '竞争': 'race',
  '条件': 'condition',
  '变量': 'variable',
  '常量': 'constant',
  '参数': 'parameter',
  '返回': 'return',
  '异常': 'exception',
  '捕获': 'catch',
  '抛出': 'throw',
  '处理': 'handle',
  '忽略': 'ignore',
  '记录': 'record',
  '追踪': 'trace',
  '调试': 'debug',
  '断点': 'breakpoint',
  '堆栈': 'stack',
  '帧': 'frame',
  '函数': 'function',
  '方法': 'method',
  '类': 'class',
  '接口': 'interface',
  '实现': 'implementation',
  '继承': 'inherit',
  '多态': 'polymorphism',
  '封装': 'encapsulation',
  '抽象': 'abstract',
  '模块': 'module',
  '包': 'package',
  '依赖': 'dependency',
  '版本': 'version',
  '更新': 'update',
  '安装': 'install',
  '卸载': 'uninstall',
  '构建': 'build',
  '编译': 'compile',
  '链接': 'link',
  '打包': 'bundle',
  '压缩': 'compress',
  '混淆': 'obfuscate',
  '源码': 'source',
  '目标': 'target',
  '输出': 'output',
  '输入': 'input',
  '配置': 'config',
  '选项': 'option',
  '参数': 'param',
  '默认': 'default',
  '必填': 'required',
  '可选': 'optional',
  '布尔': 'boolean',
  '字符串': 'string',
  '数字': 'number',
  '数组': 'array',
  '对象': 'object',
  '函数': 'function',
  '类型': 'type',
  '泛型': 'generic',
  '约束': 'constraint',
  '接口': 'interface',
  '类型别名': 'type alias',
  '联合类型': 'union type',
  '交叉类型': 'intersection type',
  '条件类型': 'conditional type',
  '映射类型': 'mapped type',
  '模板字面量类型': 'template literal type',
  '推断': 'infer',
  '扩展': 'extends',
  '实现': 'implements',
  '声明': 'declare',
  '模块': 'module',
  '命名空间': 'namespace',
  '导出': 'export',
  '导入': 'import',
  '默认导出': 'default export',
  '命名导出': 'named export',
  '重导出': 're-export',
  '类型导出': 'type export',
  '值导出': 'value export',
  '副作用': 'side effect',
  '纯函数': 'pure function',
  '幂等': 'idempotent',
  '引用透明': 'referential transparency',
  '不可变': 'immutable',
  '可变': 'mutable',
  '状态': 'state',
  '状态管理': 'state management',
  '副作用管理': 'side effect management',
  '响应式': 'reactive',
  '信号': 'signal',
  '计算': 'computed',
  '效果': 'effect',
  '渲染': 'render',
  '组件': 'component',
  '属性': 'props',
  '状态': 'state',
  '上下文': 'context',
  '钩子': 'hook',
  '生命周期': 'lifecycle',
  '挂载': 'mount',
  '卸载': 'unmount',
  '更新': 'update',
  '重渲染': 're-render',
  '虚拟DOM': 'virtual DOM',
  '真实DOM': 'real DOM',
  'diff算法': 'diff algorithm',
  '协调': 'reconciliation',
  '批处理': 'batching',
  '调度': 'scheduling',
  '优先级': 'priority',
  '工作': 'work',
  '任务': 'task',
  '队列': 'queue',
  '微任务': 'microtask',
  '宏任务': 'macrotask',
  '事件循环': 'event loop',
  '异步': 'async',
  '同步': 'sync',
  'Promise': 'Promise',
  'async/await': 'async/await',
  '回调': 'callback',
  '生成器': 'generator',
  '迭代器': 'iterator',
  '异步迭代器': 'async iterator',
  '可观察对象': 'observable',
  '订阅': 'subscribe',
  '发布': 'publish',
  '操作符': 'operator',
  '管道': 'pipe',
  '合并': 'merge',
  '拼接': 'concat',
  '扁平化': 'flatten',
  '去重': 'distinct',
  '过滤': 'filter',
  '映射': 'map',
  '扫描': 'scan',
  '缓冲': 'buffer',
  '窗口': 'window',
  '节流': 'throttle',
  '防抖': 'debounce',
  '重试': 'retry',
  '超时': 'timeout',
  '取消': 'cancel',
  '完成': 'complete',
  '错误': 'error',
  '捕获错误': 'catch error',
  '最终': 'finally',
  '资源管理': 'resource management',
  '清理': 'cleanup',
  '释放': 'release',
  '获取': 'acquire',
  '销毁': 'destroy',
  '创建': 'create',
  '初始化': 'initialize',
  '销毁': 'destroy',
  '单例': 'singleton',
  '工厂': 'factory',
  '建造者': 'builder',
  '原型': 'prototype',
  '适配器': 'adapter',
  '装饰器': 'decorator',
  '代理': 'proxy',
  '外观': 'facade',
  '桥接': 'bridge',
  '组合': 'composite',
  '享元': 'flyweight',
  '策略': 'strategy',
  '模板方法': 'template method',
  '观察者': 'observer',
  '迭代器': 'iterator',
  '访问者': 'visitor',
  '中介者': 'mediator',
  '备忘录': 'memento',
  '解释器': 'interpreter',
  '命令': 'command',
  '职责链': 'chain of responsibility',
  '状态': 'state',
  '策略': 'strategy',
  '模板方法': 'template method',
  '观察者': 'observer',
  // recall.js
  '与多查询': 'with multi query',
  '合并同语义': 'merge same semantic',
  '取最高': 'take highest',
  // CHANGELOG.md
  '冒烟': 'smoke',
  '病': 'disease',
  '五': 'five',
  '楚': 'clear',
  '醒': 'awake',
  '扇': 'fan',
  '矩': 'square',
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
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\src\\recall.js',
  'Q:\\DEVIN\\verified-plugins\\dsh-project-memory\\CHANGELOG.md',
];

console.log(`Processing ${files.length} files...`);
let processed = 0;
for (const file of files) {
  if (processFile(file)) processed++;
}
console.log(`\nProcessed ${processed} files`);