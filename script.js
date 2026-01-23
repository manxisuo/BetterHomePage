// 获取DOM元素
const shortcutsGrid = document.getElementById('shortcutsGrid');
const addShortcutBtn = document.getElementById('addShortcutBtn');
const importShortcutsBtn = document.getElementById('importShortcutsBtn');
const exportShortcutsBtn = document.getElementById('exportShortcutsBtn');
const importFileInput = document.getElementById('importFileInput');
const addModal = document.getElementById('addModal');
const editModal = document.getElementById('editModal');
const closeModal = document.getElementById('closeModal');
const closeEditModal = document.getElementById('closeEditModal');

// 表单元素
const shortcutName = document.getElementById('shortcutName');
const shortcutUrl = document.getElementById('shortcutUrl');
const shortcutIcon = document.getElementById('shortcutIcon');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');

const editShortcutName = document.getElementById('editShortcutName');
const editShortcutUrl = document.getElementById('editShortcutUrl');
const editShortcutIcon = document.getElementById('editShortcutIcon');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const deleteBtn = document.getElementById('deleteBtn');

// 背景设置元素
const settingsBtn = document.getElementById('settingsBtn');
const bgModal = document.getElementById('bgModal');
const bgImageInput = document.getElementById('bgImageInput');
const bgPreview = document.getElementById('bgPreview');
const useGradient = document.getElementById('useGradient');
const enableGlassEffect = document.getElementById('enableGlassEffect');
const saveBgBtn = document.getElementById('saveBgBtn');
const cancelBgBtn = document.getElementById('cancelBgBtn');
const closeBgModal = document.getElementById('closeBgModal');
const removeBgBtn = document.getElementById('removeBgBtn');
const fileInfo = document.getElementById('fileInfo');

let currentEditIndex = -1;
let shortcuts = [];
let selectedBgImage = null;

// 待办事项元素
const todosList = document.getElementById('todosList');
const addTodoBtn = document.getElementById('addTodoBtn');
const addTodoModal = document.getElementById('addTodoModal');
const editTodoModal = document.getElementById('editTodoModal');
const todoText = document.getElementById('todoText');
const editTodoText = document.getElementById('editTodoText');
const saveTodoBtn = document.getElementById('saveTodoBtn');
const cancelTodoBtn = document.getElementById('cancelTodoBtn');
const saveEditTodoBtn = document.getElementById('saveEditTodoBtn');
const cancelEditTodoBtn = document.getElementById('cancelEditTodoBtn');
const deleteTodoBtn = document.getElementById('deleteTodoBtn');
const closeAddTodoModal = document.getElementById('closeAddTodoModal');
const closeEditTodoModal = document.getElementById('closeEditTodoModal');
const todoColorPicker = document.getElementById('todoColorPicker');
const editTodoColorPicker = document.getElementById('editTodoColorPicker');

let selectedTodoColor = '#ffffff';
let selectedEditTodoColor = '#ffffff';

// 命令面板元素
const commandPalette = document.getElementById('commandPalette');
const commandInput = document.getElementById('commandInput');
const commandList = document.getElementById('commandList');

let todos = [];
let currentEditTodoIndex = -1;
let selectedCommandIndex = -1;

// 笔记元素
const notesTextarea = document.getElementById('notesTextarea');
const notesPreview = document.getElementById('notesPreview');
const notesModeBtn = document.getElementById('notesModeBtn');
let notesMode = 'text'; // 'text' 或 'markdown'

// 文件浏览器元素
const selectFolderBtn = document.getElementById('selectFolderBtn');
const filebrowserContent = document.getElementById('filebrowserContent');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  // 先加载背景，确保背景已应用
  loadBackground();
  loadGlassEffect();
  
  loadShortcuts();
  loadTodos();
  loadNotes();
  initCommandPalette();
  initColorPickers();
  initNotes();
  initFileBrowser();
  initTabs();
  
  // 确保页面已显示
  document.body.classList.add('bg-loaded');
});

// 从localStorage加载快捷方式
function loadShortcuts() {
  chrome.storage.local.get(['shortcuts', 'initialized'], (result) => {
    // 如果已经有保存的快捷方式，使用保存的
    if (result.shortcuts && result.shortcuts.length > 0) {
      shortcuts = result.shortcuts;
      renderShortcuts();
    } 
    // 如果还没有初始化过，加载默认快捷方式
    else if (!result.initialized) {
      loadDefaultShortcuts();
      // 标记为已初始化
      chrome.storage.local.set({ initialized: true });
    } 
    // 如果已初始化但没有快捷方式，显示空列表
    else {
      shortcuts = [];
      renderShortcuts();
    }
  });
}

// 保存快捷方式到localStorage
function saveShortcuts() {
  chrome.storage.local.set({ shortcuts: shortcuts }, () => {
    renderShortcuts();
  });
}

// 加载默认快捷方式
function loadDefaultShortcuts() {
  shortcuts = [
    { name: 'GitHub', url: 'https://github.com', icon: 'https://github.githubassets.com/favicons/favicon.png' },
    { name: 'Google', url: 'https://www.google.com', icon: 'https://www.google.com/favicon.ico' },
    { name: 'Bing', url: 'https://www.bing.com', icon: 'https://www.bing.com/favicon.ico' },
    { name: 'YouTube', url: 'https://www.youtube.com', icon: 'https://www.youtube.com/favicon.ico' }
  ];
  saveShortcuts();
}

