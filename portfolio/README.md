# 林晓风个人作品集网站

现代化个人作品集单页网站，采用赛博简约风格设计。

## 🚀 快速开始

### 本地预览

```bash
# 进入 portfolio 目录
cd assets/portfolio

# 使用 Python 启动本地服务器
python3 -m http.server 8080

# 或使用 Node.js
npx serve .

# 打开浏览器访问
# http://localhost:8080
```

### Vercel 一键部署

1. 将 `assets/portfolio` 文件夹内容上传到 GitHub 仓库
2. 登录 [Vercel](https://vercel.com)
3. 点击 "New Project" → Import Git Repository
4. 选择你的仓库，点击 Deploy

### Netlify 部署

1. 将文件夹内容压缩
2. 登录 [Netlify](https://netlify.com)
3. Drag & Drop 上传压缩包

## 📁 文件结构

```
portfolio/
├── index.html     # 主页面
├── styles.css     # 样式表
└── script.js      # 交互脚本
```

## ✨ 功能特性

- 🎨 赛博简约风格 · 蓝紫渐变主题
- 🌟 动态渐变背景 + 网格覆盖层
- ⌨️ 打字机效果
- 📊 数字滚动动画
- 🎯 滚动显示动画
- 💬 右下角 AI 聊天面板
- 📱 全响应式设计
- ⚡ 加载动画

## 🛠️ 技术栈

- HTML5
- Tailwind CSS v3 (CDN)
- 原生 JavaScript
- Font Awesome 6
- Google Fonts

## 📝 自定义

### 修改个人信息

编辑 `index.html` 中的以下内容：

- 头像：替换 DiceBear 头像 URL 或使用本地图片
- 姓名/标语：搜索 "林晓风" 替换
- 项目信息：根据实际情况修改
- 联系方式：替换 GitHub、邮箱等链接

### 修改样式

编辑 `styles.css` 中的 CSS 变量：

```css
:root {
    --primary: #6366f1;    /* 主色调 */
    --secondary: #8b5cf6;  /* 次要色 */
    --accent: #a855f7;     /* 强调色 */
}
```

### 修改 AI 对话内容

编辑 `script.js` 中的 `getAIResponse` 函数，修改自动回复逻辑。

## 📄 许可证

MIT License - 可以自由使用和修改
