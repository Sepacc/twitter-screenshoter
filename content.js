// content.js - X/Twitter Post & Thread Screenshoter
// Injected into x.com and twitter.com

(function() {
  'use strict';

  // SVG Icons
  const CAMERA_ICON_SVG = `
    <svg viewBox="0 0 24 24" class="tw-screenshot-icon" aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
      <circle cx="12" cy="13" r="4"></circle>
    </svg>
  `;

  const CHEVRON_DOWN_SVG = `
    <svg viewBox="0 0 24 24" class="tw-chevron-icon" aria-hidden="true">
      <path d="M7 10l5 5 5-5z" fill="currentColor"></path>
    </svg>
  `;

  const THREAD_ICON_SVG = `
    <svg viewBox="0 0 24 24" class="tw-menu-svg" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.585 1.157 4.925 3.033 6.643L4 22l4.457-1.486C9.567 20.82 10.761 21 12 21c5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm0 16c-1.077 0-2.112-.178-3.076-.503l-.427-.144-2.487.829.742-2.336-.266-.334C5.467 14.225 4.5 12.802 4.5 11.258 4.5 7.25 7.865 4 12 4s7.5 3.25 7.5 7.258c0 4.009-3.365 7.258-7.5 7.258z"></path>
      <circle cx="8.5" cy="11.5" r="1.5"></circle>
      <circle cx="12" cy="11.5" r="1.5"></circle>
      <circle cx="15.5" cy="11.5" r="1.5"></circle>
    </svg>
  `;

  const VIDEO_ICON_SVG = `
    <svg viewBox="0 0 24 24" class="tw-menu-svg" aria-hidden="true">
      <polygon points="23 7 16 12 23 17 23 7" fill="currentColor"></polygon>
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" fill="currentColor"></rect>
    </svg>
  `;

  const STOP_ICON_SVG = `
    <svg class="tw-feather-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" fill="currentColor"></rect>
    </svg>
  `;

  const REC_DOT_ICON_SVG = `
    <svg class="tw-rec-dot-svg" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  `;

  const defaultLang = (navigator.language && navigator.language.startsWith('ru')) ? 'ru' : 'en';

  const I18N = {
    en: {
      btnTooltip: 'Screenshot post or thread',
      menuHeader: 'Take a screenshot',
      thisPost: 'This post',
      thisPostDescQuote: 'Full post with quote',
      thisPostDescNormal: 'Screenshot this post only',
      entireThread: (n) => `Entire thread ${n > 1 ? `(${n})` : ''}`,
      entireThreadDesc: (n) => n > 1 ? `All ${n} thread messages` : 'Message chain',
      threadCountTitle: 'Thread posts',
      threadCountLast: (k) => `Last ${k} posts`,
      threadCountFirst: (k) => `First ${k} posts`,
      threadModeLast: 'From end',
      threadModeFirst: 'From start',
      threadModeLastHint: 'Capture the most recent posts leading to this tweet',
      threadModeFirstHint: 'Capture the first posts from the start of the thread',
      threadModeLastDesc: (k, total) => `Last ${k} of ${total} thread messages`,
      threadModeFirstDesc: (k, total) => `First ${k} of ${total} thread messages`,
      toastThreadPartialSuccess: (k) => `Thread (${k} posts) captured!`,
      recordVideoReplyOnly: 'Record video (Reply only)',
      recordVideoReplyOnlyDesc: (fmt) => `Record only this post in ${fmt}`,
      recordVideoThread: 'Record video (with parent post)',
      recordVideoThreadDesc: (fmt) => `Thread with parent post in ${fmt}`,
      recordVideoDual: 'Record video (with parent GIF/video)',
      recordVideoDualDesc: (fmt) => `Thread with synchronized parent GIF/video in ${fmt}`,
      recordVideoGif: 'Record video / GIF',
      recordVideoGifDesc: (fmt) => `Auto-record loop cycle in ${fmt}`,
      recordVideoWithParent: 'Record video (with this comment)',
      recordVideoWithParentDesc: (fmt) => `Parent video + this comment in ${fmt}`,
      parentVideoOnly: 'Parent video only',
      parentVideoOnlyDesc: (fmt) => `Record video from post above in ${fmt}`,
      hideActionsTitle: 'Hide likes & buttons',
      hideActionsDesc: 'Hide reply, retweets, likes, bookmarks row',
      expandCarouselTitle: (n) => `Expand carousel (${n} photos)`,
      expandCarouselDesc: 'Show all images in a grid instead of slider',
      expBadge: 'EXP',
      subtitlesTitle: 'Subtitles on video',
      subtitlesDesc: 'Burn player captions into file',
      quoteCropTitle: 'Quote / Lower post',
      cropStepText: 'Text',
      cropStepTextHint: 'Crop to text (no images)',
      cropStep50Hint: '50% quote height',
      cropStep75Hint: '75% quote height',
      cropStep100Hint: '100% (Entire)',
      toastCopied: 'Copied to clipboard!',
      toastExpUpdated: 'Extension was updated',
      toastExpUpdatedSub: 'Please refresh the page (press F5)',
      toastRecAlready: 'Recording in progress',
      toastRecAlreadySub: 'Please wait for current recording to finish',
      toastCapAlready: 'Capture in progress',
      toastCapAlreadySub: 'Please wait for current capture to finish',
      toastVidNotFound: 'Video not found',
      toastVidNotFoundSub: 'No playable media in post',
      toastPrepRec: 'Preparing recording...',
      toastRenderingThread: (n) => `Rendering dialog thread (${n} posts)...`,
      toastRenderingHiRes: (s) => `Rendering in high resolution (${s}x)...`,
      toastSnapshot: 'Capturing post layout',
      toastSyncingMedia: 'Preparing media & video playback...',
      toastRecording: 'Recording video...',
      toastFinalizing: 'Finalizing recording...',
      toastConvertingMp4: 'Converting to MP4...',
      toastEncodingH264: 'Encoding H.264 for Telegram without quality loss...',
      toastPyOffline: 'Python server offline',
      toastPyOfflineSub: 'Run run_server.bat for MP4. Click "Download" to save WebM.',
      toastMp4Success: (file, dur) => `${file} (${dur.toFixed(1)}s, MP4)`,
      toastMp4Title: 'Video saved!',
      toastWebmSuccess: 'WebM recording completed!',
      toastThreadVideoSuccess: 'Thread video recording completed!',
      toastRecError: 'Recording error',
      toastRecErrorSub: 'Failed to record video',
      btnCopy: 'Copy',
      btnDownload: 'Download',
      btnStop: 'Stop',
      btnClose: 'Close',
      toastThreadPrep: 'Preparing thread...',
      toastThreadScrollTop: 'Scrolling to start of dialog chain',
      toastThreadStitching: 'Stitching entire thread...',
      toastThreadStitchingSub: (n) => `Combining ${n} messages into one image`,
      toastThreadSuccess: 'Entire thread captured!',
      toastSinglePrep: 'Preparing screenshot...',
      toastSingleRenderingHiRes: (s) => `Rendering in high resolution (${s}x)...`,
      toastSingleQuoteText: 'Expanding quote and full text',
      toastSingleAlign: 'Aligning post',
      toastSingleCapturing: 'Capturing post...',
      toastSingleCreatingHiRes: 'Creating high resolution snapshot',
      toastSingleSuccess: 'Screenshot captured!',
      toastSingleCopiedSuccess: 'Screenshot captured and copied!',
      toastSingleError: 'Screenshot error',
      toastSingleErrorSub: 'Failed to capture screenshot',
      viewFull: 'View full size',
      sec: 's',
      mb: 'MB',
      h264Tg: 'H.264 for Telegram',
      toastMp4ThreadReady: 'Thread video (MP4) ready!',
      toastMp4Ready: 'MP4 video ready!',
      toastMp4ConvError: 'MP4 conversion error',
      toastFfmpegCrash: 'FFmpeg failure',
      toastClickDownloadWebm: 'Click "Download" to save WebM.',
      toastConvError: 'Conversion error',
      toastConvErrorSub: 'Could not prepare MP4. Click "Download" to save WebM.',
      toastThreadCapturing: 'Capturing thread',
      toastThreadProcessingMsg: 'Processing message',
      toastThreadCopied: 'Thread copied to clipboard!',
      toastThreadError: 'Thread screenshot error',
      toastThreadErrorSub: 'Failed to capture thread screenshot',
      msgCount: 'posts',
      cropBadgeQuote: 'Quote'
    },
    ru: {
      btnTooltip: 'Скриншот поста или ветки',
      menuHeader: 'Сделать скриншот',
      thisPost: 'Этот пост',
      thisPostDescQuote: 'Пост вместе с цитатой целиком',
      thisPostDescNormal: 'Скриншот только этого сообщения',
      entireThread: (n) => `Вся ветка ${n > 1 ? `(${n})` : ''}`,
      entireThreadDesc: (n) => n > 1 ? `Все ${n} сообщ. ветки целиком` : 'Цепочка сообщений',
      threadCountTitle: 'Сообщений в ветке',
      threadCountLast: (k) => `Последние ${k} сообщ.`,
      threadCountFirst: (k) => `Первые ${k} сообщ.`,
      threadModeLast: 'С конца',
      threadModeFirst: 'С начала',
      threadModeLastHint: 'Скриншот последних сообщений до этого твита',
      threadModeFirstHint: 'Скриншот первых сообщений от начала ветки',
      threadModeLastDesc: (k, total) => `Последние ${k} из ${total} сообщ. ветки`,
      threadModeFirstDesc: (k, total) => `Первые ${k} из ${total} сообщ. ветки`,
      toastThreadPartialSuccess: (k) => `Ветка (${k} сообщ.) сохранена!`,
      recordVideoReplyOnly: 'Запись видео (только ответ)',
      recordVideoReplyOnlyDesc: (fmt) => `Запись только этого поста в ${fmt}`,
      recordVideoThread: 'Запись видео (с постом выше)',
      recordVideoThreadDesc: (fmt) => `Диалог вместе с родительским постом в ${fmt}`,
      recordVideoDual: 'Запись видео (с родительским GIF/видео)',
      recordVideoDualDesc: (fmt) => `Синхронная запись родительского поста и ответа в ${fmt}`,
      recordVideoGif: 'Запись видео / GIF',
      recordVideoGifDesc: (fmt) => `Авто-запись цикла в ${fmt}`,
      recordVideoWithParent: 'Запись видео (с этим комментарием)',
      recordVideoWithParentDesc: (fmt) => `Родительское видео + этот ответ в ${fmt}`,
      parentVideoOnly: 'Только родительское видео',
      parentVideoOnlyDesc: (fmt) => `Запись видео из поста выше в ${fmt}`,
      hideActionsTitle: 'Без лайков и кнопок',
      hideActionsDesc: 'Скрыть строку лайков, ретвитов, закладок',
      expandCarouselTitle: (n) => `Развернуть карусель (${n} фото)`,
      expandCarouselDesc: 'Показать все картинки сеткой вместо слайдера',
      expBadge: 'ЭКСП',
      subtitlesTitle: 'Субтитры на видео',
      subtitlesDesc: 'Впечатывать субтитры плеера в файл',
      quoteCropTitle: 'Цитата / нижний пост',
      cropStepText: 'Текст',
      cropStepTextHint: 'Обрезать до текста (без картинок)',
      cropStep50Hint: '50% высоты цитаты',
      cropStep75Hint: '75% высоты цитаты',
      cropStep100Hint: '100% (Целиком)',
      toastCopied: 'Скопировано в буфер!',
      toastExpUpdated: 'Расширение было обновлено',
      toastExpUpdatedSub: 'Пожалуйста, обновите страницу (нажмите F5)',
      toastRecAlready: 'Запись уже идёт',
      toastRecAlreadySub: 'Пожалуйста, дождитесь окончания текущей записи',
      toastCapAlready: 'Скриншот уже создаётся',
      toastCapAlreadySub: 'Пожалуйста, дождитесь завершения текущего захвата',
      toastVidNotFound: 'Видео не найдено',
      toastVidNotFoundSub: 'В посте нет воспроизводимого медиафайла',
      toastPrepRec: 'Подготовка записи...',
      toastRenderingThread: (n) => `Рендеринг ветки диалога (${n} поста)...`,
      toastRenderingHiRes: (s) => `Рендеринг в высоком разрешении (${s}x)...`,
      toastSnapshot: 'Снимок оформления поста',
      toastSyncingMedia: 'Подготовка медиа и воспроизведения...',
      toastRecording: 'Запись видео...',
      toastFinalizing: 'Завершение записи...',
      toastConvertingMp4: 'Конвертация в MP4...',
      toastEncodingH264: 'Кодирование H.264 для Telegram без потери качества...',
      toastPyOffline: 'Python-сервер офлайн',
      toastPyOfflineSub: 'Запустите run_server.bat для MP4. Нажмите «Скачать», чтобы сохранить WebM.',
      toastMp4Success: (file, dur) => `${file} (${dur.toFixed(1)} сек, MP4)`,
      toastMp4Title: 'Видео сохранено!',
      toastWebmSuccess: 'Запись WebM завершена!',
      toastThreadVideoSuccess: 'Запись видео ветки завершена!',
      toastRecError: 'Ошибка записи',
      toastRecErrorSub: 'Не удалось записать видео',
      btnCopy: 'В буфер',
      btnDownload: 'Скачать',
      btnStop: 'Завершить',
      btnClose: 'Закрыть',
      toastThreadPrep: 'Подготовка ветки...',
      toastThreadScrollTop: 'Переход к началу цепочки диалога',
      toastThreadStitching: 'Склейка всей ветки...',
      toastThreadStitchingSub: (n) => `Объединение ${n} сообщений в одно изображение`,
      toastThreadSuccess: 'Вся ветка сохранена!',
      toastSinglePrep: 'Подготовка скриншота...',
      toastSingleRenderingHiRes: (s) => `Рендеринг в высоком разрешении (${s}x)...`,
      toastSingleQuoteText: 'Раскрываем цитату и полный текст',
      toastSingleAlign: 'Выравниваем пост',
      toastSingleCapturing: 'Захват сообщения...',
      toastSingleCreatingHiRes: 'Создание снимка в высоком разрешении',
      toastSingleSuccess: 'Скриншот успешно готов!',
      toastSingleCopiedSuccess: 'Скриншот готов и скопирован!',
      toastSingleError: 'Ошибка скриншота',
      toastSingleErrorSub: 'Не удалось создать скриншот',
      viewFull: 'Полноразмерный просмотр',
      sec: 'сек',
      mb: 'МБ',
      h264Tg: 'H.264 для Telegram',
      toastMp4ThreadReady: 'Видео с веткой (MP4) готово!',
      toastMp4Ready: 'Видео MP4 готово!',
      toastMp4ConvError: 'Ошибка конвертации в MP4',
      toastFfmpegCrash: 'Сбой FFmpeg',
      toastClickDownloadWebm: 'Нажмите «Скачать», чтобы сохранить WebM.',
      toastConvError: 'Ошибка конвертации',
      toastConvErrorSub: 'Не удалось подготовить MP4. Нажмите «Скачать», чтобы сохранить WebM.',
      toastThreadCapturing: 'Захват ветки',
      toastThreadProcessingMsg: 'Обработка сообщения',
      toastThreadCopied: 'Ветка скопирована в буфер!',
      toastThreadError: 'Ошибка скриншота ветки',
      toastThreadErrorSub: 'Не удалось создать скриншот ветки',
      msgCount: 'сообщ.',
      cropBadgeQuote: 'Цитата'
    }
  };

  function t(key, ...args) {
    const lang = config.lang === 'en' ? 'en' : 'ru';
    const dict = I18N[lang] || I18N.ru;
    const val = dict[key] ?? I18N.ru[key];
    if (typeof val === 'function') return val(...args);
    return val ?? key;
  }

  // Default configuration
  let config = {
    lang: defaultLang,
    scale: 2,             // 1, 1.5, 2 (Ultra HD), or 3 (Super HD)
    engine: 'canvas',     // 'canvas' or 'python'
    quotesOnly: false,    // true to show button only on quote tweets
    hideActionBar: false, // true to hide action bar (likes, retweets, bookmarks, replies)
    expandCarousel: false, // Experimental: expand X 2026 horizontal media carousels into a multi-image grid
    recordSubtitles: true, // true to record subtitles if enabled in video player
    quoteCrop: '100',     // '100', '75', '50', or 'text'
    videoFormat: 'mp4',   // 'mp4' (H.264 / AAC for Telegram) or 'webm'
    downloadFolder: 'Twitter_Media', // Subfolder inside Downloads/
    alwaysAskSavePath: false, // Show browser "Save As" file dialog
    autoCopy: true,       // auto-copy PNG to clipboard
    autoDownload: true,   // auto-download PNG file
    pythonPort: 5678,
    pythonMethod: 'pillow', // 'pillow' or 'ffmpeg'
    hideTweetButtons: false,
    forceAudio: true,
    showVideoRecord: true,
    enableMp4Conversion: true,
    showThreadCount: true,
    showSubtitlesToggle: true,
    showHideActionsToggle: true,
    multiColumnMenu: false
  };

  function applyButtonVisibility() {
    if (config.hideTweetButtons) {
      document.body.classList.add('tw-hide-tweet-buttons');
    } else {
      document.body.classList.remove('tw-hide-tweet-buttons');
    }
  }

  // Load config from storage
  chrome.storage.local.get(['twScreenshotSettings'], (res) => {
    if (res && res.twScreenshotSettings) {
      config = { ...config, ...res.twScreenshotSettings };
    }
    applyButtonVisibility();
  });

  // Listen for config changes from popup
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.twScreenshotSettings) {
      config = { ...config, ...changes.twScreenshotSettings.newValue };
      applyButtonVisibility();
      refreshButtonsVisibility();
    }
  });

  // Helper: Sleep
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Check if an error indicates extension reload / disconnected background worker
  function isExtensionDisconnectedError(err) {
    try {
      if (!chrome.runtime?.id) return true;
    } catch (e) {
      return true;
    }
    const msg = (err?.message || String(err || '')).toLowerCase();
    return (
      msg.includes('context invalidated') ||
      msg.includes('receiving end does not exist') ||
      msg.includes('could not establish connection')
    );
  }

  // Universal safe wrapper for chrome.runtime.sendMessage with timeout & MV3 service worker wake-up retry
  async function sendBackgroundMessage(msg, timeoutMs = 5000, maxRetries = 2) {
    const sendOnce = () => new Promise((resolve) => {
      let resolved = false;
      const timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve({ success: false, error: 'Background message timed out' });
        }
      }, timeoutMs);

      try {
        if (!chrome.runtime?.id) {
          clearTimeout(timer);
          return resolve({ success: false, error: 'Extension context invalidated' });
        }
        chrome.runtime.sendMessage(msg, (res) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timer);
            const err = chrome.runtime.lastError;
            if (err) {
              resolve({ success: false, error: err.message });
            } else {
              resolve(res || { success: false });
            }
          }
        });
      } catch (e) {
        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          resolve({ success: false, error: e?.message || String(e) });
        }
      }
    });

    const retryDelays = [150, 350];
    let lastRes = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      lastRes = await sendOnce();
      if (lastRes && (lastRes.success || lastRes.online !== undefined || lastRes.zoom !== undefined || lastRes.ok)) {
        return lastRes;
      }
      const errMsg = (lastRes?.error || '').toLowerCase();
      const isTransientWakeError = (
        errMsg.includes('receiving end does not exist') ||
        errMsg.includes('message port closed') ||
        errMsg.includes('could not establish connection')
      );
      if (!isTransientWakeError || attempt >= maxRetries) {
        return lastRes;
      }
      await sleep(retryDelays[attempt] || 300);
    }
    return lastRes;
  }

  // Universal Tweet Element Selectors (supports legacy React Native for Web and new 2026 Tailwind/Base UI layout)
  function getAllTweetElements(root = document) {
    const legacy = Array.from(root.querySelectorAll('article[data-testid="tweet"]'));
    if (legacy.length > 0) return legacy;

    const allArticles = Array.from(root.querySelectorAll('article'));
    return allArticles.filter(art => {
      const parentArt = art.parentElement && art.parentElement.closest('article');
      if (parentArt) {
        const quoteCard = findQuoteCard(parentArt);
        if (quoteCard && (quoteCard === art || quoteCard.contains(art) || art.contains(quoteCard))) {
          return false;
        }
        const ownBar = findTweetActionBar(art);
        if (!ownBar) return false;
        const parentBar = findTweetActionBar(parentArt);
        if (parentBar && ownBar && parentBar.contains(ownBar)) {
          return false;
        }
      }
      return !!(
        findTweetActionBar(art) ||
        art.querySelector('.x-middot-group') ||
        art.querySelector('a[href*="/status/"]')
      );
    });
  }

  function findClosestTweet(el) {
    if (!el) return null;
    const legacy = el.closest('article[data-testid="tweet"]');
    if (legacy) return legacy;
    return el.closest('article');
  }

  // Find best target tweet in viewport for popup quick actions
  function findBestVisibleTweet() {
    const match = window.location.pathname.match(/\/status\/(\d+)/);
    const pageStatusId = match ? match[1] : null;
    const tweets = getAllTweetElements();
    if (tweets.length === 0) return null;
    if (pageStatusId) {
      const focal = tweets.find(t => isTargetFocalTweet(t, pageStatusId));
      if (focal) return focal;
    }
    const vCenter = window.innerHeight / 2;
    let bestTweet = tweets[0];
    let bestDist = Infinity;
    for (const t of tweets) {
      const r = t.getBoundingClientRect();
      const dist = Math.abs((r.top + r.bottom) / 2 - vCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestTweet = t;
      }
    }
    return bestTweet;
  }

  // Handle quick capture actions from extension popup
  chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
    if (req && req.action === 'triggerCapture') {
      if (req.settings) {
        config = { ...config, ...req.settings };
      }
      const targetTweet = findBestVisibleTweet();
      if (!targetTweet) {
        showToast({ title: t('toastVidNotFound'), subtitle: 'No tweet found in view', error: true, duration: 4000 });
        sendResponse({ success: false });
        return true;
      }
      sendResponse({ success: true });
      setTimeout(() => {
        if (req.mode === 'single') {
          captureTweet(targetTweet, isQuoteTweet(targetTweet));
        } else if (req.mode === 'thread') {
          captureThread(targetTweet);
        } else if (req.mode === 'video') {
          recordTweetVideo(targetTweet, { withThreadContext: false });
        }
      }, 120);
      return true;
    }
  });

  // Check if tweet is a Quote Tweet
  function isQuoteTweet(tweetEl) {
    if (!tweetEl) return false;
    if (tweetEl.querySelector('[data-testid="quoteTweetCard"], .embedded-tweet')) return true;

    // In 2026 layout: multiple middot groups indicate a quoted post
    const middots = tweetEl.querySelectorAll('.x-middot-group');
    if (middots.length > 1) return true;

    const userNames = tweetEl.querySelectorAll('[data-testid="User-Name"]');
    if (userNames.length > 1) return true;

    const quoteLinks = tweetEl.querySelectorAll('div[role="link"], div[tabindex="0"][role="link"], div.rounded-2xl.border, div.border-normal');
    for (const ql of quoteLinks) {
      if (ql.querySelector('.x-middot-group, [data-testid="User-Name"], article')) return true;
    }

    const tweetTexts = tweetEl.querySelectorAll('[data-testid="tweetText"], .whitespace-pre-wrap');
    if (tweetTexts.length > 1 && tweetEl.querySelector('article')) return true;

    return false;
  }

  // Find quote tweet card element inside tweetEl
  function findQuoteCard(tweetEl) {
    if (!tweetEl) return null;

    // 1. Explicit quote tweet card testid or Dec 2026 .embedded-tweet container
    const explicitCard = tweetEl.querySelector('[data-testid="quoteTweetCard"], .embedded-tweet');
    if (explicitCard && explicitCard !== tweetEl) return explicitCard;

    // 1b. Nested <article> inside a bordered role="link" container (2026 focal quote posts where outer post has no .x-middot-group)
    const nestedArt = tweetEl.querySelector('article');
    if (nestedArt && nestedArt !== tweetEl) {
      const cardWrap = nestedArt.closest('div[role="link"], div.rounded-2xl.border, div.border-normal');
      if (cardWrap && tweetEl.contains(cardWrap) && cardWrap !== tweetEl) {
        return cardWrap;
      }
    }

    // 2. In 2026 layout: find container holding the second .x-middot-group
    const middots = tweetEl.querySelectorAll('.x-middot-group');
    if (middots.length > 1) {
      const secondAuthor = middots[1];
      let cur = secondAuthor;
      while (cur && cur !== tweetEl) {
        if (cur.getAttribute('role') === 'link' || (cur.classList && (cur.classList.contains('rounded-2xl') || cur.classList.contains('border-normal')))) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return secondAuthor.parentElement;
    }

    // 2b. Single .x-middot-group strictly inside a role="link" / rounded bordered card (focal quote post fallback)
    if (middots.length === 1) {
      const cardWrap = middots[0].closest('div[role="link"], div.rounded-2xl.border');
      if (cardWrap && tweetEl.contains(cardWrap) && cardWrap !== tweetEl) {
        return cardWrap;
      }
    }

    // 3. Look for role="link" container that contains a second User-Name (quoted tweet author)
    const userNames = tweetEl.querySelectorAll('[data-testid="User-Name"]');
    if (userNames.length > 1) {
      const secondAuthor = userNames[1];
      const roleLinks = tweetEl.querySelectorAll('div[role="link"], div[tabindex="0"][role="link"]');
      for (const rl of roleLinks) {
        if (rl.contains(secondAuthor)) {
          return rl;
        }
      }

      // Find bordered wrapper around second User-Name
      let cur = secondAuthor;
      while (cur && cur !== tweetEl) {
        const style = window.getComputedStyle(cur);
        const br = parseFloat(style.borderRadius) || 0;
        const bw = parseFloat(style.borderWidth) || 0;
        if (br >= 6 && (bw > 0 || style.borderStyle !== 'none')) {
          return cur;
        }
        if (cur.getAttribute('role') === 'link') {
          return cur;
        }
        cur = cur.parentElement;
      }
      cur = secondAuthor;
      while (cur && cur.parentElement && cur.parentElement !== tweetEl) {
        if (cur.parentElement.contains(userNames[0])) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return cur;
    }

    return null;
  }

  // Helper to determine if a role="group" element is the tweet's genuine action bar
  // (reply, retweet, like, analytics, bookmark, share), strictly distinguishing it from polls, sliders, and video controls
  function isGenuineActionBar(group, quoteCard = null) {
    if (!group || group.nodeType !== 1) return false;
    if (quoteCard && quoteCard.contains(group)) return false;

    // Exclude video player / media control containers (e.g. Base UI volume slider, scrubber, player toolbar)
    if (group.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="videoPlayerControls"], [data-press-control], [class*="group/controls"]')) {
      return false;
    }

    // Check aria-label for poll or media/slider indicators
    const aria = (group.getAttribute('aria-label') || '').toLowerCase();
    if (
      aria.includes('poll') || aria.includes('опрос') ||
      aria.includes('volume') || aria.includes('громкост') ||
      aria.includes('slider') || aria.includes('seek') || aria.includes('scrubber') ||
      aria.includes('video') || aria.includes('audio') || aria.includes('sound') || aria.includes('звук')
    ) {
      return false;
    }

    // Check for radio buttons, checkboxes, sliders, progressbars, or video elements
    if (group.querySelector('[role="radio"], [role="radiogroup"], [role="slider"], [role="progressbar"], input[type="radio"], input[type="range"], [data-testid*="poll"], video')) {
      return false;
    }

    // 2026 layout action buttons / engagement indicators (exclude media links like data-engagement-action="media")
    if (group.querySelector('[data-engagement-action]:not([data-engagement-action="media"]), .x-engagement-button, [data-icon*="reply"], [data-icon*="repost"], [data-icon*="heart"], [data-icon*="bookmark"]')) {
      return true;
    }

    // Must contain at least one standard tweet action button (legacy)
    const hasActionBtn = group.querySelector(
      '[data-testid="reply"], [data-testid="like"], [data-testid="unlike"], [data-testid="retweet"], [data-testid="unretweet"], [data-testid="bookmark"], [data-testid="removeBookmark"]'
    );
    if (hasActionBtn) return true;

    // Fallback: check buttons with action bar aria-labels
    const ariaButtons = group.querySelectorAll('button, div[role="button"], a[role="button"], a.x-link');
    for (const b of ariaButtons) {
      const bAria = (b.getAttribute('aria-label') || '').toLowerCase();
      if (
        bAria.includes('reply') || bAria.includes('ответить') ||
        bAria.includes('like') || bAria.includes('нравится') ||
        bAria.includes('repost') || bAria.includes('retweet') || bAria.includes('ретвит')
      ) {
        return true;
      }
    }

    return false;
  }

  // Find the genuine tweet action bar (bottom row with reply, retweet, like, etc.),
  // strictly excluding polls, quote cards, and other nested groups
  function findTweetActionBar(tweetEl) {
    if (!tweetEl) return null;
    const quoteCard = findQuoteCard(tweetEl);

    // 1. Check all div[role="group"] elements that match genuine action bar criteria
    const groups = Array.from(tweetEl.querySelectorAll('div[role="group"]'));
    const candidates = groups.filter(g => isGenuineActionBar(g, quoteCard));
    if (candidates.length > 0) {
      // Return the lowest one in the DOM (the outer tweet's action bar)
      return candidates[candidates.length - 1];
    }

    // 2. Fallback: find any reply, retweet, or like button in the tweet (not in quote card and not media)
    // and find its closest genuine role="group" container strictly within tweetEl
    const actionButtons = tweetEl.querySelectorAll(
      '[data-engagement-action]:not([data-engagement-action="media"]), .x-engagement-button, [data-testid="reply"], [data-testid="like"], [data-testid="unlike"], [data-testid="retweet"], [data-testid="unretweet"], [data-testid="bookmark"], [data-testid="removeBookmark"]'
    );
    for (let i = actionButtons.length - 1; i >= 0; i--) {
      const btn = actionButtons[i];
      if (quoteCard && quoteCard.contains(btn)) continue;
      const grp = btn.closest('div[role="group"]');
      if (grp && tweetEl.contains(grp) && (!quoteCard || !quoteCard.contains(grp)) && isGenuineActionBar(grp, quoteCard)) {
        return grp;
      }
    }

    return null;
  }

  // Helper: Find X 2026 horizontal media carousels (2+ photos/videos) belonging to this tweet (excluding nested quote cards)
  function findCarouselsInTweet(tweetEl) {
    if (!tweetEl || !tweetEl.querySelectorAll) return [];
    const results = [];
    const seenScrollers = new Set();
    const quoteCard = findQuoteCard(tweetEl);

    const inspectRoot = (root) => {
      if (!root || root.closest('form, [data-testid="inline-reply-composer"]')) return;
      if (quoteCard && quoteCard.contains(root)) return;
      const scroller = root.classList.contains('overflow-x-auto')
        ? root
        : root.querySelector('.overflow-x-auto');
      if (!scroller || seenScrollers.has(scroller)) return;
      if (quoteCard && quoteCard.contains(scroller)) return;
      const slides = Array.from(scroller.children).filter(
        ch => ch.nodeType === 1 && ch.querySelector && ch.querySelector('img, video')
      );
      if (slides.length >= 2) {
        seenScrollers.add(scroller);
        results.push({ root, scroller, slides });
      }
    };

    const carouselRoots = tweetEl.querySelectorAll('div[class*="group/carousel"]');
    for (const r of carouselRoots) inspectRoot(r);

    // Fallback for snap-x media scrollers without group/carousel class
    const snapScrollers = tweetEl.querySelectorAll('div.overflow-x-auto.snap-x');
    for (const sc of snapScrollers) {
      if (!seenScrollers.has(sc)) {
        inspectRoot(sc.parentElement || sc);
      }
    }

    return results;
  }

  function getCarouselSlideCount(tweetEl) {
    const carousels = findCarouselsInTweet(tweetEl);
    let maxSlides = 0;
    for (const c of carousels) {
      if (c.slides.length > maxSlides) maxSlides = c.slides.length;
    }
    return maxSlides;
  }

  // Experimental: Temporarily expand horizontal media carousels into a clean multi-image grid for capture
  async function expandCarouselsInTweet(tweetEl, quoteCard) {
    if (!config.expandCarousel || !tweetEl) return () => {};
    const carousels = findCarouselsInTweet(tweetEl);
    if (carousels.length === 0) return () => {};

    const restores = [];
    const setImpStyle = (el, prop, val) => {
      if (!el || !el.style) return;
      const prevVal = el.style.getPropertyValue(prop);
      const prevPrio = el.style.getPropertyPriority(prop);
      el.style.setProperty(prop, val, 'important');
      restores.push(() => {
        if (prevVal) {
          el.style.setProperty(prop, prevVal, prevPrio);
        } else {
          el.style.removeProperty(prop);
        }
      });
    };

    // Lift virtualized list item above following absolute-positioned feed rows so expanded grid never overlaps next tweet
    const virtualRow = tweetEl.closest('li[data-index], [data-testid="cellInnerDiv"]');
    if (virtualRow) {
      setImpStyle(virtualRow, 'z-index', '9999');
      setImpStyle(virtualRow, 'background-color', getTwitterThemeBackground(tweetEl));
    }

    const imagesToWait = [];

    for (const { root, scroller, slides } of carousels) {
      // Respect quoteCrop === 'text' (do not expand images inside a text-only cropped quote)
      if (quoteCard && quoteCard.contains(root) && config.quoteCrop === 'text') {
        continue;
      }

      // 1. Unlock fixed aspect-ratio / absolute wrapper ancestors above the carousel so it expands naturally
      let anc = root.parentElement;
      for (let depth = 0; depth < 3 && anc && anc !== tweetEl && anc.tagName !== 'ARTICLE'; depth++) {
        const cs = window.getComputedStyle(anc);
        if (cs.position === 'absolute') {
          setImpStyle(anc, 'position', 'relative');
          setImpStyle(anc, 'inset', 'auto');
          setImpStyle(anc, 'top', 'auto');
          setImpStyle(anc, 'right', 'auto');
          setImpStyle(anc, 'bottom', 'auto');
          setImpStyle(anc, 'left', 'auto');
          setImpStyle(anc, 'height', 'auto');
        }
        const inlinePb = anc.style.paddingBottom;
        if ((inlinePb && inlinePb.includes('%')) || cs.height === '0px') {
          setImpStyle(anc, 'height', 'auto');
          setImpStyle(anc, 'padding-bottom', '0px');
        }
        anc = anc.parentElement;
      }

      // 2. Neutralize carousel & bleed wrappers
      setImpStyle(root, 'height', 'auto');
      setImpStyle(root, 'overflow', 'visible');

      const bleedWrapper = scroller.parentElement;
      if (bleedWrapper && bleedWrapper !== root) {
        setImpStyle(bleedWrapper, 'margin-inline', '0px');
        setImpStyle(bleedWrapper, 'margin-left', '0px');
        setImpStyle(bleedWrapper, 'margin-right', '0px');
        setImpStyle(bleedWrapper, 'height', 'auto');
      }

      // 3. Hide carousel navigation arrows (< and >) outside scroller
      const navButtons = root.querySelectorAll('button');
      for (const b of navButtons) {
        if (!scroller.contains(b)) {
          setImpStyle(b, 'display', 'none');
        }
      }

      // 4. Remove edge-fade attribute & reset scroll position
      const prevScrollLeft = scroller.scrollLeft;
      const hadScrollFade = scroller.hasAttribute('data-scroll-fade');
      const prevScrollFade = scroller.getAttribute('data-scroll-fade');
      if (hadScrollFade) {
        scroller.removeAttribute('data-scroll-fade');
        restores.push(() => scroller.setAttribute('data-scroll-fade', prevScrollFade));
      }
      scroller.scrollLeft = 0;
      restores.push(() => { scroller.scrollLeft = prevScrollLeft; });

      // 5. Trigger eager loading for off-screen lazy images inside all slides
      for (const slide of slides) {
        const imgs = slide.querySelectorAll('img');
        for (const img of imgs) {
          const prevLoading = img.getAttribute('loading');
          if (prevLoading === 'lazy') {
            img.setAttribute('loading', 'eager');
            restores.push(() => img.setAttribute('loading', prevLoading));
          }
          if (!img.complete || img.naturalWidth === 0) {
            imagesToWait.push(img);
          }
        }
      }

      // 6. Measure natural aspect ratios for smart justified row layout
      const parseArString = (arStr) => {
        if (!arStr) return null;
        const m = arStr.match(/([\d.]+)\s*(?:\/\s*([\d.]+))?/);
        if (m) {
          const num = parseFloat(m[1]);
          const den = m[2] ? parseFloat(m[2]) : 1;
          if (num > 0 && den > 0) return num / den;
        }
        return null;
      };

      const ratios = slides.map(slide => {
        const vid = slide.querySelector('video');
        if (vid && vid.videoWidth > 0 && vid.videoHeight > 0) {
          return vid.videoWidth / vid.videoHeight;
        }
        const img = slide.querySelector('img');
        if (img) {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            return img.naturalWidth / img.naturalHeight;
          }
          const aw = parseFloat(img.getAttribute('width'));
          const ah = parseFloat(img.getAttribute('height'));
          if (aw > 0 && ah > 0) return aw / ah;
        }
        const pressCtrl = slide.querySelector('[data-press-control]');
        const pressAr = parseArString(pressCtrl?.style?.aspectRatio);
        if (pressAr) return pressAr;

        const slideAr = parseArString(slide.style.aspectRatio);
        if (slideAr) return slideAr;

        return 1.0;
      });

      const n = slides.length;
      const clampedRatios = ratios.map(r => Math.min(2.2, Math.max(0.5, r || 1.0)));

      // Partition slides into clean balanced rows (Justified Row Layout: every image in a row shares the exact same height!)
      const rows = [];
      if (n === 2) {
        if (clampedRatios[0] + clampedRatios[1] > 3.5) {
          rows.push([0], [1]);
        } else {
          rows.push([0, 1]);
        }
      } else if (n === 3) {
        const sum3 = clampedRatios[0] + clampedRatios[1] + clampedRatios[2];
        if (sum3 <= 3.2) {
          rows.push([0, 1, 2]);
        } else {
          rows.push([0, 1], [2]);
        }
      } else if (n === 4) {
        rows.push([0, 1], [2, 3]);
      } else if (n === 5) {
        const sumFirst3 = clampedRatios[0] + clampedRatios[1] + clampedRatios[2];
        const sumLast3 = clampedRatios[2] + clampedRatios[3] + clampedRatios[4];
        if (sumFirst3 <= 3.7) {
          rows.push([0, 1, 2], [3, 4]);
        } else if (sumLast3 <= 3.7) {
          rows.push([0, 1], [2, 3, 4]);
        } else {
          rows.push([0, 1], [2, 3], [4]);
        }
      } else if (n === 6) {
        rows.push([0, 1, 2], [3, 4, 5]);
      } else {
        // 7+ photos: 3 per row, trailing 1 or 2 centered cleanly via justify-content: center
        for (let i = 0; i < n; i += 3) {
          rows.push(Array.from({ length: Math.min(3, n - i) }, (_, k) => i + k));
        }
      }

      // 6b. Clean up video/GIF player overlays (Play buttons, GIF badges, 00:05 timers, gradients)
      // and unlock inner aspect-video / data-press-control wrappers so every tile fills its justified cell cleanly
      for (const slide of slides) {
        // Unlock inner fixed aspect-ratio wrappers (prevents 3-4px height mismatches & letterbox bars)
        const innerWrappers = slide.querySelectorAll('[data-press-control], [class*="aspect-video"], [class*="aspect-["]');
        for (const w of innerWrappers) {
          setImpStyle(w, 'width', '100%');
          setImpStyle(w, 'height', '100%');
          setImpStyle(w, 'aspect-ratio', 'auto');
        }
        // Ensure media fills the exact tile box cleanly with zero black letterbox bars
        const tileMedias = slide.querySelectorAll('video, img, canvas');
        for (const tm of tileMedias) {
          setImpStyle(tm, 'width', '100%');
          setImpStyle(tm, 'height', '100%');
          setImpStyle(tm, 'object-fit', 'cover');
        }
        // Hide Play buttons, GIF pills, duration timers (00:05), scrims, and player controls inside carousel tiles
        const overlayCandidates = slide.querySelectorAll(
          'button, [data-testid="videoPlayerControls"], [data-testid="playButton"], [class*="group/controls"], [class*="bg-black-80"], [class*="bg-black/"], [class*="bg-linear-to-b"], .pointer-events-none.absolute, [aria-label*="Play" i], [aria-label*="Воспроизвести" i], [aria-label*="Mute" i], [aria-label*="Unmute" i]'
        );
        for (const ov of overlayCandidates) {
          if (ov === slide) continue;
          if (ov.tagName === 'IMG' || ov.tagName === 'VIDEO' || ov.tagName === 'CANVAS') continue;
          if (ov.querySelector && ov.querySelector('img, video, canvas')) continue;
          setImpStyle(ov, 'display', 'none');
        }
      }

      const gapPx = 6;
      setImpStyle(scroller, 'display', 'flex');
      setImpStyle(scroller, 'flex-wrap', 'wrap');
      setImpStyle(scroller, 'justify-content', 'center');
      setImpStyle(scroller, 'align-items', 'flex-start');
      setImpStyle(scroller, 'gap', `${gapPx}px`);
      setImpStyle(scroller, 'overflow', 'visible');
      setImpStyle(scroller, 'height', 'auto');
      setImpStyle(scroller, 'padding', '0px');
      setImpStyle(scroller, 'scroll-snap-type', 'none');
      setImpStyle(scroller, 'mask-image', 'none');
      setImpStyle(scroller, '-webkit-mask-image', 'none');

      // 7. Style each slide using justified proportional widths so every image in a row has identical height & zero black voids
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx];
        const k = row.length;
        const isTrailingOrphanRow = (rows.length > 1 && rIdx === rows.length - 1 && k < rows[0].length);

        if (k === 1) {
          const idx = row[0];
          const slide = slides[idx];
          const ar = clampedRatios[idx];
          setImpStyle(slide, 'min-width', '0px');
          setImpStyle(slide, 'flex-grow', '0');
          setImpStyle(slide, 'flex-shrink', '0');
          setImpStyle(slide, 'border-radius', '12px');
          setImpStyle(slide, 'overflow', 'hidden');
          setImpStyle(slide, 'aspect-ratio', `${ar.toFixed(4)} / 1`);
          setImpStyle(slide, 'height', 'auto');

          if (isTrailingOrphanRow && rows[0].length === 3) {
            // 7, 10, 13 photos: center single trailing photo at exact 1/3 column width
            setImpStyle(slide, 'width', `calc((100% - ${gapPx * 2 + 1}px) / 3)`);
          } else if (isTrailingOrphanRow && rows[0].length === 2 && ar < 0.95) {
            // Portrait orphan under a 2-column row: centered at balanced width
            setImpStyle(slide, 'width', '55%');
          } else {
            setImpStyle(slide, 'width', '100%');
            setImpStyle(slide, 'max-height', '400px');
          }
          continue;
        }

        const sumR = row.reduce((acc, idx) => acc + clampedRatios[idx], 0);
        // For 2 trailing photos under a 3-column 7+ grid (e.g. 8, 11 photos), keep them at 2/3 row width centered so scale matches rows above;
        // for 5-photo albums (3 + 2), let the 2-photo row fill 100% cleanly like a justified gallery!
        const rowWidthPct = (isTrailingOrphanRow && n >= 7 && rows[0].length === 3 && k === 2) ? 67 : 100;
        const totalGap = (k - 1) * gapPx + 1;

        for (const idx of row) {
          const slide = slides[idx];
          const ar = clampedRatios[idx];
          const frac = ar / sumR;
          setImpStyle(slide, 'width', `calc((${rowWidthPct}% - ${totalGap}px) * ${frac.toFixed(6)})`);
          setImpStyle(slide, 'min-width', '0px');
          setImpStyle(slide, 'flex-grow', '0');
          setImpStyle(slide, 'flex-shrink', '0');
          setImpStyle(slide, 'border-radius', '12px');
          setImpStyle(slide, 'overflow', 'hidden');
          setImpStyle(slide, 'aspect-ratio', `${ar.toFixed(4)} / 1`);
          setImpStyle(slide, 'height', 'auto');
        }
      }
    }

    // Wait briefly for lazy-loaded carousel images to finish decoding so no blank tiles are captured
    if (imagesToWait.length > 0) {
      await Promise.race([
        Promise.all(imagesToWait.map(img => new Promise(resolve => {
          if (img.complete && img.naturalWidth > 0) {
            img.decode ? img.decode().then(resolve, resolve) : resolve();
            return;
          }
          const done = () => {
            if (img.decode) img.decode().then(resolve, resolve);
            else resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', resolve, { once: true });
        }))),
        sleep(2200)
      ]);
    }

    void tweetEl.offsetHeight;

    return () => {
      for (let i = restores.length - 1; i >= 0; i--) {
        try { restores[i](); } catch (e) {}
      }
    };
  }

  // Apply height crop to lower quoted post / reply card ('100', '75', '50', or 'text')
  function applyQuoteCrop(tweetEl, mode = '100') {
    if (!tweetEl || mode === '100') return () => {};
    const quoteCard = findQuoteCard(tweetEl);
    if (!quoteCard) return () => {};

    const restores = [];

    // Save previous styles of quoteCard
    const prevMaxH = quoteCard.style.maxHeight;
    const prevH = quoteCard.style.height;
    const prevOverflow = quoteCard.style.overflow;
    restores.push(() => {
      quoteCard.style.maxHeight = prevMaxH;
      quoteCard.style.height = prevH;
      quoteCard.style.overflow = prevOverflow;
    });

    const naturalH = quoteCard.offsetHeight || 300;

    if (mode === 'text') {
      const tweetText = quoteCard.querySelector('[data-testid="tweetText"], .whitespace-pre-wrap');
      if (tweetText) {
        const cardRect = quoteCard.getBoundingClientRect();
        const textRect = tweetText.getBoundingClientRect();
        const textBottomRel = textRect.bottom - cardRect.top;
        const targetH = Math.max(60, Math.round(textBottomRel + 14));

        // Hide media elements below the text
        const mediaInsideQuote = quoteCard.querySelectorAll(
          '[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="card.wrapper"], [data-testid="tweetPhotoContainer"], [data-testid="tweet-photo"], [data-engagement-action="media"], [data-slot="xds-context-menu-trigger"]'
        );
        for (const m of mediaInsideQuote) {
          const prevDisp = m.style.display;
          m.style.setProperty('display', 'none', 'important');
          restores.push(() => { m.style.display = prevDisp; });
        }

        const imgs = quoteCard.querySelectorAll('img');
        for (const img of imgs) {
          if (!img.closest('[data-testid*="Avatar"], [data-testid="User-Name"], [data-testid*="avatar"], .x-avatar, [data-post-avatar]')) {
            const prevDisp = img.style.display;
            img.style.setProperty('display', 'none', 'important');
            restores.push(() => { img.style.display = prevDisp; });
          }
        }

        quoteCard.style.setProperty('max-height', `${targetH}px`, 'important');
        quoteCard.style.setProperty('height', `${targetH}px`, 'important');
        quoteCard.style.setProperty('overflow', 'hidden', 'important');
      } else {
        const targetH = Math.max(60, Math.round(naturalH * 0.45));
        quoteCard.style.setProperty('max-height', `${targetH}px`, 'important');
        quoteCard.style.setProperty('height', `${targetH}px`, 'important');
        quoteCard.style.setProperty('overflow', 'hidden', 'important');
      }
    } else if (mode === '50') {
      const targetH = Math.max(60, Math.round(naturalH * 0.5));
      quoteCard.style.setProperty('max-height', `${targetH}px`, 'important');
      quoteCard.style.setProperty('height', `${targetH}px`, 'important');
      quoteCard.style.setProperty('overflow', 'hidden', 'important');
      void quoteCard.offsetHeight;
      void tweetEl.offsetHeight;
    } else if (mode === '75') {
      const targetH = Math.max(80, Math.round(naturalH * 0.75));
      quoteCard.style.setProperty('max-height', `${targetH}px`, 'important');
      quoteCard.style.setProperty('height', `${targetH}px`, 'important');
      quoteCard.style.setProperty('overflow', 'hidden', 'important');
      void quoteCard.offsetHeight;
      void tweetEl.offsetHeight;
    }

    return () => {
      for (const r of restores) {
        try { r(); } catch (e) {}
      }
    };
  }

  // Get author handle of the opened page (e.g. "devyatto" from /devyatto/status/123)
  function getPageAuthorHandle() {
    const match = window.location.pathname.match(/^\/([^\/]+)\/status\//);
    if (match && match[1]) {
      return match[1].toLowerCase().replace(/[@]/g, '');
    }
    return '';
  }

  // Get tweet author handle accurately (strictly excluding quoted tweet cards)
  function getAuthorHandle(tweetEl) {
    if (!tweetEl) return '';
    const quoteCard = findQuoteCard(tweetEl);
    const inQuote = (el) => !!(quoteCard && el && quoteCard.contains(el));
    const reserved = ['status', 'home', 'explore', 'notifications', 'messages', 'i', 'compose', 'search', 'settings'];

    // 1. Check 2026 layout .x-middot-group (outside quote card)
    const middots = tweetEl.querySelectorAll('.x-middot-group');
    for (const middot of middots) {
      if (inQuote(middot)) continue;
      for (const el of middot.querySelectorAll('span, a')) {
        const t = (el.textContent || '').trim();
        const m = t.match(/^@([a-zA-Z0-9_]{1,15})$/);
        if (m) return m[1].toLowerCase();
      }
      const links = middot.querySelectorAll('a[href]');
      for (const a of links) {
        const href = a.getAttribute('href') || '';
        const part = href.replace(/^https?:\/\/[^\/]+/, '').split('/')[1];
        if (part && !reserved.includes(part.toLowerCase())) {
          return part.replace(/[@]/g, '').toLowerCase();
        }
      }
    }

    // 2. Check legacy data-testid="User-Name" (outside quote card)
    const userNameBlocks = tweetEl.querySelectorAll('[data-testid="User-Name"]');
    for (const userNameBlock of userNameBlocks) {
      if (inQuote(userNameBlock)) continue;
      const link = userNameBlock.querySelector('a[href^="/"]');
      if (link) {
        const href = link.getAttribute('href') || '';
        const part = href.split('/')[1];
        if (part && !reserved.includes(part.toLowerCase())) {
          return part.replace(/[@]/g, '').toLowerCase();
        }
      }
      const text = userNameBlock.textContent || '';
      const match = text.match(/@([a-zA-Z0-9_]+)/);
      if (match && match[1]) return match[1].toLowerCase();
    }

    // 3. Check 2026 focal post header @handle spans/links (outside quote card and tweet body text)
    const handleCandidates = tweetEl.querySelectorAll('a[href] span, a.x-link[href]');
    for (const el of handleCandidates) {
      if (inQuote(el)) continue;
      if (el.closest('[data-testid="tweetText"], .whitespace-pre-wrap, form')) continue;
      const t = (el.textContent || '').trim();
      const m = t.match(/^@([a-zA-Z0-9_]{1,15})$/);
      if (m) return m[1].toLowerCase();
    }

    // 4. Avatar link (both 2026 and legacy, outside quote card)
    const avatarLinks = tweetEl.querySelectorAll('.x-avatar a[href], [data-post-avatar] a[href], div[data-testid^="UserAvatar"] a[href^="/"]');
    for (const avatarLink of avatarLinks) {
      if (inQuote(avatarLink)) continue;
      const parts = (avatarLink.getAttribute('href') || '').replace(/^https?:\/\/[^\/]+/, '').split('/');
      if (parts[1] && !reserved.includes(parts[1].toLowerCase())) {
        return parts[1].replace(/[@]/g, '').toLowerCase();
      }
    }

    // 5. Fallback to general user link (outside quote card)
    const userLinks = tweetEl.querySelectorAll('a[href^="/"][role="link"], a.x-link[href^="https://x.com/"], a.x-link[href^="/"]');
    for (const userLink of userLinks) {
      if (inQuote(userLink)) continue;
      if (userLink.closest('[data-testid="tweetText"], .whitespace-pre-wrap, form')) continue;
      const parts = (userLink.getAttribute('href') || '').replace(/^https?:\/\/[^\/]+/, '').split('/');
      if (parts[1] && !reserved.includes(parts[1].toLowerCase())) {
        return parts[1].replace(/[@]/g, '').toLowerCase();
      }
    }

    return getPageAuthorHandle();
  }

  // Get tweet's own status ID from its primary permalink (excluding quotes and mentions)
  function getTweetOwnStatusId(tweetEl) {
    if (!tweetEl) return null;
    const quoteCard = findQuoteCard(tweetEl);

    // 1. In 2026 layout: check timestamp permalink inside primary .x-middot-group
    const middots = tweetEl.querySelectorAll('.x-middot-group');
    for (const mg of middots) {
      if (quoteCard && quoteCard.contains(mg)) continue;
      const sLink = mg.querySelector('a[href*="/status/"]');
      if (sLink) {
        const m = (sLink.getAttribute('href') || '').match(/\/status\/(\d+)/);
        if (m && m[1]) return m[1];
      }
    }

    // 2. Legacy time link is the tweet's own primary timestamp permalink
    const times = tweetEl.querySelectorAll('time');
    for (const timeEl of times) {
      if (quoteCard && quoteCard.contains(timeEl)) continue;
      const timeLink = timeEl.closest('a[href*="/status/"]');
      if (timeLink) {
        const m = (timeLink.getAttribute('href') || '').match(/\/status\/(\d+)/);
        if (m && m[1]) return m[1];
      }
    }

    // 3. Direct status link in tweet (excluding photo, analytics, quotes)
    const links = tweetEl.querySelectorAll('a[href*="/status/"]');
    for (const link of links) {
      if (quoteCard && quoteCard.contains(link)) continue;
      const href = link.getAttribute('href') || '';
      if (href.includes('/photo/') || href.includes('/analytics') || href.includes('/quotes')) continue;
      const m = href.match(/\/status\/(\d+)/);
      if (m && m[1]) return m[1];
    }
    return null;
  }

  // Get author, ID and date for clean naming (<handle>-<tweetId>-<date>)
  function getTweetMeta(tweetEl) {
    let handle = getAuthorHandle(tweetEl) || 'tweet';
    let tweetId = '';
    let dateStr = '';

    try {
      // 1. Time link is the tweet's own primary timestamp permalink
      tweetId = getTweetOwnStatusId(tweetEl) || '';

      // 2. Fallback to page status match if this is focal tweet or still missing
      if (!tweetId) {
        const pageStatusMatch = window.location.pathname.match(/\/status\/(\d+)/);
        if (pageStatusMatch && pageStatusMatch[1]) tweetId = pageStatusMatch[1];
      }
    } catch (e) {
      console.warn('[Screenshoter] Error parsing meta:', e);
    }

    if (!tweetId) {
      tweetId = Date.now().toString();
    }

    // 1. First priority: Extract timestamp directly from Twitter Snowflake ID (mathematically exact)
    try {
      if (/^\d{10,22}$/.test(tweetId)) {
        const snowflakeMs = Number((BigInt(tweetId) >> 22n) + 1288834974657n);
        const d = new Date(snowflakeMs);
        if (!isNaN(d.getTime())) {
          const y = d.getUTCFullYear();
          const m = String(d.getUTCMonth() + 1).padStart(2, '0');
          const day = String(d.getUTCDate()).padStart(2, '0');
          dateStr = `${y}${m}${day}`;
        }
      }
    } catch (e) {}

    // 2. Legacy fallback: <time datetime="..."> (only if Snowflake ID didn't yield a date, excluding quote cards)
    if (!dateStr) {
      try {
        const quoteCard = findQuoteCard(tweetEl);
        const times = Array.from(tweetEl.querySelectorAll('time')).filter(tm => !quoteCard || !quoteCard.contains(tm));
        const targetTimeEl = times.length > 0 ? times[times.length - 1] : null;
        const dt = targetTimeEl?.getAttribute('datetime');
        if (dt) {
          const d = new Date(dt);
          if (!isNaN(d.getTime())) {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            dateStr = `${y}${m}${day}`;
          }
        }
      } catch (e) {}
    }

    if (!dateStr) {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      dateStr = `${y}${m}${day}`;
    }

    return { handle, tweetId, dateStr };
  }

  // Check if a tweet is the target/focal post of the opened URL
  function isTargetFocalTweet(tweetEl, pageStatusId) {
    if (!tweetEl) return false;
    const match = window.location.pathname.match(/\/status\/(\d+)/);
    const targetStatusId = pageStatusId || (match ? match[1] : null);
    if (!targetStatusId) return false;

    const ownId = getTweetOwnStatusId(tweetEl);
    if (ownId) {
      return ownId === targetStatusId;
    }

    const links = tweetEl.querySelectorAll(`a[href*="/status/${targetStatusId}"]`);
    const quoteCard = findQuoteCard(tweetEl);
    const tweetText = tweetEl.querySelector('[data-testid="tweetText"], .whitespace-pre-wrap');
    for (const link of links) {
      if (quoteCard && quoteCard.contains(link)) continue;
      if (tweetText && tweetText.contains(link)) continue;
      const insideQuote = link.closest('div[role="link"], div[tabindex="0"][role="link"]');
      if (!insideQuote || link.querySelector('time') || link.closest('[data-testid="User-Name"], .x-middot-group')) {
        return true;
      }
    }

    return isMainOpenedPost(tweetEl);
  }

  // Count how many tweets are in the conversation thread up to the focal post on the page
  function countThreadTweets() {
    const allTweets = getAllTweetElements();
    if (allTweets.length === 0) return 1;

    const match = window.location.pathname.match(/\/status\/(\d+)/);
    const pageStatusId = match ? match[1] : null;
    if (pageStatusId) {
      const focalIdx = allTweets.findIndex(t => isTargetFocalTweet(t, pageStatusId));
      if (focalIdx >= 0) return focalIdx + 1;
    }

    const composer = document.querySelector('[data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], [placeholder*="reply" i], [placeholder*="ответ" i], [aria-label*="reply" i], [aria-label*="ответ" i]');
    if (composer) {
      const threadTweets = allTweets.filter(t => !(t.compareDocumentPosition(composer) & Node.DOCUMENT_POSITION_PRECEDING));
      if (threadTweets.length >= 1) return threadTweets.length;
    }

    return 1;
  }

  // Automatically expand all "Show more" ("Показать еще") links
  async function expandTruncatedText(tweetEl) {
    const candidateSelectors = [
      '[data-testid="tweet-text-show-more-link"]',
      'button[role="button"]',
      'span'
    ];

    let expanded = false;
    for (const sel of candidateSelectors) {
      const items = tweetEl.querySelectorAll(sel);
      for (const el of items) {
        if (!el || el.closest('.tw-screenshot-btn') || el.closest('.tw-screenshot-menu')) continue;
        const text = (el.innerText || el.textContent || '').trim().toLowerCase();
        if (
          text === 'show more' ||
          text === 'показать еще' ||
          text === 'показать ещё' ||
          text === 'show this thread' ||
          text === 'показать эту ветку'
        ) {
          try {
            el.click();
            expanded = true;
          } catch (e) {}
        }
      }
    }

    if (expanded) {
      await sleep(200);
    }
  }

  // Active Dropdown Menu instance
  let activeMenu = null;
  let activeMenuBtn = null;

  function closeActiveMenu() {
    if (activeMenu) {
      if (activeMenuBtn) activeMenuBtn.classList.remove('tw-menu-open');
      activeMenu.remove();
      activeMenu = null;
      activeMenuBtn = null;
    }
  }

  // Global listeners to close dropdown menu
  document.addEventListener('click', (e) => {
    if (activeMenu && !activeMenu.contains(e.target) && !e.target.closest('.tw-screenshot-btn')) {
      closeActiveMenu();
    }
  }, { capture: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeMenu) {
        closeActiveMenu();
      }
      const modals = document.querySelectorAll('.tw-modal-overlay');
      for (const modal of modals) {
        const vid = modal.querySelector('video');
        if (vid) vid.pause();
        modal.remove();
      }
    }
  });

  window.addEventListener('scroll', () => {
    if (activeMenu && !document.body.classList.contains('tw-screenshot-capturing')) {
      closeActiveMenu();
    }
  }, { passive: true });

  // Robust finder for video element belonging strictly to a specific tweet
  function findTweetVideo(tweetEl) {
    if (!tweetEl) return null;

    // 1. Direct query in tweet
    let v = tweetEl.querySelector('video');
    if (v) return v;

    // 2. Query in [data-testid="videoPlayer"] or [data-testid="videoComponent"]
    const player = tweetEl.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"]');
    if (player) {
      v = player.querySelector('video');
      if (v) return v;
      if (player.shadowRoot) {
        v = player.shadowRoot.querySelector('video');
        if (v) return v;
      }
    }

    // 3. Search open shadow roots strictly inside tweetEl
    try {
      const allEls = tweetEl.querySelectorAll('*');
      for (const el of allEls) {
        if (el.shadowRoot) {
          const sv = el.shadowRoot.querySelector('video');
          if (sv) return sv;
        }
      }
    } catch (e) {}

    // 4. Bounding box match ONLY within tweetEl bounds (and not belonging to other tweets)
    try {
      const allVideos = document.querySelectorAll('video');
      const tRect = tweetEl.getBoundingClientRect();
      for (const vid of allVideos) {
        const otherTweet = findClosestTweet(vid);
        if (otherTweet && otherTweet !== tweetEl) continue;

        const vRect = vid.getBoundingClientRect();
        if (vRect.width > 20 && vRect.height > 20) {
          const vMidX = (vRect.left + vRect.right) / 2;
          const vMidY = (vRect.top + vRect.bottom) / 2;
          if (vMidX >= tRect.left - 15 && vMidX <= tRect.right + 15 &&
              vMidY >= tRect.top - 15 && vMidY <= tRect.bottom + 15) {
            return vid;
          }
        }
      }
    } catch (e) {}

    return null;
  }

  // Get computed or inherited border radius for video container
  function getVideoBorderRadius(containerEl, vEl) {
    if (containerEl) {
      const br = parseFloat(window.getComputedStyle(containerEl).borderRadius);
      if (br > 0) return br;
      const inner = containerEl.querySelector('[style*="border-radius"], div');
      if (inner) {
        const ibr = parseFloat(window.getComputedStyle(inner).borderRadius);
        if (ibr > 0) return ibr;
      }
    }
    let cur = vEl;
    while (cur && cur !== document.body) {
      const br = parseFloat(window.getComputedStyle(cur).borderRadius);
      if (br > 0) return br;
      cur = cur.parentElement;
    }
    return 14;
  }

  // Find the outer video player/component card container in tweet
  function findVideoContainer(vEl, tweetEl) {
    if (!vEl) return null;
    const byTestId = vEl.closest('[data-testid="videoComponent"], [data-testid="videoPlayer"]');
    if (byTestId && tweetEl && tweetEl.contains(byTestId)) return byTestId;

    // 2026 Tailwind layout: search for [data-press-control] container or outer rounded media wrapper
    const pressCtrl = vEl.closest('[data-press-control]');
    if (pressCtrl && pressCtrl.parentElement && tweetEl && tweetEl.contains(pressCtrl.parentElement)) {
      return pressCtrl.parentElement;
    }
    const outerMediaCard = vEl.closest('.rounded-md, .rounded-lg, .rounded-xl, .rounded-2xl, [class*="rounded-"][class*="overflow-hidden"]');
    if (outerMediaCard && tweetEl && tweetEl.contains(outerMediaCard) && !outerMediaCard.matches('article')) {
      return outerMediaCard;
    }

    if (tweetEl) {
      const inTweet = tweetEl.querySelector('[data-testid="videoComponent"], [data-testid="videoPlayer"], [data-press-control]');
      if (inTweet && inTweet.contains(vEl)) return inTweet.parentElement || inTweet;
    }
    let cur = vEl.parentElement;
    let best = null;
    while (cur && (!tweetEl || cur !== tweetEl)) {
      const rect = cur.getBoundingClientRect();
      if (rect.width >= 50 && rect.height >= 50) {
        best = cur;
        const style = window.getComputedStyle(cur);
        if (style.overflow === 'hidden' || parseFloat(style.borderRadius) > 0) {
          return cur;
        }
      }
      cur = cur.parentElement;
    }
    return best || vEl;
  }

  // Find the bordered card enclosing the video (quote card or video component card)
  function findBorderedCard(vEl, tweetEl) {
    if (!vEl) return null;
    let cur = vEl.parentElement;
    let quoteCard = null;
    let videoComp = null;
    while (cur && (!tweetEl || cur !== tweetEl)) {
      if (!videoComp && (cur.getAttribute('data-testid') === 'videoComponent' || cur.getAttribute('data-testid') === 'videoPlayer')) {
        videoComp = cur;
      }
      if (cur.getAttribute('data-testid') === 'quoteTweetCard' ||
          (cur.getAttribute('role') === 'link' && cur.querySelector && cur.querySelector('[data-testid="User-Name"], .x-middot-group'))) {
        quoteCard = cur;
        break;
      }
      const cs = window.getComputedStyle(cur);
      const bl = parseFloat(cs.borderLeftWidth) || 0;
      const br = parseFloat(cs.borderRightWidth) || 0;
      if (bl > 0 && br > 0 && parseFloat(cs.borderRadius) > 0) {
        if (!quoteCard && cur.querySelector && cur.querySelector('[data-testid="User-Name"]')) {
          quoteCard = cur;
        } else if (!videoComp) {
          videoComp = cur;
        }
      }
      cur = cur.parentElement;
    }
    return quoteCard || videoComp;
  }

  // Ensure video element in tweetEl is mounted and initialized by Twitter's player
  async function ensureTweetVideoMounted(tweetEl) {
    if (!tweetEl) return null;

    let v = findTweetVideo(tweetEl);
    if (v && v.readyState >= 1) return v;

    // Scroll into comfortable view so Twitter's lazy observer initializes the player
    tweetEl.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    await sleep(150);

    v = findTweetVideo(tweetEl);
    if (v && v.readyState >= 1) return v;

    // If Twitter shows a play button or unmounted video placeholder, click to mount <video>
    const playTrigger = tweetEl.querySelector(
      '[data-testid="playButton"], button[aria-label*="Play"], button[aria-label*="Воспроизвести"], div[aria-label*="Play"], div[aria-label*="Воспроизвести"], [data-testid="videoComponent"] [role="button"], [data-testid="videoPlayer"] [role="button"], [data-testid="videoComponent"], [data-testid="videoPlayer"], button[data-slot="xds-button"][aria-label*="Play"], [data-icon="icon-player-play"], button[aria-label="Play"]'
    );
    if (playTrigger) {
      try {
        playTrigger.click();
      } catch (e) {}

      // Wait up to 1.5s for Twitter's React to mount <video> and load metadata
      for (let i = 0; i < 15; i++) {
        await sleep(100);
        v = findTweetVideo(tweetEl);
        if (v) {
          if (v.readyState >= 1) return v;
          try {
            if (v.paused) await v.play();
          } catch (e2) {}
          if (v.readyState >= 1) return v;
        }
      }
    }

    v = findTweetVideo(tweetEl);
    if (v && v.paused) {
      try {
        await v.play();
      } catch (e) {
        v.muted = true;
        try { await v.play(); } catch (e2) {}
      }
    }
    return v;
  }

  // Check if a tweet contains a video or video player component
  function checkTweetHasVideo(tweetEl, { fast = false } = {}) {
    if (!tweetEl) return false;
    if (tweetEl.querySelector('video')) return true;
    if (tweetEl.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="playButton"], button[aria-label*="Play"], button[aria-label*="Воспроизвести"], div[aria-label*="Play"], div[aria-label*="Воспроизвести"], svg[data-icon="icon-player-play"], [data-icon*="player-play"], button[data-slot="xds-button"][aria-label*="Play"]')) {
      return true;
    }
    const mediaContainer = tweetEl.querySelector('div[aria-label*="Embedded video"], div[aria-label*="Вложенное видео"], [data-press-control]');
    if (mediaContainer) return true;
    if (!fast && findTweetVideo(tweetEl)) return true;
    return false;
  }

  // Find closest ancestor tweet above tweetEl that contains a video
  function findAncestorWithVideo(tweetEl) {
    if (!tweetEl) return null;
    const allTweets = getAllTweetElements();
    let targetIdx = allTweets.indexOf(tweetEl);
    if (targetIdx < 0) {
      targetIdx = allTweets.findIndex(t => t === tweetEl || t.contains(tweetEl));
    }
    if (targetIdx <= 0) return null;

    for (let i = targetIdx - 1; i >= 0; i--) {
      if (checkTweetHasVideo(allTweets[i], { fast: true })) {
        return allTweets[i];
      }
    }
    return null;
  }

  // Open Dropdown Menu anchored to the button
  function openScreenshotMenu(btn, tweetEl, isQuote) {
    closeActiveMenu();

    const currentTweet = (btn && findClosestTweet(btn)) || tweetEl;
    const allTweets = getAllTweetElements();
    let tweetIdx = allTweets.indexOf(currentTweet);
    if (tweetIdx < 0) {
      tweetIdx = allTweets.findIndex(t => t === currentTweet || t.contains(currentTweet));
    }
    const hasParentTweet = tweetIdx > 0;
    const count = Math.max(countThreadTweets(), tweetIdx + 1);
    const hasOwnVideo = checkTweetHasVideo(currentTweet);
    const parentVideoTweet = findAncestorWithVideo(currentTweet);
    const hasParentVideo = !!parentVideoTweet;
    const hasVideo = hasOwnVideo || hasParentVideo;
    const formatLabel = config.videoFormat === 'webm' ? 'WebM' : 'MP4';

    const menu = document.createElement('div');
    menu.className = 'tw-screenshot-menu';
    menu.setAttribute('role', 'menu');

    const carouselSlideCount = getCarouselSlideCount(currentTweet);

    let videoItemHtml = '';
    if (config.showVideoRecord !== false) {
      if (hasOwnVideo) {
        if (hasParentTweet) {
          const threadTitle = hasParentVideo ? t('recordVideoDual') : t('recordVideoThread');
          const threadDesc = hasParentVideo ? t('recordVideoDualDesc', formatLabel) : t('recordVideoThreadDesc', formatLabel);
          videoItemHtml = `
            <button type="button" class="tw-screenshot-menu-item" id="tw-opt-video">
              <div class="tw-menu-item-icon tw-icon-video">
                ${VIDEO_ICON_SVG}
              </div>
              <div class="tw-menu-item-text">
                <div class="tw-menu-item-title">${t('recordVideoReplyOnly')}</div>
                <div class="tw-menu-item-desc">${t('recordVideoReplyOnlyDesc', formatLabel)}</div>
              </div>
            </button>
            <button type="button" class="tw-screenshot-menu-item" id="tw-opt-video-thread">
              <div class="tw-menu-item-icon tw-icon-video">
                ${VIDEO_ICON_SVG}
              </div>
              <div class="tw-menu-item-text">
                <div class="tw-menu-item-title">${threadTitle}</div>
                <div class="tw-menu-item-desc">${threadDesc}</div>
              </div>
            </button>
          `;
        } else {
          videoItemHtml = `
            <button type="button" class="tw-screenshot-menu-item" id="tw-opt-video">
              <div class="tw-menu-item-icon tw-icon-video">
                ${VIDEO_ICON_SVG}
              </div>
              <div class="tw-menu-item-text">
                <div class="tw-menu-item-title">${t('recordVideoGif')}</div>
                <div class="tw-menu-item-desc">${t('recordVideoGifDesc', formatLabel)}</div>
              </div>
            </button>
          `;
        }
      } else if (hasParentVideo) {
        videoItemHtml = `
          <button type="button" class="tw-screenshot-menu-item" id="tw-opt-video-with-parent">
            <div class="tw-menu-item-icon tw-icon-video">
              ${VIDEO_ICON_SVG}
            </div>
            <div class="tw-menu-item-text">
              <div class="tw-menu-item-title">${t('recordVideoWithParent')}</div>
              <div class="tw-menu-item-desc">${t('recordVideoWithParentDesc', formatLabel)}</div>
            </div>
          </button>
          <button type="button" class="tw-screenshot-menu-item" id="tw-opt-video-parent-only">
            <div class="tw-menu-item-icon tw-icon-video">
              ${VIDEO_ICON_SVG}
            </div>
            <div class="tw-menu-item-text">
              <div class="tw-menu-item-title">${t('parentVideoOnly')}</div>
              <div class="tw-menu-item-desc">${t('parentVideoOnlyDesc', formatLabel)}</div>
            </div>
          </button>
        `;
      }
    }

    const actionsColHtml = `
      <button type="button" class="tw-screenshot-menu-item" id="tw-opt-single">
        <div class="tw-menu-item-icon">
          ${CAMERA_ICON_SVG}
        </div>
        <div class="tw-menu-item-text">
          <div class="tw-menu-item-title">${t('thisPost')}</div>
          <div class="tw-menu-item-desc">${isQuote ? t('thisPostDescQuote') : t('thisPostDescNormal')}</div>
        </div>
      </button>

      <button type="button" class="tw-screenshot-menu-item" id="tw-opt-thread">
        <div class="tw-menu-item-icon">
          ${THREAD_ICON_SVG}
        </div>
        <div class="tw-menu-item-text">
          <div class="tw-menu-item-title" id="tw-thread-title">${t('entireThread', count)}</div>
          <div class="tw-menu-item-desc" id="tw-thread-desc">${t('entireThreadDesc', count)}</div>
        </div>
      </button>

      ${(count >= 3 && config.showThreadCount !== false) ? `
      <div class="tw-menu-thread-wrap">
        <div class="tw-thread-header">
          <span class="tw-thread-title-label">${t('threadCountTitle')}</span>
          <div class="tw-thread-badge-box">
            <input type="number" id="tw-thread-num" class="tw-thread-num-input" min="2" max="${count}" value="${count}" />
            <span class="tw-thread-max-label">/ ${count}</span>
          </div>
        </div>
        <div class="tw-thread-slider-box">
          <input type="range" id="tw-thread-range" min="2" max="${count}" step="1" value="${count}" class="tw-crop-range" />
          <div class="tw-thread-modes-row">
            <button type="button" class="tw-thread-mode-btn active" id="tw-btn-mode-last" data-mode="last" title="${t('threadModeLastHint')}">${t('threadModeLast')}</button>
            <button type="button" class="tw-thread-mode-btn" id="tw-btn-mode-first" data-mode="first" title="${t('threadModeFirstHint')}">${t('threadModeFirst')}</button>
          </div>
        </div>
      </div>
      ` : ''}

      ${videoItemHtml}
    `;

    const hasToggles = (config.showHideActionsToggle !== false || (hasVideo && config.showSubtitlesToggle !== false) || carouselSlideCount >= 2);
    const togglesHtml = `
      ${carouselSlideCount >= 2 ? `
      <div class="tw-menu-toggle-wrap">
        <label class="tw-menu-checkbox-label">
          <input type="checkbox" id="tw-chk-expand-carousel" ${config.expandCarousel ? 'checked' : ''} />
          <span class="tw-menu-checkbox-text">
            <span class="tw-chk-title">${t('expandCarouselTitle', carouselSlideCount)} <span class="tw-exp-badge">${t('expBadge')}</span></span>
            <span class="tw-chk-desc">${t('expandCarouselDesc')}</span>
          </span>
        </label>
      </div>
      ` : ''}

      ${config.showHideActionsToggle !== false ? `
      <div class="tw-menu-toggle-wrap">
        <label class="tw-menu-checkbox-label">
          <input type="checkbox" id="tw-chk-hide-actions" ${config.hideActionBar ? 'checked' : ''} />
          <span class="tw-menu-checkbox-text">
            <span class="tw-chk-title">${t('hideActionsTitle')}</span>
            <span class="tw-chk-desc">${t('hideActionsDesc')}</span>
          </span>
        </label>
      </div>
      ` : ''}

      ${(hasVideo && config.showSubtitlesToggle !== false) ? `
      <div class="tw-menu-toggle-wrap">
        <label class="tw-menu-checkbox-label">
          <input type="checkbox" id="tw-chk-subtitles" ${config.recordSubtitles !== false ? 'checked' : ''} />
          <span class="tw-menu-checkbox-text">
            <span class="tw-chk-title">${t('subtitlesTitle')}</span>
            <span class="tw-chk-desc">${t('subtitlesDesc')}</span>
          </span>
        </label>
      </div>
      ` : ''}
    `;

    const quoteCropHtml = isQuote ? `
      <div class="tw-menu-crop-wrap">
        <div class="tw-crop-header">
          <span class="tw-crop-title">${t('quoteCropTitle')}</span>
          <span class="tw-crop-badge" id="tw-crop-badge">100%</span>
        </div>
        <div class="tw-crop-slider-container">
          <input type="range" id="tw-crop-range" min="0" max="3" step="1" value="3" class="tw-crop-range" />
          <div class="tw-crop-ticks-row">
            <span class="tw-crop-tick-mark"></span>
            <span class="tw-crop-tick-mark"></span>
            <span class="tw-crop-tick-mark"></span>
            <span class="tw-crop-tick-mark"></span>
          </div>
          <div class="tw-crop-labels-row">
            <span class="tw-crop-step" data-val="0" title="${t('cropStepTextHint')}">${t('cropStepText')}</span>
            <span class="tw-crop-step" data-val="1" title="${t('cropStep50Hint')}">50%</span>
            <span class="tw-crop-step" data-val="2" title="${t('cropStep75Hint')}">75%</span>
            <span class="tw-crop-step active" data-val="3" title="${t('cropStep100Hint')}">100%</span>
          </div>
        </div>
      </div>
    ` : '';

    // Only switch to 2-column layout when the right column has enough content (2+ toggles or quote crop slider)
    const rightColWeight =
      (carouselSlideCount >= 2 ? 1 : 0) +
      (config.showHideActionsToggle !== false ? 1 : 0) +
      (hasVideo && config.showSubtitlesToggle !== false ? 1 : 0) +
      (isQuote ? 2 : 0);
    const useMultiCol = !!config.multiColumnMenu && rightColWeight >= 2;

    if (useMultiCol) {
      menu.classList.add('tw-menu-multicol');
      menu.innerHTML = `
        <div class="tw-screenshot-menu-header">${t('menuHeader')}</div>
        <div class="tw-menu-columns">
          <div class="tw-menu-col tw-menu-col-actions">${actionsColHtml}</div>
          <div class="tw-menu-col tw-menu-col-options">
            ${togglesHtml}
            ${(hasToggles && isQuote) ? '<div class="tw-menu-divider"></div>' : ''}
            ${quoteCropHtml}
          </div>
        </div>
      `;
    } else {
      menu.innerHTML = `
        <div class="tw-screenshot-menu-header">${t('menuHeader')}</div>
        ${actionsColHtml}
        ${hasToggles ? '<div class="tw-menu-divider"></div>' : ''}
        ${togglesHtml}
        ${isQuote ? '<div class="tw-menu-divider"></div>' : ''}
        ${quoteCropHtml}
      `;
    }

    // Click on Single Tweet option
    menu.querySelector('#tw-opt-single').onclick = (e) => {
      e.stopPropagation();
      closeActiveMenu();
      captureTweet(currentTweet, isQuote);
    };

    let threadSelectedCount = count;
    let threadSelectedMode = 'last';

    if (count >= 3 && config.showThreadCount !== false) {
      const threadTitleEl = menu.querySelector('#tw-thread-title');
      const threadDescEl = menu.querySelector('#tw-thread-desc');
      const rangeInput = menu.querySelector('#tw-thread-range');
      const numInput = menu.querySelector('#tw-thread-num');
      const btnLast = menu.querySelector('#tw-btn-mode-last');
      const btnFirst = menu.querySelector('#tw-btn-mode-first');

      const updateThreadUI = () => {
        if (numInput && Number(numInput.value) !== threadSelectedCount) {
          numInput.value = threadSelectedCount;
        }
        if (rangeInput && Number(rangeInput.value) !== threadSelectedCount) {
          rangeInput.value = threadSelectedCount;
        }

        if (threadTitleEl && threadDescEl) {
          if (threadSelectedCount === count) {
            threadTitleEl.textContent = t('entireThread', count);
            threadDescEl.textContent = t('entireThreadDesc', count);
          } else {
            if (threadSelectedMode === 'last') {
              threadTitleEl.textContent = t('threadCountLast', threadSelectedCount);
              threadDescEl.textContent = t('threadModeLastDesc', threadSelectedCount, count);
            } else {
              threadTitleEl.textContent = t('threadCountFirst', threadSelectedCount);
              threadDescEl.textContent = t('threadModeFirstDesc', threadSelectedCount, count);
            }
          }
        }
      };

      if (rangeInput) {
        rangeInput.oninput = (e) => {
          e.stopPropagation();
          threadSelectedCount = Math.max(2, Math.min(count, Number(rangeInput.value) || count));
          updateThreadUI();
        };
      }

      if (numInput) {
        numInput.oninput = (e) => {
          e.stopPropagation();
          const val = parseInt(numInput.value, 10);
          if (!isNaN(val)) {
            threadSelectedCount = Math.max(2, Math.min(count, val));
            updateThreadUI();
          }
        };
        numInput.onchange = (e) => {
          e.stopPropagation();
          let val = parseInt(numInput.value, 10);
          if (isNaN(val) || val < 2) val = 2;
          if (val > count) val = count;
          threadSelectedCount = val;
          numInput.value = val;
          updateThreadUI();
        };
        numInput.onclick = (e) => e.stopPropagation();
      }

      if (btnLast && btnFirst) {
        btnLast.onclick = (e) => {
          e.stopPropagation();
          threadSelectedMode = 'last';
          btnLast.classList.add('active');
          btnFirst.classList.remove('active');
          updateThreadUI();
        };
        btnFirst.onclick = (e) => {
          e.stopPropagation();
          threadSelectedMode = 'first';
          btnFirst.classList.add('active');
          btnLast.classList.remove('active');
          updateThreadUI();
        };
      }
    }

    // Click on Entire Thread option
    menu.querySelector('#tw-opt-thread').onclick = (e) => {
      e.stopPropagation();
      closeActiveMenu();
      captureThread(currentTweet, {
        targetCount: (count >= 3 && threadSelectedCount < count) ? threadSelectedCount : null,
        mode: threadSelectedMode
      });
    };

    // Click on Video Recording options
    if (hasOwnVideo) {
      const videoBtn = menu.querySelector('#tw-opt-video');
      if (videoBtn) {
        videoBtn.onclick = (e) => {
          e.stopPropagation();
          closeActiveMenu();
          recordTweetVideo(currentTweet, { withThreadContext: false });
        };
      }
      const videoThreadBtn = menu.querySelector('#tw-opt-video-thread');
      if (videoThreadBtn) {
        videoThreadBtn.onclick = (e) => {
          e.stopPropagation();
          closeActiveMenu();
          recordTweetVideo(currentTweet, { withThreadContext: true });
        };
      }
    } else if (hasParentVideo) {
      const videoWithParentBtn = menu.querySelector('#tw-opt-video-with-parent');
      if (videoWithParentBtn) {
        videoWithParentBtn.onclick = (e) => {
          e.stopPropagation();
          closeActiveMenu();
          recordTweetVideo(currentTweet, { withThreadContext: true, videoSourceTweet: parentVideoTweet });
        };
      }
      const videoParentOnlyBtn = menu.querySelector('#tw-opt-video-parent-only');
      if (videoParentOnlyBtn) {
        videoParentOnlyBtn.onclick = (e) => {
          e.stopPropagation();
          closeActiveMenu();
          recordTweetVideo(parentVideoTweet, { withThreadContext: false });
        };
      }
    }

    // Toggle hideActionBar
    const chk = menu.querySelector('#tw-chk-hide-actions');
    if (chk) {
      chk.onchange = (e) => {
        e.stopPropagation();
        config.hideActionBar = chk.checked;
        chrome.storage.local.set({
          twScreenshotSettings: { ...config, hideActionBar: chk.checked }
        });
      };
    }

    // Toggle experimental carousel expansion
    const chkCarousel = menu.querySelector('#tw-chk-expand-carousel');
    if (chkCarousel) {
      chkCarousel.onchange = (e) => {
        e.stopPropagation();
        config.expandCarousel = chkCarousel.checked;
        chrome.storage.local.set({
          twScreenshotSettings: { ...config, expandCarousel: chkCarousel.checked }
        });
      };
    }

    // Toggle subtitles
    if (hasVideo) {
      const chkSub = menu.querySelector('#tw-chk-subtitles');
      if (chkSub) {
        chkSub.onchange = (e) => {
          e.stopPropagation();
          config.recordSubtitles = chkSub.checked;
          chrome.storage.local.set({
            twScreenshotSettings: { ...config, recordSubtitles: chkSub.checked }
          });
        };
      }
    }

    // Toggle crop for quote tweets
    if (isQuote) {
      const cropRange = menu.querySelector('#tw-crop-range');
      const cropBadge = menu.querySelector('#tw-crop-badge');
      const cropSteps = menu.querySelectorAll('.tw-crop-step');

      const CROP_MODES = ['text', '50', '75', '100'];
      const CROP_LABELS = { text: t('cropStepText'), '50': '50%', '75': '75%', '100': '100%' };

      let currentMode = config.quoteCrop || '100';
      let initialIdx = CROP_MODES.indexOf(currentMode);
      if (initialIdx < 0) initialIdx = 3;

      if (cropRange && cropBadge) {
        cropRange.value = initialIdx;
        cropBadge.textContent = CROP_LABELS[currentMode] || '100%';
        cropSteps.forEach((s, idx) => {
          s.classList.toggle('active', idx === initialIdx);
        });

        const applyMode = (idx) => {
          const mode = CROP_MODES[idx] || '100';
          config.quoteCrop = mode;
          chrome.storage.local.set({
            twScreenshotSettings: { ...config, quoteCrop: mode }
          });
          cropRange.value = idx;
          cropBadge.textContent = CROP_LABELS[mode] || '100%';
          cropSteps.forEach((s, i) => {
            s.classList.toggle('active', i === idx);
          });
        };

        cropRange.oninput = (e) => {
          e.stopPropagation();
          applyMode(Number(cropRange.value));
        };

        cropSteps.forEach(step => {
          step.onclick = (e) => {
            e.stopPropagation();
            const val = Number(step.getAttribute('data-val'));
            applyMode(val);
          };
        });
      }
    }

    document.body.appendChild(menu);

    const btnRect = btn.getBoundingClientRect();
    const menuWidth = menu.offsetWidth || (useMultiCol ? 540 : 280);
    const menuHeight = menu.offsetHeight || 220;

    let left = useMultiCol ? (btnRect.left - Math.round(menuWidth / 2) + Math.round(btnRect.width / 2)) : (btnRect.left - 10);
    if (left + menuWidth > window.innerWidth - 16) {
      left = window.innerWidth - menuWidth - 16;
    }
    if (left < 16) left = 16;

    let top = btnRect.bottom + 6;
    if (window.innerHeight - btnRect.bottom < menuHeight + 16 && btnRect.top > menuHeight + 16) {
      top = btnRect.top - menuHeight - 6;
      menu.classList.add('tw-menu-upward');
    } else if (top + menuHeight > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - menuHeight - 12);
    }

    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;

    btn.classList.add('tw-menu-open');
    activeMenu = menu;
    activeMenuBtn = btn;
  }

  // Toast UI management
  let toastContainer = null;
  function getToastContainer() {
    if (!toastContainer || !document.body.contains(toastContainer)) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'tw-screenshot-toast-container';
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function showToast({ title, subtitle, loading = false, success = false, error = false, thumbUrl = null, videoUrl = null, onDownload = null, onCopy = null, onStop = null, duration = 5000 }) {
    const container = getToastContainer();
    const toast = document.createElement('div');
    toast.className = `tw-screenshot-toast ${success ? 'tw-toast-success' : ''} ${error ? 'tw-toast-error' : ''}`;

    let iconHtml = '';
    if (loading) {
      iconHtml = '<div class="tw-toast-spinner"></div>';
    } else if (videoUrl) {
      iconHtml = `<video src="${videoUrl}" class="tw-toast-thumb" autoplay loop muted playsinline title="Нажмите для просмотра видео"></video>`;
    } else if (thumbUrl) {
      iconHtml = `<img src="${thumbUrl}" class="tw-toast-thumb" alt="Preview" title="Нажмите для просмотра в полный размер" />`;
    }

    let actionsHtml = '';
    if (onStop || onDownload || onCopy) {
      actionsHtml = `
        <div class="tw-toast-actions">
          ${onStop ? `<button class="tw-toast-btn tw-toast-btn-stop" id="tw-btn-stop">${STOP_ICON_SVG}<span>${t('btnStop')}</span></button>` : ''}
          ${onCopy ? `<button class="tw-toast-btn tw-toast-btn-primary" id="tw-btn-copy">${t('btnCopy')}</button>` : ''}
          ${onDownload ? `<button class="tw-toast-btn" id="tw-btn-dl">${t('btnDownload')}</button>` : ''}
        </div>
      `;
    }

    toast.innerHTML = `
      ${iconHtml}
      <div class="tw-toast-content">
        <div class="tw-toast-title">${title}</div>
        ${subtitle ? `<div class="tw-toast-subtitle">${subtitle}</div>` : ''}
        ${actionsHtml}
      </div>
      <button class="tw-toast-close" title="${t('btnClose')}">&times;</button>
    `;

    const closeBtn = toast.querySelector('.tw-toast-close');
    closeBtn.onclick = () => toast.remove();

    if (onStop) {
      const stopBtn = toast.querySelector('#tw-btn-stop');
      if (stopBtn) stopBtn.onclick = onStop;
    }

    if (onCopy) {
      const copyBtn = toast.querySelector('#tw-btn-copy');
      if (copyBtn) copyBtn.onclick = onCopy;
    }

    if (onDownload) {
      const dlBtn = toast.querySelector('#tw-btn-dl');
      if (dlBtn) dlBtn.onclick = onDownload;
    }

    if (thumbUrl) {
      const thumb = toast.querySelector('img.tw-toast-thumb');
      if (thumb) {
        thumb.onclick = () => openModalPreview(thumbUrl);
      }
    } else if (videoUrl) {
      const vThumb = toast.querySelector('video.tw-toast-thumb');
      if (vThumb) {
        vThumb.onclick = () => openModalVideoPreview(videoUrl);
      }
    }

    container.appendChild(toast);

    let timer = null;
    if (duration > 0 && !loading) {
      timer = setTimeout(() => {
        if (document.body.contains(toast)) toast.remove();
      }, duration);
    }

    return {
      update({ title: newTitle, subtitle: newSubtitle, loading: newLoading }) {
        const titleEl = toast.querySelector('.tw-toast-title');
        const subEl = toast.querySelector('.tw-toast-subtitle');
        if (titleEl && newTitle) titleEl.innerHTML = newTitle;
        if (subEl && newSubtitle) subEl.textContent = newSubtitle;
        if (newLoading === false) {
          const spinner = toast.querySelector('.tw-toast-spinner');
          if (spinner) spinner.remove();
        }
      },
      close() {
        if (timer) clearTimeout(timer);
        if (document.body.contains(toast)) toast.remove();
      }
    };
  }

  // Full-size Modal Preview
  function openModalPreview(dataUrl) {
    const overlay = document.createElement('div');
    overlay.className = 'tw-modal-overlay';
    overlay.innerHTML = `
      <div class="tw-modal-card">
        <div class="tw-modal-header">
          <span style="font-weight: 600;">Просмотр скриншота</span>
          <button class="tw-toast-close" style="font-size: 20px;">&times;</button>
        </div>
        <div class="tw-modal-img-wrap">
          <img src="${dataUrl}" class="tw-modal-img" alt="Screenshot" />
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay || e.target.classList.contains('tw-toast-close')) {
        overlay.remove();
      }
    };
    document.body.appendChild(overlay);
  }

  // Full-size Modal Video Preview
  function openModalVideoPreview(videoUrl) {
    const overlay = document.createElement('div');
    overlay.className = 'tw-modal-overlay';
    overlay.innerHTML = `
      <div class="tw-modal-card">
        <div class="tw-modal-header">
          <span style="font-weight: 600;">Просмотр записи (WebM)</span>
          <button class="tw-toast-close" style="font-size: 20px;">&times;</button>
        </div>
        <div class="tw-modal-img-wrap" style="display: flex; align-items: center; justify-content: center; background: #000;">
          <video src="${videoUrl}" class="tw-modal-video" controls autoplay loop playsinline></video>
        </div>
      </div>
    `;

    overlay.onclick = (e) => {
      if (e.target === overlay || e.target.classList.contains('tw-toast-close')) {
        const vid = overlay.querySelector('video');
        if (vid) vid.pause();
        overlay.remove();
      }
    };
    document.body.appendChild(overlay);
  }

  // Draw rounded rect path safely for canvas clipping
  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Draw video onto canvas respecting aspect ratio (contain / cover) with black letterbox/pillarbox
  function drawVideoAspectFit(ctx, video, boxX, boxY, boxW, boxH, objectFit = 'contain', vs = null) {
    if (!video) return;

    let vW = video.videoWidth || (video.naturalWidth || 0);
    let vH = video.videoHeight || (video.naturalHeight || 0);

    // Fallback to original page video element dimensions if activeVideo hasn't loaded metadata yet
    if ((!vW || !vH) && vs && vs.videoEl) {
      vW = vs.videoEl.videoWidth || 0;
      vH = vs.videoEl.videoHeight || 0;
    }

    if (!vW || !vH || boxW <= 0 || boxH <= 0) {
      try {
        ctx.drawImage(video, boxX, boxY, boxW, boxH);
      } catch (e) {}
      return;
    }

    const fit = (objectFit === 'cover') ? 'cover' : 'contain';

    if (fit === 'cover') {
      const videoRatio = vW / vH;
      const boxRatio = boxW / boxH;
      let sx = 0, sy = 0, sw = vW, sh = vH;
      if (videoRatio > boxRatio) {
        // Video is wider than box -> crop horizontal edges from center
        sw = Math.round(vH * boxRatio);
        sx = Math.round((vW - sw) / 2);
      } else if (videoRatio < boxRatio) {
        // Video is taller than box -> crop vertical edges from center
        sh = Math.round(vW / boxRatio);
        sy = Math.round((vH - sh) / 2);
      }
      try {
        ctx.drawImage(video, sx, sy, sw, sh, boxX, boxY, boxW, boxH);
      } catch (e) {}
    } else {
      // Default: contain (maintain natural aspect ratio with letterbox/pillarbox)
      const videoRatio = vW / vH;
      const boxRatio = boxW / boxH;
      let renderW = boxW;
      let renderH = boxH;
      let renderX = boxX;
      let renderY = boxY;

      if (videoRatio > boxRatio) {
        // Video is wider than box: fit width, center vertically with top/bottom letterbox
        renderW = boxW;
        renderH = Math.round(boxW / videoRatio);
        renderX = boxX;
        renderY = boxY + Math.round((boxH - renderH) / 2);
      } else if (videoRatio < boxRatio) {
        // Video is taller/narrower than box (e.g. 9:16 vertical video): fit height, center horizontally with left/right pillarbox
        renderH = boxH;
        renderW = Math.round(boxH * videoRatio);
        renderX = boxX + Math.round((boxW - renderW) / 2);
        renderY = boxY;
      }

      // Fill player background with black for letterbox/pillarbox bars
      ctx.fillStyle = '#000000';
      ctx.fillRect(boxX, boxY, boxW, boxH);

      try {
        ctx.drawImage(video, 0, 0, vW, vH, renderX, renderY, renderW, renderH);
      } catch (e) {}
    }
  }

  // Helper to trigger browser download for Data URLs with subfolder & Save As support
  function downloadDataUrl(dataUrl, filename) {
    if (!dataUrl) return;
    try {
      chrome.runtime.sendMessage({
        action: 'downloadImage',
        dataUrl: dataUrl,
        filename: filename,
        subfolder: config.downloadFolder || '',
        saveAs: !!config.alwaysAskSavePath
      }, (res) => {
        if (chrome.runtime.lastError || !res?.success) {
          fallbackDownloadUrl(dataUrl, filename);
        }
      });
    } catch (e) {
      fallbackDownloadUrl(dataUrl, filename);
    }
  }

  // Helper to trigger browser download for Blobs directly via Blob URL
  function downloadBlob(blob, filename) {
    if (!blob) return;
    try {
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        // Give plenty of time (120 seconds) for browser to stream blob to disk before revoking
        setTimeout(() => {
          try { URL.revokeObjectURL(blobUrl); } catch (e) {}
        }, 120000);
      }, 1000);
    } catch (e) {
      console.error('[Screenshoter] downloadBlob error:', e);
    }
  }

  function fallbackDownloadUrl(url, filename, revoke = false) {
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      if (revoke && typeof url === 'string' && url.startsWith('blob:')) {
        setTimeout(() => {
          try { URL.revokeObjectURL(url); } catch (e) {}
        }, 120000);
      }
    }, 1000);
  }

  // Detect and extract active subtitle / closed caption text from video
  function getActiveSubtitleText(videoEl, tweetEl) {
    if (!videoEl) return '';

    // 1. Check videoEl.textTracks (standard HTML5 track API)
    try {
      if (videoEl.textTracks && videoEl.textTracks.length > 0) {
        for (let i = 0; i < videoEl.textTracks.length; i++) {
          const track = videoEl.textTracks[i];
          if (track.activeCues && track.activeCues.length > 0) {
            const cues = [];
            for (let j = 0; j < track.activeCues.length; j++) {
              const cue = track.activeCues[j];
              if (cue && cue.text) {
                const clean = cue.text.replace(/<[^>]+>/g, '').trim();
                if (clean) cues.push(clean);
              }
            }
            if (cues.length > 0) return cues.join('\r\n');
          }
        }
      }
    } catch (e) {}

    // 2. Check DOM overlay in video container
    try {
      const player = tweetEl ? tweetEl.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"]') : null;
      const root = player || videoEl.parentElement;
      if (root) {
        // Query potential subtitle elements
        const candidates = root.querySelectorAll(
          '[data-testid*="caption"], [class*="caption"], [class*="subtitle"], [aria-live], div[style*="background"], span[style*="background"]'
        );
        for (const el of candidates) {
          if (el.closest('[data-testid="videoPlayerControls"], [role="progressbar"], button')) continue;
          const txt = (el.innerText || el.textContent || '').trim();
          if (txt && !txt.match(/^\d+:\d+/) && !txt.includes('/ 0:') && txt.length > 1 && txt.length < 350) {
            return txt;
          }
        }
      }
    } catch (e) {}

    return '';
  }

  // Draw crisp closed captions / subtitles on video frame canvas - matching Twitter's native styling
  function drawSubtitlesOnCanvas(ctx, rawText, vx, vy, vw, vh) {
    if (!rawText) return;

    const rawLines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (rawLines.length === 0) return;

    ctx.save();

    // Font size: approx 3.8% of video height (e.g. 15px on 400px video, 22px on 600px, 30px on 800px)
    const fontSize = Math.max(14, Math.min(36, Math.round(vh * 0.038)));
    // Clean medium weight font matching Twitter's native WebVTT cue rendering
    ctx.font = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxBoxWidth = Math.max(80, vw - 24);

    // Auto-wrap long lines to fit nicely
    const finalLines = [];
    for (const rawLine of rawLines) {
      if (ctx.measureText(rawLine).width <= maxBoxWidth) {
        finalLines.push(rawLine);
      } else {
        const words = rawLine.split(' ');
        let currentLine = '';
        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          if (ctx.measureText(testLine).width <= maxBoxWidth) {
            currentLine = testLine;
          } else {
            if (currentLine) finalLines.push(currentLine);
            currentLine = word;
          }
        }
        if (currentLine) finalLines.push(currentLine);
      }
    }

    if (finalLines.length === 0) {
      ctx.restore();
      return;
    }

    // Tight padding and line dimensions matching Twitter's WebVTT cue styling
    const padH = Math.max(4, Math.round(fontSize * 0.28));
    const lineBoxH = Math.round(fontSize * 1.28);
    const lineGap = 2;
    const totalH = finalLines.length * lineBoxH + (finalLines.length - 1) * lineGap;

    // Anchored close to bottom of video (just above control area)
    const bottomMargin = Math.max(10, Math.round(vh * 0.052));
    const startY = vy + vh - bottomMargin - totalH;
    const centerX = vx + vw / 2;

    for (let i = 0; i < finalLines.length; i++) {
      const line = finalLines[i];
      const textW = ctx.measureText(line).width;
      const boxW = Math.round(textW + padH * 2);
      const boxX = Math.round(centerX - boxW / 2);
      const boxY = Math.round(startY + i * (lineBoxH + lineGap));

      // 1. Semi-translucent dark background with crisp right-angle corners
      ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.fillRect(boxX, boxY, boxW, lineBoxH);

      // 2. Crisp white text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(line, centerX, boxY + lineBoxH / 2);
    }

    ctx.restore();
  }

  // Helper to identify action bar elements (reply, retweet, like, bookmark, share, etc.)
  function isActionBarElement(el) {
    if (!el) return false;
    if (el.closest) {
      const grp = el.closest('div[role="group"]');
      if (grp && isGenuineActionBar(grp)) return true;
    }
    const tid = (el.getAttribute && el.getAttribute('data-testid') || '').toLowerCase();
    if (
      tid.includes('retweet') || tid.includes('unretweet') ||
      tid.includes('reply') || tid.includes('like') || tid.includes('unlike') ||
      tid.includes('bookmark') || tid.includes('share')
    ) {
      return true;
    }
    const aria = (el.getAttribute && el.getAttribute('aria-label') || '').toLowerCase();
    if (
      aria.includes('repost') || aria.includes('retweet') || aria.includes('ретвит') ||
      aria.includes('reply') || aria.includes('ответить') ||
      aria.includes('like') || aria.includes('нравится') ||
      aria.includes('bookmark') || aria.includes('закладк') ||
      aria.includes('share') || aria.includes('поделиться')
    ) {
      return true;
    }
    return false;
  }

  // Freeze and unfreeze videos / GIFs during screenshot captures to prevent slicing seams
  const frozenVideosMap = new WeakMap();

  function freezeSingleVideo(video) {
    if (!video || !(video instanceof HTMLVideoElement)) return () => {};

    if (frozenVideosMap.has(video)) {
      const entry = frozenVideosMap.get(video);
      entry.refCount++;
      return () => {
        entry.refCount--;
        if (entry.refCount <= 0) {
          entry.restore();
          frozenVideosMap.delete(video);
        }
      };
    }

    const wasPlaying = !video.paused;
    const origPlay = video.play;
    const origPause = video.pause;

    // Suppress pause event propagation so Twitter React components don't see the pause
    const stopPropagationHandler = (e) => {
      e.stopImmediatePropagation();
    };

    video.addEventListener('pause', stopPropagationHandler, true);

    try {
      origPause.call(video);
    } catch (e) {}

    // Override play so Twitter's IntersectionObservers cannot restart it
    video.play = function() {
      return Promise.resolve();
    };

    const forcePause = (e) => {
      e.stopImmediatePropagation();
      try {
        if (!video.paused) origPause.call(video);
      } catch (e) {}
    };

    video.addEventListener('play', forcePause, true);
    video.addEventListener('playing', forcePause, true);

    const entry = {
      refCount: 1,
      restore: () => {
        video.removeEventListener('pause', stopPropagationHandler, true);
        video.removeEventListener('play', forcePause, true);
        video.removeEventListener('playing', forcePause, true);
        video.play = origPlay;
        if (wasPlaying) {
          try {
            const p = origPlay.call(video);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (e) {}
        }
      }
    };

    frozenVideosMap.set(video, entry);

    return () => {
      if (frozenVideosMap.has(video)) {
        const e = frozenVideosMap.get(video);
        e.refCount--;
        if (e.refCount <= 0) {
          e.restore();
          frozenVideosMap.delete(video);
        }
      }
    };
  }

  function freezeVideosInContainer(container) {
    if (!container) return () => {};
    const videos = Array.from(container.querySelectorAll('video'));
    const restores = videos.map(v => freezeSingleVideo(v));

    return () => {
      for (const r of restores) {
        try { r(); } catch (e) {}
      }
    };
  }

  async function prepareAndFreezeVideos(container) {
    if (!container) return () => {};
    const videos = Array.from(container.querySelectorAll('video'));
    for (const v of videos) {
      if (v.readyState < 2) {
        await new Promise((resolve) => {
          const tm = setTimeout(resolve, 200);
          const onReady = () => {
            clearTimeout(tm);
            v.removeEventListener('loadeddata', onReady);
            v.removeEventListener('canplay', onReady);
            resolve();
          };
          v.addEventListener('loadeddata', onReady, { once: true });
          v.addEventListener('canplay', onReady, { once: true });
        });
      }
    }
    return freezeVideosInContainer(container);
  }

  // Helper: Hide "Show translation", "Translated from ...", "Show original" and automatic translation gear badges
  function hideTranslationBadges(rootEl, hideFn) {
    if (!rootEl || !hideFn) return;

    const isUnsafeToHideRow = (el) => {
      if (!el || el === rootEl || el === document.body || el === document.documentElement) return true;
      if (el.tagName === 'ARTICLE' || el.tagName === 'MAIN' || el.tagName === 'SECTION') return true;
      if (
        el.querySelector &&
        el.querySelector('article, .embedded-tweet, [data-testid="tweetText"], .whitespace-pre-wrap, [data-testid="User-Name"], .x-middot-group, [role="group"], [data-testid="card.wrapper"], time, a[href*="/status/"], img, video')
      ) {
        return true;
      }
      return (el.textContent || '').trim().length > 120;
    };

    const findCompactBadgeRow = (el) => {
      let target = el;
      let cur = el.parentElement;
      for (let depth = 0; depth < 3 && cur; depth++) {
        if (isUnsafeToHideRow(cur)) break;
        target = cur;
        cur = cur.parentElement;
      }
      return target;
    };

    const isInsideProtectedContent = (el) => {
      if (!el || !el.closest) return false;
      if (el.closest('[data-testid="tweetText"], .whitespace-pre-wrap, [data-testid="User-Name"], .x-middot-group')) {
        return true;
      }
      if (isActionBarElement(el)) return true;
      return false;
    };

    // 1. Direct selector match (2026 auto-translation settings gear, rate translation thumbs, & legacy testid)
    const directTargets = rootEl.querySelectorAll(
      '[data-testid="tweetTranslation"], button[aria-label="About automatic translation"], button[aria-label*="automatic translation" i], button[aria-label*="rate this translation" i], button[aria-label*="rate translation" i], button[aria-label*="good translation" i], button[aria-label*="bad translation" i], button[aria-label*="автоматическ" i][aria-label*="перевод" i], button[aria-label*="оцен" i][aria-label*="перевод" i]'
    );
    for (const el of directTargets) {
      if (isInsideProtectedContent(el)) continue;
      hideFn(findCompactBadgeRow(el));
    }

    // 2. Text-based match inside tweets (covers "Show translation", "Translated from ...", "Rate this translation", "Show original", Russian/legacy variants, and quoted tweets)
    const scope = (rootEl.tagName === 'ARTICLE')
      ? rootEl.querySelectorAll('button, div[role="button"], span, div')
      : rootEl.querySelectorAll('article button, article div[role="button"], article span, article div');

    for (const el of scope) {
      if (el.children.length > 3) continue;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!txt || txt.length > 80) continue;
      const isTranslationLabel = (
        txt === 'show translation' ||
        txt === 'translate post' ||
        txt === 'translate tweet' ||
        txt === 'show original' ||
        txt === 'see original' ||
        txt === 'hide translation' ||
        txt.startsWith('translated from ') ||
        txt.startsWith('translated by ') ||
        txt.startsWith('rate this translation') ||
        txt.startsWith('rate translation') ||
        txt.startsWith('was this translation') ||
        txt === 'показать перевод' ||
        txt === 'перевести пост' ||
        txt === 'перевести твит' ||
        txt === 'показать оригинал' ||
        txt === 'скрыть перевод' ||
        txt.startsWith('переведено с ') ||
        txt.startsWith('перевод с ') ||
        txt.startsWith('оценить перевод') ||
        txt.startsWith('оцените перевод')
      );
      if (!isTranslationLabel) continue;
      if (isInsideProtectedContent(el)) continue;
      hideFn(findCompactBadgeRow(el));
    }
  }

  // Helper to remove sticky headers, back button, "Relevant", "View quotes", reply boxes, sidebars and translation badges
  function preparePageForCapture(tweetEl) {
    const restores = [];

    const hideEl = (el) => {
      if (!el || el.__tw_hidden) return;
      if (tweetEl && (el === tweetEl || el.contains(tweetEl))) return;
      if (el.matches && (el.matches('article[data-testid="tweet"]') || el.matches('article'))) return;
      if (el.querySelector && (el.querySelector('article[data-testid="tweet"]') || el.querySelector('article'))) return;
      el.__tw_hidden = true;
      const prevDisplay = el.style.display;
      el.style.setProperty('display', 'none', 'important');
      restores.push(() => {
        delete el.__tw_hidden;
        el.style.display = prevDisplay;
      });
    };

    // 0. Hide left navigation rail & right sidebar during capture so the 600px tweet column
    // is never squeezed at high zoom levels (e.g. 3x on 1080p or 2.2x on 1366x768)
    const mainCol = document.querySelector('main');
    if (mainCol && (!tweetEl || mainCol.contains(tweetEl))) {
      let cur = mainCol;
      for (let depth = 0; depth < 3 && cur && cur.parentElement && cur.parentElement !== document.body; depth++) {
        const parent = cur.parentElement;
        for (const sib of parent.children) {
          if (sib !== cur && !sib.contains(mainCol) && (!tweetEl || !sib.contains(tweetEl)) && !sib.querySelector('article')) {
            hideEl(sib);
          }
        }
        cur = parent;
      }
    }

    // 1. Find and hide back button / "<- Post" header
    const backBtns = document.querySelectorAll(
      'button[aria-label="Back"], [data-testid="app-bar-back"], div[aria-label="Back"]'
    );
    for (const btn of backBtns) {
      let parent = btn;
      while (parent && parent !== document.body) {
        const style = window.getComputedStyle(parent);
        if (style.position === 'sticky' || style.position === 'fixed' || parent.getAttribute('data-testid') === 'TopNavBar') {
          hideEl(parent);
          break;
        }
        parent = parent.parentElement;
      }
    }

    // 2. Hide any sticky / fixed floating elements at the top of primaryColumn or body
    const stickyCandidates = document.querySelectorAll(
      '[data-testid="TopNavBar"], [data-testid="FloatingActionButton"], [data-testid="pill-label"], [data-testid="BottomBar"]'
    );
    for (const el of stickyCandidates) {
      const style = window.getComputedStyle(el);
      if (style.position === 'sticky' || style.position === 'fixed') {
        const r = el.getBoundingClientRect();
        if (r.top <= 15 && r.height > 0 && r.height < 150) {
          hideEl(el);
        }
      }
    }

    // 3. Hide "View quotes" links
    const viewQuotes = document.querySelectorAll('a[href*="/quotes"], [data-testid="view-quotes"]');
    for (const el of viewQuotes) {
      if (tweetEl && tweetEl.contains(el)) continue;
      if (isActionBarElement(el)) continue;
      const container = el.closest('div[style*="flex"], div[class*="r-"]') || el;
      hideEl(container);
    }

    // 4. Hide "Relevant" sorting dropdown, standalone reply composer and divider lines
    const composerElements = document.querySelectorAll(
      'form:has(textarea), div:has(> form textarea), div.-mx-horizontal, div[class*="border-divider"][class*="border-t"], [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], textarea[placeholder*="reply" i], textarea[aria-label*="reply" i], textarea[placeholder*="ответ" i], textarea[aria-label*="ответ" i], [data-media-upload-dropzone]'
    );
    for (const ce of composerElements) {
      const container = ce.closest('form, div.relative, [data-testid="cellInnerDiv"], li[data-index]') || ce;
      if (container !== tweetEl && !container.contains(tweetEl)) {
        hideEl(container);
      }
    }

    const sortElements = document.querySelectorAll('button, div[role="button"], span');
    for (const item of sortElements) {
      if (item.children.length > 2) continue;
      const t = (item.textContent || '').trim().toLowerCase();
      if (
        !t || t.length > 32 || !(
          t === 'relevant' || t === 'relevantv' || t === 'relevant v' ||
          t.startsWith('relevant') || t === 'most relevant' || t.startsWith('most relevant') ||
          t === 'сначала актуальные' || t.startsWith('сначала актуальные')
        )
      ) {
        continue;
      }
      if (item.closest('[data-testid="tweetText"], .whitespace-pre-wrap')) continue;
      if (item.closest('[data-testid="User-Name"], .x-middot-group')) continue;
      if (isActionBarElement(item)) continue;
      hideEl(item);
      const cell = item.closest('[data-testid="cellInnerDiv"], li[data-index]');
      if (cell && !cell.querySelector('article') && (!tweetEl || !cell.contains(tweetEl))) {
        hideEl(cell);
      }
    }

    // 5. Hide our screenshot buttons, toasts/menus, third-party download buttons (Media Harvest, etc.) and extension badges
    const thirdPartyBadges = document.querySelectorAll(
      '.tw-screenshot-btn, .tw-screenshot-menu, .tw-screenshot-toast-container, .harvester, [data-testid="harvester-button"], [data-harvest-ref], [aria-label*="Media Harvest" i], [data-testid*="download" i], [class*="tmd-down" i], .tmd-down, .tw-download-btn, div[role="group"] [aria-label*="Download" i], div[role="group"] [aria-label*="Скачать" i], div[role="group"] [title*="Download" i], div[role="group"] [title*="Скачать" i], .xt-list-badge, .xt-profile-badge, [class^="xt-badge-"], [class*=" xt-badge-"], [class^="xt-list-"], [class*=" xt-list-"], [class^="xt-usercell-"], [class*=" xt-usercell-"], #xt-badge-popover, [data-matched-key], [class*="badge-arts-bookmark"]'
    );
    for (const b of thirdPartyBadges) {
      hideEl(b);
    }

    // Hide extra badges inside user name containers (e.g. [In: memes])
    const userNames = document.querySelectorAll('[data-testid="User-Name"], .x-middot-group');
    for (const un of userNames) {
      const extraPills = un.querySelectorAll('span[class*="badge"], div[class*="badge"], span[style*="border"], a[style*="border"]');
      for (const p of extraPills) {
        if (!p.querySelector('svg[data-testid="icon-verified"]') && !p.getAttribute('data-testid')?.includes('verified')) {
          hideEl(p);
        }
      }
    }

    // Hide More (...) / Caret menu buttons and any adjacent custom action buttons (e.g. quick block/mute)
    const moreBtns = document.querySelectorAll(
      '[data-testid="caret"], button[aria-label="More"], button[aria-label="Ещё"], button[aria-label="Больше"], button[aria-label*="More actions"], button[aria-label*="Больше действий"]'
    );
    for (const mb of moreBtns) {
      if (isActionBarElement(mb)) continue;
      const btn = mb.closest('button, [role="button"]') || mb;
      if (btn && !isActionBarElement(btn)) {
        hideEl(btn);
        if (btn.parentElement && !isActionBarElement(btn.parentElement)) {
          for (const sib of btn.parentElement.children) {
            if (sib !== btn && !sib.contains(btn) && !btn.contains(sib) && !isActionBarElement(sib)) {
              hideEl(sib);
            }
          }
        }
      }
    }

    // Hide Follow and Subscribe buttons across the page
    const pageFollowBtns = document.querySelectorAll(
      'button[data-testid*="follow"], [data-testid*="-follow"], [data-testid="follow"], [aria-label*="Follow @"], [aria-label*="Читать @"], [aria-label*="Отслеживать @"], button[aria-label="Follow"], button[aria-label="Читать"], button[aria-label="Отслеживать"], button[data-testid*="subscribe"], [data-testid*="-subscribe"], [data-testid*="Subscribe"], [data-testid*="subscription"], [aria-label*="Subscribe"], [aria-label*="subscribe"], [aria-label*="Подписаться"], [aria-label*="подписаться"], [aria-label*="Оформить подписку"], a[href*="/creator-subscriptions"]'
    );
    for (const fb of pageFollowBtns) {
      hideEl(fb);
    }
    const allPageButtons = document.querySelectorAll('article button, article div[role="button"], article a[role="button"]');
    for (const b of allPageButtons) {
      const txt = (b.textContent || '').trim().toLowerCase();
      if (
        !txt || txt.length > 30 || !(
          txt === 'follow' || txt === 'читать' || txt === 'отслеживать' ||
          txt === 'subscribe' || txt === 'подписаться' || txt === 'оформить подписку' ||
          txt.startsWith('subscribe') || txt.startsWith('подписаться')
        )
      ) {
        continue;
      }
      if (isActionBarElement(b)) continue;
      hideEl(b);
    }

    // Hide Grok buttons across the page
    const pageGrokBtns = document.querySelectorAll(
      '[data-testid*="grok"], [data-testid*="Grok"], [aria-label*="Grok"], [aria-label*="grok"], [aria-label*="Грок"], [aria-label*="Explain this post"], [data-icon*="grok"], [data-icon="icon-logo-grok"], a[href*="/i/grok"], button[aria-label*="Ask Grok"], button[aria-label*="Спросить Grok"]'
    );
    for (const gb of pageGrokBtns) {
      const btn = gb.closest('button, [role="button"], a') || gb;
      hideEl(btn);
    }

    // Hide "Show translation", "Translated from ...", and automatic translation gear badges
    hideTranslationBadges(document, hideEl);

    // Disable hover and faint backgrounds across the page during capture to prevent split-tone seams
    const hoverResetStyle = document.createElement('style');
    hoverResetStyle.id = 'tw-capture-hover-reset';
    hoverResetStyle.textContent = `
      .hover\\:bg-hover-faint,
      .hover\\:bg-hover-faint:hover,
      .hover\\:bg-hover-subtle:hover,
      [class*="hover:bg-"]:hover,
      [class*="hover:bg-"]:active,
      [class*="hover:not-has-"]:hover,
      .embedded-tweet:hover,
      [data-testid="cellInnerDiv"]:hover,
      [data-testid="tweet"]:hover,
      article:hover,
      div:has(> article):hover,
      div.cursor-pointer:hover {
        background-color: transparent !important;
      }
      [class*="before:bg-hover-"]::before {
        opacity: 0 !important;
        background-color: transparent !important;
      }
    `;
    (document.head || document.documentElement).appendChild(hoverResetStyle);
    restores.push(() => {
      hoverResetStyle.remove();
    });

    return () => {
      for (const r of restores) {
        try { r(); } catch (e) {}
      }
    };
  }

  // Helper: Wait for style/layout/DOM changes to paint and commit to the GPU compositor before captureVisibleTab
  async function waitForVisualCommit() {
    void document.documentElement.offsetHeight;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await sleep(60);
  }

  // Safe image loader for data URLs and external URLs
  async function loadImage(url) {
    if (!url) throw new Error('Пустой URL изображения');

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        console.error('[Screenshoter] Image load failed:', err);
        reject(new Error('Не удалось загрузить фрагмент изображения'));
      };
      img.src = url;
    });
  }

  // Capture individual tweet element slices onto an HTML5 Canvas
  async function captureSingleTweetCanvas(tweetEl, isQuote, options = {}) {
    const {
      uniformBounds = null,
      inThread = false,
      isThreadChild = false,
      isThreadParent = false
    } = (options || {});

    if (!tweetEl || !tweetEl.isConnected || (tweetEl.getBoundingClientRect && tweetEl.getBoundingClientRect().width === 0)) {
      tweetEl = findBestVisibleTweet() || document.querySelector('article') || tweetEl;
    }

    // 1. Expand text
    await expandTruncatedText(tweetEl);

    // 2. Determine if tweet already fits fully inside viewport (fast-path, zero scroll distortion)
    const vpH = window.innerHeight || document.documentElement.clientHeight;
    let initialRect = tweetEl.getBoundingClientRect();
    const fitsDirectly = (
      initialRect.width > 50 &&
      initialRect.height > 50 &&
      initialRect.top >= 0 &&
      initialRect.bottom <= vpH
    );

    if (!fitsDirectly) {
      tweetEl.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
      await sleep(150);
    }

    const localRestores = [];
    const hideLocal = (el) => {
      if (!el || el.__tw_local_hidden) return;
      el.__tw_local_hidden = true;
      const prevDisplay = el.style.display;
      el.style.setProperty('display', 'none', 'important');
      localRestores.push(() => {
        delete el.__tw_local_hidden;
        el.style.display = prevDisplay;
      });
    };

    try {
      // Freeze any playing videos / GIFs in tweetEl so that slicing does not capture different timeline frames
      const unfreezeTweetVideos = await prepareAndFreezeVideos(tweetEl);
      localRestores.push(unfreezeTweetVideos);

      // Hide any inline reply composer and divider lines inside this tweet (e.g. 2026 layout inline reply box)
      const insideComposers = tweetEl.querySelectorAll(
        'form:has(textarea), div:has(> form textarea), div.-mx-horizontal, div[class*="border-divider"][class*="border-t"], [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], textarea[placeholder*="reply" i], textarea[aria-label*="reply" i], textarea[placeholder*="ответ" i], textarea[aria-label*="ответ" i], [data-media-upload-dropzone]'
      );
      for (const ic of insideComposers) {
        const cContainer = ic.closest('form, div.relative, div.-mx-horizontal, div.sm\\:flex') || ic;
        hideLocal(cContainer);
      }

      const quoteCard = findQuoteCard(tweetEl);

      // Experimental: Expand X 2026 horizontal media carousels into a clean multi-image grid
      if (config.expandCarousel) {
        const restoreCarousels = await expandCarouselsInTweet(tweetEl, quoteCard);
        localRestores.push(restoreCarousels);
      }

      // If quote crop is active and post is a quote/has a quote card, apply crop
      if (isQuote && config.quoteCrop && config.quoteCrop !== '100') {
        const restoreCrop = applyQuoteCrop(tweetEl, config.quoteCrop);
        localRestores.push(restoreCrop);
      }

      // If hideActionBar is enabled, hide action bar and engagement counters (retweets, quotes, likes)
      if (config.hideActionBar) {
        const groups = tweetEl.querySelectorAll('div[role="group"]');
        for (const ab of groups) {
          if (isGenuineActionBar(ab, quoteCard)) {
            hideLocal(ab);
          }
        }
        const genuineAb = findTweetActionBar(tweetEl);
        if (genuineAb) {
          hideLocal(genuineAb);
        }

        const statLinks = tweetEl.querySelectorAll(
          'a[href*="/retweets"], a[href*="/likes"], a[href*="/quotes"]'
        );
        for (const link of statLinks) {
          const row = link.closest('div[style*="flex"], div[class*="r-"], div.mt-3') || link;
          if (row === tweetEl || row.contains(tweetEl)) continue;
          // Never hide the row containing the post date and views
          if (row.querySelector('time') || row.closest('time')) {
            continue;
          }
          hideLocal(row);
        }
      }

      // Hide Follow and Subscribe buttons (e.g. [Follow] or [Subscribe] in top right header)
      const followBtns = tweetEl.querySelectorAll(
        'button[data-testid*="follow"], [data-testid*="-follow"], [data-testid="follow"], [aria-label*="Follow @"], [aria-label*="Читать @"], [aria-label*="Отслеживать @"], button[aria-label="Follow"], button[aria-label="Читать"], button[aria-label="Отслеживать"], button[data-testid*="subscribe"], [data-testid*="-subscribe"], [data-testid*="Subscribe"], [data-testid*="subscription"], [aria-label*="Subscribe"], [aria-label*="subscribe"], [aria-label*="Подписаться"], [aria-label*="подписаться"], [aria-label*="Оформить подписку"], a[href*="/creator-subscriptions"]'
      );
      for (const fb of followBtns) {
        hideLocal(fb);
      }
      const allButtonsInTweet = tweetEl.querySelectorAll('button, div[role="button"], a[role="button"]');
      for (const b of allButtonsInTweet) {
        if (isActionBarElement(b)) continue;
        const txt = (b.textContent || '').trim().toLowerCase();
        if (
          txt === 'follow' || txt === 'читать' || txt === 'отслеживать' ||
          txt === 'subscribe' || txt === 'подписаться' || txt === 'оформить подписку' ||
          txt.startsWith('subscribe') || txt.startsWith('подписаться')
        ) {
          hideLocal(b);
        }
      }

      // Hide Grok buttons in tweet header or action rows
      const grokBtns = tweetEl.querySelectorAll(
        '[data-testid*="grok"], [data-testid*="Grok"], [aria-label*="Grok"], [aria-label*="grok"], [aria-label*="Грок"], [aria-label*="Explain this post"], [data-icon*="grok"], [data-icon="icon-logo-grok"], a[href*="/i/grok"], button[aria-label*="Ask Grok"], button[aria-label*="Спросить Grok"]'
      );
      for (const gb of grokBtns) {
        const btn = gb.closest('button, [role="button"], a') || gb;
        hideLocal(btn);
      }

      // Hide "Show translation", "Translated from ...", and automatic translation gear badges inside this tweet & quoted tweets
      hideTranslationBadges(tweetEl, hideLocal);

      // Hide our screenshot buttons, third-party download buttons (Media Harvest, etc.) and badges inside this tweet
      const tweetBadges = tweetEl.querySelectorAll(
        '.tw-screenshot-btn, .harvester, [data-testid="harvester-button"], [data-harvest-ref], [aria-label*="Media Harvest" i], [data-testid*="download" i], [class*="tmd-down" i], .tmd-down, .tw-download-btn, div[role="group"] [aria-label*="Download" i], div[role="group"] [aria-label*="Скачать" i], div[role="group"] [title*="Download" i], div[role="group"] [title*="Скачать" i], .xt-list-badge, .xt-profile-badge, [class^="xt-badge-"], [class*=" xt-badge-"], [class^="xt-list-"], [class*=" xt-list-"], [class^="xt-usercell-"], [class*=" xt-usercell-"], #xt-badge-popover, [data-matched-key], [class*="badge-arts-bookmark"]'
      );
      for (const b of tweetBadges) {
        hideLocal(b);
      }

      const tweetUserName = tweetEl.querySelector('[data-testid="User-Name"], .x-middot-group');
      if (tweetUserName) {
        const extraPills = tweetUserName.querySelectorAll('span[class*="badge"], div[class*="badge"], span[style*="border"], a[style*="border"]');
        for (const p of extraPills) {
          if (!p.querySelector('svg[data-testid="icon-verified"]') && !p.getAttribute('data-testid')?.includes('verified')) {
            hideLocal(p);
          }
        }
      }

      // Hide More (...) / Caret menu buttons and any adjacent custom action buttons (e.g. quick block/mute)
      const tweetMoreBtns = tweetEl.querySelectorAll(
        '[data-testid="caret"], button[aria-label="More"], button[aria-label="Ещё"], button[aria-label="Больше"], button[aria-label*="More actions"], button[aria-label*="Больше действий"]'
      );
      for (const mb of tweetMoreBtns) {
        if (isActionBarElement(mb)) continue;
        const btn = mb.closest('button, [role="button"]') || mb;
        if (btn && !isActionBarElement(btn)) {
          hideLocal(btn);
          if (btn.parentElement && !isActionBarElement(btn.parentElement)) {
            for (const sib of btn.parentElement.children) {
              if (sib !== btn && !sib.contains(btn) && !btn.contains(sib) && !isActionBarElement(sib)) {
                hideLocal(sib);
              }
            }
          }
        }
      }

      let rect = tweetEl.getBoundingClientRect();
      if ((rect.width <= 10 || rect.height <= 10) && tweetEl.isConnected) {
        await sleep(50);
        rect = tweetEl.getBoundingClientRect();
      }
      if (rect.width <= 10 || rect.height <= 10) {
        const fallbackEl = findBestVisibleTweet() || document.querySelector('article');
        if (fallbackEl && fallbackEl !== tweetEl) {
          tweetEl = fallbackEl;
          rect = tweetEl.getBoundingClientRect();
        }
      }
      // Determine horizontal capture bounds and top breathing room (so avatar has 12-14px top margin)
      let captureLeft = rect.left;
      let captureWidth = rect.width;
      let captureTop = rect.top;

      if (uniformBounds && uniformBounds.width > 0) {
        captureLeft = uniformBounds.left;
        captureWidth = uniformBounds.width;
      } else {
        const parentEl = tweetEl.parentElement;
        if (parentEl && parentEl !== document.body) {
          const parentRect = parentEl.getBoundingClientRect();
          if (parentRect.left < rect.left && parentRect.width > rect.width && parentRect.width <= rect.width + 48) {
            captureLeft = parentRect.left;
            captureWidth = parentRect.width;
          } else {
            const pad = Math.min(16, Math.max(0, rect.left));
            captureLeft = Math.max(0, rect.left - pad);
            captureWidth = rect.width + pad * 2;
          }
        } else {
          const pad = Math.min(16, Math.max(0, rect.left));
          captureLeft = Math.max(0, rect.left - pad);
          captureWidth = rect.width + pad * 2;
        }
      }

      if (isThreadChild) {
        // Child tweets in a thread connect directly beneath the parent; avoid capturing parent's disconnected line stub
        captureTop = rect.top;
      } else {
        const parentEl = tweetEl.parentElement;
        if (parentEl && parentEl !== document.body) {
          const parentRect = parentEl.getBoundingClientRect();
          if (parentRect.top < rect.top && parentRect.top >= rect.top - 24) {
            captureTop = parentRect.top;
          } else {
            const topPad = Math.min(12, Math.max(0, rect.top));
            captureTop = Math.max(0, rect.top - topPad);
          }
        } else {
          const topPad = Math.min(12, Math.max(0, rect.top));
          captureTop = Math.max(0, rect.top - topPad);
        }
      }

      const topOffset = rect.top - captureTop;
      const tweetDocTop = window.scrollY + captureTop;

      // Find tweet avatar element to record avatar column coordinates for thread line stitching
      const avatarEl = tweetEl.querySelector('[data-post-avatar="true"], [data-testid="Tweet-User-Avatar"], img[src*="profile_images"]');
      let avatarRect = null;
      if (avatarEl) {
        const ar = avatarEl.getBoundingClientRect();
        if (ar.width > 10 && ar.height > 10) {
          avatarRect = {
            left: ar.left,
            top: ar.top,
            right: ar.right,
            bottom: ar.bottom,
            width: ar.width,
            height: ar.height
          };
        }
      }

      // Measure video container slots in the exact layout that will be captured
      const videoSlots = [];
      const vEls = Array.from(tweetEl.querySelectorAll('video'));
      for (const v of vEls) {
        const cont = findVideoContainer(v, tweetEl) || v;
        const vRect = cont.getBoundingClientRect();
        if (vRect.width > 10 && vRect.height > 10) {
          const card = findBorderedCard(v, tweetEl);
          let cardBorderWidth = 0;
          let cardBorderColor = null;
          let cardBorderRadius = 14;
          let cardRect = null;

          if (card) {
            const cs = window.getComputedStyle(card);
            cardBorderWidth = parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderWidth) || 1;
            cardBorderColor = cs.borderLeftColor || cs.borderColor || 'rgb(47, 51, 54)';
            cardBorderRadius = parseFloat(cs.borderRadius) || 14;
            cardRect = card.getBoundingClientRect();
          }

          let relX, relY, relW, relH;
          if (card && cardRect) {
            const isQuoteCard = (cardRect.height - vRect.height > 40);
            const bW = Math.max(1, cardBorderWidth);
            const leftEdge = Math.max(0, (cardRect.left - captureLeft) + bW);
            const rightEdge = Math.min(captureWidth, (cardRect.right - captureLeft) - bW);
            const bottomEdge = isQuoteCard
              ? Math.max(0, vRect.bottom - captureTop)
              : Math.max(0, (cardRect.bottom - captureTop) - bW);
            const topEdge = isQuoteCard
              ? Math.max(0, vRect.top - captureTop)
              : Math.max(0, (cardRect.top - captureTop) + bW);

            relX = leftEdge;
            relY = topEdge;
            relW = Math.max(10, rightEdge - leftEdge);
            relH = Math.max(10, bottomEdge - topEdge);
          } else {
            relX = Math.max(0, vRect.left - captureLeft);
            relY = Math.max(0, vRect.top - captureTop);
            relW = Math.min(captureWidth - relX, vRect.width);
            relH = vRect.height;
          }

          const borderRadius = getVideoBorderRadius(cont, v);
          videoSlots.push({
            vEl: v,
            container: cont,
            card,
            relX,
            relY,
            relW,
            relH,
            borderRadius,
            cardBorderWidth,
            cardBorderColor,
            cardBorderRadius,
            cardRelX: cardRect ? Math.max(0, cardRect.left - captureLeft) : relX,
            cardRelY: cardRect ? Math.max(0, cardRect.top - captureTop) : relY,
            cardRelW: cardRect ? Math.min(captureWidth, cardRect.width) : relW,
            cardRelH: cardRect ? cardRect.height : relH
          });
        }
      }

      // Measure reply composer and divider line if present inside tweetEl, ensuring bottomY never bleeds into it
      let composerTop = Infinity;
      const composerTarget = tweetEl.querySelector('form:has(textarea), textarea[placeholder*="reply" i], textarea[aria-label*="reply" i], textarea[placeholder*="ответ" i], textarea[aria-label*="ответ" i], [data-testid="inline-reply-composer"], [data-testid="tweetButtonInline"], div.-mx-horizontal, div[class*="border-divider"][class*="border-t"], div.sm\\:flex');
      if (composerTarget) {
        const cBox = (composerTarget.closest('form, div.relative, div.-mx-horizontal, div.sm\\:flex') || composerTarget).getBoundingClientRect();
        if (cBox.top > rect.top + 40) {
          composerTop = cBox.top;
        }
      }

      let bottomY = rect.bottom;

      if (!config.hideActionBar) {
        const actionBars = Array.from(tweetEl.querySelectorAll('div[role="group"]')).filter(
          ab => isGenuineActionBar(ab, quoteCard) && !ab.__tw_local_hidden && !ab.__tw_hidden && ab.offsetParent !== null
        );
        const genuineAb = actionBars.length > 0 ? actionBars[actionBars.length - 1] : findTweetActionBar(tweetEl);
        if (genuineAb && !genuineAb.__tw_local_hidden && !genuineAb.__tw_hidden && genuineAb.offsetParent !== null) {
          const abRect = genuineAb.getBoundingClientRect();
          bottomY = abRect.bottom + 8;
        } else {
          bottomY = (composerTop < Infinity) ? composerTop - 4 : rect.bottom;
        }
      } else {
        // When hiding action bar, find the lowest visible content element in the tweet
        let contentBottom = rect.top;

        // Check quote card (quoted tweet / reply card)
        if (quoteCard && !quoteCard.__tw_local_hidden && !quoteCard.__tw_hidden && quoteCard.offsetParent !== null) {
          const qr = quoteCard.getBoundingClientRect();
          contentBottom = Math.max(contentBottom, qr.bottom + 8);
        }

        // Check polls or non-action groups so poll options and vote count are not truncated
        const nonActionGroups = tweetEl.querySelectorAll('div[role="group"], [role="radiogroup"]');
        for (const grp of nonActionGroups) {
          if (grp.__tw_local_hidden || grp.__tw_hidden || grp.offsetParent === null) continue;
          if (quoteCard && quoteCard.contains(grp)) continue;
          if (isGenuineActionBar(grp, quoteCard)) continue;
          const grpr = grp.getBoundingClientRect();
          contentBottom = Math.max(contentBottom, grpr.bottom + 8);
        }

        // Check all time elements (quote time and main tweet date/views row)
        const times = tweetEl.querySelectorAll('time');
        for (const tm of times) {
          if (tm.__tw_local_hidden || tm.__tw_hidden || tm.offsetParent === null) continue;
          if (quoteCard && quoteCard.contains(tm)) continue;
          const tr = tm.getBoundingClientRect();
          if (tr.bottom < composerTop) {
            contentBottom = Math.max(contentBottom, tr.bottom + 12);
          }
        }

        // For focal posts where the date & views row uses plain text spans or links instead of <time>:
        const dateCandidates = Array.from(tweetEl.querySelectorAll('span, div, a')).filter(el => {
          if (el.__tw_local_hidden || el.__tw_hidden || el.offsetParent === null) return false;
          if (quoteCard && quoteCard.contains(el)) return false;
          if (el.children.length > 2) return false;
          if (el.closest('form, textarea, [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], div.-mx-horizontal, div.sm\\:flex, [data-testid="tweetText"], .whitespace-pre-wrap, [data-testid="User-Name"], .x-middot-group')) return false;
          if (isActionBarElement(el)) return false;
          const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (!txt || txt.length > 80) return false;
          const hasTimeAndDate = /\d{1,2}:\d{2}\s*(?:[ap]\.?m\.?)?/i.test(txt) && /views|просмотр|\d{4}|am|pm/i.test(txt);
          const isViewsSpan = /^(?:[\d.,]+\s*[kmbтысмлн]*\s+)?(?:views|просмотр)/i.test(txt);
          const isFocalTimeLink = el.tagName === 'A' && /\/status\/\d+/.test(el.getAttribute('href') || '') && /\d{1,2}:\d{2}/.test(txt);
          return hasTimeAndDate || isViewsSpan || isFocalTimeLink;
        });
        for (const dc of dateCandidates) {
          const dcr = dc.getBoundingClientRect();
          if (dcr.height > 5 && dcr.bottom < composerTop) {
            contentBottom = Math.max(contentBottom, dcr.bottom + 12);
          }
        }

        // Check media (videos, images, photo cards, card wrappers) - strictly excluding reply composers
        const medias = tweetEl.querySelectorAll('video, img, [data-testid="videoComponent"], [data-testid="videoPlayer"], [data-testid="tweetPhoto"], [data-testid="card.wrapper"], [data-engagement-action="media"], [data-slot="xds-context-menu-trigger"]');
        for (const m of medias) {
          if (m.__tw_local_hidden || m.__tw_hidden || m.offsetParent === null) continue;
          if (quoteCard && quoteCard.contains(m)) continue;
          if (m.closest('form, textarea, [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], div.-mx-horizontal, div.sm\\:flex')) continue;
          const mr = m.getBoundingClientRect();
          if (mr.height > 10 && mr.width > 10 && mr.bottom < composerTop) {
            contentBottom = Math.max(contentBottom, mr.bottom + 8);
          }
        }

        // Check text - skip elements inside quoteCard or reply composer
        const texts = tweetEl.querySelectorAll('[data-testid="tweetText"], .whitespace-pre-wrap');
        for (const tx of texts) {
          if (tx.__tw_local_hidden || tx.__tw_hidden || tx.offsetParent === null) continue;
          if (quoteCard && quoteCard.contains(tx)) continue;
          if (tx.closest('form, textarea, [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], div.-mx-horizontal, div.sm\\:flex')) continue;
          const txr = tx.getBoundingClientRect();
          if (txr.bottom < composerTop) {
            contentBottom = Math.max(contentBottom, txr.bottom + 8);
          }
        }

        if (contentBottom > rect.top + 30) {
          bottomY = contentBottom;
        }
      }

      // Safety guarantee: bottomY must never cut off visible main-tweet media regardless of hideActionBar
      // (strictly skip media inside quoteCard so overflow-hidden quoteCrop 50%/75%/text never pushes bottomY into replies below!)
      const allVisibleMedias = tweetEl.querySelectorAll('video, [data-testid="videoComponent"], [data-testid="videoPlayer"], [data-testid="tweetPhoto"], [data-engagement-action="media"]');
      for (const m of allVisibleMedias) {
        if (!m.__tw_local_hidden && !m.__tw_hidden && m.offsetParent !== null) {
          if (quoteCard && quoteCard.contains(m)) continue;
          if (m.closest('form, textarea, [data-testid="tweetButtonInline"], [data-testid="inline-reply-composer"], div.-mx-horizontal, div.sm\\:flex')) continue;
          const mr = m.getBoundingClientRect();
          if (mr.height > 10 && mr.bottom > bottomY && mr.bottom < composerTop) {
            bottomY = mr.bottom + 8;
          }
        }
      }

      // Strictly enforce composer / divider ceiling
      if (composerTop < Infinity && bottomY > composerTop - 4) {
        bottomY = composerTop - 4;
      }

      let totalHeight = Math.round(bottomY - captureTop);
      if (composerTop < Infinity) {
        totalHeight = Math.min(totalHeight, Math.round(composerTop - captureTop - 4));
      }
      if (totalHeight <= 0) {
        totalHeight = Math.max(100, Math.round(rect.height || tweetEl.offsetHeight || 350));
      }

      const totalWidth = Math.max(100, Math.round(Math.min(captureWidth, Math.max(100, (document.documentElement.clientWidth || window.innerWidth) - captureLeft))));
      const viewportHeight = document.documentElement.clientHeight || window.innerHeight;

      // Guarantee document is tall enough to scroll all the way to the very bottom (e.g. date row below an expanded 5+ photo carousel)
      const requiredDocHeight = Math.ceil(tweetDocTop + totalHeight + viewportHeight + 240);
      if (document.body.scrollHeight < requiredDocHeight) {
        const prevLocalMinH = document.body.style.minHeight;
        document.body.style.minHeight = `${requiredDocHeight}px`;
        localRestores.push(() => {
          document.body.style.minHeight = prevLocalMinH;
        });
      }

      const slices = [];

      const fitsDirectly = (
        rect.width > 50 &&
        totalHeight > 50 &&
        captureTop >= 0 &&
        bottomY <= vpH
      );

      if (fitsDirectly) {
        // Ensure all local DOM/CSS hides (e.g. hideActionBar, reply composer, quote crop) are painted before captureVisibleTab
        await waitForVisualCommit();
        // Direct capture mode: Tweet already fits completely in viewport, capture in 1 shot without scroll distortion
        const res = await sendBackgroundMessage({ action: 'captureVisibleTab' }, 5000);
        if (!res || !res.success || !res.dataUrl) {
          throw new Error(res?.error || 'Не удалось захватить вкладку браузера.');
        }

        slices.push({
          dataUrl: res.dataUrl,
          sliceTop: Math.max(0, captureTop),
          sliceBottom: Math.max(0, captureTop) + totalHeight,
          visibleH: totalHeight,
          rectLeft: captureLeft,
          rectWidth: totalWidth,
          destY: 0
        });
      } else {
        let capturedUpTo = 0;
        let stepCount = 0;
        let lastTweetOffset = -1;
        const maxSteps = 30;

        while (capturedUpTo < totalHeight - 2 && stepCount < maxSteps) {
          stepCount++;
          const targetScrollY = Math.max(0, tweetDocTop + capturedUpTo);
          window.scrollTo({ left: window.scrollX, top: targetScrollY, behavior: 'instant' });
          await sleep(180);

          let curRect = tweetEl.getBoundingClientRect();
          if (curRect.width <= 10 || curRect.height <= 10) {
            curRect = rect;
          }
          const curCaptureTop = curRect.top - topOffset;
          const currentTweetOffset = Math.max(0, Math.round(-curCaptureTop));

          if (stepCount > 1 && Math.abs(currentTweetOffset - lastTweetOffset) < 3) {
            break;
          }
          lastTweetOffset = currentTweetOffset;

          const sliceTop = Math.max(0, curCaptureTop >= 0 ? curCaptureTop : 0);
          const tweetYInViewport = Math.max(0, Math.round(sliceTop - (curCaptureTop || 0)));
          const remainingH = totalHeight - tweetYInViewport;
          const visibleH = Math.max(10, Math.min(viewportHeight - sliceTop, remainingH));

          if (visibleH <= 0) break;

          const res = await sendBackgroundMessage({ action: 'captureVisibleTab' }, 5000);
          if (!res || !res.success || !res.dataUrl) {
            throw new Error(res?.error || 'Не удалось захватить вкладку браузера.');
          }

          slices.push({
            dataUrl: res.dataUrl,
            sliceTop: sliceTop,
            sliceBottom: sliceTop + visibleH,
            visibleH: visibleH,
            rectLeft: captureLeft,
            rectWidth: totalWidth,
            destY: tweetYInViewport
          });

          const nextEnd = tweetYInViewport + visibleH;
          if (nextEnd >= totalHeight - 2) {
            capturedUpTo = nextEnd;
            break;
          }
          // Overlap consecutive slices by 2 CSS px to prevent subpixel 1px seams; stitchSlicesOnCanvas trims exact overlap
          capturedUpTo = Math.max(capturedUpTo + 10, Math.floor(nextEnd) - 2);
        }
      }

      const stitchResult = await stitchSlicesOnCanvas(slices, totalWidth, totalHeight, tweetEl, {
        avatarRect,
        captureLeft,
        captureTop,
        inThread
      });
      return {
        ...stitchResult,
        videoSlots
      };
    } finally {
      for (const r of localRestores) {
        try { r(); } catch (e) {}
      }
    }
  }

  // Get theme background color for Twitter (light / dim / dark)
  function getTwitterThemeBackground(tweetEl) {
    if (tweetEl) {
      const bg = window.getComputedStyle(tweetEl).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
      let parent = tweetEl.parentElement;
      while (parent && parent !== document.body) {
        const pBg = window.getComputedStyle(parent).backgroundColor;
        if (pBg && pBg !== 'rgba(0, 0, 0, 0)' && pBg !== 'transparent') return pBg;
        parent = parent.parentElement;
      }
    }
    const htmlBg = window.getComputedStyle(document.documentElement).backgroundColor;
    if (htmlBg && htmlBg !== 'rgba(0, 0, 0, 0)' && htmlBg !== 'transparent') return htmlBg;
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    if (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent') return bodyBg;
    const isDark = window.getComputedStyle(document.documentElement).colorScheme === 'dark' ||
                   document.documentElement.classList.contains('dark') ||
                   window.matchMedia('(prefers-color-scheme: dark)').matches;
    return isDark ? '#000000' : '#ffffff';
  }
  window.__tw_getTwitterThemeBackground = getTwitterThemeBackground;

  // Stitch slices onto an HTML5 Canvas and return the canvas object directly
  async function stitchSlicesOnCanvas(slices, totalWidth, totalHeight, tweetEl, stitchOptions = {}) {
    if (!slices || slices.length === 0) {
      throw new Error('Нет фрагментов для склейки');
    }

    const {
      avatarRect = null,
      captureLeft = 0,
      captureTop = 0,
      inThread = false
    } = stitchOptions;

    const firstImg = await loadImage(slices[0].dataUrl);
    const imgW = firstImg.naturalWidth || firstImg.width;
    const imgH = firstImg.naturalHeight || firstImg.height;
    const viewportW = window.innerWidth || document.documentElement.clientWidth;
    const viewportH = window.innerHeight || document.documentElement.clientHeight;
    const deviceDPR = window.devicePixelRatio || 1;
    const scaleX = (imgW && viewportW) ? (imgW / viewportW) : deviceDPR;
    const scaleY = (imgH && viewportH) ? (imgH / viewportH) : deviceDPR;

    const canvasWidth = Math.max(10, Math.round(totalWidth * scaleX));
    const canvasHeight = Math.max(10, Math.round(totalHeight * scaleY));

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');

    const bg = getTwitterThemeBackground(tweetEl);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    let nextCanvasY = 0;

    for (let i = 0; i < slices.length; i++) {
      const slice = slices[i];
      const img = (i === 0) ? firstImg : await loadImage(slice.dataUrl);
      const curImgW = img.naturalWidth || img.width;
      const curImgH = img.naturalHeight || img.height;

      const sliceRectLeft = Math.max(0, (typeof slice.rectLeft === 'number' && !isNaN(slice.rectLeft)) ? slice.rectLeft : (slices[0].rectLeft || 0));
      const sliceRectWidth = Math.max(10, (typeof slice.rectWidth === 'number' && !isNaN(slice.rectWidth)) ? slice.rectWidth : (slices[0].rectWidth || totalWidth));

      let sx = Math.max(0, Math.round(sliceRectLeft * scaleX));
      let sw = Math.min(Math.round(sliceRectWidth * scaleX), curImgW - sx);
      if (sx >= curImgW) {
        sx = Math.max(0, curImgW - Math.round(sliceRectWidth * scaleX));
        sw = Math.min(Math.round(sliceRectWidth * scaleX), curImgW);
      }
      if (sw <= 0) {
        sw = Math.min(canvasWidth, curImgW);
        sx = 0;
      }
      const dw = Math.min(sw, canvasWidth);

      let sy = Math.max(0, Math.round(slice.sliceTop * scaleY));
      let sh = Math.min(Math.round(slice.visibleH * scaleY), curImgH - sy);
      if (sy >= curImgH) {
        sy = 0;
        sh = Math.min(canvasHeight, curImgH);
      }

      const rawDy = Math.round(slice.destY * scaleY);
      let dy = rawDy;
      if (dy < nextCanvasY) {
        const overlapPx = nextCanvasY - dy;
        sy = Math.min(curImgH, sy + overlapPx);
        sh = Math.max(0, sh - overlapPx);
        dy = nextCanvasY;
      }
      let dh = Math.min(sh, canvasHeight - dy);

      if (sw > 0 && dh > 0 && dw > 0) {
        ctx.drawImage(img, sx, sy, dw, dh, 0, dy, dw, dh);
        nextCanvasY = dy + dh;
      } else {
        const fallbackDw = Math.min(canvasWidth, curImgW);
        const fallbackDh = Math.min(canvasHeight - nextCanvasY, curImgH);
        if (fallbackDw > 0 && fallbackDh > 0) {
          ctx.drawImage(img, 0, 0, fallbackDw, fallbackDh, 0, nextCanvasY, fallbackDw, fallbackDh);
          nextCanvasY += fallbackDh;
        }
      }
    }

    let avatarInfo = null;
    if (avatarRect) {
      avatarInfo = {
        centerX: Math.round(((avatarRect.left + avatarRect.width / 2) - captureLeft) * scaleX),
        top: Math.round((avatarRect.top - captureTop) * scaleY),
        bottom: Math.round((avatarRect.bottom - captureTop) * scaleY),
        width: Math.round(avatarRect.width * scaleX),
        height: Math.round(avatarRect.height * scaleY)
      };
    }

    // For single tweet screenshots: erase any orphan line above the avatar so it looks like a clean independent post
    if (!inThread && avatarInfo && avatarInfo.top > 2) {
      const clearW = Math.max(6, Math.round(6 * scaleX));
      const clearX = Math.round(avatarInfo.centerX - clearW / 2);
      ctx.fillStyle = bg;
      ctx.fillRect(clearX, 0, clearW, avatarInfo.top);
    }

    return {
      canvas,
      width: canvasWidth,
      height: canvasHeight,
      baseWidth: totalWidth,
      baseHeight: totalHeight,
      scaleX,
      scaleY,
      avatarInfo
    };
  }

  // Get theme border divider color for Twitter (light / dim / dark)
  function getTwitterBorderColor(sampleTweetEl) {
    if (sampleTweetEl) {
      const bg = getTwitterThemeBackground(sampleTweetEl);
      if (bg.includes('255, 255, 255') || bg === '#ffffff') {
        return 'rgb(207, 217, 222)';
      } else if (bg.includes('21, 32, 43') || bg === '#15202b') {
        return 'rgb(56, 68, 77)';
      }
    }
    return 'rgb(47, 51, 54)';
  }

  // Sample the exact rendered color of the vertical thread line directly from the parent tweet canvas
  function sampleThreadLineColor(canvas, lineX, sampleY, fallbackBg) {
    if (!canvas || !canvas.getContext) return null;
    try {
      const pCtx = canvas.getContext('2d');
      const lx = Math.max(0, Math.min(canvas.width - 1, Math.round(lineX)));
      const ly = Math.max(0, Math.min(canvas.height - 1, Math.round(sampleY)));

      // Determine background RGB to find maximal contrast pixel
      let bgR = 0, bgG = 0, bgB = 0;
      if (fallbackBg) {
        const m = fallbackBg.match(/\d+/g);
        if (m && m.length >= 3) {
          bgR = parseInt(m[0], 10);
          bgG = parseInt(m[1], 10);
          bgB = parseInt(m[2], 10);
        }
      } else {
        const bgData = pCtx.getImageData(Math.max(0, lx - 20), ly, 1, 1).data;
        bgR = bgData[0]; bgG = bgData[1]; bgB = bgData[2];
      }

      let bestR = 0, bestG = 0, bestB = 0, bestDiff = 0;
      const sampleW = 5;
      const sampleH = 5;
      const startX = Math.max(0, lx - 2);
      const startY = Math.max(0, ly - 2);
      const imgData = pCtx.getImageData(startX, startY, sampleW, sampleH).data;

      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i], g = imgData[i + 1], b = imgData[i + 2], a = imgData[i + 3];
        if (a > 200) {
          const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          if (diff > bestDiff) {
            bestDiff = diff;
            bestR = r;
            bestG = g;
            bestB = b;
          }
        }
      }

      if (bestDiff > 30) {
        return `rgb(${bestR}, ${bestG}, ${bestB})`;
      }
    } catch (e) {
      console.warn('[TW Screenshoter] Failed to sample thread line color:', e);
    }
    return null;
  }

  // Stitch multiple tweet canvases vertically without Base64 overhead
  async function stitchThreadCanvases(tweetResults, sampleTweetEl, options = {}) {
    const { skipEncode = false } = (options || {});
    if (!tweetResults || tweetResults.length === 0) {
      throw new Error('Нет фрагментов ветки для объединения');
    }

    if (tweetResults.length === 1) {
      const c = tweetResults[0].canvas;
      const dataUrl = skipEncode ? null : c.toDataURL('image/png');
      const blob = skipEncode ? null : await new Promise(r => c.toBlob(r, 'image/png'));
      return {
        canvas: c,
        dataUrl,
        blob,
        width: c.width,
        height: c.height,
        baseWidth: tweetResults[0].baseWidth || c.width,
        baseHeight: tweetResults[0].baseHeight || c.height,
        avatarInfo: tweetResults[0].avatarInfo
      };
    }

    let maxWidth = 0;
    let maxBaseWidth = 0;
    for (const tr of tweetResults) {
      if (tr.canvas.width > maxWidth) maxWidth = tr.canvas.width;
      const bw = tr.baseWidth || Math.round(tr.canvas.width / (tr.scaleX || 1));
      if (bw > maxBaseWidth) maxBaseWidth = bw;
    }

    const totalHeight = tweetResults.reduce((sum, tr) => sum + tr.canvas.height, 0);
    const totalBaseHeight = tweetResults.reduce((sum, tr) => sum + (tr.baseHeight || Math.round(tr.canvas.height / (tr.scaleY || 1))), 0);

    const masterCanvas = document.createElement('canvas');
    masterCanvas.width = maxWidth;
    masterCanvas.height = totalHeight;
    const ctx = masterCanvas.getContext('2d');

    // Fill background
    const bg = getTwitterThemeBackground(sampleTweetEl);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, maxWidth, totalHeight);

    let curY = 0;
    const tweetYPositions = [];
    for (let i = 0; i < tweetResults.length; i++) {
      const c = tweetResults[i].canvas;
      const dx = Math.max(0, Math.round((maxWidth - c.width) / 2));
      ctx.drawImage(c, dx, curY);
      tweetYPositions.push({ y: curY, height: c.height, dx });
      curY += c.height;
    }

    // Connect thread tweets with seamless, smooth vertical thread lines
    if (tweetResults.length > 1) {
      const defaultBorderColor = getTwitterBorderColor(sampleTweetEl);
      for (let i = 0; i < tweetResults.length - 1; i++) {
        const parentTr = tweetResults[i];
        const childTr = tweetResults[i + 1];
        const parentPos = tweetYPositions[i];
        const childPos = tweetYPositions[i + 1];

        const lineX = (childTr.avatarInfo ? childTr.avatarInfo.centerX + childPos.dx : null) ||
                      (parentTr.avatarInfo ? parentTr.avatarInfo.centerX + parentPos.dx : null);

        if (lineX !== null && childTr.avatarInfo) {
          const childAvatarTop = childPos.y + childTr.avatarInfo.top;
          // Connect starting exactly at the seam between parent and child (with 1px overlap to avoid any gap)
          const startY = Math.max(0, childPos.y - 1);
          const endY = childAvatarTop;

          if (endY > startY) {
            // Sample exact color rendered in parent canvas right near the bottom seam
            const sampleYInParent = Math.max(0, parentTr.canvas.height - 4);
            const parentLineX = lineX - parentPos.dx;
            const sampledColor = sampleThreadLineColor(parentTr.canvas, parentLineX, sampleYInParent, bg);
            const lineColor = sampledColor || defaultBorderColor;

            ctx.save();
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = Math.max(2, Math.round(2 * (childTr.scaleX || 1)));
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(lineX, startY);
            ctx.lineTo(lineX, endY);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }

    const dataUrl = skipEncode ? null : masterCanvas.toDataURL('image/png');
    const blob = skipEncode ? null : await new Promise(r => masterCanvas.toBlob(r, 'image/png'));

    return {
      canvas: masterCanvas,
      dataUrl,
      blob,
      width: maxWidth,
      height: totalHeight,
      baseWidth: maxBaseWidth,
      baseHeight: totalBaseHeight
    };
  }
  window.__tw_stitchThreadCanvases = stitchThreadCanvases;

  // High-quality canvas scaling to target dimensions
  function scaleCanvasToTarget(sourceCanvas, targetWidth, targetHeight) {
    if (!sourceCanvas) return sourceCanvas;
    if (sourceCanvas.width === targetWidth && sourceCanvas.height === targetHeight) {
      return sourceCanvas;
    }
    const scaled = document.createElement('canvas');
    scaled.width = targetWidth;
    scaled.height = targetHeight;
    const ctx = scaled.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);
    return scaled;
  }

  // Helper: Apply optimal absolute browser zoom for crisp native capture without squeezing the 600px tweet column
  async function applyCaptureZoom(rawScale) {
    let originalZoom = 1.0;
    let appliedZoom = false;
    const desiredScale = Math.max(1, Number(rawScale) || 2);

    try {
      const zoomRes = await sendBackgroundMessage({ action: 'getZoom' });
      originalZoom = (zoomRes && Number.isFinite(zoomRes.zoom) && zoomRes.zoom > 0) ? zoomRes.zoom : 1.0;

      const currentDpr = window.devicePixelRatio || 1;
      const osDpr = Math.max(0.5, currentDpr / originalZoom);
      const cssViewportW = document.documentElement.clientWidth || window.innerWidth || window.screen.width || 1920;
      const physViewportW = Math.round(cssViewportW * currentDpr);

      // With left nav and right sidebar hidden during capture, X's 600px tweet column fits cleanly down to ~604 CSS px
      const maxSafeEffectiveDpr = Math.max(1, Math.floor((physViewportW / 604) * 10) / 10);
      const desiredEffectiveDpr = Math.min(desiredScale, maxSafeEffectiveDpr);
      const targetZoom = Math.min(5.0, Math.max(0.25, Math.round((desiredEffectiveDpr / osDpr) * 100) / 100));

      if (Math.abs(targetZoom - originalZoom) > 0.03) {
        let setRes = await sendBackgroundMessage({ action: 'setZoom', zoom: targetZoom });
        if (!setRes?.success) {
          await sleep(100);
          setRes = await sendBackgroundMessage({ action: 'setZoom', zoom: targetZoom });
        }
        if (setRes?.success) {
          appliedZoom = true;
          const expectedDpr = osDpr * targetZoom;
          const waitStart = Date.now();
          while (Date.now() - waitStart < 450) {
            if (Math.abs((window.devicePixelRatio || 1) - expectedDpr) < 0.08) break;
            await sleep(30);
          }
          await sleep(140);
        }
      }
    } catch (zErr) {
      console.warn('[Screenshoter] Zoom adjustment failed:', zErr);
    }

    return {
      originalZoom,
      appliedZoom,
      restoreZoom: async () => {
        if (appliedZoom && originalZoom) {
          try {
            await sendBackgroundMessage({ action: 'setZoom', zoom: originalZoom });
          } catch (e) {}
        }
      }
    };
  }

  let isScreenshotInProgress = false;

  // Main Screenshot Flow: Single Tweet
  async function captureTweet(tweetEl, isQuote) {
    if (isScreenshotInProgress || isVideoRecordingInProgress) {
      showToast({
        title: t('toastCapAlready'),
        subtitle: t('toastCapAlreadySub'),
        duration: 3000
      });
      return;
    }
    isScreenshotInProgress = true;

    if (!tweetEl || !tweetEl.isConnected || (tweetEl.getBoundingClientRect && tweetEl.getBoundingClientRect().width === 0)) {
      tweetEl = findBestVisibleTweet() || document.querySelector('article') || tweetEl;
    }
    const meta = getTweetMeta(tweetEl);
    const rawScale = Math.max(1, Number(config.scale) || 2);

    const progressToast = showToast({
      title: t('toastSinglePrep'),
      subtitle: rawScale > 1 ? t('toastSingleRenderingHiRes', rawScale) : (isQuote ? t('toastSingleQuoteText') : t('toastSingleAlign')),
      loading: true,
      duration: 0
    });

    const originalScrollX = window.scrollX || 0;
    const originalScrollY = window.scrollY || 0;
    const originalPaddingBottom = document.body.style.paddingBottom;
    const originalMinHeight = document.body.style.minHeight;
    let restoreElements = null;
    let zoomHandle = null;

    try {
      restoreElements = preparePageForCapture(tweetEl);
      document.documentElement.classList.add('tw-screenshot-capturing');
      document.body.classList.add('tw-screenshot-capturing');

      if (rawScale > 1) {
        zoomHandle = await applyCaptureZoom(rawScale);
      }

      const viewportHeight = window.innerHeight;
      document.body.style.minHeight = (document.body.scrollHeight + viewportHeight * 2) + 'px';
      document.body.style.paddingBottom = (viewportHeight * 2) + 'px';

      progressToast.update({
        title: t('toastSingleCapturing'),
        subtitle: t('toastSingleCreatingHiRes')
      });

      // Wait for browser to paint clean-capture styles (hidden headers, toast, buttons, scrollbars) before measuring/capturing
      await waitForVisualCommit();

      const canvasResult = await captureSingleTweetCanvas(tweetEl, isQuote, {
        inThread: false,
        isThreadChild: false
      });
      let finalCanvas = canvasResult.canvas;
      let finalWidth = canvasResult.width;
      let finalHeight = canvasResult.height;

      const targetScale = Math.max(1, rawScale);
      const baseW = canvasResult.baseWidth || Math.round(canvasResult.width / (canvasResult.scaleX || 1));
      const baseH = canvasResult.baseHeight || Math.round(canvasResult.height / (canvasResult.scaleY || 1));
      const targetW = Math.round(baseW * targetScale);
      const targetH = Math.round(baseH * targetScale);

      const needsResize = (targetScale <= 1)
        ? (Math.abs(finalCanvas.width - targetW) > 2 || Math.abs(finalCanvas.height - targetH) > 2)
        : (finalCanvas.width < targetW - 2 || finalCanvas.height < targetH - 2);
      if (needsResize) {
        finalCanvas = scaleCanvasToTarget(finalCanvas, targetW, targetH);
        finalWidth = finalCanvas.width;
        finalHeight = finalCanvas.height;
      }

      const finalDataUrl = finalCanvas.toDataURL('image/png');
      const finalBlob = await new Promise(r => finalCanvas.toBlob(r, 'image/png'));

      progressToast.close();

      const filename = `${meta.handle}-${meta.tweetId}-${meta.dateStr}.png`;

      // Copy to clipboard
      let copied = false;
      if (config.autoCopy && finalBlob) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': finalBlob })
          ]);
          copied = true;
        } catch (clipErr) {
          console.warn('[Screenshoter] Clipboard error:', clipErr);
        }
      }

      // Download file
      if (config.autoDownload && finalDataUrl) {
        downloadDataUrl(finalDataUrl, filename);
      }

      showToast({
        title: copied ? t('toastSingleCopiedSuccess') : t('toastSingleSuccess'),
        subtitle: `${finalWidth} × ${finalHeight} px • @${meta.handle}`,
        success: true,
        thumbUrl: finalDataUrl,
        onCopy: async () => {
          if (finalBlob) {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': finalBlob })]);
            showToast({ title: t('toastCopied'), duration: 2000 });
          }
        },
        onDownload: () => {
          downloadDataUrl(finalDataUrl, filename);
        },
        duration: 8000
      });

    } catch (err) {
      console.error('[Screenshoter] Capture error:', err);
      progressToast.close();
      const isContextInvalidated = isExtensionDisconnectedError(err);
      showToast({
        title: isContextInvalidated ? t('toastExpUpdated') : t('toastSingleError'),
        subtitle: isContextInvalidated ? t('toastExpUpdatedSub') : (err.message || t('toastSingleErrorSub')),
        error: true,
        duration: 7000
      });
    } finally {
      isScreenshotInProgress = false;
      if (zoomHandle) {
        await zoomHandle.restoreZoom();
      }
      if (restoreElements) {
        try { restoreElements(); } catch (e) {}
      }
      document.documentElement.classList.remove('tw-screenshot-capturing');
      document.body.classList.remove('tw-screenshot-capturing');
      document.body.style.paddingBottom = originalPaddingBottom;
      document.body.style.minHeight = originalMinHeight;
      window.scrollTo({ left: originalScrollX, top: originalScrollY, behavior: 'instant' });
    }
  }

  let isVideoRecordingInProgress = false;

  // Record tweet video / GIF in WebM with automatic loop cycle detection and multi-video thread sync
  async function recordTweetVideo(tweetEl, { withThreadContext = false, videoSourceTweet = null } = {}) {
    if (isVideoRecordingInProgress) {
      showToast({
        title: t('toastRecAlready'),
        subtitle: t('toastRecAlreadySub'),
        duration: 3000
      });
      return;
    }
    isVideoRecordingInProgress = true;

    const ancestorVideoTweet = findAncestorWithVideo(tweetEl);
    const primaryTweet = videoSourceTweet || tweetEl;

    // Check thread hierarchy
    const allTweets = getAllTweetElements();
    let targetIdx = allTweets.indexOf(tweetEl);
    if (targetIdx < 0) {
      targetIdx = allTweets.findIndex(t => t === tweetEl || t.contains(tweetEl));
    }
    const isReply = targetIdx > 0;
    const captureAsThread = (withThreadContext && isReply) || (videoSourceTweet && videoSourceTweet !== tweetEl);

    let threadTweets = [tweetEl];
    if (captureAsThread) {
      const topTargetTweet = videoSourceTweet || ancestorVideoTweet;
      const topIdx = topTargetTweet ? allTweets.indexOf(topTargetTweet) : -1;
      if (topIdx >= 0 && topIdx < targetIdx) {
        if (targetIdx - topIdx <= 3) {
          threadTweets = allTweets.slice(topIdx, targetIdx + 1);
        } else {
          // In deep threads, keep topTargetTweet at top and the closest ancestors leading to targetIdx
          threadTweets = [topTargetTweet, ...allTweets.slice(targetIdx - 2, targetIdx + 1)];
        }
      } else {
        const startIdx = Math.max(0, targetIdx - 3);
        threadTweets = allTweets.slice(startIdx, targetIdx + 1);
      }
    }

    // Determine tweets in thread that contain media
    let mediaTweetsInThread = threadTweets.filter(t => checkTweetHasVideo(t));
    if (mediaTweetsInThread.length === 0) {
      if (checkTweetHasVideo(primaryTweet)) {
        mediaTweetsInThread.push(primaryTweet);
      } else if (ancestorVideoTweet) {
        mediaTweetsInThread.push(ancestorVideoTweet);
      }
    }

    // Ensure all videos in thread are mounted in DOM
    for (const mt of mediaTweetsInThread) {
      await ensureTweetVideoMounted(mt);
    }

    // Check if at least one playable video is mounted
    const hasMountedVideo = mediaTweetsInThread.some(mt => !!findTweetVideo(mt));
    if (!hasMountedVideo) {
      isVideoRecordingInProgress = false;
      showToast({
        title: t('toastVidNotFound'),
        subtitle: t('toastVidNotFoundSub'),
        error: true
      });
      return;
    }

    // Pause other videos on the page so their playback/audio does not interfere
    try {
      const threadVideos = new Set(mediaTweetsInThread.map(mt => findTweetVideo(mt)).filter(Boolean));
      const allVideos = document.querySelectorAll('video');
      for (const ov of allVideos) {
        if (!threadVideos.has(ov) && !ov.paused) {
          try { ov.pause(); } catch (e) {}
        }
      }
    } catch (e) {}

    // Forced audio unmuting if enabled in extension settings
    const shouldForceAudio = config.forceAudio !== false;
    if (shouldForceAudio) {
      for (const mt of mediaTweetsInThread) {
        const v = findTweetVideo(mt);
        if (v) {
          try {
            v.muted = false;
            v.volume = 1.0;
          } catch (e) {}
        }
        const unmuteBtn = mt.querySelector('button[aria-label*="Unmute"], button[aria-label*="Включить звук"], button[data-testid="video-player-unmute-button"]');
        if (unmuteBtn) {
          try { unmuteBtn.click(); } catch (e) {}
        }
      }
    }

    const prepToast = showToast({
      title: t('toastPrepRec'),
      subtitle: captureAsThread
        ? t('toastRenderingThread', threadTweets.length)
        : t('toastSnapshot'),
      loading: true,
      duration: 0
    });

    let restoreElements = null;
    const controlRestores = [];
    let animFrameId = null;
    let recToast = null;
    let isRecording = false;
    let recordCanvas = null;
    const cleanVideoEls = [];
    const activeVideoSources = [];

    const originalScrollX = window.scrollX || 0;
    const originalScrollY = window.scrollY || 0;
    const originalPaddingBottom = document.body.style.paddingBottom;
    const originalMinHeight = document.body.style.minHeight;

    try {
      // 1. Wait for video metadata on media elements if needed
      for (const mt of mediaTweetsInThread) {
        const v = findTweetVideo(mt);
        if (v && v.readyState < 1) {
          await new Promise((resolve) => {
            const timer = setTimeout(resolve, 1000);
            v.addEventListener('loadedmetadata', () => {
              clearTimeout(timer);
              resolve();
            }, { once: true });
          });
        }
      }

      // 2. Hide player overlays (play buttons, scrubber bar) before capturing base
      for (const t of threadTweets) {
        const controls = t.querySelectorAll(
          '[data-testid="videoPlayerControls"], [data-testid="videoComponent"] [role="progressbar"], button[aria-label*="Play"], button[aria-label*="Воспроизвести"], [data-slot="xds-context-menu-trigger"], [class*="group/controls"], button[aria-label="View media"], button[data-slot="xds-button"][aria-label*="Play"]'
        );
        for (const c of controls) {
          if (c.querySelector && (c.querySelector('img') || c.querySelector('video'))) continue;
          const prevOp = c.style.opacity;
          c.style.setProperty('opacity', '0', 'important');
          controlRestores.push(() => { c.style.opacity = prevOp; });
        }
      }

      restoreElements = preparePageForCapture(tweetEl);
      document.documentElement.classList.add('tw-screenshot-capturing');
      document.body.classList.add('tw-screenshot-capturing');

      const viewportHeight = window.innerHeight;
      document.body.style.minHeight = (document.body.scrollHeight + viewportHeight * 3) + 'px';
      document.body.style.paddingBottom = (viewportHeight * 2) + 'px';

      await waitForVisualCommit();

      // 3. Capture static base canvas for tweet / thread in crisp high-res
      let baseCanvas;
      const tweetCanvases = [];
      const tweetCanvasPositions = new Map();

      if (captureAsThread) {
        let uniformLeft = null;
        let uniformWidth = null;
        for (const t of threadTweets) {
          const tr = t.getBoundingClientRect();
          if (tr.width > 50) {
            const parent = t.parentElement;
            let tl = tr.left;
            let tw = tr.width;
            if (parent && parent !== document.body) {
              const pr = parent.getBoundingClientRect();
              if (pr.left < tr.left && pr.width > tr.width && pr.width <= tr.width + 48) {
                tl = pr.left;
                tw = pr.width;
              } else {
                const pad = Math.min(16, Math.max(0, tr.left));
                tl = Math.max(0, tr.left - pad);
                tw = tr.width + pad * 2;
              }
            }
            if (uniformLeft === null || tl < uniformLeft) uniformLeft = tl;
            if (uniformWidth === null || tw > uniformWidth) uniformWidth = tw;
          }
        }
        const uniformBounds = (uniformLeft !== null && uniformWidth !== null)
          ? { left: uniformLeft, width: uniformWidth }
          : null;

        for (let i = 0; i < threadTweets.length; i++) {
          const t = threadTweets[i];
          t.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
          await sleep(150);
          const tRes = await captureSingleTweetCanvas(t, isQuoteTweet(t), {
            uniformBounds,
            inThread: true,
            isThreadChild: (i > 0)
          });
          tweetCanvases.push(tRes);
        }

        const threadStitch = await stitchThreadCanvases(tweetCanvases, tweetEl);
        baseCanvas = threadStitch.canvas;

        let curY = 0;
        for (let i = 0; i < threadTweets.length; i++) {
          const t = threadTweets[i];
          const tc = tweetCanvases[i].canvas;
          const tx = Math.max(0, Math.round((baseCanvas.width - tc.width) / 2));
          tweetCanvasPositions.set(t, {
            x: tx,
            y: curY,
            width: tc.width,
            height: tc.height,
            scaleX: tweetCanvases[i].scaleX || (tc.width / (t.offsetWidth || 1)),
            scaleY: tweetCanvases[i].scaleY || (tc.height / (t.offsetHeight || 1)),
            videoSlots: tweetCanvases[i].videoSlots || []
          });
          curY += tc.height;
        }
      } else {
        primaryTweet.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
        await sleep(100);
        const baseResult = await captureSingleTweetCanvas(primaryTweet, isQuoteTweet(primaryTweet), {
          inThread: false,
          isThreadChild: false
        });
        baseCanvas = baseResult.canvas;
        tweetCanvasPositions.set(primaryTweet, {
          x: 0,
          y: 0,
          width: baseCanvas.width,
          height: baseCanvas.height,
          scaleX: baseResult.scaleX || (baseCanvas.width / (primaryTweet.offsetWidth || 1)),
          scaleY: baseResult.scaleY || (baseCanvas.height / (primaryTweet.offsetHeight || 1)),
          videoSlots: baseResult.videoSlots || []
        });
      }

      // 4. Calculate relative positions and properties of all video elements on baseCanvas
      // IMPORTANT: Measure BEFORE restoring elements and scrolling so coordinates match baseCanvas perfectly
      for (const t of mediaTweetsInThread) {
        const vEl = findTweetVideo(t);
        if (!vEl) continue;

        const pos = tweetCanvasPositions.get(t) || {
          x: 0, y: 0, width: baseCanvas.width, height: baseCanvas.height,
          scaleX: 1, scaleY: 1, videoSlots: []
        };

        const slot = (pos.videoSlots || []).find(s => s.vEl === vEl) || (pos.videoSlots || [])[0];

        let vx, vy, vw, vh, scaledRadius;
        let cardX = 0, cardY = 0, cardW = 0, cardH = 0;
        let cardBorderColor = null, cardBorderWidth = 1, cardBorderRadius = 14;

        if (slot) {
          vx = pos.x + Math.max(0, Math.round(slot.relX * pos.scaleX));
          vy = pos.y + Math.max(0, Math.round(slot.relY * pos.scaleY));
          vw = Math.min(pos.width - (vx - pos.x), Math.round(slot.relW * pos.scaleX));
          vh = Math.round(slot.relH * pos.scaleY);
          scaledRadius = Math.round(slot.borderRadius * pos.scaleX);

          if (slot.cardBorderColor) {
            cardBorderColor = slot.cardBorderColor;
            cardBorderWidth = Math.max(1, Math.round((slot.cardBorderWidth || 1) * pos.scaleX));
            cardBorderRadius = Math.round((slot.cardBorderRadius || 14) * pos.scaleX);
            cardX = pos.x + Math.max(0, Math.round(slot.cardRelX * pos.scaleX));
            cardY = pos.y + Math.max(0, Math.round(slot.cardRelY * pos.scaleY));
            cardW = Math.min(pos.width - (cardX - pos.x), Math.round(slot.cardRelW * pos.scaleX));
            cardH = Math.round(slot.cardRelH * pos.scaleY);
          }
        } else {
          const container = findVideoContainer(vEl, t) || vEl;
          const hostRect = t.getBoundingClientRect();
          const vRect = container.getBoundingClientRect();
          const sX = pos.scaleX || (pos.width / (hostRect.width || 1));
          const sY = pos.scaleY || sX;
          const localVx = Math.max(0, Math.round((vRect.left - hostRect.left) * sX));
          const localVy = Math.max(0, Math.round((vRect.top - hostRect.top) * sY));
          const localVw = Math.min(pos.width - localVx, Math.round(vRect.width * sX));
          const localVh = Math.round(vRect.height * sY);
          vx = pos.x + localVx;
          vy = pos.y + localVy;
          vw = localVw;
          vh = localVh;
          scaledRadius = Math.round(getVideoBorderRadius(container, vEl) * sX);
        }

        const vDur = vEl.duration;
        const gifBadge = t.querySelector('[data-testid="videoComponent"] span') ||
          Array.from(t.querySelectorAll('span, div')).find(el => (el.textContent || '').trim().toUpperCase() === 'GIF' && el.offsetWidth < 60 && el.offsetHeight < 40);
        const isExplicitGif = !!gifBadge && ((gifBadge.textContent || '').trim().toUpperCase() === 'GIF');
        const isGifLike = isExplicitGif || (!vDur || (vDur < 3.5 && vEl.loop));
        const isPrimary = (t === primaryTweet) || (mediaTweetsInThread.length === 1);

        let objectFit = 'contain';
        try {
          const cs = window.getComputedStyle(vEl);
          if (cs && cs.objectFit && cs.objectFit !== 'none' && cs.objectFit !== 'fill') {
            objectFit = cs.objectFit;
          } else {
            const playerEl = t.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"]') || vEl.parentElement;
            if (playerEl) {
              const pcs = window.getComputedStyle(playerEl);
              if (pcs && pcs.objectFit && pcs.objectFit !== 'none' && pcs.objectFit !== 'fill') {
                objectFit = pcs.objectFit;
              }
            }
          }
        } catch (e) {}

        activeVideoSources.push({
          tweetEl: t,
          videoEl: vEl,
          origPaused: vEl.paused,
          origMuted: vEl.muted,
          origLoop: vEl.loop,
          cleanVideoEl: null,
          activeVideo: vEl,
          vx, vy, vw, vh, scaledRadius,
          cardX, cardY, cardW, cardH,
          cardBorderColor, cardBorderWidth, cardBorderRadius,
          objectFit,
          isGifLike,
          isPrimary,
          duration: vDur || 0
        });
      }

      if (activeVideoSources.length === 0) {
        throw new Error('No active video elements found in thread');
      }

      // 5. Restore page elements and body size so Twitter layout is completely normal
      if (restoreElements) {
        try { restoreElements(); } catch (e) {}
        restoreElements = null;
      }
      document.documentElement.classList.remove('tw-screenshot-capturing');
      document.body.classList.remove('tw-screenshot-capturing');
      document.body.style.minHeight = originalMinHeight;
      document.body.style.paddingBottom = originalPaddingBottom;

      // 6. Update toast progress and scroll primary tweet into comfortable view
      prepToast.update({
        subtitle: t('toastSyncingMedia')
      });
      primaryTweet.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      await sleep(80);

      // 7. Concurrently resolve clean direct video URLs via Extension Background to completely eliminate Tainted Canvas
      // Strictly bounded with a 2000ms race so external API / network delays NEVER freeze recording
      await Promise.race([
        Promise.allSettled(activeVideoSources.map(async (vs) => {
          const meta = getTweetMeta(vs.tweetEl);
          const tweetId = meta?.tweetId;

          // Try direct source URL on the video element first (especially for Twitter GIFs which point directly to https://video.twimg.com/tweet_video/....mp4)
          let directUrl = (vs.videoEl.currentSrc || vs.videoEl.src || '').trim();
          if (!directUrl || directUrl.startsWith('blob:')) {
            const srcTag = vs.videoEl.querySelector('source');
            if (srcTag && srcTag.src && !srcTag.src.startsWith('blob:')) {
              directUrl = srcTag.src.trim();
            }
          }

          let cleanDataUrl = null;
          let isDirectGif = vs.isGifLike;

          // If directUrl is http/https, extension background can fetch it directly to convert to a safe dataUrl
          if (directUrl && (directUrl.startsWith('http://') || directUrl.startsWith('https://'))) {
            try {
              const blobRes = await sendBackgroundMessage({ action: 'fetchVideoBlob', url: directUrl }, 1500);
              if (blobRes?.success && blobRes.dataUrl) {
                cleanDataUrl = blobRes.dataUrl;
              }
            } catch (e) {}
          }

          // If not resolved from directUrl, query background to resolve via tweet API (syndication / fx)
          if (!cleanDataUrl && tweetId) {
            try {
              const mediaRes = await sendBackgroundMessage({ action: 'getTweetMediaVideo', tweetId }, 1500);
              if (mediaRes?.success && mediaRes.videoUrl) {
                if (mediaRes.isGif) isDirectGif = true;
                const blobRes = await sendBackgroundMessage({ action: 'fetchVideoBlob', url: mediaRes.videoUrl }, 1500);
                if (blobRes?.success && blobRes.dataUrl) {
                  cleanDataUrl = blobRes.dataUrl;
                }
              }
            } catch (cleanErr) {
              console.warn('[Screenshoter] Clean video setup note for tweet:', tweetId, cleanErr);
            }
          }

          // Create clean video element from dataUrl or with crossOrigin="anonymous" to prevent any canvas taint
          const videoSrcToUse = cleanDataUrl || (directUrl && (directUrl.startsWith('http://') || directUrl.startsWith('https://')) ? directUrl : null);

          if (videoSrcToUse) {
            try {
              const cv = document.createElement('video');
              cv.crossOrigin = 'anonymous';
              cv.muted = true;
              cv.loop = vs.isGifLike || isDirectGif || (!vs.isPrimary);
              cv.playsInline = true;
              cv.preload = 'auto';
              cv.src = videoSrcToUse;

              // Firefox Gecko requirement: unattached video element does not advance video decoder texture
              cv.style.position = 'fixed';
              cv.style.top = '-9999px';
              cv.style.left = '-9999px';
              cv.style.width = '16px';
              cv.style.height = '16px';
              cv.style.opacity = '0.001';
              cv.style.pointerEvents = 'none';
              document.body.appendChild(cv);

              await new Promise(r => {
                if (cv.readyState >= 2) return r();
                cv.onloadeddata = r;
                cv.oncanplay = r;
                setTimeout(r, 1000);
              });
              try { cv.currentTime = vs.videoEl.currentTime || 0; } catch (e) {}
              try { await cv.play(); } catch (e) {}
              if (vs.isPrimary && !vs.isGifLike && !isDirectGif) {
                const allowUnmute = shouldForceAudio ? true : !vs.origMuted;
                if (allowUnmute) {
                  try { cv.muted = false; } catch (e) {}
                }
              }
              vs.cleanVideoEl = cv;
              vs.activeVideo = cv;
              cleanVideoEls.push(cv);
            } catch (cvErr) {
              console.warn('[Screenshoter] Error initializing clean video element:', cvErr);
            }
          }
        })),
        sleep(2000)
      ]);

      const primarySource = activeVideoSources.find(s => s.isPrimary) || activeVideoSources[0];

      // 8. Setup high-resolution record canvas (target ~2x CSS pixels without double-scaling on HiDPI 2x displays)
      const userScale = Math.max(1, Math.min(2, Number(config.scale) || 2));
      const baseRefWidth = (captureAsThread ? (baseCanvas.width / (tweetCanvases[0]?.scaleX || 1)) : (baseCanvas.width / ((tweetCanvasPositions.get(primaryTweet)?.scaleX) || 1))) || baseCanvas.width;
      const targetRecWidth = Math.round(baseRefWidth * userScale);
      const videoScale = Math.max(1, Math.min(2, targetRecWidth / (baseCanvas.width || 1)));

      let recW = Math.round(baseCanvas.width * videoScale);
      let recH = Math.round(baseCanvas.height * videoScale);
      if (recW % 2 !== 0) recW += 1;
      if (recH % 2 !== 0) recH += 1;

      const scaleRatioX = recW / (baseCanvas.width || 1);
      const scaleRatioY = recH / (baseCanvas.height || 1);

      // Scaled base canvas for background tweet chrome
      // Always create a dedicated canvas and blank out each video slot with solid black
      // so no static ghost frames, video borders, or subpixel misalignment seams can ever leak through
      const scaledBaseCanvas = document.createElement('canvas');
      scaledBaseCanvas.width = recW;
      scaledBaseCanvas.height = recH;
      const sCtx = scaledBaseCanvas.getContext('2d');
      sCtx.imageSmoothingEnabled = true;
      sCtx.imageSmoothingQuality = 'high';
      sCtx.drawImage(baseCanvas, 0, 0, recW, recH);

      // Blank out each video container slot on scaledBaseCanvas with solid black
      for (const vs of activeVideoSources) {
        const drawVx = Math.round(vs.vx * scaleRatioX);
        const drawVy = Math.round(vs.vy * scaleRatioY);
        const drawVw = Math.round(vs.vw * scaleRatioX);
        const drawVh = Math.round(vs.vh * scaleRatioY);
        const drawRadius = Math.round(vs.scaledRadius * scaleRatioX);

        sCtx.save();
        drawRoundedRectPath(sCtx, drawVx, drawVy, drawVw, drawVh, drawRadius);
        sCtx.clip();
        sCtx.fillStyle = '#000000';
        sCtx.fillRect(drawVx, drawVy, drawVw, drawVh);
        sCtx.restore();

        // Re-stroke card border if present to guarantee it is always on top and unbroken
        if (vs.cardBorderColor && vs.cardW > 0) {
          const cX = Math.round(vs.cardX * scaleRatioX);
          const cY = Math.round(vs.cardY * scaleRatioY);
          const cW = Math.round(vs.cardW * scaleRatioX);
          const cH = Math.round(vs.cardH * scaleRatioY);
          const cR = Math.round(vs.cardBorderRadius * scaleRatioX);
          sCtx.save();
          sCtx.strokeStyle = vs.cardBorderColor;
          sCtx.lineWidth = Math.max(1, Math.round(vs.cardBorderWidth * scaleRatioX));
          drawRoundedRectPath(sCtx, cX, cY, cW, cH, cR);
          sCtx.stroke();
          sCtx.restore();
        }
      }

      recordCanvas = document.createElement('canvas');
      recordCanvas.width = recW;
      recordCanvas.height = recH;
      // Show as floating HUD preview in viewport so Gecko/Firefox compositor actively renders frames for captureStream
      const previewW = Math.min(260, Math.round((window.innerWidth || 1200) * 0.25));
      const previewH = Math.round(previewW * (recH / (recW || 1)));
      recordCanvas.style.position = 'fixed';
      recordCanvas.style.top = '14px';
      recordCanvas.style.right = '14px';
      recordCanvas.style.width = previewW + 'px';
      recordCanvas.style.height = previewH + 'px';
      recordCanvas.style.zIndex = '2147483640';
      recordCanvas.style.borderRadius = '10px';
      recordCanvas.style.boxShadow = '0 8px 24px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.15)';
      recordCanvas.style.pointerEvents = 'none';
      recordCanvas.style.display = 'block';
      recordCanvas.style.visibility = 'visible';
      recordCanvas.style.opacity = '1';
      document.body.appendChild(recordCanvas);

      const recCtx = recordCanvas.getContext('2d');
      recCtx.imageSmoothingEnabled = true;
      recCtx.imageSmoothingQuality = 'high';

      // 9. Create capture stream on the fresh canvas FIRST before drawing (60 fps for silky-smooth motion)
      const canvasStream = recordCanvas.captureStream(60);
      const videoTrack = canvasStream.getVideoTracks()[0];

      // Pre-draw initial frame with all active video sources
      recCtx.drawImage(scaledBaseCanvas, 0, 0, recW, recH);
      try {
        recCtx.getImageData(0, 0, 1, 1);
      } catch (tErr) {
        lastTaintError = tErr?.message || String(tErr);
        console.error('[Screenshoter] Canvas was tainted on initial draw:', tErr);
      }
      for (const vs of activeVideoSources) {
        const drawVx = Math.round(vs.vx * scaleRatioX);
        const drawVy = Math.round(vs.vy * scaleRatioY);
        const drawVw = Math.round(vs.vw * scaleRatioX);
        const drawVh = Math.round(vs.vh * scaleRatioY);
        const drawRadius = Math.round(vs.scaledRadius * scaleRatioX);

        recCtx.save();
        drawRoundedRectPath(recCtx, drawVx, drawVy, drawVw, drawVh, drawRadius);
        recCtx.clip();
        try {
          drawVideoAspectFit(recCtx, vs.activeVideo, drawVx, drawVy, drawVw, drawVh, vs.objectFit || 'contain', vs);
        } catch (e) {}
        recCtx.restore();

        // Re-stroke card border if present to guarantee it is always on top and unbroken
        if (vs.cardBorderColor && vs.cardW > 0) {
          const cX = Math.round(vs.cardX * scaleRatioX);
          const cY = Math.round(vs.cardY * scaleRatioY);
          const cW = Math.round(vs.cardW * scaleRatioX);
          const cH = Math.round(vs.cardH * scaleRatioY);
          const cR = Math.round(vs.cardBorderRadius * scaleRatioX);
          recCtx.save();
          recCtx.strokeStyle = vs.cardBorderColor;
          recCtx.lineWidth = Math.max(1, Math.round(vs.cardBorderWidth * scaleRatioX));
          drawRoundedRectPath(recCtx, cX, cY, cW, cH, cR);
          recCtx.stroke();
          recCtx.restore();
        }
      }

      // 10. Start video playback for all active sources
      for (const vs of activeVideoSources) {
        if (!vs.isPrimary || vs.isGifLike) {
          vs.activeVideo.loop = true;
          vs.videoEl.loop = true;
        }
        try {
          if (vs.cleanVideoEl) {
            vs.cleanVideoEl.currentTime = 0;
            await vs.cleanVideoEl.play();
          }
          vs.videoEl.currentTime = 0;
          await vs.videoEl.play();
        } catch (e) {
          vs.videoEl.muted = true;
          try { await vs.videoEl.play(); } catch (e2) {}
        }
      }

      let playAttempts = 0;
      while (primarySource.activeVideo.paused && playAttempts < 8) {
        await sleep(60);
        playAttempts++;
      }
      for (const vs of activeVideoSources) {
        if (vs.activeVideo.paused) {
          try { await vs.activeVideo.play(); } catch (e) {}
        }
      }

      // Determine target cycle duration based on primary video
      let targetDuration = 10;
      const effDur = primarySource.activeVideo.duration || primarySource.duration;
      if (Number.isFinite(effDur) && effDur > 0.4) {
        if (effDur < 2.0) {
          targetDuration = effDur * 2; // Short GIF: 2 full loops
        } else if (effDur <= 45) {
          targetDuration = effDur;     // 1 full cycle
        } else {
          targetDuration = 30;         // Safety cap for long videos
        }
      }

      let recordStream = canvasStream;
      let hasAudio = false;

      // Only attempt to attach audio for real videos with sound (never for GIFs, short loops, or muted posts)
      const candidateAudioSources = [primarySource, ...activeVideoSources.filter(s => s !== primarySource)];
      for (const src of candidateAudioSources) {
        if (!src.isGifLike) {
          if (shouldForceAudio) {
            try {
              src.activeVideo.muted = false;
              src.activeVideo.volume = 1.0;
            } catch (e) {}
          }
          const allowAudio = shouldForceAudio ? true : !src.origMuted;
          if (allowAudio) {
            try {
              const vStream = typeof src.activeVideo.captureStream === 'function'
                ? src.activeVideo.captureStream()
                : (typeof src.activeVideo.mozCaptureStream === 'function' ? src.activeVideo.mozCaptureStream() : null);
              if (vStream) {
                const aTracks = vStream.getAudioTracks();
                if (aTracks && aTracks.length > 0 && aTracks[0].readyState === 'live') {
                  recordStream = new MediaStream([
                    ...canvasStream.getVideoTracks(),
                    aTracks[0]
                  ]);
                  hasAudio = true;
                  break;
                }
              }
            } catch (e) {
              console.log('[Screenshoter] Audio track capture note:', e);
            }
          }
        }
      }

      // Select mimeType strictly based on whether hasAudio is true.
      // Prefer VP8 for maximum compatibility with WebM media players (Telegram, Windows, VLC)
      let mimeType = '';
      if (hasAudio) {
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')) {
          mimeType = 'video/webm;codecs=vp8,opus';
        } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')) {
          mimeType = 'video/webm;codecs=vp9,opus';
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
          mimeType = 'video/webm';
        }
      } else {
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
          mimeType = 'video/webm;codecs=vp8';
        } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
          mimeType = 'video/webm;codecs=vp9';
        } else if (MediaRecorder.isTypeSupported('video/webm')) {
          mimeType = 'video/webm';
        }
      }

      const chunks = [];
      const recOptions = {
        mimeType,
        videoBitsPerSecond: 16000000
      };

      try {
        recOptions.videoKeyFrameIntervalDuration = 1000;
      } catch (e) {}

      let recorder;
      try {
        recorder = new MediaRecorder(recordStream, recOptions);
      } catch (e) {
        try {
          delete recOptions.videoKeyFrameIntervalDuration;
          recorder = new MediaRecorder(recordStream, recOptions);
        } catch (e2) {
          try {
            recorder = new MediaRecorder(recordStream, { mimeType });
          } catch (e3) {
            recorder = new MediaRecorder(recordStream);
          }
        }
      }

      recorder.ondataavailable = (e) => {
        try {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        } catch (err) {
          console.warn('[Screenshoter] ondataavailable push error:', err);
        }
      };

      // 11. Start recording & show progress toast with Stop button
      prepToast.close();
      isRecording = true;
      let isStopping = false;
      let onStopResolve = null;
      let stopFlushTimer = null;
      let maxDurationTimer = null;

      const stopRecording = () => {
        if (!isRecording) {
          if (isStopping && onStopResolve) {
            onStopResolve();
          }
          return;
        }
        isRecording = false;
        isStopping = true;

        if (recToast) {
          recToast.update({
            title: `${REC_DOT_ICON_SVG}<span>${t('toastRecording')}</span>`,
            subtitle: t('toastFinalizing')
          });
        }

        // When stopRecording is triggered, give MediaRecorder up to 6 seconds to flush buffers and trigger onstop
        stopFlushTimer = setTimeout(() => {
          console.warn('[Screenshoter] MediaRecorder onstop timed out after stop(), forcing completion');
          if (onStopResolve) onStopResolve();
        }, 6000);

        try {
          if (recorder && recorder.state === 'recording') {
            try { recorder.requestData(); } catch (e) {}
            recorder.stop();
          } else if (onStopResolve) {
            onStopResolve();
          }
        } catch (err) {
          console.warn('[Screenshoter] Error stopping recorder:', err);
          if (onStopResolve) onStopResolve();
        }
      };

      recToast = showToast({
        title: `${REC_DOT_ICON_SVG}<span>${t('toastRecording')}</span>`,
        subtitle: `0.0 / ${targetDuration.toFixed(1)} ${t('sec')}`,
        loading: true,
        duration: 0,
        onStop: stopRecording
      });

      const startTime = performance.now();
      let lastVTime = -1;
      let lastToastUpdate = 0;
      let drawFrameCount = 0;
      let lastDrawError = null;
      let lastTaintError = null;
      let hasCheckedTaint = false;
      let recorderError = null;

      // 12. Render loop
      function drawFrame() {
        if (!isRecording && !isStopping) return;

        try {
          // High-performance dirty-rect rendering:
          // Instead of copying the entire scaledBaseCanvas (up to 3.3+ million pixels) on every frame,
          // restore only the background under each active video slot, then draw the live video frame.
          // This reduces per-frame execution time from ~25ms to <2ms, ensuring silky-smooth 60 FPS in Gecko/Zen/Firefox.
          for (const vs of activeVideoSources) {
            const drawVx = Math.round(vs.vx * scaleRatioX);
            const drawVy = Math.round(vs.vy * scaleRatioY);
            const drawVw = Math.round(vs.vw * scaleRatioX);
            const drawVh = Math.round(vs.vh * scaleRatioY);
            const drawRadius = Math.round(vs.scaledRadius * scaleRatioX);

            // Restore background strictly within this video slot from scaledBaseCanvas
            recCtx.drawImage(
              scaledBaseCanvas,
              drawVx, drawVy, drawVw, drawVh,
              drawVx, drawVy, drawVw, drawVh
            );

            recCtx.save();
            drawRoundedRectPath(recCtx, drawVx, drawVy, drawVw, drawVh, drawRadius);
            recCtx.clip();
            try {
              drawVideoAspectFit(recCtx, vs.activeVideo, drawVx, drawVy, drawVw, drawVh, vs.objectFit || 'contain', vs);
            } catch (err) {
              lastDrawError = err?.message || String(err);
            }

            // Overlay active subtitles / closed captions if present and enabled
            if (config.recordSubtitles !== false) {
              const subText = getActiveSubtitleText(vs.videoEl, vs.tweetEl);
              if (subText) {
                drawSubtitlesOnCanvas(recCtx, subText, drawVx, drawVy, drawVw, drawVh);
              }
            }

            recCtx.restore();

            // Re-stroke card border if present to guarantee it is always on top and unbroken
            if (vs.cardBorderColor && vs.cardW > 0) {
              const cX = Math.round(vs.cardX * scaleRatioX);
              const cY = Math.round(vs.cardY * scaleRatioY);
              const cW = Math.round(vs.cardW * scaleRatioX);
              const cH = Math.round(vs.cardH * scaleRatioY);
              const cR = Math.round(vs.cardBorderRadius * scaleRatioX);
              recCtx.save();
              recCtx.strokeStyle = vs.cardBorderColor;
              recCtx.lineWidth = Math.max(1, Math.round(vs.cardBorderWidth * scaleRatioX));
              drawRoundedRectPath(recCtx, cX, cY, cW, cH, cR);
              recCtx.stroke();
              recCtx.restore();
            }
          }

          // Sub-perceptible micro-pixel flip guarantees Gecko WebRender marks canvas dirty on every tick
          recCtx.fillStyle = (drawFrameCount % 2 === 0) ? 'rgba(0,0,0,0.01)' : 'rgba(1,1,1,0.01)';
          recCtx.fillRect(0, 0, 1, 1);

          drawFrameCount++;

          if (!hasCheckedTaint) {
            hasCheckedTaint = true;
            try {
              recCtx.getImageData(0, 0, 1, 1);
            } catch (tErr) {
              lastTaintError = tErr?.message || String(tErr);
              console.error('[Screenshoter] Canvas is tainted:', tErr);
            }
          }
        } catch (fErr) {
          console.warn('[Screenshoter] drawFrame cycle error:', fErr);
        }

        // Push frame update to canvas stream track (essential for Firefox/Gecko compositor)
        if (videoTrack && typeof videoTrack.requestFrame === 'function') {
          try { videoTrack.requestFrame(); } catch (e) {}
        }

        // While stopping, keep drawing frames so canvas.captureStream flushes encoder in Firefox
        if (isStopping) {
          animFrameId = requestAnimationFrame(drawFrame);
          return;
        }

        const now = performance.now();
        const elapsedSec = (now - startTime) / 1000;

        if (now - lastToastUpdate > 200) {
          lastToastUpdate = now;
          recToast.update({
            title: `${REC_DOT_ICON_SVG}<span>${t('toastRecording')}</span>`,
            subtitle: `${elapsedSec.toFixed(1)} / ${targetDuration.toFixed(1)} ${t('sec')}`
          });
        }

        const curVTime = primarySource.activeVideo.currentTime || primarySource.videoEl.currentTime || 0;
        const loopedBack = (primarySource.isGifLike && lastVTime > 1.0 && curVTime < 0.3 && elapsedSec >= (effDur ? effDur * 0.9 : 2.0));
        const reachedTarget = elapsedSec >= targetDuration;
        const ended = primarySource.activeVideo.ended || primarySource.videoEl.ended;

        if (reachedTarget || ended || loopedBack) {
          stopRecording();
          return;
        }

        lastVTime = curVTime;
        animFrameId = requestAnimationFrame(drawFrame);
      }

      recorder.start(100);
      animFrameId = requestAnimationFrame(drawFrame);

      // 13. Wait for recording to complete (clean native MediaRecorder WebM blob)
      const blob = await new Promise((resolve) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          isStopping = false;
          if (stopFlushTimer) clearTimeout(stopFlushTimer);
          if (maxDurationTimer) clearTimeout(maxDurationTimer);
          if (animFrameId) cancelAnimationFrame(animFrameId);
          onStopResolve = null;

          // Stop all stream tracks cleanly so browser releases encoders and audio sinks
          try {
            recordStream.getTracks().forEach(tr => tr.stop());
          } catch (e) {}
          try {
            canvasStream.getTracks().forEach(tr => tr.stop());
          } catch (e) {}

          // Remove recordCanvas from DOM
          if (recordCanvas && recordCanvas.parentNode) {
            try { recordCanvas.parentNode.removeChild(recordCanvas); } catch (e) {}
            recordCanvas = null;
          }

          resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
        };

        onStopResolve = finish;
        recorder.onstop = finish;
        recorder.onerror = (err) => {
          recorderError = err?.error?.message || err?.message || 'MediaRecorder error';
          console.warn('[Screenshoter] MediaRecorder error event:', recorderError, err);
          finish();
        };

        // Safety timeout: targetDuration + 10s (minimum 10s), triggers clean stopRecording
        maxDurationTimer = setTimeout(() => {
          console.warn('[Screenshoter] Max recording duration reached');
          stopRecording();
        }, Math.max(10000, Math.round((targetDuration + 10) * 1000)));
      });

      if (recToast) recToast.close();

      for (const vs of activeVideoSources) {
        if (vs.origPaused) {
          try { vs.videoEl.pause(); } catch (e) {}
        }
        vs.videoEl.muted = vs.origMuted;
        vs.videoEl.loop = vs.origLoop;
      }

      if (!blob || blob.size < 1000) {
        let errDetails = `size ${blob?.size || 0} bytes, frames drawn: ${drawFrameCount}, chunks: ${chunks.length}`;
        if (lastTaintError) errDetails += `, taint: ${lastTaintError}`;
        if (lastDrawError) errDetails += `, drawErr: ${lastDrawError}`;
        if (recorderError) errDetails += `, recErr: ${recorderError}`;
        throw new Error(`Video recording failed: ${errDetails}`);
      }

      // 13.5. Fix WebM duration metadata client-side so standalone WebM has a valid timeline and seeking
      let finalWebmBlob = blob;
      if (typeof ysFixWebmDuration === 'function') {
        try {
          const actualDurationMs = Math.max(500, Math.round(performance.now() - startTime));
          finalWebmBlob = await ysFixWebmDuration(blob, actualDurationMs, { logger: false });
        } catch (durErr) {
          console.warn('[Screenshoter] WebM duration fix warning:', durErr);
        }
      }

      // 14. Format handling & MP4 Conversion
      const meta = getTweetMeta(primaryTweet);
      const isMp4Preferred = (config.enableMp4Conversion !== false) && ((config.videoFormat || 'mp4') === 'mp4');
      const filePrefix = captureAsThread ? 'reply-' : '';
      const baseFilename = `${filePrefix}${meta.handle}-${meta.tweetId}-${meta.dateStr}`;
      const mp4Filename = `${baseFilename}.mp4`;
      const fallbackWebmFilename = `${baseFilename}.webm`;

      if (isMp4Preferred) {
        const convToast = showToast({
          title: t('toastConvertingMp4'),
          subtitle: t('toastEncodingH264'),
          loading: true,
          duration: 0
        });

        let pyStatus = null;
        try {
          pyStatus = await sendBackgroundMessage({ action: 'pingPython', port: config.pythonPort || 5678 }, 2000);
        } catch (e) {}

        if (pyStatus && pyStatus.online && pyStatus.data && pyStatus.data.has_ffmpeg) {
          try {
            // Read recorded WebM blob as base64
            const reader = new FileReader();
            const base64Webm = await new Promise((resolve, reject) => {
              reader.onloadend = () => {
                const res = reader.result || '';
                const commaIdx = res.indexOf(',');
                resolve(commaIdx !== -1 ? res.slice(commaIdx + 1) : res);
              };
              reader.onerror = reject;
              reader.readAsDataURL(finalWebmBlob);
            });

            const convRes = await sendBackgroundMessage({
              action: 'convertVideo',
              port: config.pythonPort || 5678,
              videoData: base64Webm,
              filename: mp4Filename,
              outputFolder: ''
            }, 65000);

            if (convRes && convRes.success && convRes.dataUrl) {
              convToast.close();

              if (config.autoDownload) {
                downloadDataUrl(convRes.dataUrl, mp4Filename);
              }

              const sizeMb = ((convRes.size || 0) / (1024 * 1024)).toFixed(2);
              showToast({
                title: captureAsThread ? t('toastMp4ThreadReady') : t('toastMp4Ready'),
                subtitle: `${mp4Filename} (${recW}×${recH}, ${sizeMb} ${t('mb')}, ${t('h264Tg')})`,
                success: true,
                videoUrl: convRes.dataUrl,
                duration: 8000,
                onDownload: () => downloadDataUrl(convRes.dataUrl, mp4Filename)
              });
              return;
            } else {
              console.warn('[Screenshoter] MP4 conversion error:', convRes?.error);
              convToast.close();
              showToast({
                title: t('toastMp4ConvError'),
                subtitle: `${convRes?.error || t('toastFfmpegCrash')}. ${t('toastClickDownloadWebm')}`,
                error: true,
                duration: 8000,
                onDownload: () => downloadBlob(finalWebmBlob, fallbackWebmFilename)
              });
              return;
            }
          } catch (convErr) {
            console.error('[Screenshoter] MP4 conversion exception:', convErr);
            convToast.close();
            showToast({
              title: t('toastConvError'),
              subtitle: t('toastConvErrorSub'),
              error: true,
              duration: 8000,
              onDownload: () => downloadBlob(finalWebmBlob, fallbackWebmFilename)
            });
            return;
          }
        } else {
          convToast.close();
          showToast({
            title: t('toastPyOffline'),
            subtitle: t('toastPyOfflineSub'),
            duration: 8000,
            onDownload: () => downloadBlob(finalWebmBlob, fallbackWebmFilename)
          });
          return;
        }
      }

      // Explicit WebM mode (chosen in extension settings)
      const filename = `${baseFilename}.webm`;
      const videoUrl = URL.createObjectURL(finalWebmBlob);
      setTimeout(() => {
        try { URL.revokeObjectURL(videoUrl); } catch (e) {}
      }, 300000);

      if (config.autoDownload) {
        downloadBlob(finalWebmBlob, filename);
      }

      const sizeMb = (finalWebmBlob.size / (1024 * 1024)).toFixed(2);
      showToast({
        title: captureAsThread ? t('toastThreadVideoSuccess') : t('toastWebmSuccess'),
        subtitle: `${filename} (${recW}×${recH}, ${sizeMb} ${t('mb')})`,
        success: true,
        videoUrl: videoUrl,
        duration: 8000,
        onDownload: () => downloadBlob(finalWebmBlob, filename)
      });

    } catch (err) {
      console.error('[Screenshoter] Video recording error:', err);
      if (recToast) recToast.close();
      prepToast.close();
      const isContextInvalidated = isExtensionDisconnectedError(err);
      showToast({
        title: isContextInvalidated ? t('toastExpUpdated') : t('toastRecError'),
        subtitle: isContextInvalidated ? t('toastExpUpdatedSub') : (err.message || t('toastRecErrorSub')),
        error: true,
        duration: 7000
      });
    } finally {
      isVideoRecordingInProgress = false;
      document.documentElement.classList.remove('tw-screenshot-capturing');
      document.body.classList.remove('tw-screenshot-capturing');
      document.body.style.minHeight = originalMinHeight;
      document.body.style.paddingBottom = originalPaddingBottom;

      if (animFrameId) cancelAnimationFrame(animFrameId);
      for (const cr of controlRestores) {
        try { cr(); } catch (e) {}
      }
      if (restoreElements) {
        try { restoreElements(); } catch (e) {}
        restoreElements = null;
      }
      if (recordCanvas && recordCanvas.parentNode) {
        try { recordCanvas.parentNode.removeChild(recordCanvas); } catch (e) {}
        recordCanvas = null;
      }
      for (const cv of cleanVideoEls) {
        try {
          cv.pause();
          cv.removeAttribute('src');
          cv.load();
        } catch (e) {}
        if (cv.parentNode) {
          try { cv.parentNode.removeChild(cv); } catch (e) {}
        }
      }
      for (const vs of activeVideoSources) {
        if (vs.origPaused) {
          try { vs.videoEl.pause(); } catch (e) {}
        }
        try {
          vs.videoEl.muted = vs.origMuted;
          vs.videoEl.loop = vs.origLoop;
        } catch (e) {}
      }
      window.scrollTo({ left: originalScrollX, top: originalScrollY, behavior: 'instant' });
      try { document.documentElement.scrollLeft = originalScrollX; } catch (e) {}
      try { document.body.scrollLeft = originalScrollX; } catch (e) {}
    }
  }

  // Main Screenshot Flow: Entire Thread
  async function captureThread(originTweetEl, options = {}) {
    if (isScreenshotInProgress || isVideoRecordingInProgress) {
      showToast({
        title: t('toastCapAlready'),
        subtitle: t('toastCapAlreadySub'),
        duration: 3000
      });
      return;
    }
    isScreenshotInProgress = true;

    const { targetCount = null, mode = 'last' } = (typeof options === 'object' && options !== null) ? options : {};
    const rawScale = Math.max(1, Number(config.scale) || 2);

    const match = window.location.pathname.match(/\/status\/(\d+)/);
    const pageStatusId = match ? match[1] : null;
    const originTweetId = originTweetEl ? getTweetMeta(originTweetEl)?.tweetId : null;

    const progressToast = showToast({
      title: t('toastThreadPrep'),
      subtitle: t('toastThreadScrollTop'),
      loading: true,
      duration: 0
    });

    const originalScrollX = window.scrollX || 0;
    const originalScrollY = window.scrollY;
    const originalPaddingBottom = document.body.style.paddingBottom;
    const originalMinHeight = document.body.style.minHeight;
    let restoreElements = null;
    let unfreezeDocumentVideos = null;
    let zoomHandle = null;

    try {
      // Freeze all existing videos across the document so background playback doesn't cause drift or tearing
      unfreezeDocumentVideos = freezeVideosInContainer(document);

      restoreElements = preparePageForCapture(originTweetEl);
      document.documentElement.classList.add('tw-screenshot-capturing');
      document.body.classList.add('tw-screenshot-capturing');

      if (rawScale > 1) {
        zoomHandle = await applyCaptureZoom(rawScale);
      }

      const viewportHeight = window.innerHeight;
      document.body.style.minHeight = (document.body.scrollHeight + viewportHeight * 5) + 'px';
      document.body.style.paddingBottom = (viewportHeight * 3) + 'px';

      await waitForVisualCommit();

      // 1. Scroll to top to ensure the conversation beginning is mounted
      window.scrollTo({ top: 0, behavior: 'instant' });
      await sleep(250);

      // Determine uniform horizontal bounds across all candidate tweets in the thread
      let uniformBounds = null;
      const initialCandidateTweets = getAllTweetElements();
      let uLeft = null, uWidth = null;
      for (const ft of initialCandidateTweets) {
        const ftr = ft.getBoundingClientRect();
        if (ftr.width > 50) {
          const parent = ft.parentElement;
          let tl = ftr.left;
          let tw = ftr.width;
          if (parent && parent !== document.body) {
            const pr = parent.getBoundingClientRect();
            if (pr.left < ftr.left && pr.width > ftr.width && pr.width <= ftr.width + 48) {
              tl = pr.left;
              tw = pr.width;
            } else {
              const pad = Math.min(16, Math.max(0, ftr.left));
              tl = Math.max(0, ftr.left - pad);
              tw = ftr.width + pad * 2;
            }
          }
          if (uLeft === null || tl < uLeft) uLeft = tl;
          if (uWidth === null || tw > uWidth) uWidth = tw;
        }
      }
      if (uLeft !== null && uWidth !== null) {
        uniformBounds = { left: uLeft, width: uWidth };
      }

      const tweetCanvases = [];
      let stepCount = 0;
      const maxSteps = 35;
      let reachedFocal = false;
      let reachedOrigin = !originTweetEl;
      let focalAuthor = null;
      let lastCapturedTweet = null;

      while (stepCount < maxSteps) {
        stepCount++;

        // Find tweets in live DOM
        const freshTweets = getAllTweetElements();
        if (freshTweets.length === 0) break;

        let currentTweet = null;

        if (!lastCapturedTweet) {
          // Start with the first tweet at top of page (mother post)
          currentTweet = freshTweets[0];
        } else {
          // Find tweet immediately following lastCapturedTweet
          let lastIdx = freshTweets.indexOf(lastCapturedTweet);
          if (lastIdx === -1) {
            lastIdx = freshTweets.findIndex(t => t === lastCapturedTweet || t.contains(lastCapturedTweet));
          }

          if (lastIdx >= 0 && lastIdx + 1 < freshTweets.length) {
            currentTweet = freshTweets[lastIdx + 1];
          } else {
            // Scroll down to let Twitter's virtual scroll mount the next tweet
            const rect = lastCapturedTweet.getBoundingClientRect();
            window.scrollBy({ top: Math.max(200, Math.round(rect.height + 60)), behavior: 'instant' });
            await sleep(200);

            const rechecked = getAllTweetElements();
            const recheckedIdx = rechecked.indexOf(lastCapturedTweet);
            if (recheckedIdx >= 0 && recheckedIdx + 1 < rechecked.length) {
              currentTweet = rechecked[recheckedIdx + 1];
            } else if (rechecked.length > 0 && rechecked[rechecked.length - 1] !== lastCapturedTweet) {
              currentTweet = rechecked[rechecked.length - 1];
            }
          }
        }

        if (!currentTweet) {
          break; // No more tweets to process
        }

        // Check if this tweet is the focal/target post or clicked origin tweet of the thread
        const isOriginTweet = originTweetEl && (currentTweet === originTweetEl || currentTweet.contains(originTweetEl) || originTweetEl.contains(currentTweet) || (originTweetId && getTweetOwnStatusId(currentTweet) === originTweetId));
        if (isOriginTweet) {
          reachedOrigin = true;
        }
        const isFocal = isTargetFocalTweet(currentTweet, pageStatusId) ||
                        (isOriginTweet && (!pageStatusId || originTweetId === pageStatusId));

        if (isFocal) {
          reachedFocal = true;
          focalAuthor = getAuthorHandle(currentTweet);
        }

        progressToast.update({
          title: `${t('toastThreadCapturing')} (${tweetCanvases.length + 1})...`,
          subtitle: `${t('toastThreadProcessingMsg')} ${tweetCanvases.length + 1}`
        });

        // Scroll current tweet to top of viewport
        currentTweet.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
        await sleep(150);

        // Capture tweet canvas
        const isThreadChild = tweetCanvases.length > 0;
        const singleResult = await captureSingleTweetCanvas(currentTweet, isQuoteTweet(currentTweet), {
          uniformBounds,
          inThread: true,
          isThreadChild
        });
        tweetCanvases.push(singleResult);
        lastCapturedTweet = currentTweet;

        if (mode === 'first' && targetCount && tweetCanvases.length >= targetCount) {
          break;
        }

        // Stop cleanly once we have captured up to both the focal post and the clicked origin tweet
        // (do not pull in stray replies or later self-replies below the focal post)
        if (reachedFocal && reachedOrigin) {
          break;
        }
      }

      let tweetsToStitch = tweetCanvases;
      if (targetCount && targetCount > 0 && targetCount < tweetCanvases.length) {
        if (mode === 'first') {
          tweetsToStitch = tweetCanvases.slice(0, targetCount);
        } else {
          tweetsToStitch = tweetCanvases.slice(-targetCount);
        }
      }

      progressToast.update({
        title: t('toastThreadStitching'),
        subtitle: t('toastThreadStitchingSub', tweetsToStitch.length)
      });

      // Direct Canvas stitching (skip redundant intermediate PNG encoding)
      const finalResult = await stitchThreadCanvases(tweetsToStitch, originTweetEl, { skipEncode: true });
      let threadCanvas = finalResult.canvas;
      let finalWidth = finalResult.width;
      let finalHeight = finalResult.height;

      const targetScale = Math.max(1, rawScale);
      const baseW = finalResult.baseWidth || Math.round(finalResult.width / (finalResult.scaleX || 1));
      const baseH = finalResult.baseHeight || Math.round(finalResult.height / (finalResult.scaleY || 1));
      const targetW = Math.round(baseW * targetScale);
      const targetH = Math.round(baseH * targetScale);

      const needsResize = (targetScale <= 1)
        ? (Math.abs(threadCanvas.width - targetW) > 2 || Math.abs(threadCanvas.height - targetH) > 2)
        : (threadCanvas.width < targetW - 2 || threadCanvas.height < targetH - 2);
      if (needsResize) {
        threadCanvas = scaleCanvasToTarget(threadCanvas, targetW, targetH);
        finalWidth = threadCanvas.width;
        finalHeight = threadCanvas.height;
      }

      const finalDataUrl = threadCanvas.toDataURL('image/png');
      const finalBlob = await new Promise(r => threadCanvas.toBlob(r, 'image/png'));

      progressToast.close();

      const threadDate = (() => {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${y}${m}${day}`;
      })();
      const threadAuthor = focalAuthor || 'thread';
      const threadStatusId = pageStatusId || Date.now().toString();
      const filename = `thread-${threadAuthor}-${threadStatusId}-${threadDate}.png`;

      // Copy to clipboard
      let copied = false;
      if (config.autoCopy && finalBlob) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': finalBlob })
          ]);
          copied = true;
        } catch (clipErr) {
          console.warn('[Screenshoter] Clipboard error:', clipErr);
        }
      }

      // Download file
      if (config.autoDownload && finalDataUrl) {
        downloadDataUrl(finalDataUrl, filename);
      }

      // Success toast
      const isPartial = targetCount && targetCount < tweetCanvases.length;
      showToast({
        title: copied ? (isPartial ? t('toastThreadPartialSuccess', tweetsToStitch.length) : t('toastThreadCopied')) : (isPartial ? t('toastThreadPartialSuccess', tweetsToStitch.length) : t('toastThreadSuccess')),
        subtitle: `${finalWidth} × ${finalHeight} px • ${tweetsToStitch.length} ${t('msgCount')}`,
        success: true,
        thumbUrl: finalDataUrl,
        onCopy: async () => {
          if (finalBlob) {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': finalBlob })]);
            showToast({ title: t('toastCopied'), duration: 2000 });
          }
        },
        onDownload: () => {
          downloadDataUrl(finalDataUrl, filename);
        },
        duration: 8000
      });

    } catch (err) {
      console.error('[Screenshoter] Thread capture error:', err);
      progressToast.close();
      const isContextInvalidated = isExtensionDisconnectedError(err);
      showToast({
        title: isContextInvalidated ? t('toastExpUpdated') : t('toastThreadError'),
        subtitle: isContextInvalidated ? t('toastExpUpdatedSub') : (err.message || t('toastThreadErrorSub')),
        error: true,
        duration: 7000
      });
    } finally {
      isScreenshotInProgress = false;
      if (zoomHandle) {
        await zoomHandle.restoreZoom();
      }
      if (unfreezeDocumentVideos) {
        try { unfreezeDocumentVideos(); } catch (e) {}
      }
      if (restoreElements) {
        try { restoreElements(); } catch (e) {}
      }
      document.documentElement.classList.remove('tw-screenshot-capturing');
      document.body.classList.remove('tw-screenshot-capturing');
      document.body.style.paddingBottom = originalPaddingBottom;
      document.body.style.minHeight = originalMinHeight;
      window.scrollTo({ left: originalScrollX, top: originalScrollY, behavior: 'instant' });
    }
  }

  // Locate the trailing flex container at the right end of an action bar
  function findTrailingActionContainer(actionBar) {
    if (!actionBar) return null;
    for (const child of actionBar.children) {
      if (child.tagName === 'DIV' && child.classList.contains('shrink-0')) {
        return child;
      }
    }
    return actionBar.querySelector('div.flex.shrink-0.items-center') ||
           actionBar.querySelector('div.shrink-0') ||
           actionBar;
  }

  // Inject Screenshot Button with Dropdown Menu Trigger
  function injectButtonIntoTweet(tweetEl) {
    if (config.hideTweetButtons) return;
    if (!tweetEl) return;

    const actionBar = findTweetActionBar(tweetEl);
    if (!actionBar) return;

    const trailingContainer = findTrailingActionContainer(actionBar);
    const isQuote = isQuoteTweet(tweetEl);

    // Strictly deduplicate: keep at most ONE valid bound button inside trailingContainer,
    // and remove any duplicate or stray buttons inside this tweet's scope.
    const barButtons = Array.from(actionBar.querySelectorAll('.tw-screenshot-btn'));
    let validBtn = null;
    for (const b of barButtons) {
      if (!validBtn && b.__tw_bound && trailingContainer.contains(b) && (!config.quotesOnly || isQuote)) {
        validBtn = b;
      } else {
        b.remove();
      }
    }

    const allTweetButtons = Array.from(tweetEl.querySelectorAll('.tw-screenshot-btn'));
    for (const b of allTweetButtons) {
      if (b !== validBtn && !actionBar.contains(b)) {
        const closest = findClosestTweet(b);
        if (!closest || closest === tweetEl || findTweetActionBar(closest) === actionBar || !findTweetActionBar(closest)) {
          b.remove();
        }
      }
    }

    if (validBtn) {
      return;
    }

    if (config.quotesOnly && !isQuote) {
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tw-screenshot-btn';
    btn.__tw_bound = true;
    btn.setAttribute('data-tooltip', t('btnTooltip'));
    btn.setAttribute('aria-label', t('btnTooltip'));

    btn.innerHTML = `
      <div class="tw-screenshot-btn-inner">
        ${CAMERA_ICON_SVG}
        ${CHEVRON_DOWN_SVG}
      </div>
    `;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      try {
        if (!chrome.runtime?.id) {
          showToast({
            title: t('toastExpUpdated'),
            subtitle: t('toastExpUpdatedSub'),
            error: true,
            duration: 6000
          });
          return;
        }
      } catch (err) {
        showToast({
          title: t('toastExpUpdated'),
          subtitle: t('toastExpUpdatedSub'),
          error: true,
          duration: 6000
        });
        return;
      }

      const currentTweet = (btn && findClosestTweet(btn)) || tweetEl;
      if (activeMenu && activeMenuBtn === btn) {
        closeActiveMenu();
      } else {
        openScreenshotMenu(btn, currentTweet, isQuote);
      }
    });

    trailingContainer.appendChild(btn);
  }

  // Check if a tweet is the focal/main opened post on a /status/ page
  function isMainOpenedPost(tweetEl) {
    const match = window.location.pathname.match(/\/status\/(\d+)/);
    if (!match) return false;

    const currentStatusId = match[1];

    const ownId = getTweetOwnStatusId(tweetEl);
    if (ownId) {
      return ownId === currentStatusId;
    }

    const statusLinks = tweetEl.querySelectorAll('a[href*="/status/"]');
    const quoteCard = findQuoteCard(tweetEl);
    const tweetText = tweetEl.querySelector('[data-testid="tweetText"], .whitespace-pre-wrap');
    for (const link of statusLinks) {
      if (quoteCard && quoteCard.contains(link)) continue;
      if (tweetText && tweetText.contains(link)) continue;
      const href = link.getAttribute('href') || '';
      if (href.includes(`/status/${currentStatusId}`)) {
        const insideQuote = link.closest('div[role="link"], div[tabindex="0"][role="link"]');
        if (!insideQuote || link.querySelector('time') || link.closest('[data-testid="User-Name"], .x-middot-group')) {
          return true;
        }
      }
    }

    return false;
  }

  // Check if tweet is eligible for screenshot button:
  // - Tweet element must exist and have a genuine action bar
  // - Respects config.hideTweetButtons and config.quotesOnly
  // - Supports posts, quote tweets, replies, threads, and timelines
  function isEligibleForScreenshotButton(tweetEl) {
    if (!tweetEl) return false;
    if (config.hideTweetButtons) return false;
    if (config.quotesOnly && !isQuoteTweet(tweetEl)) return false;
    const bar = findTweetActionBar(tweetEl);
    if (!bar) return false;
    return true;
  }

  // Scan and inject into eligible posts (threads, quotes, replies, timelines)
  function scanTweets() {
    if (config.hideTweetButtons) {
      const existing = document.querySelectorAll('.tw-screenshot-btn');
      for (const b of existing) b.remove();
      closeActiveMenu();
      return;
    }

    const tweets = getAllTweetElements();
    for (const tweet of tweets) {
      if (isEligibleForScreenshotButton(tweet)) {
        injectButtonIntoTweet(tweet);
      } else {
        const btn = tweet.querySelector('.tw-screenshot-btn');
        if (btn) btn.remove();
      }
    }
  }

  function refreshButtonsVisibility() {
    const existingButtons = document.querySelectorAll('.tw-screenshot-btn');
    for (const btn of existingButtons) {
      const tweetEl = findClosestTweet(btn);
      if (tweetEl) {
        const correctBar = findTweetActionBar(tweetEl);
        if (!correctBar || !correctBar.contains(btn) || !isEligibleForScreenshotButton(tweetEl)) {
          btn.remove();
          continue;
        }
      } else if (!isEligibleForScreenshotButton(btn.parentElement)) {
        btn.remove();
        continue;
      }
      btn.setAttribute('data-tooltip', t('btnTooltip'));
      btn.setAttribute('aria-label', t('btnTooltip'));
      const badge = btn.querySelector('.tw-quote-badge');
      if (badge) badge.title = t('cropBadgeQuote');
    }
    scanTweets();
  }

  // Track URL changes for SPA navigation
  let lastObservedUrl = window.location.href;
  window.addEventListener('popstate', () => {
    lastObservedUrl = window.location.href;
    closeActiveMenu();
    const existing = document.querySelectorAll('.tw-screenshot-btn');
    for (const b of existing) b.remove();
    scanTweets();
  });

  // Observe Twitter dynamic feed and page changes
  let scanDebounceTimer = null;
  const observer = new MutationObserver((mutations) => {
    if (window.location.href !== lastObservedUrl) {
      lastObservedUrl = window.location.href;
      closeActiveMenu();
      const existing = document.querySelectorAll('.tw-screenshot-btn');
      for (const b of existing) b.remove();
    }

    if (document.body.classList.contains('tw-screenshot-capturing')) {
      return;
    }

    // Avoid feedback loops from our own button injections/removals
    let hasExternalMutation = false;
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      for (let j = 0; j < m.addedNodes.length; j++) {
        const node = m.addedNodes[j];
        if (node.nodeType === 1 && !node.classList?.contains('tw-screenshot-btn') && !node.classList?.contains('tw-screenshot-menu') && !node.classList?.contains('tw-screenshot-toast-container') && !node.classList?.contains('tw-modal-overlay')) {
          hasExternalMutation = true;
          break;
        }
      }
      if (hasExternalMutation) break;
      for (let j = 0; j < m.removedNodes.length; j++) {
        const node = m.removedNodes[j];
        if (node.nodeType === 1 && !node.classList?.contains('tw-screenshot-btn') && !node.classList?.contains('tw-screenshot-menu') && !node.classList?.contains('tw-screenshot-toast-container') && !node.classList?.contains('tw-modal-overlay')) {
          hasExternalMutation = true;
          break;
        }
      }
      if (hasExternalMutation) break;
    }
    if (!hasExternalMutation && mutations.length > 0) {
      return;
    }

    if (scanDebounceTimer) return;
    scanDebounceTimer = setTimeout(() => {
      scanDebounceTimer = null;
      if (!document.body.classList.contains('tw-screenshot-capturing')) {
        scanTweets();
      }
    }, 200);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Initial scan
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scanTweets);
  } else {
    scanTweets();
  }

  console.log('[X/Twitter Screenshoter] Content script active with thread & dropdown support.');
})();
