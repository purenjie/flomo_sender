// 优化后的popup.js - 使用模块化架构
class FlomoSenderPopup {
  constructor() {
    this.themeToggle = null;
    this.elements = {};
    this.isProcessing = false;
  }

  async init() {
    Utils.log.info('初始化Flomo Sender弹窗');

    try {
      await this.cacheElements();
      await this.loadCurrentTab();
      await this.loadTagsHistory();
      await this.initEventListeners();
      await this.initTheme();

      Utils.log.info('Flomo Sender弹窗初始化完成');
    } catch (error) {
      Utils.log.error('初始化失败:', error);
      NotificationManager.show('初始化失败，请刷新重试', false);
    }
  }

  cacheElements() {
    this.elements = {
      titleDisplay: Utils.dom.$('#title-display'),
      urlDisplay: Utils.dom.$('#url-display'),
      aiToggle: Utils.dom.$('#ai-toggle'),
      aiSection: Utils.dom.$('#ai-section'),
      generateSummaryBtn: Utils.dom.$('#generate-summary'),
      aiLoading: Utils.dom.$('#ai-loading'),
      aiInsightContent: Utils.dom.$('#ai-insight-content'),
      aiSummaryText: Utils.dom.$('#ai-summary-text'),
      aiQuestionText: Utils.dom.$('#ai-question-text'),
      thoughtsInput: Utils.dom.$('#thoughts-input'),
      tagsInput: Utils.dom.$('#tags-input'),
      tagsHistory: Utils.dom.$('#tags-history'),
      submitBtn: Utils.dom.$('#submit-btn')
    };

    this.themeToggle = Utils.dom.$('#theme-toggle');

    // 验证关键元素是否存在
    const requiredElements = ['titleDisplay', 'urlDisplay', 'submitBtn'];
    for (const key of requiredElements) {
      if (!this.elements[key]) {
        throw new Error(`关键元素缺失: ${key}`);
      }
    }
  }

  async loadCurrentTab() {
    try {
      const [currentTab] = await new Promise(resolve => {
        chrome.tabs.query({active: true, currentWindow: true}, resolve);
      });

      if (currentTab) {
        this.elements.titleDisplay.textContent = currentTab.title;
        this.elements.urlDisplay.textContent = currentTab.url;
        Utils.log.info('当前标签页信息已加载');
      }
    } catch (error) {
      Utils.log.error('加载标签页信息失败:', error);
    }
  }

  async loadTagsHistory() {
    try {
      const data = await Utils.storage.get([CONFIG.STORAGE_KEYS.TAGS_HISTORY]);
      const tagsHistory = data.tagsHistory || [];
      this.renderTagsHistory(tagsHistory);
      Utils.log.info('标签历史已加载');
    } catch (error) {
      Utils.log.error('加载标签历史失败:', error);
    }
  }

  initEventListeners() {
    // AI切换功能
    if (this.elements.aiToggle) {
      this.elements.aiToggle.addEventListener('change', () => {
        const isChecked = this.elements.aiToggle.checked;
        this.elements.aiSection.style.display = isChecked ? 'block' : 'none';
        this.elements.generateSummaryBtn.disabled = !isChecked;
      });
    }

    // 生成AI摘要
    if (this.elements.generateSummaryBtn) {
      this.elements.generateSummaryBtn.addEventListener('click', 
        this.handleGenerateSummary.bind(this)
      );
    }

    // 提交到Flomo
    if (this.elements.submitBtn) {
      this.elements.submitBtn.addEventListener('click', 
        this.handleSubmitToFlomo.bind(this)
      );
    }

    // 主题切换
    if (this.themeToggle) {
      this.themeToggle.addEventListener('click', 
        this.handleThemeToggle.bind(this)
      );
    }

    Utils.log.info('事件监听器已初始化');
  }

  async handleGenerateSummary() {
    if (this.isProcessing) return;

    try {
      this.isProcessing = true;
      Utils.dom.show(this.elements.aiLoading);
      this.elements.generateSummaryBtn.disabled = true;

      // 获取当前标签页
      const [currentTab] = await new Promise(resolve => {
        chrome.tabs.query({active: true, currentWindow: true}, resolve);
      });

      // Reason: 使用 func 参数而不是 function，避免 CSP 违规
      // 执行内容提取脚本
      const results = await new Promise((resolve, reject) => {
        chrome.scripting.executeScript({
          target: {tabId: currentTab.id},
          func: () => {
            try {
              function getMainContent() {
                // 尝试获取主要内容
                const selectors = ['article', 'main', '.content', '.article', '.post'];

                for (const selector of selectors) {
                  const element = document.querySelector(selector);
                  if (element && element.innerText.trim()) {
                    return element.innerText;
                  }
                }

                // 获取所有段落内容
                const paragraphs = Array.from(document.querySelectorAll('p'));
                if (paragraphs.length > 0) {
                  return paragraphs.map(p => p.innerText).join('\n\n');
                }

                // 最后的方案
                return document.body.innerText;
              }

              return getMainContent() || '无法获取页面内容';
            } catch (error) {
              return `获取内容时出错: ${error.message}`;
            }
          }
        }, (results) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(results);
          }
        });
      });

