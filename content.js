// ========================================
// Discord Translator - Content Script
// Discordのカスタム右クリックメニューに翻訳ボタンを注入
// ========================================

// 言語コードと表示名のマッピング
const LANG_NAMES = {
  'af': 'アフリカーンス語', 'sq': 'アルバニア語', 'am': 'アムハラ語',
  'ar': 'アラビア語', 'hy': 'アルメニア語', 'az': 'アゼルバイジャン語',
  'eu': 'バスク語', 'be': 'ベラルーシ語', 'bn': 'ベンガル語',
  'bs': 'ボスニア語', 'bg': 'ブルガリア語', 'ca': 'カタルーニャ語',
  'ceb': 'セブアノ語', 'zh-CN': '中国語(簡体)', 'zh-TW': '中国語(繁体)',
  'co': 'コルシカ語', 'hr': 'クロアチア語', 'cs': 'チェコ語',
  'da': 'デンマーク語', 'nl': 'オランダ語', 'en': '英語',
  'eo': 'エスペラント語', 'et': 'エストニア語', 'fi': 'フィンランド語',
  'fr': 'フランス語', 'fy': 'フリジア語', 'gl': 'ガリシア語',
  'ka': 'ジョージア語', 'de': 'ドイツ語', 'el': 'ギリシャ語',
  'gu': 'グジャラト語', 'ht': 'ハイチ語', 'ha': 'ハウサ語',
  'haw': 'ハワイ語', 'he': 'ヘブライ語', 'hi': 'ヒンディー語',
  'hmn': 'モン語', 'hu': 'ハンガリー語', 'is': 'アイスランド語',
  'ig': 'イボ語', 'id': 'インドネシア語', 'ga': 'アイルランド語',
  'it': 'イタリア語', 'ja': '日本語', 'jw': 'ジャワ語',
  'kn': 'カンナダ語', 'kk': 'カザフ語', 'km': 'クメール語',
  'ko': '韓国語', 'ku': 'クルド語', 'ky': 'キルギス語',
  'lo': 'ラオ語', 'la': 'ラテン語', 'lv': 'ラトビア語',
  'lt': 'リトアニア語', 'lb': 'ルクセンブルク語', 'mk': 'マケドニア語',
  'mg': 'マダガスカル語', 'ms': 'マレー語', 'ml': 'マラヤーラム語',
  'mt': 'マルタ語', 'mi': 'マオリ語', 'mr': 'マラーティー語',
  'mn': 'モンゴル語', 'my': 'ミャンマー語', 'ne': 'ネパール語',
  'no': 'ノルウェー語', 'ny': 'チェワ語', 'ps': 'パシュトー語',
  'fa': 'ペルシャ語', 'pl': 'ポーランド語', 'pt': 'ポルトガル語',
  'pa': 'パンジャブ語', 'ro': 'ルーマニア語', 'ru': 'ロシア語',
  'sm': 'サモア語', 'gd': 'スコットランド・ゲール語', 'sr': 'セルビア語',
  'st': 'ソト語', 'sn': 'ショナ語', 'sd': 'シンド語',
  'si': 'シンハラ語', 'sk': 'スロバキア語', 'sl': 'スロベニア語',
  'so': 'ソマリ語', 'es': 'スペイン語', 'su': 'スンダ語',
  'sw': 'スワヒリ語', 'sv': 'スウェーデン語', 'tl': 'タガログ語',
  'tg': 'タジク語', 'ta': 'タミル語', 'te': 'テルグ語',
  'th': 'タイ語', 'tr': 'トルコ語', 'uk': 'ウクライナ語',
  'ur': 'ウルドゥー語', 'uz': 'ウズベク語', 'vi': 'ベトナム語',
  'cy': 'ウェールズ語', 'xh': 'コーサ語', 'yi': 'イディッシュ語',
  'yo': 'ヨルバ語', 'zu': 'ズールー語'
};

// 右クリック時のメッセージテキストを保持
let lastRightClickTarget = null;
let lastSelectedText = '';

// ===== Discordメニュー注入 =====

// 右クリック時にターゲット要素とテキストを記録
document.addEventListener('contextmenu', (e) => {
  lastRightClickTarget = e.target;
  // 選択テキストがあればそれを使う、なければクリックしたメッセージ全体を使う
  const selection = window.getSelection();
  if (selection && selection.toString().trim()) {
    lastSelectedText = selection.toString().trim();
  } else {
    // 右クリックしたメッセージの全テキストを取得
    const messageEl = e.target.closest('[class*="messageContent_"], [class*="markup_"]');
    if (messageEl) {
      lastSelectedText = messageEl.textContent.trim();
    } else {
      lastSelectedText = '';
    }
  }
}, true);