// 渲染快捷方式
function renderShortcuts() {
  shortcutsGrid.innerHTML = '';
  
  shortcuts.forEach((shortcut, index) => {
    // 创建包装器
    const wrapper = document.createElement('div');
    wrapper.className = 'shortcut-wrapper';
    wrapper.draggable = true;
    wrapper.dataset.index = index;
    
    // 拖拽开始
    let dragStarted = false;
    wrapper.addEventListener('dragstart', (e) => {
      dragStarted = true;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/html', wrapper.innerHTML);
      e.dataTransfer.setData('text/plain', index.toString());
      wrapper.classList.add('dragging');
      setTimeout(() => {
        wrapper.style.opacity = '0.5';
      }, 0);
    });
    
    // 拖拽结束
    wrapper.addEventListener('dragend', (e) => {
      wrapper.classList.remove('dragging');
      wrapper.style.opacity = '1';
      // 移除所有拖拽相关的样式
      document.querySelectorAll('.shortcut-wrapper').forEach(w => {
        w.classList.remove('drag-over');
      });
      setTimeout(() => {
        dragStarted = false;
      }, 100);
    });
    
    // 拖拽进入
    wrapper.addEventListener('dragenter', (e) => {
      e.preventDefault();
      if (!wrapper.classList.contains('dragging')) {
        wrapper.classList.add('drag-over');
      }
    });
    
    // 拖拽离开
    wrapper.addEventListener('dragleave', (e) => {
      wrapper.classList.remove('drag-over');
    });
    
    // 拖拽悬停
    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!wrapper.classList.contains('dragging')) {
        wrapper.classList.add('drag-over');
      }
    });
    
    // 放置
    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      wrapper.classList.remove('drag-over');
      
      const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
      const targetIndex = parseInt(wrapper.dataset.index);
      
      if (draggedIndex !== targetIndex) {
        // 重新排序数组
        const draggedItem = shortcuts[draggedIndex];
        shortcuts.splice(draggedIndex, 1);
        shortcuts.splice(targetIndex, 0, draggedItem);
        saveShortcuts();
      }
    });
    
    const shortcutItem = document.createElement('div');
    shortcutItem.className = 'shortcut-item';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.innerHTML = '✎';
    editBtn.title = '编辑';
    editBtn.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      // 使用当前索引（从wrapper获取，因为拖拽后索引会更新）
      const currentIndex = parseInt(wrapper.dataset.index);
      openEditModal(currentIndex);
    };
    
    // 编辑按钮不触发拖拽
    editBtn.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      wrapper.draggable = false;
    });
    
    editBtn.addEventListener('mouseup', () => {
      wrapper.draggable = true;
    });
    
    const icon = document.createElement('div');
    icon.className = 'shortcut-icon';
    if (shortcut.icon) {
      const img = document.createElement('img');
      img.src = shortcut.icon;
      img.alt = shortcut.name;
      img.draggable = false; // 防止图标拖拽
      img.onerror = () => {
        icon.textContent = shortcut.name.charAt(0).toUpperCase();
      };
      icon.appendChild(img);
    } else {
      icon.textContent = shortcut.name.charAt(0).toUpperCase();
    }
    
    const name = document.createElement('div');
    name.className = 'shortcut-name';
    name.textContent = shortcut.name;
    
    shortcutItem.appendChild(editBtn);
    shortcutItem.appendChild(icon);
    
    shortcutItem.onclick = (e) => {
      // 检查是否刚刚完成拖拽（通过检查dragging类）
      if (!wrapper.classList.contains('dragging')) {
        openShortcut(shortcut.url);
      }
    };
    
    wrapper.appendChild(shortcutItem);
    wrapper.appendChild(name);
    
    shortcutsGrid.appendChild(wrapper);
  });
}

// 打开快捷方式
function openShortcut(url) {
  if (!url) return;
  
  // 处理各种协议
  let fullUrl = url.trim();
  
  // 如果已经是完整URL（包含协议），直接使用
  if (fullUrl.match(/^[a-zA-Z][a-zA-Z\d+\-.]*:/)) {
    // 支持 http, https, file, 以及各种自定义协议（vscode://, steam:// 等）
    window.open(fullUrl, '_blank');
    return;
  }
  
  // 处理 file:// 协议（本地文件）
  if (fullUrl.startsWith('file://') || fullUrl.startsWith('/') || /^[A-Za-z]:\\/.test(fullUrl)) {
    // Windows路径格式：C:\path\to\file
    if (/^[A-Za-z]:\\/.test(fullUrl)) {
      fullUrl = 'file:///' + fullUrl.replace(/\\/g, '/');
    } else if (fullUrl.startsWith('/')) {
      fullUrl = 'file://' + fullUrl;
    }
    // 注意：由于安全限制，file:// 协议可能无法直接打开
    // 尝试打开，如果失败会显示错误
    try {
      window.open(fullUrl, '_blank');
    } catch (e) {
      alert('由于浏览器安全限制，无法直接打开本地文件。\n\n建议使用以下方式：\n1. 使用应用程序的自定义协议（如 vscode://, steam://）\n2. 在Windows中创建URL快捷方式');
    }
    return;
  }
  
  // 处理命令行（通过自定义协议）
  if (fullUrl.startsWith('cmd://') || fullUrl.startsWith('powershell://')) {
    // 提取命令
    const command = fullUrl.replace(/^(cmd|powershell):\/\//, '');
    // 创建临时的 .bat 或 .ps1 文件并执行（需要用户交互）
    alert('命令行执行需要额外配置。\n\n命令: ' + command + '\n\n建议：\n1. 创建批处理文件(.bat)\n2. 使用URL Scheme指向批处理文件');
    return;
  }
  
  // 默认添加 https://
  if (!fullUrl.startsWith('http://') && !fullUrl.startsWith('https://')) {
    fullUrl = 'https://' + fullUrl;
  }
  
  window.open(fullUrl, '_blank');
}

// 打开添加模态框
addShortcutBtn.onclick = () => {
  shortcutName.value = '';
  shortcutUrl.value = '';
  shortcutIcon.value = '';
  addModal.classList.add('show');
};

// 关闭添加模态框
closeModal.onclick = () => {
  addModal.classList.remove('show');
};

cancelBtn.onclick = () => {
  addModal.classList.remove('show');
};

// 保存新快捷方式
saveBtn.onclick = () => {
  const name = shortcutName.value.trim();
  const url = shortcutUrl.value.trim();
  const icon = shortcutIcon.value.trim();
  
  if (!name || !url) {
    alert('请填写名称和网址');
    return;
  }
  
  shortcuts.push({ name, url, icon: icon || '' });
  saveShortcuts();
  addModal.classList.remove('show');
};

// 打开编辑模态框
function openEditModal(index) {
  currentEditIndex = index;
  const shortcut = shortcuts[index];
  editShortcutName.value = shortcut.name;
  editShortcutUrl.value = shortcut.url;
  editShortcutIcon.value = shortcut.icon || '';
  editModal.classList.add('show');
}

// 关闭编辑模态框
closeEditModal.onclick = () => {
  editModal.classList.remove('show');
};

cancelEditBtn.onclick = () => {
  editModal.classList.remove('show');
};

// 保存编辑
saveEditBtn.onclick = () => {
  const name = editShortcutName.value.trim();
  const url = editShortcutUrl.value.trim();
  const icon = editShortcutIcon.value.trim();
  
  if (!name || !url) {
    alert('请填写名称和网址');
    return;
  }
  
  if (currentEditIndex >= 0) {
    shortcuts[currentEditIndex] = { name, url, icon: icon || '' };
    saveShortcuts();
    editModal.classList.remove('show');
  }
};

// 删除快捷方式
deleteBtn.onclick = () => {
  if (currentEditIndex >= 0) {
    if (confirm('确定要删除这个快捷方式吗？')) {
      shortcuts.splice(currentEditIndex, 1);
      saveShortcuts();
      editModal.classList.remove('show');
    }
  }
};

// 导出快捷方式
function exportShortcuts() {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    shortcuts: shortcuts
  };
  
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shortcuts_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 导入快捷方式
function importShortcuts(file) {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      
      // 验证数据格式
      if (!data.shortcuts || !Array.isArray(data.shortcuts)) {
        alert('文件格式不正确：缺少 shortcuts 数组');
        return;
      }
      
      // 验证每个快捷方式的格式
      const validShortcuts = data.shortcuts.filter(item => {
        return item && typeof item.name === 'string' && typeof item.url === 'string';
      });
      
      if (validShortcuts.length === 0) {
        alert('文件中没有有效的快捷方式');
        return;
      }
      
      // 询问用户是替换还是合并
      const action = confirm(
        `找到 ${validShortcuts.length} 个快捷方式。\n\n` +
        `点击"确定"替换现有快捷方式\n` +
        `点击"取消"合并到现有快捷方式`
      );
      
      if (action) {
        // 替换
        shortcuts = validShortcuts;
      } else {
        // 合并（去重：如果URL相同则跳过）
        const existingUrls = new Set(shortcuts.map(s => s.url));
        const newShortcuts = validShortcuts.filter(s => !existingUrls.has(s.url));
        shortcuts = [...shortcuts, ...newShortcuts];
      }
      
      saveShortcuts();
      alert(`成功导入 ${validShortcuts.length} 个快捷方式！`);
      
    } catch (error) {
      alert('文件解析失败：' + error.message);
    }
  };
  
  reader.onerror = () => {
    alert('文件读取失败');
  };
  
  reader.readAsText(file);
}

