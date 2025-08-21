# Flomo Sender - 智能网页收藏助手 🚀

一款强大的Chrome浏览器扩展，让你能够一键保存网页内容到Flomo，并通过AI智能提炼重要信息，让知识管理更轻松高效。

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-brightgreen.svg)](https://chrome.google.com/webstore) 
[![Version](https://img.shields.io/badge/Version-1.0.1-blue.svg)](https://github.com/your-repo/flomo-sender)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌟 核心特性

### ✨ 智能内容提炼
- 🤖 **AI驱动摘要**：集成OpenAI API，自动提取网页核心内容
- 📝 **结构化输出**：生成金字塔原理的结构化摘要
- 🎯 **精准提取**：智能识别文章主体内容，过滤广告和导航
- ⚡ **快速处理**：15秒超时保护，确保响应及时

### 🏷️ 智能标签管理
- 📊 **标签记忆**：自动记录常用标签历史（最多30个）
- 🔍 **快速添加**：点击历史标签快速添加到当前笔记
- 🗑️ **灵活管理**：支持删除不需要的历史标签
- #️⃣ **格式智能**：自动处理标签格式，支持#前缀

### 🎨 现代化界面
- 🌓 **主题切换**：支持明暗主题，跟随系统或手动切换
- 💫 **流畅动画**：精心设计的交互动画和过渡效果
- 📱 **响应式设计**：适配不同屏幕尺寸
- 🎯 **日式美学**：采用日式和纸色调，简约而不简单

### 🔧 强大配置
- ⚙️ **API管理**：支持自定义OpenAI API端点和模型
- 🔄 **模型切换**：动态配置AI模型，支持GPT-3.5/GPT-4系列
- 🔐 **安全存储**：API密钥安全加密存储在Chrome同步存储中
- 📋 **一键设置**：首次安装自动打开设置页面

## 🏗️ 技术架构

### 架构设计
采用**现代化模块化架构**，遵循Chrome扩展开发最佳实践：

```
flomo-sender/
├── manifest.json          # 扩展配置（Manifest V3）
├── background.js          # 服务工作器
├── popup.html/js          # 主界面
├── options.html/js        # 设置页面
├── styles.css             # 统一样式
└── js/                    # 模块化JS架构
    ├── config.js          # 配置管理
    ├── utils.js           # 工具函数集
    ├── api.js             # API调用管理
    └── notification.js    # 通知系统
```

### 核心技术
- **Manifest V3**: 最新Chrome扩展标准
- **ES6+ Classes**: 现代JavaScript面向对象编程
- **Async/Await**: Promise化异步编程
- **CSS Variables**: 主题系统和响应式设计
- **Service Worker**: 后台任务处理

### 安全特性
- 🔒 **CSP保护**：内容安全策略防止XSS攻击
- 🚫 **权限最小化**：仅请求必需的最小权限集
- 🛡️ **输入验证**：全面的输入清理和验证
- 🔐 **安全存储**：Chrome同步存储加密保护

## 🚀 安装与使用

### 方式一：Chrome商店安装（推荐）
1. 访问 [Chrome Web Store](https://chrome.google.com/webstore)
2. 搜索 "Flomo Sender"
3. 点击"添加至Chrome"

### 方式二：开发者模式安装
1. 下载或克隆此项目
2. 打开Chrome，进入 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"，选择项目文件夹

### 初始配置
1. 🔧 **Flomo API配置**
   - 登录 [Flomo网页版](https://flomoapp.com)
   - 进入设置 → API，复制你的API地址
   - 在扩展设置中粘贴API URL

2. 🤖 **OpenAI API配置**（可选，用于AI摘要）
   - 获取OpenAI API Key
   - 配置API端点（默认：`https://api.openai.com/v1/chat/completions`）
   - 选择默认AI模型

### 日常使用
1. 📖 **浏览感兴趣的网页**时，点击扩展图标
2. 🔄 **选择是否启用AI摘要**功能
3. ✍️ **添加个人思考**和相关标签
4. 📝 **点击"添加到记忆库"**一键保存

## 🛠️ 开发指南

### 环境要求
- Chrome 88+ 或其他Chromium内核浏览器
- Node.js 16+ （仅用于开发工具，可选）

### 开发模式
```bash
# 克隆项目
git clone <repository-url>
cd flomo-sender

# 开启开发模式（自动显示调试日志）
# 在Chrome扩展管理页面加载项目文件夹即可
```

### 代码结构说明

#### 核心模块
- **CONFIG**: 全局配置管理，包含API端点、UI配置等
- **Utils**: 工具函数集，提供日志、存储、DOM操作等
- **ApiManager**: API调用管理，处理OpenAI和Flomo API
- **NotificationManager**: 通知系统，统一用户反馈

#### 主要类
- **FlomoSenderPopup**: 主界面控制器，采用MVC模式
- 支持异步初始化、错误处理、状态管理

### 调试技巧
1. **开发环境检测**: 自动识别开发/生产环境
2. **智能日志**: 开发环境显示详细日志，生产环境静默
3. **错误追踪**: 统一错误处理和用户反馈
4. **性能监控**: 请求超时、防重复提交等保护机制

## 🔧 配置选项

### API设置
| 配置项 | 必需 | 说明 | 示例 |
|--------|------|------|------|
| Flomo API URL | ✅ | Flomo官方API地址 | `https://flomoapp.com/iwh/xxxxx/` |
| OpenAI API URL | 🔄 | OpenAI API端点 | `https://api.openai.com/v1/chat/completions` |
| OpenAI API Key | 🔄 | OpenAI API密钥 | `sk-xxxxxxxxxxxxxxxx` |

### AI模型配置
- **默认模型**: GPT-3.5 Turbo, GPT-4, GPT-4 Turbo
- **自定义模型**: 支持添加其他兼容模型
- **智能切换**: 根据任务复杂度推荐最适合的模型

### 界面设置
- **主题模式**: 自动跟随系统 / 手动切换明暗主题
- **标签管理**: 最多保存30个历史标签，显示最近10个
- **动画效果**: 可在CSS中自定义过渡时间和效果

## 🔒 隐私与安全

### 数据处理原则
- ✅ **本地优先**: 所有配置和历史数据存储在用户本地Chrome存储中
- ✅ **最小收集**: 仅处理用户主动选择的网页内容
- ✅ **透明处理**: 所有数据流向清晰可见，无隐藏传输
- ✅ **用户控制**: 用户完全控制数据的存储、使用和删除

### 第三方服务
- **OpenAI API**: 仅在用户启用AI功能时调用，用于内容摘要
- **Flomo API**: 用户明确操作时向Flomo发送笔记内容
- **Chrome Storage**: 使用Chrome官方同步存储保存用户偏好

### 权限说明
| 权限 | 用途 | 详细说明 |
|------|------|----------|
| `activeTab` | 获取当前页面信息 | 读取页面标题、URL和内容 |
| `storage` | 保存用户设置 | 存储API配置、主题偏好等 |
| `scripting` | 内容提取 | 在页面中执行内容提取脚本 |

## 🐛 故障排除

### 常见问题

#### ❌ "无法获取网页内容"
- **原因**: 目标网站限制内容脚本执行
- **解决**: 
  1. 确认扩展权限已启用
  2. 尝试刷新页面后重试
  3. 某些特殊页面（chrome://、扩展页面等）无法访问

#### ❌ "API请求失败"
- **原因**: API配置错误或网络问题
- **解决**: 
  1. 检查API密钥格式是否正确
  2. 验证API端点URL是否可访问
  3. 查看控制台错误信息进行排查

#### ❌ 主题切换不生效
- **原因**: CSS变量冲突或缓存问题
- **解决**: 
  1. 重新加载扩展
  2. 检查浏览器是否支持CSS自定义属性
  3. 清除浏览器缓存

### 调试方法
1. **开启开发者工具**: F12 → Console查看日志
2. **扩展调试**: `chrome://extensions` → 详细信息 → 检查视图
3. **重置设置**: 删除扩展重新安装可清除所有配置

## 📈 版本历史

### v1.0.1 (2024-01-XX) - 🔥 重大架构优化
#### ✨ 新增功能
- **模块化架构重构**: 采用现代ES6+类架构和模块化设计
- **智能日志系统**: 开发/生产环境自适应日志管理
- **增强安全性**: CSP保护、输入验证、权限最小化
- **性能优化**: 元素缓存、防抖处理、超时保护

#### 🛠️ 技术改进
- **Manifest V3**: 升级到最新Chrome扩展标准
- **异步编程**: 全面Promise化Chrome API调用
- **错误处理**: 统一错误处理和用户友好提示
- **代码规范**: 遵循Chrome扩展开发最佳实践

#### 🐛 问题修复
- 修复主题切换功能失效问题
- 改进内容提取算法的稳定性
- 优化API调用的错误处理机制

### v1.0.0 (2024-01-XX) - 🎉 首个正式版本
#### 🌟 核心功能
- 一键保存网页内容到Flomo
- AI智能内容摘要生成
- 智能标签管理系统
- 明暗主题切换支持
- 可配置AI模型选择

## 🤝 贡献指南

### 如何贡献
1. **Fork** 本仓库
2. **创建特性分支**: `git checkout -b feature/amazing-feature`
3. **提交更改**: `git commit -m 'Add some amazing feature'`
4. **推送到分支**: `git push origin feature/amazing-feature`
5. **开启Pull Request**

### 开发规范
- 遵循现有代码风格和架构模式
- 添加适当的错误处理和日志记录
- 更新相关文档和CLAUDE.md
- 确保新功能与现有功能兼容

### 报告问题
- 使用GitHub Issues报告Bug或建议新功能
- 提供详细的复现步骤和环境信息
- 包含相关的控制台日志和错误信息

## 📞 支持与反馈

### 获取帮助
- 📧 **邮件支持**: support@flomo-sender.com
- 💬 **社区讨论**: [GitHub Discussions](https://github.com/your-repo/discussions)
- 🐛 **问题报告**: [GitHub Issues](https://github.com/your-repo/issues)

### 项目链接
- 🌐 **官方网站**: https://flomo-sender.com
- 📦 **Chrome商店**: https://chrome.google.com/webstore/detail/xxxxx
- 🔗 **GitHub仓库**: https://github.com/your-repo/flomo-sender

---

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源许可证。

---

<div align="center">

**让Flomo Sender成为你的学习助手，构建属于你的知识花园！** 🌸

[![Star this repo](https://img.shields.io/badge/⭐-Star%20this%20repo-yellow.svg)](https://github.com/your-repo/flomo-sender)
[![Follow on GitHub](https://img.shields.io/badge/👥-Follow-blue.svg)](https://github.com/your-username)

</div>