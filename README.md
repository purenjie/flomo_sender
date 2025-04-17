# Flomo Sender Chrome 插件

## 项目目标

Flomo Sender 是一个 Chrome 浏览器插件，旨在帮助用户快速将网页内容、AI摘要和个人感想发送到 Flomo 记忆工具中。支持标签管理、AI自动总结内容，并提供友好的用户界面，让信息收集和整理变得更加高效。

## 功能特性

- **标签管理**：
  - 自动将输入的关键词转换为 Flomo 标签格式
  - 保存历史标签并支持快速选择
  - 支持删除不需要的历史标签

- **网页信息获取**：
  - 自动抓取当前网页的标题和URL
  - 智能提取网页主要内容用于AI摘要

- **AI总结**：
  - 调用 OpenAI 格式 API 自动生成内容摘要
  - 支持自定义 API 服务商和模型
  - 遵循金字塔原理生成结构化摘要

- **个人感想**：
  - 添加个人对文章的思考和感悟
  - 与AI摘要和原文分开保存

- **一键发送**：
  - 将所有整理好的内容一键发送到 Flomo
  - 友好的状态提示和错误处理

## 安装与配置

1. 在Chrome浏览器中加载已解压的扩展程序
2. 首次安装时会自动打开设置页面
3. 配置Flomo API URL（在Flomo网页版 > 设置 > API 获取）
4. 配置OpenAI API密钥（可选，用于AI摘要功能）
5. 配置OpenAI模型（可添加、编辑、删除模型配置）

## 使用方法

1. 浏览网页时，点击插件图标打开Flomo Sender
2. 添加标签（可选）
3. 开启AI总结并点击"生成摘要"按钮（可选）
4. 添加个人感想（可选）
5. 点击"提交到Flomo"按钮发送内容

## 技术实现

- 使用 Chrome Extension Manifest V3 规范
- 前端使用原生 HTML/CSS/JavaScript 实现
- 通过 Chrome Storage API 存储用户配置和标签历史
- 使用 Chrome Scripting API 提取网页内容
- 通过 Fetch API 和 XMLHttpRequest 调用 Flomo 和 OpenAI 的接口
- 采用响应式设计，提供良好的用户体验

## 文件结构

```bash
flomo-sender/
├── manifest.json # 扩展配置文件
├── popup.html # 弹出窗口HTML
├── popup.js # 弹出窗口脚本
├── options.html # 设置页面HTML
├── options.js # 设置页面脚本
├── background.js # 后台脚本
├── styles.css # 样式表
└── images/ # 图标和图片资源
└── flomo.png # 扩展图标
```

## 权限说明

- `activeTab`: 访问当前标签页信息
- `storage`: 存储用户配置和标签历史
- `tabs`: 获取标签页标题和URL
- `scripting`: 执行脚本提取网页内容
- `host_permissions`: 允许访问所有网站内容和Flomo API

## 开发计划

- [ ] 支持更多AI模型提供商
- [ ] 添加快捷键支持
- [ ] 实现标签自动推荐功能
- [ ] 支持自定义AI摘要提示词
- [ ] 添加暗黑模式支持

## 贡献指南

欢迎提交问题报告和功能建议。如果您想贡献代码，请先创建issue讨论您的想法。

## 许可证

MIT