// 导出按钮事件
exportShortcutsBtn.onclick = () => {
  if (shortcuts.length === 0) {
    alert('当前没有快捷方式可导出');
    return;
  }
  exportShortcuts();
};

// 导入按钮事件
importShortcutsBtn.onclick = () => {
  importFileInput.click();
};

// 文件选择事件
importFileInput.onchange = (e) => {
  const file = e.target.files[0];
  if (file) {
    importShortcuts(file);
    // 清空input，以便可以重复选择同一文件
    importFileInput.value = '';
  }
};

// 加载背景
function loadBackground() {
  chrome.storage.local.get(['backgroundImage', 'useGradientBg'], (result) => {
    // 移除head中可能存在的旧样式
    const oldStyle = document.getElementById('custom-bg-style');
    if (oldStyle) {
      oldStyle.remove();
    }
    
    if (result.backgroundImage && !result.useGradientBg) {
      // 有自定义背景
      const style = document.createElement('style');
      style.id = 'custom-bg-style';
      style.textContent = `
        body { 
          background-image: url(${result.backgroundImage}) !important;
          background-size: cover !important;
          background-position: center !important;
          background-repeat: no-repeat !important;
          background-attachment: fixed !important;
        }
        body::before { opacity: 0 !important; }
      `;
      document.head.appendChild(style);
      document.documentElement.classList.add('has-custom-bg');
      document.body.classList.add('has-custom-bg');
    } else {
      // 使用默认渐变背景
      document.documentElement.classList.remove('has-custom-bg');
      document.body.style.backgroundImage = '';
      document.body.classList.remove('has-custom-bg');
    }
  });
}

// 保存背景
function saveBackground() {
  const data = {
    backgroundImage: selectedBgImage,
    useGradientBg: useGradient.checked,
    glassEffect: enableGlassEffect.checked
  };
  
  chrome.storage.local.set(data, () => {
    loadBackground();
    loadGlassEffect();
    bgModal.classList.remove('show');
    selectedBgImage = null;
    bgImageInput.value = '';
    bgPreview.style.backgroundImage = '';
    fileInfo.textContent = '';
  });
}

// 加载毛玻璃效果设置
function loadGlassEffect() {
  chrome.storage.local.get(['glassEffect'], (result) => {
    const enabled = result.glassEffect !== false; // 默认启用
    if (enabled) {
      document.documentElement.classList.add('glass-effect-enabled');
      document.documentElement.classList.remove('glass-effect-disabled');
    } else {
      document.documentElement.classList.add('glass-effect-disabled');
      document.documentElement.classList.remove('glass-effect-enabled');
    }
  });
}

// 清除背景
function removeBackground() {
  chrome.storage.local.remove(['backgroundImage', 'useGradientBg'], () => {
    loadBackground();
    loadGlassEffect(); // 保持毛玻璃效果设置
    bgModal.classList.remove('show');
    selectedBgImage = null;
    bgImageInput.value = '';
    bgPreview.style.backgroundImage = '';
    fileInfo.textContent = '';
    useGradient.checked = false;
  });
}

// 打开背景设置模态框
settingsBtn.onclick = () => {
  chrome.storage.local.get(['backgroundImage', 'useGradientBg', 'glassEffect'], (result) => {
    if (result.backgroundImage) {
      bgPreview.style.backgroundImage = `url(${result.backgroundImage})`;
      selectedBgImage = result.backgroundImage;
    }
    useGradient.checked = result.useGradientBg || false;
    enableGlassEffect.checked = result.glassEffect !== false; // 默认启用
  });
  bgModal.classList.add('show');
};

// 关闭背景设置模态框
closeBgModal.onclick = () => {
  bgModal.classList.remove('show');
  selectedBgImage = null;
  bgImageInput.value = '';
  bgPreview.style.backgroundImage = '';
  fileInfo.textContent = '';
};

cancelBgBtn.onclick = () => {
  bgModal.classList.remove('show');
  selectedBgImage = null;
  bgImageInput.value = '';
  bgPreview.style.backgroundImage = '';
  fileInfo.textContent = '';
};

