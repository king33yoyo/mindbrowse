# MindBrowse 🧠
开源AI浏览器 - 配置自己的LLM API和搜索引擎，AI帮你搜索和理解网页。

## 特性
- 🔍 AI搜索：提问即得答案，附带来源引用
- 🤖 多模型支持：OpenAI / Claude / 智谱 / DeepSeek / Ollama
- 🔎 SearXNG集成：聚合70+搜索引擎
- 🪶 轻量：基于Tauri，打包<10MB
- 🔒 隐私：数据本地存储，不经第三方

## 技术栈
- 前端：React + TypeScript + TailwindCSS
- 后端：Tauri 2.x (Rust)
- 搜索：SearXNG
- AI：OpenAI兼容API

## 快速开始
```bash
npm install
npm run tauri dev
```

## 配置
首次使用请在设置页配置：
1. AI模型API（支持任何OpenAI兼容接口）
2. 搜索引擎（SearXNG实例地址）
