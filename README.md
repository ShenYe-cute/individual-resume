# 林晓风个人作品集网站

现代化个人作品集单页网站，采用赛博简约风格设计。

---

## 🚀 快速开始

### 方式一：纯静态预览（无 AI 对话）

```bash
cd /workspace/projects/assets
python3 -m http.server 3000
# 浏览器打开 http://localhost:3000
```

### 方式二：完整功能（含 AI 对话）

**1. 启动后端 AI 服务**
```bash
cd /workspace/projects/assets/portfolio
python3 chat_server.py
```

**2. 启动前端服务（新开终端）**
```bash
cd /workspace/projects/assets
python3 -m http.server 3000
```

**3. 打开浏览器访问**
```
http://localhost:3000
```

---

## 🤖 AI 智能体配置

### 支持的 AI Provider

| Provider | 说明 | 状态 |
|----------|------|------|
| `coze` | 火山引擎/扣子 (默认) | 需配置 Key |
| `openai` | OpenAI GPT 系列 | 需配置 Key |
| `deepseek` | DeepSeek 大模型 | 需配置 Key |
| `claude` | Anthropic Claude | 需配置 Key |
| `azure` | Azure OpenAI | 需配置 Key |

### 配置 API Key

编辑 `portfolio/chat_server.py` 顶部的配置区域：

```python
# 1. 选择 AI Provider
AI_PROVIDER = "coze"  # 可选: coze, openai, deepseek, claude, azure

# 2. 填入你的 API Key
API_KEYS = {
    "coze": "your-api-key-here",      # 火山引擎 API Key
    "openai": "sk-xxxxx",             # OpenAI API Key
    "deepseek": "sk-xxxxx",           # DeepSeek API Key
    "claude": "sk-ant-xxxxx",         # Claude API Key
    "azure": "your-azure-key",        # Azure API Key
}

# 3. 选择模型
MODEL_CONFIG = {
    "coze": "doubao-seed-2-0-lite-260215",
    "openai": "gpt-4o-mini",
    "deepseek": "deepseek-chat",
    "claude": "claude-3-haiku-20240307",
    "azure": "gpt-4o-mini",
}
```

### 自定义 AI 人设

在 `SYSTEM_PROMPT` 变量中修改 AI 助手的设定：

```python
SYSTEM_PROMPT = """你是【小风助手】，林晓风的专属 AI 智能助手。

# 基本信息
- 姓名：小风助手
- 主人：林晓风
...

# 在这里修改你的 AI 人设
"""
```

### 配置参数

```python
TEMPERATURE = 0.7    # 创意度 (0-2)，越低越确定
MAX_TOKENS = 2048    # 最大回复长度
```

---

## 📡 API 接口

### 聊天接口
```bash
POST /api/chat
Content-Type: application/json

{"session_id": "xxx", "message": "你好"}
```

### 获取/更新配置
```bash
GET /api/config          # 获取当前配置
POST /api/config         # 更新配置
```

### 获取支持的 Provider
```bash
GET /api/providers
```

### 清除对话历史
```bash
POST /api/clear
{"session_id": "xxx"}
```

### 健康检查
```bash
GET /api/health
```

---

## 📁 文件结构

```
assets/
├── index.html              # 主页面
├── styles.css              # 样式表
├── script.js               # 前端交互脚本
├── images/                 # 图片资源
└── portfolio/
    └── chat_server.py      # ⭐ AI 后端服务（含完整配置）
```

---

## ✨ 功能特性

| 功能 | 描述 | 需要后端 |
|------|------|----------|
| 动态背景 | 渐变球体 + 网格动画 | ❌ |
| 加载动画 | 三环旋转效果 | ❌ |
| 打字机效果 | Hero 区域动态标语 | ❌ |
| 数字滚动 | 统计数据动画 | ❌ |
| 滚动显示 | 卡片渐入动效 | ❌ |
| **AI 对话** | 真实大模型对话 | ✅ |
| 自定义人设 | 支持修改 Prompt | ✅ |
| 多 API 支持 | 5 种主流 AI 接口 | ✅ |

---

## 🛠️ 技术栈

**前端**
- HTML5 + Tailwind CSS v3
- 原生 JavaScript
- Font Awesome 6
- Google Fonts

**后端**
- Flask + Flask-CORS
- 支持多 API 接入

---

## 📝 自定义指南

### 修改个人信息
编辑 `index.html` 中的姓名、项目、联系方式

### 修改 AI 人设
编辑 `chat_server.py` 中的 `SYSTEM_PROMPT`

### 切换 AI 模型
修改 `AI_PROVIDER` 和 `MODEL_CONFIG`

### 添加新 API
在 `chat_server.py` 中添加新的 `call_xxx_api()` 函数

---

## 📄 许可证

MIT License