// Discordのメニュークラス名を動的に取得するヘルパー
function getDiscordMenuClasses(menuElement) {
  const firstItem = menuElement.querySelector('[role="menuitem"]');
  if (!firstItem) return null;

  const classes = firstItem.className;
  const result = {};

  // item_XXXXX パターンを抽出
  const itemMatch = classes.match(/item_[a-z0-9]+/);
  if (itemMatch) result.item = itemMatch[0];

  // labelContainer_XXXXX パターンを抽出
  const labelContainerMatch = classes.match(/labelContainer_[a-z0-9]+/);
  if (labelContainerMatch) result.labelContainer = labelContainerMatch[0];

  // colorDefault_XXXXX パターンを抽出
  const colorDefaultMatch = classes.match(/colorDefault_[a-z0-9]+/);
  if (colorDefaultMatch) result.colorDefault = colorDefaultMatch[0];

  // label_XXXXX パターンを抽出
  const labelEl = firstItem.querySelector('[class*="label_"]');
  if (labelEl) {
    const labelMatch = labelEl.className.match(/label_[a-z0-9]+/);
    if (labelMatch) result.label = labelMatch[0];
  }

  // separator クラスを探す
  const separator = menuElement.querySelector('[class*="separator_"]');
  if (separator) {
    const sepMatch = separator.className.match(/separator_[a-z0-9]+/);
    if (sepMatch) result.separator = sepMatch[0];
  }

  return result;
}

// 翻訳メニューアイテムを作成
function createTranslateMenuItem(classes, label, langCode, text) {
  const item = document.createElement('div');

  // Discordと同じクラスを使用してスタイルを合わせる
  const classNames = [classes.item, classes.labelContainer, classes.colorDefault].filter(Boolean);
  item.className = classNames.join(' ') + ' dt-menu-item';
  item.setAttribute('role', 'menuitem');
  item.setAttribute('tabindex', '-1');
  item.id = `dt-translate-${langCode}`;

  const labelDiv = document.createElement('div');
  labelDiv.className = classes.label || '';
  labelDiv.textContent = label;

  item.appendChild(labelDiv);

  // ホバーエフェクト（Discordのfocused classを真似る）
  item.addEventListener('mouseenter', () => {
    // 他のアイテムからfocused状態を除去
    const menu = item.closest('[role="menu"]');
    if (menu) {
      menu.querySelectorAll('[role="menuitem"]').forEach(el => {
        el.classList.remove('focused');
        // Discordのfocusedクラスを除去
        const focusedClass = Array.from(el.classList).find(c => c.startsWith('focused_'));
        if (focusedClass) el.classList.remove(focusedClass);
      });
    }
  });

  // クリック時の処理
  item.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();

    // メニューを閉じる（Escキーをシミュレート）
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    if (!text) return;

    // 設定を取得
    const result = await chrome.storage.local.get('settings');
    const mode = result.settings?.mode || 'popup';
    const targetLang = langCode === 'auto' ? (result.settings?.targetLang || 'ja') : langCode;

    if (mode === 'tab') {
      const url = `https://translate.google.com/?sl=auto&tl=${targetLang}&text=${encodeURIComponent(text)}&op=translate`;
      window.open(url, '_blank');
    } else {
      translateAndShowPopup(text, targetLang);
    }
  });

  return item;
}

// セパレーター（区切り線）を作成
function createMenuSeparator(classes) {
  const sep = document.createElement('div');
  sep.className = (classes.separator || '') + ' dt-menu-separator';
  sep.setAttribute('role', 'separator');
  return sep;
}

// Discordのコンテキストメニューに翻訳ボタンを注入
function injectTranslateButtons(menuElement) {
  // 既に注入済みなら何もしない
  if (menuElement.querySelector('.dt-menu-item')) return;

  // テキストがなければ注入しない
  if (!lastSelectedText) return;

  const classes = getDiscordMenuClasses(menuElement);
  if (!classes || !classes.item) return;

  // セパレーターを作成
  const separator = createMenuSeparator(classes);

  // 翻訳メニューアイテムを作成
  const translateItem = createTranslateMenuItem(
    classes, '🌐 翻訳する', 'auto', lastSelectedText
  );
  const translateToJa = createTranslateMenuItem(
    classes, '🇯🇵 日本語に翻訳', 'ja', lastSelectedText
  );
  const translateToEn = createTranslateMenuItem(
    classes, '🇺🇸 英語に翻訳', 'en', lastSelectedText
  );

  // メニューの末尾に追加
  // scroller要素がある場合はその中に追加
  const scroller = menuElement.querySelector('[class*="scroller_"]') || menuElement;
  scroller.appendChild(separator);
  scroller.appendChild(translateItem);
  scroller.appendChild(translateToJa);
  scroller.appendChild(translateToEn);
}

// MutationObserverでDiscordのメニュー出現を監視
const menuObserver = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;

      // role="menu" を持つ要素を検索
      let menu = null;
      if (node.getAttribute && node.getAttribute('role') === 'menu') {
        menu = node;
      } else if (node.querySelector) {
        menu = node.querySelector('[role="menu"]');
      }

      if (menu) {
        // 少し待ってからDiscordのメニューアイテムが完全にレンダリングされるのを待つ
        requestAnimationFrame(() => {
          injectTranslateButtons(menu);
        });
      }
    }
  }
});

// DOM全体を監視開始
menuObserver.observe(document.body || document.documentElement, {
  childList: true,
  subtree: true
});