      // Reason: 验证结果存在，避免在特殊页面（chrome://等）上出错
      if (!results || !results.length || !results[0].result) {
        throw new Error('无法从当前页面提取内容，请在普通网页上使用此功能');
      }

      const pageContent = results[0].result;
      Utils.log.info('页面内容已提取，长度:', pageContent.length);

      // 调用AI生成摘要
      const result = await ApiManager.getSummary(pageContent);

      if (result.success) {
        // Reason: 解析 AI 返回的结构化内容（摘要和思考契机）
        const insight = this.parseAIInsight(result.data);

        // 填充内容到对应区域
        this.elements.aiSummaryText.textContent = insight.summary;
        this.elements.aiQuestionText.textContent = insight.question;

        // 显示洞察内容区域
        Utils.dom.show(this.elements.aiInsightContent);

        // Reason: 自动打开 AI 开关并显示洞察区域，提升用户体验
        if (!this.elements.aiToggle.checked) {
          this.elements.aiToggle.checked = true;
          this.elements.aiSection.style.display = 'block';
        }

        NotificationManager.show('AI洞察生成成功', true);
      } else {
        throw new Error(result.error);
      }

    } catch (error) {
      Utils.log.error('生成摘要失败:', error);
      NotificationManager.show(`生成摘要失败: ${error.message}`, false);
    } finally {
      this.isProcessing = false;
      Utils.dom.hide(this.elements.aiLoading);
      this.elements.generateSummaryBtn.disabled = false;
    }
  }

  async handleSubmitToFlomo() {
    if (this.isProcessing) return;

    try {
      this.isProcessing = true;
      this.updateSubmitButton('发送中...', true);

      // 收集数据
      const formData = this.collectFormData();
      const flomoContent = this.buildFlomoContent(formData);

      // 发送到Flomo
      const result = await ApiManager.sendToFlomo(flomoContent);

      if (result.success) {
        // 保存使用过的标签
        if (formData.rawTags) {
          await this.saveTagsToHistory(formData.rawTags);
        }

        // 清空表单
        this.clearForm();
        NotificationManager.show('已记录', true);
        
      } else {
        throw new Error(result.error);
      }

    } catch (error) {
      Utils.log.error('发送到Flomo失败:', error);
      NotificationManager.show(`发送失败: ${error.message}`, false);
    } finally {
      this.isProcessing = false;
      this.updateSubmitButton('添加到记忆库', false);
    }
  }

  parseAIInsight(content) {
    // Reason: 解析 AI 返回的 [摘要] 和 [思考契机] 两个部分
    const summaryMatch = content.match(/\[摘要\]([\s\S]*?)(?=\[思考契机\]|$)/);
    const questionMatch = content.match(/\[思考契机\]([\s\S]*?)$/);

    return {
      summary: summaryMatch ? summaryMatch[1].trim() : content,
      question: questionMatch ? questionMatch[1].trim() : ''
    };
  }

  collectFormData() {
    // Reason: 收集摘要和思考契机内容，组合成完整的 AI 洞察
    let aiInsight = '';
    if (this.elements.aiToggle.checked) {
      const summary = this.elements.aiSummaryText.textContent.trim();
      const question = this.elements.aiQuestionText.textContent.trim();

      if (summary) {
        aiInsight = summary;
        if (question) {
          aiInsight += `\n\n思考契机：${question}`;
        }
      }
    }

    return {
      title: this.elements.titleDisplay.textContent,
      url: this.elements.urlDisplay.textContent,
      aiSummary: aiInsight,
      thoughts: Utils.validation.sanitizeInput(this.elements.thoughtsInput.value.trim()),
      rawTags: this.elements.tagsInput.value.trim(),
      tags: Utils.formatTags(this.elements.tagsInput.value.trim()),
      useAI: this.elements.aiToggle.checked && aiInsight.length > 0
    };
  }

  buildFlomoContent(formData) {
    let content = '';
    
    if (formData.tags) {
      content += `${formData.tags}\n`;
    }
    
    if (formData.useAI && formData.aiSummary) {
      content += `AI总结\n${formData.aiSummary}\n\n`;
    }
    
    if (formData.thoughts) {
      content += `个人感想\n${formData.thoughts}\n\n`;
    }

    content += `${formData.title}\n${formData.url}`;
    
    return content;
  }

  clearForm() {
    this.elements.aiSummaryText.textContent = '';
    this.elements.aiQuestionText.textContent = '';
    Utils.dom.hide(this.elements.aiInsightContent);
    this.elements.thoughtsInput.value = '';
    this.elements.tagsInput.value = '';
  }

  updateSubmitButton(text, disabled) {
    this.elements.submitBtn.textContent = text;
    this.elements.submitBtn.disabled = disabled;
  }

  renderTagsHistory(tags) {
    if (!this.elements.tagsHistory) return;
    
    this.elements.tagsHistory.innerHTML = '';
    
    const recentTags = tags.slice(0, CONFIG.UI.DISPLAY_TAG_COUNT);
    
    recentTags.forEach(tag => {
      const tagItem = this.createTagItem(tag);
      this.elements.tagsHistory.appendChild(tagItem);
    });
  }

  createTagItem(tag) {
    const tagItem = Utils.dom.createElement('div', 'tag-item');
    const tagText = Utils.dom.createElement('span', 'tag-item-text', tag.startsWith('#') ? tag : `#${tag}`);
    const deleteBtn = Utils.dom.createElement('span', 'tag-delete', '×');
    
    deleteBtn.title = '删除标签';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.removeTagFromHistory(tag);
    });
    
    tagItem.addEventListener('click', () => {
      this.addTagToInput(tag);
    });
    
    tagItem.appendChild(tagText);
    tagItem.appendChild(deleteBtn);
    
    return tagItem;
  }

  addTagToInput(tag) {
    const currentTags = this.elements.tagsInput.value.trim().split(/\s+/).filter(t => t);
    const fullTag = tag.startsWith('#') ? tag : `#${tag}`;
    const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
    
    // 检查是否已存在
    const exists = currentTags.some(t => {
      const tWithoutHash = t.startsWith('#') ? t.substring(1) : t;
      return tWithoutHash.toLowerCase() === tagWithoutHash.toLowerCase();
    });
    
    if (!exists) {
      const newValue = currentTags.length > 0 
        ? `${this.elements.tagsInput.value.trim()} ${fullTag}`
        : fullTag;
      this.elements.tagsInput.value = newValue;
    }
  }

  async removeTagFromHistory(tagToRemove) {
    try {
      const data = await Utils.storage.get([CONFIG.STORAGE_KEYS.TAGS_HISTORY]);
      let tagsHistory = data.tagsHistory || [];
      
      const tagToRemoveWithoutHash = tagToRemove.startsWith('#') ? 
        tagToRemove.substring(1) : tagToRemove;
      
      tagsHistory = tagsHistory.filter(tag => {
        const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
        return tagWithoutHash.toLowerCase() !== tagToRemoveWithoutHash.toLowerCase();
      });
      
      await Utils.storage.set({ [CONFIG.STORAGE_KEYS.TAGS_HISTORY]: tagsHistory });
      this.renderTagsHistory(tagsHistory);
      
    } catch (error) {
      Utils.log.error('删除标签失败:', error);
    }
  }

  async saveTagsToHistory(tagsString) {
    try {
      const data = await Utils.storage.get([CONFIG.STORAGE_KEYS.TAGS_HISTORY]);
      let tagsHistory = data.tagsHistory || [];
      
      const newTags = tagsString.split(/\s+/).filter(tag => tag);
      
      newTags.forEach(tag => {
        const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
        
        // 移除已存在的标签
        const existingIndex = tagsHistory.findIndex(t => {
          const tWithoutHash = t.startsWith('#') ? t.substring(1) : t;
          return tWithoutHash.toLowerCase() === tagWithoutHash.toLowerCase();
        });
        
        if (existingIndex !== -1) {
          tagsHistory.splice(existingIndex, 1);
        }
        
        // 添加到开头
        tagsHistory.unshift(tagWithoutHash);
      });
      
      // 限制历史记录大小
      tagsHistory = tagsHistory.slice(0, CONFIG.UI.MAX_TAG_HISTORY);
      
      await Utils.storage.set({ [CONFIG.STORAGE_KEYS.TAGS_HISTORY]: tagsHistory });
      this.renderTagsHistory(tagsHistory);
      
    } catch (error) {
      Utils.log.error('保存标签历史失败:', error);
    }
  }

  async initTheme() {
    try {
      const data = await Utils.storage.get([CONFIG.STORAGE_KEYS.DARK_THEME]);
      
      if (data.darkTheme) {
        document.body.classList.add('dark-theme');
        this.updateThemeIcon(true);
      } else {
        document.body.classList.remove('dark-theme');
        this.updateThemeIcon(false);
      }
      
      Utils.log.info('主题已初始化:', data.darkTheme ? '暗色' : '亮色');
    } catch (error) {
      Utils.log.error('主题初始化失败:', error);
    }
  }

  async handleThemeToggle(e) {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      document.body.classList.toggle('dark-theme');
      const isDarkTheme = document.body.classList.contains('dark-theme');
      
      await Utils.storage.set({ [CONFIG.STORAGE_KEYS.DARK_THEME]: isDarkTheme });
      this.updateThemeIcon(isDarkTheme);
      
      Utils.log.info('主题已切换:', isDarkTheme ? '暗色' : '亮色');
    } catch (error) {
      Utils.log.error('主题切换失败:', error);
    }
  }

  updateThemeIcon(isDarkTheme) {
    if (!this.themeToggle) return;
    
    const iconSvg = this.themeToggle.querySelector('svg');
    if (iconSvg) {
      if (isDarkTheme) {
        // 太阳图标
        iconSvg.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
      } else {
        // 月亮图标
        iconSvg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    }
  }
}

// 启动应用
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const app = new FlomoSenderPopup();
    await app.init();
  } catch (error) {
    console.error('[Flomo Sender] 启动失败:', error);
  }
});