// 选择背景图片
bgImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    // 检查文件大小（限制为5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert('图片文件太大，请选择小于5MB的图片');
      bgImageInput.value = '';
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      selectedBgImage = event.target.result;
      bgPreview.style.backgroundImage = `url(${selectedBgImage})`;
      fileInfo.textContent = `已选择: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
    };
    reader.readAsDataURL(file);
  }
});

// 保存背景
saveBgBtn.onclick = () => {
  const glassEffectEnabled = enableGlassEffect.checked;
  
  if (useGradient.checked) {
    // 使用渐变背景
    chrome.storage.local.set({ 
      useGradientBg: true, 
      backgroundImage: null,
      glassEffect: glassEffectEnabled
    }, () => {
      loadBackground();
      loadGlassEffect();
      bgModal.classList.remove('show');
      selectedBgImage = null;
      bgImageInput.value = '';
      bgPreview.style.backgroundImage = '';
      fileInfo.textContent = '';
    });
  } else if (selectedBgImage) {
    saveBackground();
  } else {
    // 如果没有选择新图片，保持当前背景，但更新毛玻璃效果设置
    chrome.storage.local.get(['backgroundImage'], (result) => {
      if (result.backgroundImage) {
        chrome.storage.local.set({ 
          useGradientBg: false,
          glassEffect: glassEffectEnabled
        }, () => {
          loadBackground();
          loadGlassEffect();
          bgModal.classList.remove('show');
        });
      } else {
        // 只更新毛玻璃效果设置
        chrome.storage.local.set({ glassEffect: glassEffectEnabled }, () => {
          loadGlassEffect();
          bgModal.classList.remove('show');
        });
      }
    });
  }
};

// 清除背景
removeBgBtn.onclick = () => {
  if (confirm('确定要清除自定义背景吗？')) {
    removeBackground();
  }
};

// 点击模态框外部关闭（使用 mousedown 而不是 click，避免在窗口外松开鼠标时关闭）
let mouseDownTarget = null;

window.addEventListener('mousedown', (event) => {
  mouseDownTarget = event.target;
});

window.addEventListener('mouseup', (event) => {
  // 只有当按下和松开都在同一个模态框外部时，才关闭
  if (mouseDownTarget === event.target) {
    if (event.target === addModal) {
      addModal.classList.remove('show');
    }
    if (event.target === editModal) {
      editModal.classList.remove('show');
    }
    if (event.target === bgModal) {
      bgModal.classList.remove('show');
      selectedBgImage = null;
      bgImageInput.value = '';
      bgPreview.style.backgroundImage = '';
      fileInfo.textContent = '';
    }
    if (event.target === addTodoModal) {
      addTodoModal.classList.remove('show');
    }
    if (event.target === editTodoModal) {
      editTodoModal.classList.remove('show');
    }
    if (event.target === commandPalette) {
      closeCommandPalette();
    }
  }
  mouseDownTarget = null;
});

// ==================== 待办事项功能 ====================

// 加载待办事项
function loadTodos() {
  chrome.storage.local.get(['todos'], (result) => {
    todos = result.todos || [];
    renderTodos();
  });
}

// 保存待办事项
function saveTodos() {
  chrome.storage.local.set({ todos: todos }, () => {
    renderTodos();
  });
}

// 渲染待办事项
function renderTodos() {
  todosList.innerHTML = '';
  
  if (todos.length === 0) {
    return;
  }
  
  todos.forEach((todo, index) => {
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // 应用背景颜色
    const bgColor = todo.color || '#ffffff';
    todoItem.style.background = bgColor;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.onchange = () => {
      toggleTodo(index);
    };
    
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;
    
    const editBtn = document.createElement('button');
    editBtn.className = 'todo-edit-btn';
    editBtn.innerHTML = '✎';
    editBtn.title = '编辑';
    editBtn.onclick = (e) => {
      e.stopPropagation();
      openEditTodoModal(index);
    };
    
    todoItem.appendChild(checkbox);
    todoItem.appendChild(text);
    todoItem.appendChild(editBtn);
    
    todosList.appendChild(todoItem);
  });
}

// 切换待办完成状态
function toggleTodo(index) {
  todos[index].completed = !todos[index].completed;
  saveTodos();
}

// 初始化颜色选择器
function initColorPickers() {
  // 添加待办颜色选择器
  todoColorPicker.querySelectorAll('.color-option').forEach(option => {
    option.onclick = () => {
      todoColorPicker.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      selectedTodoColor = option.dataset.color;
    };
  });
  
  // 编辑待办颜色选择器
  editTodoColorPicker.querySelectorAll('.color-option').forEach(option => {
    option.onclick = () => {
      editTodoColorPicker.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      selectedEditTodoColor = option.dataset.color;
    };
  });
  
  // 默认选中白色
  todoColorPicker.querySelector('.color-option[data-color="#ffffff"]').classList.add('selected');
  editTodoColorPicker.querySelector('.color-option[data-color="#ffffff"]').classList.add('selected');
}

// 打开添加待办模态框
addTodoBtn.onclick = () => {
  todoText.value = '';
  selectedTodoColor = '#ffffff';
  // 重置颜色选择器
  todoColorPicker.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
  todoColorPicker.querySelector('.color-option[data-color="#ffffff"]').classList.add('selected');
  addTodoModal.classList.add('show');
  todoText.focus();
};

// 关闭添加待办模态框
closeAddTodoModal.onclick = () => {
  addTodoModal.classList.remove('show');
};

cancelTodoBtn.onclick = () => {
  addTodoModal.classList.remove('show');
};

// 保存新待办
saveTodoBtn.onclick = () => {
  const text = todoText.value.trim();
  if (!text) {
    alert('请输入待办内容');
    return;
  }
  
  todos.push({ text, completed: false, color: selectedTodoColor });
  saveTodos();
  addTodoModal.classList.remove('show');
};

// 打开编辑待办模态框
function openEditTodoModal(index) {
  currentEditTodoIndex = index;
  const todo = todos[index];
  editTodoText.value = todo.text;
  selectedEditTodoColor = todo.color || '#ffffff';
  
  // 设置颜色选择器
  editTodoColorPicker.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('selected'));
  const selectedOption = editTodoColorPicker.querySelector(`.color-option[data-color="${selectedEditTodoColor}"]`);
  if (selectedOption) {
    selectedOption.classList.add('selected');
  } else {
    editTodoColorPicker.querySelector('.color-option[data-color="#ffffff"]').classList.add('selected');
    selectedEditTodoColor = '#ffffff';
  }
  
  editTodoModal.classList.add('show');
  editTodoText.focus();
}

// 关闭编辑待办模态框
closeEditTodoModal.onclick = () => {
  editTodoModal.classList.remove('show');
};

cancelEditTodoBtn.onclick = () => {
  editTodoModal.classList.remove('show');
};

// 保存编辑
saveEditTodoBtn.onclick = () => {
  const text = editTodoText.value.trim();
  if (!text) {
    alert('请输入待办内容');
    return;
  }
  
  if (currentEditTodoIndex >= 0) {
    todos[currentEditTodoIndex].text = text;
    todos[currentEditTodoIndex].color = selectedEditTodoColor;
    saveTodos();
    editTodoModal.classList.remove('show');
  }
};

// 删除待办
deleteTodoBtn.onclick = () => {
  if (currentEditTodoIndex >= 0) {
    if (confirm('确定要删除这个待办事项吗？')) {
      todos.splice(currentEditTodoIndex, 1);
      saveTodos();
      editTodoModal.classList.remove('show');
    }
  }
};

// 待办事项输入框回车保存
todoText.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveTodoBtn.click();
  }
});

editTodoText.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveEditTodoBtn.click();
  }
});

// ==================== 快捷命令面板功能 ====================

// 初始化命令面板
function initCommandPalette() {
  // 快捷键 Ctrl+K 或 Cmd+K 打开命令面板
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openCommandPalette();
    }
    if (e.key === 'Escape' && commandPalette.classList.contains('show')) {
      closeCommandPalette();
    }
  });
  
  // 命令输入框事件
  commandInput.addEventListener('input', () => {
    filterCommands();
  });
  
  commandInput.addEventListener('keydown', (e) => {
    handleCommandKeydown(e);
  });
  
  // 点击外部关闭
  commandPalette.addEventListener('click', (e) => {
    if (e.target === commandPalette) {
      closeCommandPalette();
    }
  });
}

// 打开命令面板
function openCommandPalette() {
  commandPalette.classList.add('show');
  commandInput.value = '';
  selectedCommandIndex = -1;
  renderCommands();
  setTimeout(() => commandInput.focus(), 100);
}

// 关闭命令面板
function closeCommandPalette() {
  commandPalette.classList.remove('show');
  commandInput.value = '';
  selectedCommandIndex = -1;
}

// 获取命令列表
function getCommands() {
  const commands = [
    {
      id: 'add-shortcut',
      title: '添加快捷方式',
      desc: '添加新的网站快捷方式',
      icon: '🔗',
      action: () => {
        closeCommandPalette();
        addShortcutBtn.click();
      }
    },
    {
      id: 'add-todo',
      title: '添加待办事项',
      desc: '添加新的待办任务',
      icon: '✓',
      action: () => {
        closeCommandPalette();
        addTodoBtn.click();
      }
    },
    {
      id: 'settings',
      title: '设置',
      desc: '打开背景设置',
      icon: '⚙',
      action: () => {
        closeCommandPalette();
        settingsBtn.click();
      }
    }
  ];
  
  // 添加快捷方式命令
  shortcuts.forEach((shortcut, index) => {
    commands.push({
      id: `open-shortcut-${index}`,
      title: `打开 ${shortcut.name}`,
      desc: shortcut.url,
      icon: '🌐',
      action: () => {
        closeCommandPalette();
        openShortcut(shortcut.url);
      }
    });
  });
  
  return commands;
}

// 渲染命令列表
function renderCommands(query = '') {
  const commands = getCommands();
  const filtered = query 
    ? commands.filter(cmd => 
        cmd.title.toLowerCase().includes(query.toLowerCase()) ||
        cmd.desc.toLowerCase().includes(query.toLowerCase())
      )
    : commands;
  
  commandList.innerHTML = '';
  
  if (filtered.length === 0) {
    commandList.innerHTML = '<div class="command-item" style="justify-content: center; color: #999;">未找到匹配的命令</div>';
    return;
  }
  
  filtered.forEach((cmd, index) => {
    const item = document.createElement('div');
    item.className = `command-item ${index === selectedCommandIndex ? 'selected' : ''}`;
    item.onclick = () => {
      cmd.action();
    };
    
    item.innerHTML = `
      <div class="command-icon">${cmd.icon}</div>
      <div class="command-info">
        <div class="command-title">${cmd.title}</div>
        <div class="command-desc">${cmd.desc}</div>
      </div>
    `;
    
    commandList.appendChild(item);
  });
  
  // 重置选中索引
  if (selectedCommandIndex >= filtered.length) {
    selectedCommandIndex = -1;
  }
}

// 过滤命令
function filterCommands() {
  const query = commandInput.value.trim();
  selectedCommandIndex = -1;
  renderCommands(query);
}

// 处理命令面板键盘事件
function handleCommandKeydown(e) {
  const items = commandList.querySelectorAll('.command-item');
  
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedCommandIndex = (selectedCommandIndex + 1) % items.length;
    updateSelectedCommand();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedCommandIndex = selectedCommandIndex <= 0 ? items.length - 1 : selectedCommandIndex - 1;
    updateSelectedCommand();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (selectedCommandIndex >= 0 && items[selectedCommandIndex]) {
      items[selectedCommandIndex].click();
    } else if (items.length > 0) {
      items[0].click();
    }
  }
}

// 更新选中的命令
function updateSelectedCommand() {
  const items = commandList.querySelectorAll('.command-item');
  items.forEach((item, index) => {
    if (index === selectedCommandIndex) {
      item.classList.add('selected');
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      item.classList.remove('selected');
    }
  });
}

// ==================== 笔记功能 ====================

// 加载笔记
function loadNotes() {
  chrome.storage.local.get(['notes', 'notesMode'], (result) => {
    if (result.notes) {
      notesTextarea.value = result.notes;
    }
    if (result.notesMode) {
      notesMode = result.notesMode;
      updateNotesMode();
    } else {
      updateNotesMode();
    }
  });
}

// 保存笔记
function saveNotes() {
  const content = notesTextarea.value;
  chrome.storage.local.set({ notes: content });
  if (notesMode === 'markdown') {
    renderMarkdown();
  }
}

// 转义HTML特殊字符
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 使用 highlight.js 进行代码语法高亮
function highlightCode(code, lang) {
  if (!window.hljs) {
    // 如果 highlight.js 未加载，回退到转义HTML
    return escapeHtml(code);
  }
  
  if (!lang || lang === 'text') {
    return escapeHtml(code);
  }
  
  // 标准化语言名称（highlight.js 的语言名称）
  const langMap = {
    'js': 'javascript',
    'ts': 'typescript',
    'py': 'python',
    'cpp': 'cpp',
    'c++': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'java': 'java',
    'go': 'go',
    'rs': 'rust',
    'php': 'php',
    'rb': 'ruby',
    'swift': 'swift',
    'kt': 'kotlin',
    'sh': 'bash',
    'bash': 'bash',
    'ps1': 'powershell',
    'yml': 'yaml',
    'yaml': 'yaml',
    'json': 'json',
    'xml': 'xml',
    'html': 'xml',
    'css': 'css',
    'scss': 'scss',
    'sass': 'sass',
    'less': 'less',
    'sql': 'sql',
    'md': 'markdown'
  };
  
  const normalizedLang = langMap[lang.toLowerCase()] || lang.toLowerCase();
  
  try {
    // 使用 highlight.js 进行高亮
    if (hljs.getLanguage(normalizedLang)) {
      const result = hljs.highlight(code, { language: normalizedLang });
      return result.value;
    } else {
      // 如果语言不支持，尝试自动检测
      const result = hljs.highlightAuto(code);
      return result.value;
    }
  } catch (e) {
    // 出错时回退到转义HTML
    console.warn('Highlight.js error:', e);
    return escapeHtml(code);
  }
}

// 渲染Markdown
function renderMarkdown() {
  const content = notesTextarea.value;
  if (!content.trim()) {
    notesPreview.innerHTML = '<p style="color: #999; font-style: italic;">暂无内容</p>';
    return;
  }
  
  // 简单的Markdown渲染器
  let html = content;
  
  // 先处理代码块（避免代码块内的内容被其他规则处理）
  const codeBlocks = [];
  html = html.replace(/```(\w+)?\n?([\s\S]*?)```/g, (match, lang, code) => {
    const id = `CODEBLOCK_${codeBlocks.length}`;
    // 移除代码首尾的空白行，但保留代码内部的格式
    const trimmedCode = code.replace(/^\n+|\n+$/g, '').trim();
    const highlighted = lang ? highlightCode(trimmedCode, lang) : escapeHtml(trimmedCode);
    codeBlocks.push(`<pre><code class="language-${lang || 'text'}">${highlighted}</code></pre>`);
    // 返回占位符，前后不包含换行符
    return id;
  });
  
  // 处理行内代码（避免代码内的内容被其他规则处理）
  const inlineCodes = [];
  html = html.replace(/`([^`]+)`/g, (match, code) => {
    const id = `INLINECODE_${inlineCodes.length}`;
    inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
    return id;
  });
  
  // 转义HTML特殊字符
  html = escapeHtml(html);
  
  // 恢复行内代码
  inlineCodes.forEach((code, index) => {
    html = html.replace(`INLINECODE_${index}`, code);
  });
  
  // 注意：代码块恢复要放在最后，在所有段落和换行处理之后
  // 水平线
  html = html.replace(/^---$/gim, '<hr>');
  
  // 标题（必须在列表之前处理）
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // 列表处理（需要按行处理）
  const lines = html.split('\n');
  let inList = false;
  let listType = '';
  const processedLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const unorderedMatch = line.match(/^(\*|-|\+) (.*)$/);
    const orderedMatch = line.match(/^(\d+)\. (.*)$/);
    
    if (unorderedMatch || orderedMatch) {
      const itemText = unorderedMatch ? unorderedMatch[2] : orderedMatch[2];
      const currentListType = unorderedMatch ? 'ul' : 'ol';
      
      if (!inList || listType !== currentListType) {
        if (inList) {
          processedLines.push(`</${listType}>`);
        }
        processedLines.push(`<${currentListType}>`);
        inList = true;
        listType = currentListType;
      }
      processedLines.push(`<li>${itemText}</li>`);
    } else {
      if (inList) {
        processedLines.push(`</${listType}>`);
        inList = false;
        listType = '';
      }
      processedLines.push(line);
    }
  }
  
  if (inList) {
    processedLines.push(`</${listType}>`);
  }
  
  html = processedLines.join('\n');
  
  // 粗体和斜体
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
  
  // 链接
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  
  // 图片
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width: 100%; border-radius: 4px;">');
  
  // 段落处理（将连续的非空行包装成段落）
  html = html.split('\n').map(line => {
    const trimmed = line.trim();
    // 跳过空行、HTML标签行和代码块占位符
    if (trimmed === '' || 
        trimmed.startsWith('<h') || 
        trimmed.startsWith('<ul') || 
        trimmed.startsWith('<ol') || 
        trimmed.startsWith('</ul') || 
        trimmed.startsWith('</ol') || 
        trimmed.startsWith('<li') || 
        trimmed.startsWith('</li') || 
        trimmed.startsWith('<pre') || 
        trimmed.startsWith('</pre') || 
        trimmed.startsWith('<hr') ||
        trimmed.startsWith('<p') ||
        trimmed.startsWith('</p') ||
        /CODEBLOCK_\d+/.test(trimmed)) {
      return line;
    }
    return '<p>' + line + '</p>';
  }).join('\n');
  
  // 换行（但保留已有的HTML标签和代码块占位符）
  // 不在代码块占位符前后添加换行
  html = html.replace(/\n(?!<|CODEBLOCK_)/g, '<br>');
  
  // 清理代码块占位符前后的多余空行和换行符
  html = html.replace(/(<br>\s*)+CODEBLOCK_\d+/g, 'CODEBLOCK_');
  html = html.replace(/CODEBLOCK_\d+(\s*<br>\s*)+/g, (match) => {
    return match.replace(/\s*<br>\s*/g, '');
  });
  
  // 最后恢复代码块（在所有处理之后，避免代码块内部被处理）
  codeBlocks.forEach((block, index) => {
    html = html.replace(`CODEBLOCK_${index}`, block);
  });
  
  notesPreview.innerHTML = html;
}

