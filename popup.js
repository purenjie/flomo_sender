document.addEventListener('DOMContentLoaded', function() {
  // 获取当前标签页信息
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const currentTab = tabs[0];
    document.getElementById('title-display').textContent = currentTab.title;
    document.getElementById('url-display').textContent = currentTab.url;
  });

  // 加载标签历史
  loadTagsHistory();

  // AI总结切换功能
  const aiToggle = document.getElementById('ai-toggle');
  const aiSection = document.getElementById('ai-section');
  const generateSummaryBtn = document.getElementById('generate-summary');

  aiToggle.addEventListener('change', function() {
    if (this.checked) {
      aiSection.style.display = 'block';
      generateSummaryBtn.disabled = false;
    } else {
      aiSection.style.display = 'none';
      generateSummaryBtn.disabled = true;
    }
  });

  // 标签输入框事件监听
  const tagsInput = document.getElementById('tags-input');
  tagsInput.addEventListener('input', function() {
    // 可以在这里添加标签自动补全功能
  });

  // 生成AI摘要 - 修改为获取网页内容
  generateSummaryBtn.addEventListener('click', function() {
    // 显示加载状态
    document.getElementById('ai-loading').style.display = 'flex';
    
    // 设置超时
    const timeout = setTimeout(() => {
      document.getElementById('ai-loading').style.display = 'none';
      showNotification('获取网页内容超时，请重试', false);
    }, 15000); // 15秒超时
    
    // 获取当前标签页
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];
      
      // // 检查是否是特殊页面
      // if (currentTab.url.startsWith('chrome://') || 
      //     currentTab.url.startsWith('chrome-extension://') ||
      //     currentTab.url.startsWith('https://chrome.google.com/webstore/') ||
      //     currentTab.url.endsWith('.pdf')) {
      //   document.getElementById('ai-loading').style.display = 'none';
      //   showNotification('无法在此类型的页面上获取内容', false);
      //   return;
      // }
      
      // 执行脚本获取网页内容
      chrome.scripting.executeScript({
        target: {tabId: currentTab.id},
        function: getPageContent
      }, (results) => {
        if (chrome.runtime.lastError) {
          // 更详细地记录错误信息
          console.error('获取网页内容失败:', chrome.runtime.lastError);
          console.error('错误消息:', chrome.runtime.lastError.message);
          document.getElementById('ai-loading').style.display = 'none';
          showNotification('无法获取网页内容: ' + chrome.runtime.lastError.message, false);
          return;
        }
        
        const pageContent = results[0].result;
        console.log('获取到的网页内容长度:', pageContent.length);
        
        // 调用OpenAI API进行摘要
        summarizeContent(pageContent);
        
        // 在成功或失败的回调中清除超时
        clearTimeout(timeout);
      });
    });
  });

  // 获取网页内容的函数
  function getPageContent() {
    try {
      // 尝试使用 Readability 算法提取主要内容
      // 这是一个简化版本，实际实现可能需要引入完整的 Readability 库
      function getMainContent() {
        // 获取主要内容
        const article = document.querySelector('article');
        if (article) {
          return article.innerText;
        }
        
        // 如果没有article标签，尝试获取主要内容区域
        const mainContent = document.querySelector('main') || 
                            document.querySelector('.content') || 
                            document.querySelector('.article') ||
                            document.querySelector('.post');
        if (mainContent) {
          return mainContent.innerText;
        }
        
        // 如果以上都没有，获取所有段落内容
        const paragraphs = Array.from(document.querySelectorAll('p'));
        if (paragraphs.length > 0) {
          return paragraphs.map(p => p.innerText).join('\n\n');
        }
        
        // 最后的方案：获取body内容
        return document.body.innerText;
      }
      
      const content = getMainContent();
      
      // // 如果内容太长，截取一部分
      // const MAX_LENGTH = 15000; // 大约5000个汉字
      // if (content.length > MAX_LENGTH) {
      //   return content.substring(0, MAX_LENGTH) + "\n\n[内容过长，已截断]";
      // }
      
      return content;
    } catch (error) {
      // 返回错误信息，这样可以在回调中捕获
      return "获取内容时出错: " + error.message;
    }
  }

  // 调用OpenAI API进行摘要
  function summarizeContent(content) {
    // 从存储中获取API配置
    chrome.storage.sync.get(['openaiApiKey', 'openaiApiUrl', 'defaultModel', 'models'], function(data) {
      if (!data.openaiApiKey || !data.openaiApiUrl) {
        alert('请先在插件设置中配置OpenAI API');
        document.getElementById('ai-loading').style.display = 'none';
        return;
      }

      // 获取默认模型ID
      const modelId = data.defaultModel || (data.models && data.models.length > 0 ? data.models[0].id : 'gpt-3.5-turbo');

      // 调用OpenAI API
      fetch(data.openaiApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${data.openaiApiKey}`
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            {
              role: "system",
              content: "请阅读以下网页内容，并生成一个简短、提炼且具有实际应用参考价值的摘要。摘要应包括关键点和核心信息，以便在 flomo 笔记中进行记录。摘要长度应在100-200字之间。请按照金字塔原理展示，每个点通过换行使用 - 进行区分。硬性要求：由于是纯文本，不要使用加粗格式。"
            },
            {
              role: "user",
              content: `${content}`
            }
          ],
          max_tokens: 500
        })
      })
      .then(response => response.json())
      .then(data => {
        document.getElementById('ai-loading').style.display = 'none';
        if (data.choices && data.choices.length > 0) {
          document.getElementById('ai-summary').value = data.choices[0].message.content;
        } else {
          throw new Error('API返回数据格式错误');
        }
      })
      .catch(error => {
        document.getElementById('ai-loading').style.display = 'none';
        showNotification('生成摘要失败：' + error.message, false);
        console.error('Error:', error);
      });
    });
  }

  // 提交到Flomo
  document.getElementById('submit-btn').addEventListener('click', function() {
    console.log('点击了提交按钮');
    
    chrome.storage.sync.get(['flomoApiUrl'], function(data) {
      console.log('获取到的Flomo API URL:', data.flomoApiUrl);
      
      if (!data.flomoApiUrl) {
        showNotification('请先在插件设置中配置Flomo API', false);
        return;
      }

      const title = document.getElementById('title-display').textContent;
      const url = document.getElementById('url-display').textContent;
      const aiSummary = document.getElementById('ai-summary').value;
      const thoughts = document.getElementById('thoughts-input').value;
      const tagsInput = document.getElementById('tags-input').value.trim();
      
      // 处理标签
      const tags = tagsInput
        .split(/\s+/)
        .filter(tag => tag)
        .map(tag => tag.startsWith('#') ? tag : `#${tag}`)
        .join(' ');

      console.log('准备发送的数据:', { title, url, aiSummary, thoughts, tags });

      // 构建发送到Flomo的内容
      let flomoContent = '';
      
      if (tags) {
        flomoContent += `${tags}\n`;
      }
      
      if (aiToggle.checked && aiSummary) {
        flomoContent += `AI总结\n${aiSummary}\n\n`;
      }
      
      if (thoughts) {
        flomoContent += `个人感想\n${thoughts}\n\n`;
      }

      flomoContent += `${title}\n${url}`;

      // 显示加载状态
      const submitBtn = document.getElementById('submit-btn');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = '发送中...';
      submitBtn.disabled = true;

      console.log('发送到Flomo的内容:', flomoContent);
      console.log('发送到Flomo的API URL:', data.flomoApiUrl);

      // 使用 XMLHttpRequest 发送请求
      console.log('使用 XMLHttpRequest 发送请求...');
      const xhr = new XMLHttpRequest();
      xhr.open('POST', data.flomoApiUrl, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.onreadystatechange = function() {
        console.log('XHR 状态变化:', xhr.readyState, xhr.status);
        
        if (xhr.readyState === 4) {
          console.log('XHR 完成, 状态:', xhr.status);
          console.log('响应文本:', xhr.responseText);
          
          // 恢复按钮状态
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText);
              console.log('解析后的响应数据:', data);
              
              if (data && data.code === 0) {
                // 保存使用过的标签
                if (tagsInput) {
                  saveTagsToHistory(tagsInput.split(/\s+/).filter(tag => tag));
                }
                
                showNotification('已记录', true);
                // 清空输入框
                document.getElementById('ai-summary').value = '';
                document.getElementById('thoughts-input').value = '';
                document.getElementById('tags-input').value = '';
              } else {
                showNotification(data && data.message ? data.message : '未知错误', false);
              }
            } catch (e) {
              console.error('JSON解析错误:', e);
              showNotification('发送失败: 无法解析响应数据', false);
            }
          } else {
            showNotification(`发送失败: HTTP错误 ${xhr.status}`, false);
          }
        }
      };

      xhr.onerror = function(e) {
        console.error('XHR 错误:', e);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        showNotification('发送失败: 网络错误', false);
      };

      const requestBody = JSON.stringify({
        content: flomoContent
      });
      console.log('请求体:', requestBody);
      xhr.send(requestBody);
    });
  });

  // 加载标签历史
  function loadTagsHistory() {
    chrome.storage.sync.get(['tagsHistory'], function(data) {
      const tagsHistory = data.tagsHistory || [];
      renderTagsHistory(tagsHistory);
    });
  }

  // 渲染标签历史
  function renderTagsHistory(tags) {
    const tagsHistoryContainer = document.getElementById('tags-history');
    tagsHistoryContainer.innerHTML = '';
    
    // 只显示最近使用的10个标签
    const recentTags = tags.slice(0, 10);
    
    recentTags.forEach(tag => {
      const tagItem = document.createElement('div');
      tagItem.className = 'tag-item';
      
      const tagText = document.createElement('span');
      tagText.className = 'tag-item-text';
      tagText.textContent = tag.startsWith('#') ? tag : `#${tag}`;
      
      // 添加删除按钮
      const deleteBtn = document.createElement('span');
      deleteBtn.className = 'tag-delete';
      deleteBtn.textContent = '×';
      deleteBtn.title = '删除标签';
      
      // 删除按钮点击事件
      deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation(); // 阻止事件冒泡，避免触发标签点击事件
        removeTagFromHistory(tag);
      });
      
      tagItem.appendChild(tagText);
      tagItem.appendChild(deleteBtn);
      
      // 点击标签项添加到输入框
      tagItem.addEventListener('click', function() {
        const tagsInput = document.getElementById('tags-input');
        const currentTags = tagsInput.value.trim().split(/\s+/).filter(t => t);
        
        // 获取完整的标签文本（包含#）
        const fullTag = tag.startsWith('#') ? tag : `#${tag}`;
        
        // 检查标签是否已存在
        const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
        const exists = currentTags.some(t => {
          const tWithoutHash = t.startsWith('#') ? t.substring(1) : t;
          return tWithoutHash.toLowerCase() === tagWithoutHash.toLowerCase();
        });
        
        if (!exists) {
          // 添加标签到输入框（保留#符号）
          if (currentTags.length > 0) {
            tagsInput.value = `${tagsInput.value.trim()} ${fullTag}`;
          } else {
            tagsInput.value = fullTag;
          }
        }
      });
      
      tagsHistoryContainer.appendChild(tagItem);
    });
  }

  // 从历史记录中删除标签
  function removeTagFromHistory(tagToRemove) {
    chrome.storage.sync.get(['tagsHistory'], function(data) {
      let tagsHistory = data.tagsHistory || [];
      
      // 移除#前缀进行比较
      const tagToRemoveWithoutHash = tagToRemove.startsWith('#') ? tagToRemove.substring(1) : tagToRemove;
      
      // 过滤掉要删除的标签
      tagsHistory = tagsHistory.filter(tag => {
        const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
        return tagWithoutHash.toLowerCase() !== tagToRemoveWithoutHash.toLowerCase();
      });
      
      // 保存更新后的历史记录
      chrome.storage.sync.set({ tagsHistory: tagsHistory }, function() {
        // 重新渲染标签历史
        renderTagsHistory(tagsHistory);
      });
    });
  }

  // 保存标签到历史记录
  function saveTagsToHistory(newTags) {
    chrome.storage.sync.get(['tagsHistory'], function(data) {
      let tagsHistory = data.tagsHistory || [];
      
      // 处理新标签
      newTags.forEach(tag => {
        // 移除#前缀
        const tagWithoutHash = tag.startsWith('#') ? tag.substring(1) : tag;
        
        // 检查标签是否已存在
        const existingIndex = tagsHistory.findIndex(t => {
          const tWithoutHash = t.startsWith('#') ? t.substring(1) : t;
          return tWithoutHash.toLowerCase() === tagWithoutHash.toLowerCase();
        });
        
        // 如果标签已存在，先移除它
        if (existingIndex !== -1) {
          tagsHistory.splice(existingIndex, 1);
        }
        
        // 将新标签添加到数组开头
        tagsHistory.unshift(tagWithoutHash);
      });
      
      // 限制历史记录大小为30个标签
      tagsHistory = tagsHistory.slice(0, 30);
      
      // 保存更新后的历史记录
      chrome.storage.sync.set({ tagsHistory: tagsHistory }, function() {
        // 重新渲染标签历史
        renderTagsHistory(tagsHistory);
      });
    });
  }

  // 主题切换功能
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle.addEventListener('click', function() {
    document.body.classList.toggle('dark-theme');
    
    // 保存用户主题偏好
    const isDarkTheme = document.body.classList.contains('dark-theme');
    chrome.storage.sync.set({ darkTheme: isDarkTheme });
    
    // 更新切换按钮图标
    updateThemeToggleIcon(isDarkTheme);
  });

  // 加载用户主题偏好
  chrome.storage.sync.get(['darkTheme'], function(data) {
    if (data.darkTheme) {
      document.body.classList.add('dark-theme');
      updateThemeToggleIcon(true);
    } else {
      updateThemeToggleIcon(false);
    }
  });

  // 更新主题切换按钮图标
  function updateThemeToggleIcon(isDarkTheme) {
    const iconSvg = themeToggle.querySelector('svg');
    if (isDarkTheme) {
      // 显示太阳图标
      iconSvg.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    } else {
      // 显示月亮图标
      iconSvg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
  }
});

// 显示通知的函数
function showNotification(message, isSuccess = true) {
  // 创建通知元素
  const notification = document.createElement('div');
  notification.className = `notification ${isSuccess ? 'success' : 'error'}`;
  
  // 创建图标
  const icon = document.createElement('span');
  icon.className = 'notification-icon';
  icon.textContent = isSuccess ? 'i' : '!';
  
  // 创建消息文本
  const text = document.createElement('span');
  text.textContent = message;
  
  // 组装通知
  notification.appendChild(icon);
  notification.appendChild(text);
  
  // 添加到AI总结区域
  const aiSection = document.querySelector('.section:nth-child(3)');
  aiSection.style.position = 'relative'; // 确保可以相对于此元素定位
  aiSection.appendChild(notification);
  
  // 3秒后自动移除
  setTimeout(() => {
    notification.classList.add('fade-out');
    setTimeout(() => {
      aiSection.removeChild(notification);
    }, 300);
  }, 2000);
} 