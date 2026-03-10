# API 获取流程指南

## 一、LanguageTool API

### 免费公共 API（无需注册，开箱即用）

本项目**默认已启用 LanguageTool 免费公共 API**，无需任何配置，打开应用即可使用语法纠错功能。

- 端点：`https://api.languagetool.org/v2/check`
- 限制：每分钟约 20 次请求，每次最多 20,000 字符

### Premium API Key（可选，提升检查质量）

如需更高频率调用或更多检查规则，可购买 Premium Key：

1. 访问 [https://languagetool.org/](https://languagetool.org/) 并点击右上角 **Sign Up** 注册账号
2. 登录后访问 [https://languagetool.org/premium](https://languagetool.org/premium)，选择订阅套餐（个人版约 $4.99/月）
3. 订阅成功后，进入账户设置页面 → **API access** 标签页
4. 复制页面中显示的 **API Key**
5. 打开本应用，在右侧控制面板的 **LanguageTool 纠错** 区域，将 Key 粘贴到输入框并点击「保存 Key」

> 填入 Premium Key 后，请求会自动切换到高级端点 `https://api.languagetoolplus.com/v2/check`。

---

## 二、DeepSeek API

DeepSeek 提供了性价比极高的 AI 模型 API，注册即可获得免费额度，非常适合语法纠错场景。

### 注册与获取 Key 的步骤

1. **访问官网**：打开 [https://platform.deepseek.com/](https://platform.deepseek.com/)

2. **注册账号**：
   - 点击右上角 **Sign Up**
   - 支持邮箱注册，也支持微信/手机号（国内用户）
   - 完成邮箱验证

3. **获取 API Key**：
   - 登录后进入控制台，点击左侧菜单 **API Keys**
   - 点击 **Create new API key**
   - 给 Key 取一个名字（如 `grammar-highlighter`），点击确认
   - **立即复制**显示的 Key（格式为 `sk-xxxxxxxxxxxxxxxxxxxx`）
   - ⚠️ Key 只显示一次，务必保存好

4. **充值额度**（可选，新用户有免费试用额度）：
   - 点击左侧 **Top Up** 进行充值
   - 本项目使用的是 `deepseek-chat` 模型，费用极低（约 ¥1 可检查数万字）

5. **填入应用**：
   - 打开本应用，在右侧控制面板的 **DeepSeek AI 纠错** 区域
   - 将 Key 粘贴到输入框，点击「保存 Key」
   - 之后每次输入英文时，会在停止输入 2 秒后自动调用 DeepSeek 进行深度语法分析

### DeepSeek 纠错 vs LanguageTool 纠错

| 对比项 | LanguageTool | DeepSeek AI |
|--------|--------------|-------------|
| 是否需要 Key | 否（免费版）| 是 |
| 错误类型 | 规则匹配（拼写、语法规则） | AI 理解（语义、时态、逻辑） |
| 错误说明语言 | 英文 | 中文（本项目配置） |
| 响应速度 | ~200ms | ~500ms–1s |
| 适合场景 | 快速拼写和语法规则检查 | 复杂语法、用词不当、语义错误 |

---

## 三、API Key 安全说明

- 本应用的 API Key **仅保存在浏览器内存中**，不会写入 localStorage 或发送到任何第三方服务器
- 每次刷新页面后需要重新输入 Key
- 所有 API 请求均从你的浏览器**直接**发送到对应服务商，数据不经过任何中间服务器
- 请勿将 Key 分享给他人或提交到代码仓库
