# 英语语法结构化高亮器

实时英语语法分析与可视化工具。输入或粘贴任意英文句子，即可获得按语法成分颜色高亮、AI 辅助纠错，以及类代码风格的语法结构树视图。

---

## 功能介绍

### 实时语法成分高亮

输入文字的同时，每种语法成分以独立颜色叠加显示在原文上：

| 成分 | 说明 |
|---|---|
| 🔵 主语 | 执行动作的名词短语 |
| 🔴 谓语 | 动词及其助动词 |
| 🟢 宾语 | 动作的直接或间接承受者 |
| 🟣 补语 | 系动词后的主语/宾语补足语 |
| 🟠 定语 | 修饰名词的形容词、关系从句、分词短语 |
| 🟦 状语 | 表达时间、地点、方式、原因、目的的修饰成分 |
| ⚫ 连词 | 并列连词与从属连词 |
| ⚪ 插入语 | 补充说明性的插入成分 |
| 🟤 不定式短语 | `to + 动词` 构成的短语 |
| 🩵 分词短语 | 现在分词或过去分词修饰短语 |

悬停在任意高亮词组上，可在浮动 tooltip 中查看其语法角色和简要说明。

---

### 类代码语法结构树（AI 驱动）

由 DeepSeek AI 驱动，语法结构面板以**受编程语言启发的符号化记法**，将句子的语法层级结构可视化呈现：

| 符号 | 含义 | 灵感来源 |
|---|---|---|
| `()` | 主语容器 — 名词短语作为函数名，子成分作为函数体 | JS 函数调用 |
| `[]` | 助动词/情态动词装饰器，附着在主动词前 | Python 装饰器 |
| `#` | 前置从句声明（条件、让步、时间、分词等） | C 预处理指令 |
| `,` | 句级逻辑修饰语（regardless of、although、by…） | 函数参数分隔符 |
| `@` | 全句评注副词（frankly、surprisingly…） | Java/Python 注解 |
| `=` | 同位语 / 别名 / 双宾语中的直接宾语 | 赋值运算符 |
| `→` | 目的或结果从句，替代 "so that" | 箭头函数 / 管道 |
| `<>` | 固定搭配配对（not only…but also、neither…nor） | HTML/XML 标签 |
| `.` | 双宾语动词的 OOP 方法调用形式 | 面向对象方法调用 |
| `{}` | 名词短语级并列枚举集合 | 集合 / 对象字面量 |
| `~` | 近似例举，替代 "such as / including" | 正则近似匹配 |
| `\|` | 互斥选择，替代 either/or 二选一 | 位运算 OR / 管道 |

**示例句：** *"Frankly, the committee decided to either approve or defer the project."*

```
@Frankly
the committee ()
    [decided]
        approve | defer
            the project
```

结构树**严格遵循原句语序**，所有词均来自原句，不添加任何抽象的元语言标签。

---

### 语法纠错

两套独立纠错引擎并行运行：

- **LanguageTool** — 免费公共 API，无需 Key 即可使用。检测语法、拼写、标点及用词问题。可选填 Premium Key 开启更深度检查。
- **DeepSeek AI** — 基于大语言模型的上下文感知纠错，理解复杂句式、微妙语体问题及非母语表达偏误。需要 DeepSeek API Key。

错误以特殊颜色高亮，悬停可查看修改建议和说明。

---

### 非预期内容预处理

当检测到非英文内容或 Markdown 格式符号（`**`、`*`、`#`、`>` 等）时，工具自动：

1. 将输入发送至 DeepSeek 进行翻译与清洗
2. 弹出确认窗口，并排显示原文与处理后文本
3. 支持在处理后文本上直接编辑
4. 确认后以清洗结果替换编辑器内容，再进行语法分析

支持中文、日文、韩文等非拉丁字符的自动翻译处理。

---

### 其他界面功能

- **深色 / 浅色模式**切换
- **高亮透明度**滑块 — 调整颜色叠加层的显著程度
- **成分显示开关** — 按语法角色单独显示或隐藏高亮
- **符号解释面板** — 点击右侧面板中任意符号，查看其说明、灵感来源和使用示例
- **语法结构面板可调高度** — 拖动顶部把手调整面板高度

