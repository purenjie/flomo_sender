// 插件安装或更新时打开选项页面
chrome.runtime.onInstalled.addListener(function(details) {
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage();
  }

  // 创建一个简单的蓝色方块作为临时图标
  const canvas = new OffscreenCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  
  // 绘制背景
  ctx.fillStyle = '#339af0';
  ctx.fillRect(0, 0, 128, 128);
  
  // 绘制字母 "F"
  ctx.fillStyle = 'white';
  ctx.font = 'bold 80px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 64, 64);
  
  // 转换为图像数据
  canvas.convertToBlob().then(blob => {
    const reader = new FileReader();
    reader.onloadend = function() {
      // 保存为临时图标
      chrome.action.setIcon({
        imageData: ctx.getImageData(0, 0, 128, 128)
      });
    };
    reader.readAsDataURL(blob);
  });
}); 