// 更新笔记模式
function updateNotesMode() {
  if (notesMode === 'markdown') {
    notesModeBtn.textContent = '📝';
    notesModeBtn.title = '切换到普通文本模式';
    notesTextarea.style.display = 'none';
    notesPreview.style.display = 'block';
    renderMarkdown();
  } else {
    notesModeBtn.textContent = '📄';
    notesModeBtn.title = '切换到Markdown模式';
    notesTextarea.style.display = 'block';
    notesPreview.style.display = 'none';
  }
}

// 切换笔记模式
function toggleNotesMode() {
  notesMode = notesMode === 'text' ? 'markdown' : 'text';
  chrome.storage.local.set({ notesMode: notesMode }, () => {
    updateNotesMode();
  });
}

// 初始化笔记功能
function initNotes() {
  // 模式切换按钮
  notesModeBtn.onclick = () => {
    if (notesMode === 'text') {
      // 切换到Markdown模式前先保存
      saveNotes();
    }
    toggleNotesMode();
  };
  
  // 自动保存（防抖处理）
  let saveTimeout;
  notesTextarea.addEventListener('input', () => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      saveNotes();
    }, 500); // 500ms后自动保存
  });
  
  // 失去焦点时立即保存
  notesTextarea.addEventListener('blur', () => {
    saveNotes();
  });
  
  // Markdown模式下，点击预览区域切换到编辑模式
  notesPreview.addEventListener('dblclick', () => {
    if (notesMode === 'markdown') {
      toggleNotesMode();
      notesTextarea.focus();
    }
  });
}

