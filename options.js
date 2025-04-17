document.addEventListener('DOMContentLoaded', function() {
  // 默认模型列表
  const defaultModels = [
    { name: 'GPT-3.5 Turbo', id: 'gpt-3.5-turbo' },
    { name: 'GPT-4', id: 'gpt-4' },
    { name: 'GPT-4 Turbo', id: 'gpt-4-turbo' }
  ];

  // DOM 元素
  const flomoApiUrlInput = document.getElementById('flomo-api-url');
  const openaiApiUrlInput = document.getElementById('openai-api-url');
  const openaiApiKeyInput = document.getElementById('openai-api-key');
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
  const saveBtn = document.getElementById('save-btn');
  const successMessage = document.getElementById('success-message');

  // 当前编辑的模型索引
  let editingModelIndex = -1;
  // 模型列表
  let models = [];

  // 从存储中加载保存的设置
  loadSettings();

  // 添加事件监听器
  addModelBtn.addEventListener('click', showAddModelForm);
  closeModelFormBtn.addEventListener('click', hideModelForm);
  cancelModelBtn.addEventListener('click', hideModelForm);
  saveModelBtn.addEventListener('click', saveModel);
  saveBtn.addEventListener('click', saveSettings);

  // 加载设置
  function loadSettings() {
    chrome.storage.sync.get(['flomoApiUrl', 'openaiApiUrl', 'openaiApiKey', 'models', 'defaultModel'], function(data) {
      if (data.flomoApiUrl) {
        flomoApiUrlInput.value = data.flomoApiUrl;
      }
      
      if (data.openaiApiUrl) {
        openaiApiUrlInput.value = data.openaiApiUrl;
      }
      
      if (data.openaiApiKey) {
        openaiApiKeyInput.value = data.openaiApiKey;
      }
      
      // 加载模型列表
      models = data.models || defaultModels;
      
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
    const defaultModel = defaultModelSelect.value;

    // 简单验证
    if (!flomoApiUrl) {
      alert('请输入Flomo API URL');
      return;
    }

    // 保存设置到存储
    chrome.storage.sync.set({
      flomoApiUrl: flomoApiUrl,
      openaiApiUrl: openaiApiUrl,
      openaiApiKey: openaiApiKey,
      models: models,
      defaultModel: defaultModel
    }, function() {
      // 显示成功消息
      successMessage.style.display = 'block';
      
      // 3秒后隐藏成功消息
      setTimeout(function() {
        successMessage.style.display = 'none';
      }, 3000);
    });
  }
}); 