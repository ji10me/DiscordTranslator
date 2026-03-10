// ========================================
// Discord Translator - Background Script
// ========================================

// デフォルト設定
const DEFAULT_SETTINGS = {
  targetLang: 'ja',
  mode: 'popup' // 'popup' or 'tab'
};

// コンテキストメニューの作成
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'discord-translate',
    title: '🌐 Google翻訳で翻訳',
    contexts: ['selection'],
    documentUrlPatterns: ['*://discord.com/*']
  });

  chrome.contextMenus.create({
    id: 'discord-translate-to-en',
    title: '🇺🇸 英語に翻訳',
    contexts: ['selection'],
    documentUrlPatterns: ['*://discord.com/*']
  });

  chrome.contextMenus.create({
    id: 'discord-translate-to-ja',
    title: '🇯🇵 日本語に翻訳',
    contexts: ['selection'],
    documentUrlPatterns: ['*://discord.com/*']
  });

  // デフォルト設定を保存
  chrome.storage.local.get('settings', (result) => {
    if (!result.settings) {
      chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    }
  });
});

// コンテキストメニュークリック時の処理
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const selectedText = info.selectionText;
  if (!selectedText) return;

  // クリックされたメニューに応じて翻訳先言語を決定
  let targetLang;
  if (info.menuItemId === 'discord-translate-to-en') {
    targetLang = 'en';
  } else if (info.menuItemId === 'discord-translate-to-ja') {
    targetLang = 'ja';
  } else {
    // デフォルト設定を取得
    const result = await chrome.storage.local.get('settings');
    targetLang = result.settings?.targetLang || 'ja';
  }

  // モード設定を取得
  const result = await chrome.storage.local.get('settings');
  const mode = result.settings?.mode || 'popup';

  if (mode === 'tab') {
    // 新しいタブでGoogle翻訳を開く
    const url = `https://translate.google.com/?sl=auto&tl=${targetLang}&text=${encodeURIComponent(selectedText)}&op=translate`;
    chrome.tabs.create({ url });
  } else {
    // ポップアップモード：コンテンツスクリプトにメッセージを送信
    try {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'translate',
        text: selectedText,
        targetLang: targetLang
      });
    } catch (error) {
      // コンテンツスクリプトが応答しない場合はタブで開く（フォールバック）
      const url = `https://translate.google.com/?sl=auto&tl=${targetLang}&text=${encodeURIComponent(selectedText)}&op=translate`;
      chrome.tabs.create({ url });
    }
  }
});
