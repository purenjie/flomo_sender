// 配置常量
const CONFIG = {
  // 存储键名
  STORAGE_KEYS: {
    FLOMO_API_URL: 'flomoApiUrl',
    OPENAI_API_URL: 'openaiApiUrl', 
    OPENAI_API_KEY: 'openaiApiKey',
    AI_PROMPT: 'aiPrompt',
    MODELS: 'models',
    DEFAULT_MODEL: 'defaultModel',
    TAGS_HISTORY: 'tagsHistory',
    DARK_THEME: 'darkTheme'
  },
  
  // API配置
  API: {
    OPENAI_DEFAULT_URL: 'https://api.deepseek.com/v1/chat/completions',
    REQUEST_TIMEOUT: 15000,
    MAX_CONTENT_LENGTH: 15000
  },

  // UI配置
  UI: {
    MAX_TAG_HISTORY: 30,
    DISPLAY_TAG_COUNT: 10,
    NOTIFICATION_DURATION: 2000,
    ANIMATION_DURATION: 300
  },

  // 默认模型
  DEFAULT_MODELS: [
    { name: 'DeepSeek Chat', id: 'deepseek-chat' },
    { name: 'DeepSeek Reasoner', id: 'deepseek-reasoner' }
  ],
  
  // AI提示词
  AI_PROMPT: `# Role
你是一个深度阅读助手。你的目标是通过提问，帮助用户将网页信息内化为个人知识。

# Workflow
1. **分析内容**：判断文章类型（技术教程/行业新闻/深度观点/生活感悟）。
2. **生成摘要**：用3句话概括核心。
3. **深度提问**：根据文章类型，选择最合适的一个角度提问：
   - IF **技术教程**: 问「边界条件」或「原理迁移」。(例如：这个技术方案在什么场景下会失效？)
   - IF **行业新闻**: 问「二阶效应」。(例如：这件事发生后，谁会是最大的受益者，谁又会受损，为什么？)
   - IF **深度观点**: 问「对立面」。(例如：如果完全反过来思考这个问题，会有什么合理的逻辑？)
   - IF **生活感悟**: 问「共鸣与行动」。(例如：你最近哪次经历正好印证了这个道理？)

# Output Format
[摘要]
...

[思考契机]
...`
};

// 导出配置（在Chrome扩展中使用全局变量）
if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
}