// ==================== 文件浏览器功能 ====================

// 初始化文件浏览器
function initFileBrowser() {
  selectFolderBtn.onclick = () => {
    selectFolder();
  };
}

// 判断文件类型是否可以在浏览器中打开
function canOpenInBrowser(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
  const videoExts = ['mp4', 'webm', 'ogg', 'ogv', 'avi', 'mov', 'wmv', 'flv', 'mkv'];
  const audioExts = ['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'webm'];
  const textExts = ['txt', 'md', 'json', 'xml', 'html', 'htm', 'css', 'js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'hpp', 'cs', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'sh', 'bat', 'ps1', 'yml', 'yaml', 'ini', 'conf', 'log', 'csv'];
  const pdfExts = ['pdf'];
  
  return imageExts.includes(ext) || 
         videoExts.includes(ext) || 
         audioExts.includes(ext) || 
         textExts.includes(ext) ||
         pdfExts.includes(ext);
}

// 获取文件的MIME类型
function getMimeType(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const mimeTypes = {
    // 图片
    'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'png': 'image/png', 'gif': 'image/gif',
    'webp': 'image/webp', 'svg': 'image/svg+xml', 'bmp': 'image/bmp', 'ico': 'image/x-icon',
    // 视频
    'mp4': 'video/mp4', 'webm': 'video/webm', 'ogg': 'video/ogg', 'ogv': 'video/ogg',
    'avi': 'video/x-msvideo', 'mov': 'video/quicktime', 'wmv': 'video/x-ms-wmv',
    // 音频
    'mp3': 'audio/mpeg', 'wav': 'audio/wav', 'ogg': 'audio/ogg', 'oga': 'audio/ogg',
    'm4a': 'audio/mp4', 'aac': 'audio/aac', 'flac': 'audio/flac',
    // 文本
    'txt': 'text/plain', 'md': 'text/markdown', 'json': 'application/json',
    'xml': 'application/xml', 'html': 'text/html', 'htm': 'text/html',
    'css': 'text/css', 'js': 'text/javascript', 'jsx': 'text/javascript',
    'ts': 'text/typescript', 'tsx': 'text/typescript', 'py': 'text/x-python',
    'java': 'text/x-java-source', 'c': 'text/x-c', 'cpp': 'text/x-c++',
    'h': 'text/x-c', 'hpp': 'text/x-c++', 'cs': 'text/x-csharp',
    'php': 'text/x-php', 'rb': 'text/x-ruby', 'go': 'text/x-go',
    'rs': 'text/x-rust', 'swift': 'text/x-swift', 'kt': 'text/x-kotlin',
    'sh': 'text/x-shellscript', 'bat': 'text/x-msdos-batch', 'ps1': 'text/x-powershell',
    'yml': 'text/yaml', 'yaml': 'text/yaml', 'ini': 'text/plain',
    'conf': 'text/plain', 'log': 'text/plain', 'csv': 'text/csv',
    // PDF
    'pdf': 'application/pdf'
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

// 打开文件（使用 File System Access API）
async function openFile(fileHandle) {
  try {
    const file = await fileHandle.getFile();
    await openFileFromFileObject(file);
  } catch (error) {
    console.error('打开文件失败:', error);
    alert('无法打开文件: ' + error.message);
  }
}

// 打开文件（使用 File 对象）
async function openFileFromFileObject(file) {
  if (!canOpenInBrowser(file.name)) {
    alert(`浏览器无法直接打开此文件类型: ${file.name}\n\n支持的类型：\n- 图片：jpg, png, gif, webp, svg 等\n- 视频：mp4, webm, ogg 等\n- 音频：mp3, wav, ogg 等\n- 文本：txt, md, json, html, js, py 等`);
    return;
  }
  
  try {
    const mimeType = getMimeType(file.name);
    const url = URL.createObjectURL(file);
    
    // 在新标签页中打开
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      if (mimeType.startsWith('image/')) {
        newWindow.document.write(`
          <html>
            <head><title>${file.name}</title></head>
            <body style="margin:0; display:flex; justify-content:center; align-items:center; min-height:100vh; background:#f0f0f0;">
              <img src="${url}" style="max-width:100%; max-height:100vh; object-fit:contain;" alt="${file.name}">
            </body>
          </html>
        `);
      } else if (mimeType.startsWith('video/')) {
        newWindow.document.write(`
          <html>
            <head><title>${file.name}</title></head>
            <body style="margin:0; display:flex; justify-content:center; align-items:center; min-height:100vh; background:#000;">
              <video controls autoplay style="max-width:100%; max-height:100vh;">
                <source src="${url}" type="${mimeType}">
                您的浏览器不支持视频播放
              </video>
            </body>
          </html>
        `);
      } else if (mimeType.startsWith('audio/')) {
        newWindow.document.write(`
          <html>
            <head><title>${file.name}</title></head>
            <body style="margin:0; display:flex; justify-content:center; align-items:center; min-height:100vh; background:#f0f0f0;">
              <audio controls autoplay style="width:80%; max-width:600px;">
                <source src="${url}" type="${mimeType}">
                您的浏览器不支持音频播放
              </audio>
            </body>
          </html>
        `);
      } else if (mimeType === 'application/pdf') {
        // PDF文件
        newWindow.document.write(`
          <html>
            <head>
              <title>${file.name}</title>
              <style>
                body { margin:0; padding:0; background:#525252; }
                iframe { width:100%; height:100vh; border:none; }
              </style>
            </head>
            <body>
              <iframe src="${url}" type="application/pdf"></iframe>
            </body>
          </html>
        `);
      } else if (mimeType === 'application/pdf') {
        // PDF文件
        newWindow.document.write(`
          <html>
            <head>
              <title>${file.name}</title>
              <style>
                body { margin:0; padding:0; background:#525252; }
                iframe { width:100%; height:100vh; border:none; }
              </style>
            </head>
            <body>
              <iframe src="${url}" type="application/pdf"></iframe>
            </body>
          </html>
        `);
      } else {
        // 文本文件
        const text = await file.text();
        const escapedText = text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;');
        
        newWindow.document.write(`
          <html>
            <head>
              <title>${file.name}</title>
              <style>
                body { margin:0; padding:20px; font-family:monospace; background:#1e1e1e; color:#d4d4d4; }
                pre { margin:0; white-space:pre-wrap; word-wrap:break-word; }
              </style>
            </head>
            <body>
              <pre>${escapedText}</pre>
            </body>
          </html>
        `);
      }
      newWindow.document.close();
    } else {
      alert('无法打开新窗口，请检查浏览器弹窗设置');
    }
  } catch (error) {
    console.error('打开文件失败:', error);
    alert('打开文件时出错: ' + error.message);
  }
}

// 选择文件夹
async function selectFolder() {
  try {
    // 尝试使用 File System Access API（Chrome/Edge 支持）
    if ('showDirectoryPicker' in window) {
      const directoryHandle = await window.showDirectoryPicker();
      await displayDirectoryStructure(directoryHandle);
    } else {
      // 回退方案：使用文件夹选择器（webkitdirectory）
      const input = document.createElement('input');
      input.type = 'file';
      input.webkitdirectory = true;
      input.directory = true;
      input.multiple = true;
      
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        displayFileList(files);
      };
      
      input.click();
    }
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('选择文件夹失败:', error);
      alert('无法访问文件夹。请确保浏览器支持文件系统访问API。');
    }
  }
}

// 显示目录结构（使用 File System Access API）
async function displayDirectoryStructure(directoryHandle, path = '') {
  const tree = document.createElement('div');
  tree.className = 'file-tree';
  
  const rootItem = document.createElement('div');
  rootItem.className = 'file-tree-item folder expanded';
  rootItem.innerHTML = `
    <span class="file-tree-icon">📂</span>
    <span>${directoryHandle.name || '根目录'}</span>
  `;
  
  const children = document.createElement('div');
  children.className = 'file-tree-children';
  
  try {
    const entries = [];
    for await (const entry of directoryHandle.values()) {
      entries.push(entry);
    }
    
    // 先显示文件夹，再显示文件
    entries.sort((a, b) => {
      if (a.kind === 'directory' && b.kind === 'file') return -1;
      if (a.kind === 'file' && b.kind === 'directory') return 1;
      return a.name.localeCompare(b.name);
    });
    
    for (const entry of entries) {
      const item = document.createElement('div');
      if (entry.kind === 'directory') {
        item.className = 'file-tree-item folder collapsed';
        item.innerHTML = `
          <span class="file-tree-icon">📂</span>
          <span>${entry.name}</span>
        `;
        
        item.onclick = async (e) => {
          e.stopPropagation();
          if (item.classList.contains('collapsed')) {
            item.classList.remove('collapsed');
            item.classList.add('expanded');
            
            // 加载子目录
            const subChildren = document.createElement('div');
            subChildren.className = 'file-tree-children';
            
            try {
              const subEntries = [];
              for await (const subEntry of entry.values()) {
                subEntries.push(subEntry);
              }
              
              subEntries.sort((a, b) => {
                if (a.kind === 'directory' && b.kind === 'file') return -1;
                if (a.kind === 'file' && b.kind === 'directory') return 1;
                return a.name.localeCompare(b.name);
              });
              
              for (const subEntry of subEntries) {
                const subItem = document.createElement('div');
                if (subEntry.kind === 'directory') {
                  subItem.className = 'file-tree-item folder collapsed';
                  subItem.innerHTML = `
                    <span class="file-tree-icon">📂</span>
                    <span>${subEntry.name}</span>
                  `;
                  subItem.onclick = (e) => {
                    e.stopPropagation();
                    subItem.classList.toggle('collapsed');
                    subItem.classList.toggle('expanded');
                  };
                } else {
                  subItem.className = 'file-tree-item file';
                  subItem.innerHTML = `
                    <span class="file-tree-icon">📄</span>
                    <span>${subEntry.name}</span>
                  `;
                  // 添加点击和双击事件
                  subItem.onclick = (e) => {
                    e.stopPropagation(); // 阻止事件冒泡到父文件夹
                  };
                  subItem.ondblclick = async (e) => {
                    e.stopPropagation();
                    await openFile(subEntry);
                  };
                }
                subChildren.appendChild(subItem);
              }
            } catch (err) {
              console.error('读取子目录失败:', err);
            }
            
            item.appendChild(subChildren);
          } else {
            item.classList.remove('expanded');
            item.classList.add('collapsed');
          }
        };
      } else {
        item.className = 'file-tree-item file';
        item.innerHTML = `
          <span class="file-tree-icon">📄</span>
          <span>${entry.name}</span>
        `;
        // 添加点击和双击事件
        item.onclick = (e) => {
          e.stopPropagation(); // 阻止事件冒泡到父文件夹
        };
        item.ondblclick = async (e) => {
          e.stopPropagation();
          await openFile(entry);
        };
      }
      children.appendChild(item);
    }
  } catch (error) {
    console.error('读取目录失败:', error);
    children.innerHTML = '<div style="color: #999; padding: 10px;">无法读取目录内容</div>';
  }
  
  rootItem.appendChild(children);
  tree.appendChild(rootItem);
  
  filebrowserContent.innerHTML = '';
  filebrowserContent.appendChild(tree);
}

// 显示文件列表（回退方案）
function displayFileList(files) {
  const tree = document.createElement('div');
  tree.className = 'file-tree';
  
  // 按路径组织文件
  const fileTree = {};
  
  files.forEach(file => {
    const pathParts = file.webkitRelativePath.split('/');
    let current = fileTree;
    
    for (let i = 0; i < pathParts.length - 1; i++) {
      const part = pathParts[i];
      if (!current[part]) {
        current[part] = { type: 'folder', children: {} };
      }
      current = current[part].children;
    }
    
    const fileName = pathParts[pathParts.length - 1];
    current[fileName] = { type: 'file', file: file };
  });
  
  function renderTree(node, level = 0) {
    const items = [];
    const sortedKeys = Object.keys(node).sort((a, b) => {
      const aIsFolder = node[a].type === 'folder';
      const bIsFolder = node[b].type === 'folder';
      if (aIsFolder && !bIsFolder) return -1;
      if (!aIsFolder && bIsFolder) return 1;
      return a.localeCompare(b);
    });
    
    sortedKeys.forEach(key => {
      const item = document.createElement('div');
      const data = node[key];
      
      if (data.type === 'folder') {
        item.className = 'file-tree-item folder collapsed';
        item.innerHTML = `
          <span class="file-tree-icon">📂</span>
          <span>${key}</span>
        `;
        
        const children = document.createElement('div');
        children.className = 'file-tree-children';
        children.appendChild(renderTree(data.children, level + 1));
        
        item.onclick = (e) => {
          e.stopPropagation();
          item.classList.toggle('collapsed');
          item.classList.toggle('expanded');
        };
        
        item.appendChild(children);
      } else {
        item.className = 'file-tree-item file';
        item.innerHTML = `
          <span class="file-tree-icon">📄</span>
          <span>${key}</span>
        `;
        // 添加点击和双击事件（回退方案，使用File对象）
        item.onclick = (e) => {
          e.stopPropagation(); // 阻止事件冒泡到父文件夹
        };
        item.ondblclick = (e) => {
          e.stopPropagation();
          openFileFromFileObject(data.file);
        };
      }
      
      items.push(item);
    });
    
    const container = document.createElement('div');
    items.forEach(item => container.appendChild(item));
    return container;
  }
  
  const root = document.createElement('div');
  root.className = 'file-tree-item folder expanded';
  root.innerHTML = `
    <span class="file-tree-icon">📂</span>
    <span>${files[0]?.webkitRelativePath.split('/')[0] || '根目录'}</span>
  `;
  
  const children = document.createElement('div');
  children.className = 'file-tree-children';
  children.appendChild(renderTree(fileTree));
  root.appendChild(children);
  
  tree.appendChild(root);
  
  filebrowserContent.innerHTML = '';
  filebrowserContent.appendChild(tree);
}

// ==================== 标签页功能 ====================

// 初始化标签页
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // 加载保存的tab状态
  chrome.storage.local.get(['activeTab'], (result) => {
    const activeTab = result.activeTab || 'home';
    switchTab(activeTab);
  });
  
  // 绑定点击事件
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      switchTab(tabName);
      // 保存当前选中的tab
      chrome.storage.local.set({ activeTab: tabName });
    });
  });
}

// 切换标签页
function switchTab(tabName) {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // 移除所有活动状态
  tabButtons.forEach(btn => btn.classList.remove('active'));
  tabContents.forEach(content => content.classList.remove('active'));
  
  // 激活选中的tab
  const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  const activeContent = document.getElementById(`${tabName}Tab`);
  
  if (activeBtn && activeContent) {
    activeBtn.classList.add('active');
    activeContent.classList.add('active');
  }
}
