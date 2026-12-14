#!/usr/bin/env node
/**
 * Purge Chinese from shipped source files.
 * Uses targeted translation for string literals and comments.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { extname, join } from 'path';

// Comprehensive translation map for common Chinese strings in this codebase
const TRANSLATIONS = {
  // Common log/error messages
  '静默注入引擎': 'Silent injection engine',
  '安全约定': 'Safety convention',
  '唯一接线点': 'Only wiring point',
  '任何异常都交回合法决策': 'Any exception returns a valid decision',
  '绝不返回 undefined': 'Never returns undefined',
  '宿主直接读': 'Host directly reads',
  '注入文本带': 'Injection text carries',
  '前缀': 'prefix',
  '作为一条 plugin source 的 user 消息追加': 'appended as a user message from a plugin source',
  '按会话指纹去重': 'deduplicated by session fingerprint',
  '注入块抬头里的插件名': 'Plugin name in injection block header',
  '消息的': "message's",
  '只有宿主看得到': 'only the host can see',
  '请求序列化只取': 'request serialization only takes',
  '抬头是模型与 GUI 用户唯一能看见生产者的地方': 'Header is the only place the model and GUI user can see the producer',
  '抬头不是行为契约': 'Header is not a behavioral contract',
  '客户端不解析它': 'Client does not parse it',
  '判据也不读它': 'Criteria do not read it either',
  '本插件在': 'This plugin declares on',
  '声明的生产者 kind': 'declared producer kind',
  '会话格式 v4 没有': 'Session format v4 has no',
  '兜底 kind': 'fallback kind',
  '宿主会直接拒绝': 'Host will directly reject',
  '且拒绝发生在编码落盘那一刻': 'and rejection occurs at the moment of encoding to disk',
  '整轮运行失败': 'entire round fails',
  '值取': 'Value takes',
  '这正是宿主 v3→v4 迁移改写本插件历史消息的结果': 'This is exactly the result of host v3→v4 migration rewriting this plugin historical messages',
  '新写与迁移后是同一个生产者身份': 'New writes and post-migration share the same producer identity',
  '自激闸门': 'Self-trigger gate',
  '不必按新旧分叉': 'no need to branch by old/new',
  '注入正文的最小可用长度': 'Minimum usable length of injection body',
  '预算塞不下就宁可不注入': 'If budget won\'t fit, prefer not to inject',
  '记 dropped': 'record dropped',
  'stub 只消耗 token 不传递信息': 'Stub only consumes tokens without conveying information',
  '注入引擎配置': 'Injection engine config',
  'insight 默认之上叠加': 'Layered on top of insight defaults',
  '提示通道的相对阈值': 'Hint channel relative threshold',
  '层内最高分比例': 'Ratio of highest score within layer',
  '尺度无关': 'Scale-invariant',
  '旧 overlap 判据对长消息必然趋零': 'Old overlap criterion inevitably trends to zero for long messages',
  '实测': 'Measured',
  '兼容闸门': 'Compatibility gate',
  '显式配置 relevanceMin 时仍走旧的绝对 overlap 判据': 'When relevanceMin is explicitly configured, still uses old absolute overlap criterion',
  '不配置则为 null': 'If not configured, null',
  '走相对阈值': 'uses relative threshold',
  '常驻任务卡最多显示几个': 'Resident task card shows at most how many',
  '编辑中': 'Editing',
  '文件': 'Files',
  '纯写权重': 'Pure write weight',
  '最近写优先': 'Most recent write first',
  '常驻任务卡总开关': 'Resident task card master switch',
  'entryOn:false = 只做条目注入，不回声任务卡': 'entryOn:false = only entry injection, no task card echo',
  '模型自己写/维护任务清单后': 'After model writes/maintains todo list',
  '尚无新人类消息时': 'When no new human message yet',
  '不把任务卡再回声给模型': 'Don\'t echo task card to model again',
  '省 token': 'Save tokens',
  '预算审计日志级别': 'Budget audit log level',
  '默认 off': 'Default off',
  '预算挤掉低优先级条目是正常降级、不是故障': 'Budget squeezing out low-priority entries is normal degradation, not a failure',
  '而终端是用户可见面': 'And terminal is user-visible surface',
  '默认打印会让一次启动刷出多行': 'Default printing would flood multiple lines on one startup',
  'off / once / all 三档': 'Three tiers: off / once / all',
  '同一条 insight 在本会话重复注入的冷却': 'Cooldown for repeated injection of same insight in this session',
  'pre-step 步数': 'Pre-step steps',
  '默认': 'Default',
  '内容没变就不再注入': 'If content unchanged, don\'t reinject',
  '宿主不压缩历史': 'Host doesn\'t compress history',
  '历史可能被外部裁剪的场景': 'Scenarios where history may be externally trimmed',
  'legacy': 'Legacy',
  'trigger.scope': 'trigger.scope',
  '默认': 'Default',
  'ignore': 'Ignore',
  '保留历史数据、不静默改用户数据': 'Retain historical data, don\'t silently change user data',
  '作者手写的值': 'Author\'s handwritten values',
  '落不进自动派生的画像 tag 空间': 'Don\'t fall into auto-derived profile tag space',
  '当收窄条件等于判死条目': 'When narrowing condition equals death sentence for entry',
  '显式配': 'Explicitly configure',
  '才恢复旧语义': 'to restore old semantics',
  '条目通道的步间隔': 'Entry channel step interval',
  '两次条目注入至少隔这么多步': 'At least this many steps between two entry injections',
  '常驻任务卡不受限': 'Resident task card unlimited',
  '它是状态快照': 'It\'s a state snapshot',
  '每会话条目注入上限': 'Per-session entry injection limit',
  '条数 / 字符': 'Count / Characters',
  '这是保险丝，不是节流阀': 'This is a fuse, not a throttle valve',
  '节流由 maxTokens 与 gateCooldownSteps 负责': 'Throttling handled by maxTokens and gateCooldownSteps',
  '这两个数只兜住病态 runaway': 'These two numbers only guard against pathological runaway',
  '旧默认': 'Old default',
  '个会话打满后永久静默': 'Sessions hit limit then go permanently silent',
  '最长会话用': 'Longest session used',
  '故取': 'So we set',
  '提示通道的绝对覆盖底线': 'Hint channel absolute coverage floor',
  'IDF 加权覆盖率': 'IDF-weighted coverage',
  '只有归一在': 'Only when normalized to',
  '有真零点才谈得上下限': 'Has true zero point can we speak of floor',
  '的实测反例': 'Measured counterexample',
  '真实 store': 'Real store',
  '同源洞察': 'Same-source insights',
  '对照场景以': 'Test scenario at',
  '注入': 'Injected',
  '无关条目': 'Irrelevant entries',
  '同源语料共享词多': 'Same-source corpus shares many words',
  'IDF 分辨力被拉平': 'IDF discriminative power flattened',
  '落在实测空隙里': 'Falls in measured gap',
  '假阳性': 'False positives',
  '下一个真命中': 'Next true hit',
  '合成标注集在': 'Synthetic annotated set at',
  'precision/recall 仍是': 'Precision/recall still',
  '可选向量层': 'Optional vector layer',
  '需 leanvec': 'Requires leanvec',
  '没装就退化成纯词法': 'If not installed, degrades to pure lexical',
  '配了目录/环境变量/可选依赖才构造 rerank': 'Only constructs rerank when directory/env var/optional dep configured',
  '写入侧近重复检测的独立开关': 'Write-side near-duplicate detection independent switch',
  '默认开': 'Default on',
  '不跟随 vectorAlpha': 'Doesn\'t follow vectorAlpha',
  '后者是排序权重': 'Latter is ranking weight',
  '设 0 只该关重排': 'Setting 0 should only disable reranking',
  '不该连带停掉': 'Shouldn\'t also stop',
  '自动覆盖': 'Auto-merge',
  '近邻提示': 'Near-neighbor hint',
  '两个实验性旋钮': 'Two experimental knobs',
  '没有可发布的默认值': 'No publishable default values',
  '见 scoreHints 的注释': 'See scoreHints comments',
  '所以不设就不启用': 'So unset means disabled',
  'insight 存储与策略': 'Insight storage and policy',
  '单一 insight 实体': 'Single insight entity',
  'scope 分层': 'Scope layered',
  '去重靠双向 token overlap': 'Deduplication via bidirectional token overlap',
  '合并': 'Merge',
  'reinforceBand 起只强化': 'reinforceBand only reinforces',
  '不改正文': 'Doesn\'t modify body',
  '提升 = 字段变更': 'Promote = field change',
  '不跨文件复制': 'No cross-file copy',
  '归档 = 软删': 'Archive = soft delete',
  'archived:true，不进召回/注入': 'archived:true, excluded from recall/injection',
  '物理删除只在容量溢出': 'Physical delete only on capacity overflow',
  '写盘前过滤密钥/token/私钥形态': 'Pre-write filter for key/token/private-key patterns',
  '命中即拒绝写入': 'Hit means reject write',
  '检测疑似密钥/token/私钥形态内容': 'Detect suspected key/token/private-key pattern content',
  '命中返回第一个命中字段名': 'Hit returns first matching field name',
  '否则 null': 'Otherwise null',
  '合并配置': 'Merge config',
  'config.insight 之上补默认': 'Fill defaults on top of config.insight',
  '向量带': 'Vector band',
  '需 leanvec；没装就退化成纯词法带': 'Requires leanvec; degrades to pure lexical band if not installed',
  '阈值由真实 store 标定': 'Thresholds calibrated by real store',
  '真实条目零噪声': 'Real entries zero noise',
  '改写后': 'After rewrite',
  '落进来': 'Fall in',
  '起误伤': 'Start causing collateral damage',
  '关闭': 'Disable',
  '自动覆盖还要求': 'Auto-merge also requires',
  '第一名明显领先第二名': 'First place clearly leads second',
  '否则同话题撞两条时不知道该覆盖谁': 'Otherwise when two entries collide on same topic, don\'t know which to merge',
  'forget 关键词删除的上限': 'forget keyword deletion limit',
  '超了不删、只列候选': 'Exceeds limit: don\'t delete, just list candidates',
  '真删且无撤销': 'Real delete and no undo',
  '一次': 'Once',
  '扫掉十几条精选记忆不可接受': 'Wiping dozens of curated memories unacceptable',
  '由工具/测试传入的 raw 构造规范 insight': 'Construct canonical insight from raw input from tools/tests',
  'scope/source/timestamps 由调用方定': 'scope/source/timestamps defined by caller',
  '标题推导必须覆盖': 'Title derivation must cover',
  'save_lesson': 'save_lesson',
  '三种最小输入': 'Three minimal inputs',
  'title / pattern / choice': 'title / pattern / choice',
  '否则只给 choice 的': 'Otherwise only given choice',
  '显式关闭要把已解析的模块放掉': 'Explicit close must release already resolved module',
  '否则 enqueueEnhance 的': 'Otherwise enqueueEnhance\'s',
  '仍会放行': 'Would still pass through',
  '配置上关了、增强器照跑': 'Config says off but enhancer still runs',
  '配置指定路径': 'Config-specified path',
  '从用户项目 cwd 向上查找': 'Search upward from user project cwd',
  '全局': 'Global',
  '从插件自身位置解析': 'Resolve from plugin\'s own location',
  '优先级': 'Priority',
  '不受支持': 'Not supported',
  '回退到': 'Fallback to',
  '请使用': 'Please use',
  '获得增强类型': 'For enhanced types',
  'tsPath 无效': 'tsPath invalid',
  '无效': 'Invalid',
  '插件': 'Plugin',
  '宿主': 'Host',
  '配置': 'Config',
  '启用': 'Enable',
  '禁用': 'Disable',
  '缓存': 'Cache',
  '索引': 'Index',
  '扫描': 'Scan',
  '监听': 'Watch',
  '同步': 'Sync',
  '异步': 'Async',
  '回调': 'Callback',
  '事件': 'Event',
  '服务': 'Service',
  '依赖': 'Dependency',
  '可选': 'Optional',
  '必需': 'Required',
  '错误': 'Error',
  '警告': 'Warning',
  '信息': 'Info',
  '调试': 'Debug',
  '测试': 'Test',
  '生产': 'Production',
  '开发': 'Development',
  '环境': 'Environment',
  '变量': 'Variable',
  '参数': 'Parameter',
  '返回': 'Return',
  '抛出': 'Throw',
  '捕获': 'Catch',
  '处理': 'Handle',
  '解析': 'Parse',
  '序列化': 'Serialize',
  '反序列化': 'Deserialize',
  '编码': 'Encode',
  '解码': 'Decode',
  '压缩': 'Compress',
  '解压': 'Decompress',
  '加密': 'Encrypt',
  '解密': 'Decrypt',
  '验证': 'Verify',
  '校验': 'Validate',
  '检查': 'Check',
  '过滤': 'Filter',
  '映射': 'Map',
  '转换': 'Transform',
  '合并': 'Merge',
  '分割': 'Split',
  '连接': 'Join',
  '查找': 'Find',
  '搜索': 'Search',
  '匹配': 'Match',
  '替换': 'Replace',
  '删除': 'Delete',
  '创建': 'Create',
  '更新': 'Update',
  '读取': 'Read',
  '写入': 'Write',
  '打开': 'Open',
  '关闭': 'Close',
  '连接': 'Connect',
  '断开': 'Disconnect',
  '发送': 'Send',
  '接收': 'Receive',
  '请求': 'Request',
  '响应': 'Response',
  '超时': 'Timeout',
  '重试': 'Retry',
  '失败': 'Fail',
  '成功': 'Success',
  '完成': 'Complete',
  '进行中': 'In Progress',
  '待办': 'Pending',
  '取消': 'Cancel',
  '暂停': 'Pause',
  '恢复': 'Resume',
  '开始': 'Start',
  '结束': 'End',
  '初始化': 'Initialize',
  '销毁': 'Destroy',
  '加载': 'Load',
  '卸载': 'Unload',
  '挂载': 'Mount',
  '注册': 'Register',
  '注销': 'Unregister',
  '订阅': 'Subscribe',
  '取消订阅': 'Unsubscribe',
  '发布': 'Publish',
  '广播': 'Broadcast',
  '通知': 'Notify',
  '触发': 'Trigger',
  '执行': 'Execute',
  '运行': 'Run',
  '停止': 'Stop',
  '重启': 'Restart',
  '重载': 'Reload',
  '刷新': 'Refresh',
  '备份': 'Backup',
  '恢复': 'Restore',
  '导入': 'Import',
  '导出': 'Export',
  '上传': 'Upload',
  '下载': 'Download',
  '安装': 'Install',
  '更新': 'Upgrade',
  '降级': 'Downgrade',
  '迁移': 'Migrate',
  '回滚': 'Rollback',
  '提交': 'Commit',
  '推送': 'Push',
  '拉取': 'Pull',
  '分支': 'Branch',
  '标签': 'Tag',
  '版本': 'Version',
  '构建': 'Build',
  '部署': 'Deploy',
  '覆盖率': 'Coverage',
  '性能': 'Performance',
  '优化': 'Optimize',
  '重构': 'Refactor',
  '清理': 'Cleanup',
  '修复': 'Fix',
  '漏洞': 'Vulnerability',
  '安全': 'Security',
  '权限': 'Permission',
  '认证': 'Authenticate',
  '授权': 'Authorize',
  '签名': 'Sign',
  '验签': 'Verify Signature',
  '证书': 'Certificate',
  '密钥': 'Key',
  '令牌': 'Token',
  '会话': 'Session',
  '用户': 'User',
  '角色': 'Role',
  '组': 'Group',
  '策略': 'Policy',
  '规则': 'Rule',
  '条件': 'Condition',
  '动作': 'Action',
  '状态': 'State',
  '数据': 'Data',
  '模型': 'Model',
  '视图': 'View',
  '控制器': 'Controller',
  '组件': 'Component',
  '模块': 'Module',
  '包': 'Package',
  '库': 'Library',
  '框架': 'Framework',
  '工具': 'Tool',
  '命令': 'Command',
  '脚本': 'Script',
  '任务': 'Task',
  '作业': 'Job',
  '进程': 'Process',
  '线程': 'Thread',
  '队列': 'Queue',
  '栈': 'Stack',
  '堆': 'Heap',
  '内存': 'Memory',
  '磁盘': 'Disk',
  '网络': 'Network',
  '数据库': 'Database',
  '表': 'Table',
  '行': 'Row',
  '列': 'Column',
  '键': 'Key',
  '值': 'Value',
};

function translateText(text) {
  let result = text;
  const sorted = Object.entries(TRANSLATIONS).sort((a, b) => b[0].length - a[0].length);
  for (const [cn, en] of sorted) {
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
    // Process line by line, translate comments and string literals
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      // Translate full-line comments
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**')) {
        lines[i] = translateText(line);
      } else {
        // Translate string literals containing Chinese
        lines[i] = line.replace(/(["'`])([^"'`]*[\u4e00-\u9fff][^"'`]*)(["'`])/g, (match, q1, inner, q2) => {
          return q1 + translateText(inner) + q2;
        });
        // Also translate template literal parts
        lines[i] = lines[i].replace(/`([^`]*[\u4e00-\u9fff][^`]*)`/g, (match, inner) => {
          return '`' + translateText(inner) + '`';
        });
      }
    }
    newContent = lines.join('\n');
  } else if (['.json', '.md', '.yml', '.yaml'].includes(ext)) {
    newContent = translateText(content);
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

// Main
const rootDir = 'Q:\\DEVIN\\verified-plugins\\dsh-project-memory';
const targetDirs = ['src', 'skills', 'client', 'scripts'];
const rootFiles = ['cordis.patch.yml', 'tsdown.config.ts', 'CHANGELOG.md', 'README.md'];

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