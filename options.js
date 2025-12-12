document.addEventListener('DOMContentLoaded', function() {
  // 默认模型列表 - 更新为 DeepSeek
  const defaultModels = CONFIG.DEFAULT_MODELS;
  const defaultApiUrl = CONFIG.API.OPENAI_DEFAULT_URL;

  // DOM 元素
  const flomoApiUrlInput = document.getElementById('flomo-api-url');
  const openaiApiUrlInput = document.getElementById('openai-api-url');
  const openaiApiKeyInput = document.getElementById('openai-api-key');
  const aiPromptInput = document.getElementById('ai-prompt');
  const defaultModelSelect = document.getElementById('default-model');
  const modelListContainer = document.getElementById('model-list');
  const addModelBtn = document.getElementById('add-model-btn');
  const modelForm = document.getElementById('model-form');
  const modelFormTitle = document.getElementById('model-form-title');
  const modelNameInput = document.getElementById('model-name');
  const modelIdInput = document.getElementById('model-id');
  const saveModelBtn = document.getElementById('save-model');
  const cancelModelBtn = document.getElementById('cancel-model');
  const closeModelFormBtn = document.getElementById('close-model-form');
  const resetAiPromptBtn = document.getElementById('reset-ai-prompt');
  const saveBtn = document.getElementById('save-btn');

  // 当前编辑的模型索引
  let editingModelIndex = -1;
  // 模型列表
  let models = [];

  // 从存储中加载保存的设置
  loadSettings();

  // 初始化主题
  initTheme();

  // 添加事件监听器
  addModelBtn.addEventListener('click', showAddModelForm);
  closeModelFormBtn.addEventListener('click', hideModelForm);
  cancelModelBtn.addEventListener('click', hideModelForm);
  saveModelBtn.addEventListener('click', saveModel);
  if (resetAiPromptBtn) {
    resetAiPromptBtn.addEventListener('click', resetAiPromptToDefault);
  }
  saveBtn.addEventListener('click', saveSettings);

  // 加载设置
  function loadSettings() {
    chrome.storage.sync.get([
      'flomoApiUrl',
      'openaiApiUrl',
      'openaiApiKey',
      CONFIG.STORAGE_KEYS.AI_PROMPT,
      'models',
      'defaultModel',
      'darkTheme'
    ], function(data) {
      if (data.flomoApiUrl) {
        flomoApiUrlInput.value = data.flomoApiUrl;
      }

      // Reason: 设置默认 API URL 为 DeepSeek
      openaiApiUrlInput.value = data.openaiApiUrl || defaultApiUrl;

      if (data.openaiApiKey) {
        openaiApiKeyInput.value = data.openaiApiKey;
      }

      // Load AI prompt with default fallback
      if (aiPromptInput) {
        aiPromptInput.value = data.aiPrompt || CONFIG.AI_PROMPT;
      }

      // 加载模型列表
      models = data.models || defaultModels;

      // 加载主题
      if (data.darkTheme) {
        document.body.classList.add('dark-theme');
        updateThemeIcon(true);
      }

      // 渲染模型列表
      renderModelList();

      // 填充默认模型下拉框
      populateDefaultModelSelect(data.defaultModel);
    });
  }

  // 渲染模型列表
  function renderModelList() {
    modelListContainer.innerHTML = '';
    
    if (models.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'model-item';
      emptyMessage.textContent = '暂无模型配置，请点击"添加模型"按钮添加';
      modelListContainer.appendChild(emptyMessage);
      return;
    }
    
    models.forEach((model, index) => {
      const modelItem = document.createElement('div');
      modelItem.className = 'model-item';
      
      const modelInfo = document.createElement('div');
      modelInfo.className = 'model-info';
      
      const modelName = document.createElement('div');
      modelName.className = 'model-name';
      modelName.textContent = model.name;
      
      const modelId = document.createElement('div');
      modelId.className = 'model-id';
      modelId.textContent = model.id;
      
      modelInfo.appendChild(modelName);
      modelInfo.appendChild(modelId);
      
      const modelActions = document.createElement('div');
      modelActions.className = 'model-actions';
      
      const editBtn = document.createElement('button');
      editBtn.className = 'btn-small';
      editBtn.textContent = '编辑';
      editBtn.addEventListener('click', () => showEditModelForm(index));
      
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-small btn-danger';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', () => deleteModel(index));
      
      modelActions.appendChild(editBtn);
      modelActions.appendChild(deleteBtn);
      
      modelItem.appendChild(modelInfo);
      modelItem.appendChild(modelActions);
      
      modelListContainer.appendChild(modelItem);
    });
  }

  // 填充默认模型下拉框
  function populateDefaultModelSelect(defaultModelId) {
    defaultModelSelect.innerHTML = '';
    
    models.forEach(model => {
      const option = document.createElement('option');
      option.value = model.id;
      option.textContent = model.name;
      defaultModelSelect.appendChild(option);
    });
    
    if (defaultModelId) {
      defaultModelSelect.value = defaultModelId;
    } else if (models.length > 0) {
      defaultModelSelect.value = models[0].id;
    }
  }

  // 显示添加模型表单
  function showAddModelForm() {
    editingModelIndex = -1;
    modelFormTitle.textContent = '添加模型';
    modelNameInput.value = '';
    modelIdInput.value = '';
    modelForm.style.display = 'block';
  }

  // 显示编辑模型表单
  function showEditModelForm(index) {
    editingModelIndex = index;
    const model = models[index];
    
    modelFormTitle.textContent = '编辑模型';
    modelNameInput.value = model.name;
    modelIdInput.value = model.id;
    modelForm.style.display = 'block';
  }

  // 隐藏模型表单
  function hideModelForm() {
    modelForm.style.display = 'none';
    modelNameInput.value = '';
    modelIdInput.value = '';
    editingModelIndex = -1;
  }

  // 保存模型
  function saveModel() {
    const name = modelNameInput.value.trim();
    const id = modelIdInput.value.trim();
    
    if (!name || !id) {
      alert('请填写模型名称和ID');
      return;
    }
    
    if (editingModelIndex === -1) {
      // 添加新模型
      models.push({ name, id });
    } else {
      // 更新现有模型
      models[editingModelIndex] = { name, id };
    }
    
    // 更新界面
    renderModelList();
    populateDefaultModelSelect(defaultModelSelect.value);
    hideModelForm();
  }

  // 删除模型
  function deleteModel(index) {
    if (confirm('确定要删除这个模型吗？')) {
      models.splice(index, 1);
      renderModelList();
      populateDefaultModelSelect();
    }
  }

  // 保存设置
  function saveSettings() {
    const flomoApiUrl = flomoApiUrlInput.value.trim();
    const openaiApiUrl = openaiApiUrlInput.value.trim();
    const openaiApiKey = openaiApiKeyInput.value.trim();
    const aiPrompt = (aiPromptInput ? aiPromptInput.value.trim() : '') || CONFIG.AI_PROMPT;
    const defaultModel = defaultModelSelect.value;

    // 简单验证
    if (!flomoApiUrl) {
      showToast('请输入 Flomo API URL', false);
      return;
    }

    // 保存设置到存储
    chrome.storage.sync.set({
      flomoApiUrl: flomoApiUrl,
      openaiApiUrl: openaiApiUrl,
      openaiApiKey: openaiApiKey,
      [CONFIG.STORAGE_KEYS.AI_PROMPT]: aiPrompt,
      models: models,
      defaultModel: defaultModel
    }, function() {
      // 显示成功 Toast
      showToast('设置已保存成功', true);
    });
  }

  // Reset AI prompt to default
  function resetAiPromptToDefault() {
    if (!aiPromptInput) return;
    aiPromptInput.value = CONFIG.AI_PROMPT;
    showToast('已恢复默认提示词', true);
  }

  // 主题切换功能
  function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', async function(e) {
        e.preventDefault();
        e.stopPropagation();

        document.body.classList.toggle('dark-theme');
        const isDarkTheme = document.body.classList.contains('dark-theme');

        await chrome.storage.sync.set({ darkTheme: isDarkTheme });
        updateThemeIcon(isDarkTheme);

        Utils.log.info('主题已切换:', isDarkTheme ? '暗色' : '亮色');
      });
    }
  }

  // 更新主题图标
  function updateThemeIcon(isDarkTheme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const iconSvg = themeToggle.querySelector('svg');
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

  // Toast 提示
  function showToast(message, isSuccess = true) {
    // 移除已存在的 toast
    const existingToast = document.querySelector('.success-toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'success-toast';
    toast.textContent = message;
    toast.style.background = isSuccess ? 'var(--color-moss)' : 'var(--color-accent)';
    document.body.appendChild(toast);

    setTimeout(function() {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(function() {
        toast.remove();
      }, 300);
    }, 2000);
  }
}); 