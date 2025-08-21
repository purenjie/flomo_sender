// 插件安装或更新时打开选项页面
chrome.runtime.onInstalled.addListener(function(details) {
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage();
  }

  // 创建一个完全不透明的图标
  const canvas = new OffscreenCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  
  // 绘制不透明背景
  ctx.fillStyle = '#f7f4ed'; // 使用和纸色作为背景
  ctx.fillRect(0, 0, 128, 128);
  
  // 绘制圆形
  ctx.beginPath();
  ctx.arc(64, 64, 50, 0, Math.PI * 2);
  ctx.fillStyle = '#7a856b'; // 使用苔藓色
  ctx.fill();
  
  // 绘制字母 "F"，确保完全不透明
  ctx.fillStyle = '#f7f4ed'; // 使用和纸色作为文字颜色
  ctx.font = 'bold 80px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 64, 64);
  
  // 获取图像数据并确保完全不透明
  const imageData = ctx.getImageData(0, 0, 128, 128);
  for (let i = 3; i < imageData.data.length; i += 4) {
    imageData.data[i] = 255; // 设置所有像素的 alpha 值为 255（完全不透明）
  }
  
  // 设置图标
  chrome.action.setIcon({
    imageData: imageData
  });
}); 