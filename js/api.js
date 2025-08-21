// API管理模块
const ApiManager = {
  // 获取OpenAI摘要
  async getSummary(content) {
    try {
      const settings = await Utils.storage.get([
        CONFIG.STORAGE_KEYS.OPENAI_API_KEY,
        CONFIG.STORAGE_KEYS.OPENAI_API_URL,
        CONFIG.STORAGE_KEYS.DEFAULT_MODEL,
        CONFIG.STORAGE_KEYS.MODELS
      ]);

      if (!settings.openaiApiKey || !settings.openaiApiUrl) {
        throw new Error('请先在插件设置中配置OpenAI API');
      }

      if (!Utils.validation.isValidApiKey(settings.openaiApiKey)) {
        throw new Error('OpenAI API Key格式不正确');
      }

      const modelId = settings.defaultModel || 
        (settings.models && settings.models.length > 0 ? settings.models[0].id : 'gpt-3.5-turbo');

      const truncatedContent = Utils.truncateContent(content);

      const response = await fetch(settings.openaiApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.openaiApiKey}`
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            {
              role: "system",
              content: CONFIG.AI_PROMPT
            },
            {
              role: "user",
              content: truncatedContent
            }
          ],
          max_tokens: 500
        }),
        signal: AbortSignal.timeout(CONFIG.API.REQUEST_TIMEOUT)
      });

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('API返回数据格式错误');
      }

      return {
        success: true,
        data: data.choices[0].message.content
      };

    } catch (error) {
      return Utils.handleError(error, 'AI摘要生成');
    }
  },

  // 发送到Flomo
  async sendToFlomo(content) {
    try {
      const settings = await Utils.storage.get([CONFIG.STORAGE_KEYS.FLOMO_API_URL]);
      
      if (!settings.flomoApiUrl) {
        throw new Error('请先在插件设置中配置Flomo API');
      }

      if (!Utils.validation.isValidUrl(settings.flomoApiUrl)) {
        throw new Error('Flomo API URL格式不正确');
      }

      const response = await fetch(settings.flomoApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: content
        }),
        signal: AbortSignal.timeout(CONFIG.API.REQUEST_TIMEOUT)
      });

      if (!response.ok) {
        throw new Error(`Flomo API请求失败: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.code !== 0) {
        throw new Error(result.message || '发送失败');
      }

      return {
        success: true,
        data: result
      };

    } catch (error) {
      return Utils.handleError(error, 'Flomo发送');
    }
  }
};

// 导出API管理器
if (typeof window !== 'undefined') {
  window.ApiManager = ApiManager;
}