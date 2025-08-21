// 通知管理模块
const NotificationManager = {
  currentNotification: null,

  show(message, isSuccess = true, duration = CONFIG.UI.NOTIFICATION_DURATION) {
    // 移除现有通知
    this.hide();

    // 创建通知元素
    const notification = Utils.dom.createElement('div', `notification ${isSuccess ? 'success' : 'error'}`);
    
    // 创建图标
    const icon = Utils.dom.createElement('span', 'notification-icon', isSuccess ? 'i' : '!');
    
    // 创建消息文本
    const text = Utils.dom.createElement('span', null, message);
    
    // 组装通知
    notification.appendChild(icon);
    notification.appendChild(text);
    
    // 添加到页面（找一个合适的容器）
    const container = Utils.dom.$('.container') || document.body;
    container.style.position = 'relative';
    container.appendChild(notification);
    
    this.currentNotification = notification;
    
    // 自动移除
    setTimeout(() => {
      this.hide();
    }, duration);

    Utils.log.info(`显示通知: ${message} (${isSuccess ? '成功' : '失败'})`);
  },

  hide() {
    if (this.currentNotification) {
      this.currentNotification.classList.add('fade-out');
      
      setTimeout(() => {
        if (this.currentNotification && this.currentNotification.parentNode) {
          this.currentNotification.parentNode.removeChild(this.currentNotification);
        }
        this.currentNotification = null;
      }, CONFIG.UI.ANIMATION_DURATION);
    }
  }
};

// 导出通知管理器
if (typeof window !== 'undefined') {
  window.NotificationManager = NotificationManager;
  
  // 兼容旧的showNotification函数
  window.showNotification = NotificationManager.show.bind(NotificationManager);
}