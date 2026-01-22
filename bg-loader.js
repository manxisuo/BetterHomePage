// 在页面渲染前立即加载背景，避免闪烁
(function() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['backgroundImage', 'useGradientBg'], (result) => {
      if (result.backgroundImage && !result.useGradientBg) {
        // 立即应用自定义背景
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
      }
      
      // 背景加载完成，显示页面
      requestAnimationFrame(function() {
        if (document.body) {
          document.body.classList.add('bg-loaded');
        } else {
          document.addEventListener('DOMContentLoaded', function() {
            document.body.classList.add('bg-loaded');
          });
        }
      });
    });
  } else {
    // 如果没有chrome API，直接显示
    if (document.body) {
      document.body.classList.add('bg-loaded');
    } else {
      document.addEventListener('DOMContentLoaded', function() {
        document.body.classList.add('bg-loaded');
      });
    }
  }
})();
