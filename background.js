// background.js - Service Worker for X/Twitter Post Screenshoter

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object') {
    return false;
  }

  if (message.action === 'ping') {
    sendResponse({ ok: true });
    return false;
  }

  if (message.action === 'captureVisibleTab') {
    handleCaptureVisibleTab(sender, sendResponse);
    return true; // Keep message channel open for async response
  }

  if (message.action === 'downloadImage') {
    handleDownloadImage(message, sendResponse);
    return true;
  }

  if (message.action === 'pingPython') {
    checkPythonServer(message.port || 5678, sendResponse);
    return true;
  }

  if (message.action === 'getZoom') {
    const tabId = sender?.tab?.id || message.tabId;
    if (!tabId) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const id = tabs[0]?.id;
        if (!id) {
          sendResponse({ zoom: 1.0 });
          return;
        }
        chrome.tabs.getZoom(id, (zoom) => {
          if (chrome.runtime.lastError) {
            sendResponse({ zoom: 1.0 });
          } else {
            sendResponse({ zoom: zoom || 1.0 });
          }
        });
      });
      return true;
    }
    chrome.tabs.getZoom(tabId, (zoom) => {
      if (chrome.runtime.lastError) {
        sendResponse({ zoom: 1.0 });
      } else {
        sendResponse({ zoom: zoom || 1.0 });
      }
    });
    return true;
  }

  if (message.action === 'setZoom') {
    const targetZoom = Number(message.zoom);
    if (!Number.isFinite(targetZoom) || targetZoom <= 0) {
      sendResponse({ success: false, error: 'Invalid zoom value' });
      return false;
    }
    const tabId = sender?.tab?.id || message.tabId;
    if (!tabId) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const id = tabs[0]?.id;
        if (!id) {
          sendResponse({ success: false, error: 'No tab id' });
          return;
        }
        chrome.tabs.setZoom(id, targetZoom, () => {
          if (chrome.runtime.lastError) {
            sendResponse({ success: false, error: chrome.runtime.lastError.message });
          } else {
            sendResponse({ success: true });
          }
        });
      });
      return true;
    }
    chrome.tabs.setZoom(tabId, targetZoom, () => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true });
      }
    });
    return true;
  }

  if (message.action === 'stitchPython') {
    forwardToPythonStitcher(message, sendResponse);
    return true;
  }

  if (message.action === 'convertVideo') {
    forwardToPythonConverter(message, sendResponse);
    return true;
  }

  if (message.action === 'getTweetMediaVideo') {
    handleGetTweetMediaVideo(message.tweetId, sendResponse);
    return true;
  }

  if (message.action === 'fetchVideoBlob') {
    handleFetchVideoBlob(message.url, sendResponse);
    return true;
  }
});