---

## 技术栈

| 层级 | 技术 |
|---|---|
| 前端框架 | React 18 |
| 构建工具 | Vite 5 |
| 样式 | TailwindCSS 3 |
| 全局状态 | Zustand |
| 语法分析 | compromise.js |
| AI 语法树 | DeepSeek API（`deepseek-chat`） |
| 语法纠错 | LanguageTool API + DeepSeek API |
| 图标 | Lucide React |

---

## 本地开发

**前置条件：** Node.js 18+，Yarn

```bash
# 安装依赖
yarn install

# 启动开发服务器（http://localhost:5174）
yarn dev

# 构建生产版本
yarn build
```

---

## 部署

### Netlify（推荐）

1. Fork 或克隆本仓库
2. 前往 [Netlify](https://app.netlify.com) → **Add new site → Import an existing project**
3. 连接 GitHub 账号并选择本仓库
4. 构建配置：
   - **Build command：** `yarn build`
   - **Publish directory：** `dist`
5. 点击 **Deploy site**

之后每次向 `main` 分支推送，Netlify 将自动重新部署。

### 手动部署（静态文件）

```bash
yarn build
# 用任意静态文件服务器托管 /dist 目录内容
```

---

## API Key 说明

| Key | 是否必需 | 获取地址 |
|---|---|---|
| DeepSeek API Key | 必需（语法树 + AI 纠错 + 预处理） | [platform.deepseek.com](https://platform.deepseek.com) |
| LanguageTool Premium Key | 可选（免费版无需填写） | [languagetool.org](https://languagetool.org) |

在右侧控制面板中填入 Key。Key 仅保存在浏览器本地状态中，只会发送至对应 API，不经过任何第三方服务器。

---

## 语法规则文档

完整的符号化记法规范（含全部 34 种句型分类和示例）见项目根目录的 [`grammar_rules.md`](../grammar_rules.md)。

---

## 修改日志

### v1.2.0 — 2026-03-10

**新增**
- 手动解析模式：新增「开始解析」按钮，取消自动 debounce 触发，避免频繁消耗 API 额度
- 「编辑」按钮：解析完成后点击可立即清除高亮，回到自由编辑状态
- 编辑时自动退出高亮：在已解析状态下直接输入文字，自动切回编辑模式，防止高亮与文字位置错位
- `#` 前置从句内部结构展开：状语从句不再是不透明字符串，DeepSeek 现在会递归分解其主谓宾结构，在语法树中以 `{ }` 块包裹展示
- 符号图例独立模块 `SymbolModal.jsx`：`SYMBOLS` 数据与弹窗组件统一维护，供 `Legend` 和 `ControlPanel` 复用

**修复**
- 修复 `ControlPanel` 与 `Legend` 互相导入 `SYMBOLS`/`SymbolModal` 导致的渲染崩溃（`[ERROR] {}`）
- 修复编辑模式下文字不可见问题（CSS `color: transparent` 改为 `color: inherit`，由状态动态覆盖）

---

### v1.1.0 — 2026-03-09

**新增**
- 新增 `@`（全句评注修饰语）、`{}`（名词短语枚举）、`~`（近似例举）、`|`（互斥选择）四种符号规则
- 符号图例区域：Legend 底栏新增所有符号的可点击说明，点击弹出详情小窗（含灵感来源与示例）
- 右侧控制面板「符号解释」栏目：取代原「示例句子」，列出全部符号并支持弹窗查看详情
- 非预期内容预处理弹窗：检测到中文/Markdown 时自动调用 DeepSeek 清洗，弹窗确认后再解析
- `TreeViewPanel` 占满剩余空间：面板随窗口高度自适应，拖拽把手改为调整最小高度

**修复**
- `auxiliary`、`determiner` 成分补全至 Legend 显示列表
- 语法树面板 flex 布局修正，避免内容溢出或面板高度塌陷

---

### v1.0.0 — 2026-03-08

- 初始发布
- compromise.js 本地语法分析 + DeepSeek AI 语法树 + LanguageTool 纠错
- 双层叠加编辑器、悬停 tooltip、深色模式、高亮透明度调节
