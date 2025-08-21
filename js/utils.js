// 工具函数模块
const Utils = {
  // 日志管理
  log: {
    info: (message, ...args) => {
      if (Utils.isDevelopment()) {
        console.log(`[Flomo Sender] ${message}`, ...args);
      }
    },
    error: (message, ...args) => {
      if (Utils.isDevelopment()) {
        console.error(`[Flomo Sender Error] ${message}`, ...args);
      }
    },
    warn: (message, ...args) => {
      if (Utils.isDevelopment()) {
        console.warn(`[Flomo Sender Warning] ${message}`, ...args);
      }
    }
  },

  // 环境检测
  isDevelopment: () => {
    return !('update_url' in chrome.runtime.getManifest());
  },

  // 存储操作封装
  storage: {
    get: (keys) => {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.get(keys, (result) => {
          if (chrome.runtime.lastError) {
            Utils.log.error('存储读取失败:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
          } else {
            resolve(result);
          }
        });
      });
    },

    set: (data) => {
      return new Promise((resolve, reject) => {
        chrome.storage.sync.set(data, () => {
          if (chrome.runtime.lastError) {
            Utils.log.error('存储写入失败:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError);
          } else {
            Utils.log.info('存储写入成功', data);
            resolve();
          }
        });
      });
    }
  },

  // DOM操作工具
  dom: {
    $(selector) {
      return document.querySelector(selector);
    },
    
    $$(selector) {
      return document.querySelectorAll(selector);
    },

    createElement(tag, className, textContent) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (textContent) element.textContent = textContent;
      return element;
    },

    show(element) {
      if (element) element.style.display = 'block';
    },

    hide(element) {
      if (element) element.style.display = 'none';
    }
  },

  // 防抖函数
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // 输入验证
  validation: {
    isValidUrl: (string) => {
      try {
        new URL(string);
        return true;
      } catch (_) {
        return false;
      }
    },

    isValidApiKey: (key) => {
      return key && key.trim().length > 0 && key.startsWith('sk-');
    },

    sanitizeInput: (input) => {
      return input.trim().replace(/[<>]/g, '');
    }
  },

  // 错误处理
  handleError: (error, context = '') => {
    Utils.log.error(`${context}: ${error.message}`, error);
    return {
      success: false,
      error: error.message,
      context
    };
  },

  // 格式化标签
  formatTags: (tagsString) => {
    return tagsString
      .split(/\s+/)
      .filter(tag => tag)
      .map(tag => tag.startsWith('#') ? tag : `#${tag}`)
      .join(' ');
  },

  // 内容截取
  truncateContent: (content, maxLength = CONFIG.API.MAX_CONTENT_LENGTH) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '\n\n[内容过长，已截断]';
  }
};

// 导出工具函数
if (typeof window !== 'undefined') {
  window.Utils = Utils;
}