async function handleCaptureVisibleTab(sender, sendResponse) {
  try {
    const rawWinId = sender?.tab?.windowId;
    const options = { format: 'png' };

    // Cross-browser: In Firefox, passing null as windowId throws TypeError.
    // Use callback with new Promise for universal Chromium & Gecko support.
    const capturePromise = (typeof rawWinId === 'number' && rawWinId >= 0)
      ? new Promise((resolve, reject) => {
          chrome.tabs.captureVisibleTab(rawWinId, options, (dataUrl) => {
            if (chrome.runtime.lastError) {
              return reject(new Error(chrome.runtime.lastError.message));
            }
            resolve(dataUrl);
          });
        })
      : new Promise((resolve, reject) => {
          chrome.tabs.captureVisibleTab(options, (dataUrl) => {
            if (chrome.runtime.lastError) {
              return reject(new Error(chrome.runtime.lastError.message));
            }
            resolve(dataUrl);
          });
        });

    const dataUrl = await capturePromise;
    sendResponse({ success: true, dataUrl });
  } catch (error) {
    console.error('[Screenshoter] captureVisibleTab error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function handleDownloadImage(message, sendResponse) {
  try {
    let filename = message.filename || 'twitter_media.png';
    const subfolder = (message.subfolder || '').trim().replace(/^[\\\/]+|[\\\/]+$/g, '');
    if (subfolder) {
      filename = `${subfolder}/${filename}`;
    }

    const downloadPromise = new Promise((resolve, reject) => {
      chrome.downloads.download({
        url: message.dataUrl || message.url,
        filename: filename,
        saveAs: !!message.saveAs
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          return reject(new Error(chrome.runtime.lastError.message));
        }
        resolve(downloadId);
      });
    });

    const downloadId = await downloadPromise;
    sendResponse({ success: true, downloadId });
  } catch (error) {
    console.error('[Screenshoter] downloadImage error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function checkPythonServer(port, sendResponse) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  try {
    const response = await fetch(`http://127.0.0.1:${port}/status`, {
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (response.ok) {
      const data = await response.json().catch(() => ({ status: 'ok' }));
      sendResponse({ online: true, data });
    } else {
      sendResponse({ online: false, error: `HTTP ${response.status}` });
    }
  } catch (err) {
    clearTimeout(timeoutId);
    sendResponse({ online: false, error: err.message });
  }
}

// Helper for resilient HTTP fetches with strict timeout in background service worker
async function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

async function forwardToPythonStitcher(message, sendResponse) {
  const port = message.port || 5678;
  try {
    const response = await fetchWithTimeout(`http://127.0.0.1:${port}/stitch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slices: message.slices,
        dpr: message.dpr,
        tweetInfo: message.tweetInfo,
        method: message.method || 'pillow'
      })
    }, 10000);

    if (!response.ok) {
      throw new Error(`Python server error: HTTP ${response.status}`);
    }

    const data = await response.json();
    sendResponse({ success: true, dataUrl: data.dataUrl, filepath: data.filepath });
  } catch (err) {
    console.error('[Screenshoter] Python stitcher error:', err);
    sendResponse({ success: false, error: err.message });
  }
}

async function handleGetTweetMediaVideo(tweetId, sendResponse) {
  if (!tweetId) {
    sendResponse({ success: false, error: 'No tweetId provided' });
    return;
  }

  // 1. Try Twitter syndication API with computed token (strict 1.8s timeout)
  try {
    const token = ((Number(tweetId) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
    const res = await fetchWithTimeout(`https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&token=${token}`, {}, 1800);
    if (res.ok) {
      const data = await res.json();
      const mediaDetails = data.mediaDetails || [];
      for (const m of mediaDetails) {
        const vi = m.video_info;
        if (vi && vi.variants) {
          const mp4s = vi.variants
            .filter(v => v.content_type === 'video/mp4')
            .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
          if (mp4s.length > 0) {
            sendResponse({
              success: true,
              videoUrl: mp4s[0].url,
              isGif: m.type === 'animated_gif',
              aspectRatio: vi.aspect_ratio
            });
            return;
          }
        }
      }
    }
  } catch (e) {
    console.warn('[Screenshoter] Syndication API note:', e);
  }

  // 1b. Try Twitter syndication API without token as fallback (strict 1.5s timeout)
  try {
    const res = await fetchWithTimeout(`https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}`, {}, 1500);
    if (res.ok) {
      const data = await res.json();
      const mediaDetails = data.mediaDetails || [];
      for (const m of mediaDetails) {
        const vi = m.video_info;
        if (vi && vi.variants) {
          const mp4s = vi.variants
            .filter(v => v.content_type === 'video/mp4')
            .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
          if (mp4s.length > 0) {
            sendResponse({
              success: true,
              videoUrl: mp4s[0].url,
              isGif: m.type === 'animated_gif',
              aspectRatio: vi.aspect_ratio
            });
            return;
          }
        }
      }
    }
  } catch (e) {
    console.warn('[Screenshoter] Syndication API (no token) note:', e);
  }

  // 2. Fallback to fxtwitter API (strict 1.8s timeout)
  try {
    const res = await fetchWithTimeout(`https://api.fxtwitter.com/status/${tweetId}`, {}, 1800);
    if (res.ok) {
      const data = await res.json();
      const media = data?.tweet?.media;
      if (media?.videos && media.videos.length > 0) {
        const mp4 = media.videos[0].url;
        if (mp4) {
          sendResponse({
            success: true,
            videoUrl: mp4,
            isGif: media.videos[0].type === 'gif'
          });
          return;
        }
      }
    }
  } catch (e) {
    console.warn('[Screenshoter] FxTwitter API note:', e);
  }

  sendResponse({ success: false, error: 'Could not resolve media video URL' });
}

async function handleFetchVideoBlob(url, sendResponse) {
  try {
    const res = await fetchWithTimeout(url, {}, 3500);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentLength = parseInt(res.headers.get('content-length') || '0', 10);
    if (contentLength > 20 * 1024 * 1024) {
      sendResponse({ success: false, error: 'Video too large for inline dataUrl' });
      return;
    }
    const blob = await res.blob();
    if (blob.size > 20 * 1024 * 1024) {
      sendResponse({ success: false, error: 'Video size exceeds IPC limit' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      sendResponse({
        success: true,
        dataUrl: reader.result,
        size: blob.size,
        mimeType: blob.type || 'video/mp4'
      });
    };
    reader.onerror = () => sendResponse({ success: false, error: 'FileReader failed' });
    reader.readAsDataURL(blob);
  } catch (err) {
    console.warn('[Screenshoter] fetchVideoBlob error:', err);
    sendResponse({ success: false, error: err.message });
  }
}

async function forwardToPythonConverter(message, sendResponse) {
  const port = message.port || 5678;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout for video conversion

  try {
    const response = await fetch(`http://127.0.0.1:${port}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoData: message.videoData,
        filename: message.filename,
        outputFolder: message.outputFolder || ''
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (response.ok) {
      const data = await response.json();
      sendResponse({ success: true, ...data });
    } else {
      const errData = await response.json().catch(() => ({}));
      sendResponse({ success: false, error: errData.error || `HTTP ${response.status}` });
    }
  } catch (err) {
    clearTimeout(timeoutId);
    sendResponse({ success: false, error: err.message });
  }
}