// ===== バックグラウンドからのメッセージ受信（フォールバック用） =====
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'translate') {
    translateAndShowPopup(message.text, message.targetLang);
    sendResponse({ status: 'ok' });
  }
  return true;
});

// ===== Google翻訳 =====

async function translateText(text, targetLang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    let translatedText = '';
    if (data && data[0]) {
      for (const segment of data[0]) {
        if (segment[0]) {
          translatedText += segment[0];
        }
      }
    }

    const detectedLang = data[2] || 'auto';

    return { translatedText, detectedLang, success: true };
  } catch (error) {
    console.error('Discord Translator: 翻訳エラー', error);
    return { translatedText: '', detectedLang: 'auto', success: false, error: error.message };
  }
}

// ===== 翻訳ポップアップ =====

async function translateAndShowPopup(text, targetLang) {
  removePopup();

  const popup = createPopupElement(text, targetLang, true);
  document.body.appendChild(popup);

  requestAnimationFrame(() => {
    popup.classList.add('dt-popup-visible');
  });

  const result = await translateText(text, targetLang);

  if (result.success) {
    updatePopupContent(popup, text, result.translatedText, result.detectedLang, targetLang);
  } else {
    updatePopupError(popup, result.error);
  }
}

function createPopupElement(originalText, targetLang, isLoading) {
  const container = document.createElement('div');
  container.id = 'discord-translator-popup';
  container.className = 'dt-popup';

  const langName = LANG_NAMES[targetLang] || targetLang;

  container.innerHTML = `
    <div class="dt-popup-card">
      <div class="dt-popup-header">
        <div class="dt-popup-title">
          <span class="dt-popup-icon">🌐</span>
          <span>Discord Translator</span>
        </div>
        <button class="dt-popup-close" id="dt-close-btn">✕</button>
      </div>
      <div class="dt-popup-body">
        <div class="dt-section">
          <div class="dt-section-label">${langName}に翻訳</div>
          <div class="dt-translated-text" id="dt-translated-content">
            ${isLoading ? '<div class="dt-loading"><div class="dt-spinner"></div><span>翻訳中...</span></div>' : ''}
          </div>
        </div>
      </div>
      <div class="dt-popup-footer">
        <div class="dt-detected-lang" id="dt-detected-lang"></div>
        <button class="dt-open-google" id="dt-open-google">
          Google翻訳で開く ↗
        </button>
      </div>
    </div>
  `;

  container.querySelector('#dt-close-btn').addEventListener('click', removePopup);

  container.querySelector('#dt-open-google').addEventListener('click', () => {
    const url = `https://translate.google.com/?sl=auto&tl=${targetLang}&text=${encodeURIComponent(originalText)}&op=translate`;
    window.open(url, '_blank');
  });

  container.addEventListener('click', (e) => {
    if (e.target === container) {
      removePopup();
    }
  });

  document.addEventListener('keydown', handleEscKey);

  return container;
}

function updatePopupContent(popup, originalText, translatedText, detectedLang, targetLang) {
  const translatedEl = popup.querySelector('#dt-translated-content');
  if (translatedEl) {
    translatedEl.innerHTML = `<div class="dt-result-text">${escapeHtml(translatedText)}</div>`;
    translatedEl.classList.add('dt-fade-in');
  }

  const detectedEl = popup.querySelector('#dt-detected-lang');
  if (detectedEl) {
    const langName = LANG_NAMES[detectedLang] || detectedLang;
    detectedEl.textContent = `検出された言語: ${langName}`;
  }

  const footer = popup.querySelector('.dt-popup-footer');
  if (footer && !footer.querySelector('.dt-copy-btn')) {
    const copyBtn = document.createElement('button');
    copyBtn.className = 'dt-copy-btn';
    copyBtn.textContent = '📋 コピー';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(translatedText);
        copyBtn.textContent = '✅ コピーしました';
        setTimeout(() => { copyBtn.textContent = '📋 コピー'; }, 2000);
      } catch (e) {
        const textarea = document.createElement('textarea');
        textarea.value = translatedText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        copyBtn.textContent = '✅ コピーしました';
        setTimeout(() => { copyBtn.textContent = '📋 コピー'; }, 2000);
      }
    });
    footer.insertBefore(copyBtn, footer.firstChild);
  }
}

function updatePopupError(popup, errorMessage) {
  const translatedEl = popup.querySelector('#dt-translated-content');
  if (translatedEl) {
    translatedEl.innerHTML = `
      <div class="dt-error">
        <span class="dt-error-icon">⚠️</span>
        <span>翻訳に失敗しました。もう一度お試しください。</span>
      </div>
    `;
  }
}

function removePopup() {
  const popup = document.getElementById('discord-translator-popup');
  if (popup) {
    popup.classList.remove('dt-popup-visible');
    popup.classList.add('dt-popup-hiding');
    setTimeout(() => { popup.remove(); }, 200);
  }
  document.removeEventListener('keydown', handleEscKey);
}

function handleEscKey(e) {
  if (e.key === 'Escape') {
    removePopup();
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

console.log('Discord Translator: 拡張機能が読み込まれました ✅');
