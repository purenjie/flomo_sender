// 配置常量
const CONFIG = {
  // 存储键名
  STORAGE_KEYS: {
    FLOMO_API_URL: 'flomoApiUrl',
    OPENAI_API_URL: 'openaiApiUrl', 
    OPENAI_API_KEY: 'openaiApiKey',
    MODELS: 'models',
    DEFAULT_MODEL: 'defaultModel',
    TAGS_HISTORY: 'tagsHistory',
    DARK_THEME: 'darkTheme'
  },
  
  // API配置
  API: {
    OPENAI_DEFAULT_URL: 'https://api.openai.com/v1/chat/completions',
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
    { name: 'GPT-3.5 Turbo', id: 'gpt-3.5-turbo' },
    { name: 'GPT-4', id: 'gpt-4' },
    { name: 'GPT-4 Turbo', id: 'gpt-4-turbo' }
  ],
  
  // AI提示词
  AI_PROMPT: "请阅读以下网页内容，并生成一个简短、提炼且具有实际应用参考价值的摘要。摘要应包括关键点和核心信息，以便在 flomo 笔记中进行记录。摘要长度应在100-200字之间。请按照金字塔原理展示，每个点通过换行使用 - 进行区分。硬性要求：由于是纯文本，不要使用加粗格式。"
};

// 导出配置（在Chrome扩展中使用全局变量）
if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
}