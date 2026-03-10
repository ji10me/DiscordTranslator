// ========================================
// Discord Translator - Popup Script
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  const modePopup = document.getElementById('mode-popup');
  const modeTab = document.getElementById('mode-tab');
  const targetLang = document.getElementById('target-lang');
  const saveStatus = document.getElementById('save-status');

  // 設定を読み込む
  chrome.storage.local.get('settings', (result) => {
    const settings = result.settings || { targetLang: 'ja', mode: 'popup' };

    if (settings.mode === 'tab') {
      modeTab.checked = true;
    } else {
      modePopup.checked = true;
    }

    targetLang.value = settings.targetLang || 'ja';
  });

  // 設定変更時に自動保存
  function saveSettings() {
    const settings = {
      mode: modeTab.checked ? 'tab' : 'popup',
      targetLang: targetLang.value
    };

    chrome.storage.local.set({ settings }, () => {
      // 保存完了の表示
      saveStatus.textContent = '✅ 保存しました';
      saveStatus.style.opacity = '1';

      setTimeout(() => {
        saveStatus.style.opacity = '0';
        setTimeout(() => {
          saveStatus.textContent = '';
          saveStatus.style.opacity = '1';
        }, 300);
      }, 1500);
    });
  }

  // イベントリスナー
  modePopup.addEventListener('change', saveSettings);
  modeTab.addEventListener('change', saveSettings);
  targetLang.addEventListener('change', saveSettings);
});
