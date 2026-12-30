// ==UserScript==
// @name         JMComic 收藏夹管理器
// @namespace    https://example.com/
// @version      0.7.7
// @updateURL    https://raw.githubusercontent.com/ForgottenZ/many-tampermonkey/jmcomic-release/JMComic.user.js
// @downloadURL  https://raw.githubusercontent.com/ForgottenZ/many-tampermonkey/jmcomic-release/JMComic.user.js
// @description  收藏夹采集、联动筛选、筛选导出、WebDAV 同步、一键收藏与签到提醒
// @icon         data:image/x-icon;base64,AAABAAEAEBAAAAAAIABoBAAAFgAAACgAAAAQAAAAIAAAAAEAIAAAAAAAQAQAAAAAAAAAAAAAAAAAAAAAAAD///8B////Af///wEbd+0NGnftaRt37a8bd+3XG3ft6Rt37d0bdu27G3fteRt37R3///8B////Af///wH///8B////Af///wEbd+0XGnftzxt37f8bd+3/G3ft/xt37f8bd+3/G3ft/xt37f8bd+31G3ftixt37Q3///8B////Af///wH///8BG3ftlxt37NMbd+37G3ft/xt37f8bd+3/G3ft/xt37f8bd+3/G3ft/xt37f8bd+3FG3ftEf///wH///8BG3ftBxt37Kcbd+0DG3ft0Rt37f8bd+3/G3ft/xt37f8bd+3/G3ft/xt37f8bd+3/G3ft/xt37Yv///8BG3ftNRt37bcbd+3jG3ftlRp27a0bd+z/G3ft/xt37f8bd+3/G3ft/xt37f8bd+3/G3ft+xt37Z8aduyhG3ftOxp37d0bd+31G3ftyxt37f0bd+yZG3ft+xt37f8bd+3/G3ft/yp74/89b6//PXCw/yl85f8bd+3/G3ft/xt37bEbduxJ////ARt37QUbdu17GnbsgRt37f0bd+3/G3ft/y973f8/Rk7/QEA//0dHR/9DS1T/LHvg/xt37f8bd+zZ////Ade/9gMbduwRG3fs5Rt37MUbd+3/G3ft/xt37f8/ZZX/RUVE/9fX1//W1tb/QkJB/0Bqn/8bd+3/G3ft3////wH///8BG3ftFRp27PUbd+3/G3ft/xt37f8bd+3/O16J/5SUk//19fX/+/v7/46Ojv9AZZX/G3ft/xt37cP///8B////ARt37AUadu3hG3ft/xt37f8bd+3/G3ft/zl4yv89PT7/SkpJ/1NTUv9CREX/NnnO/xt37f8bd+yH////Af///wH///8BGnfsjRt37P8bd+3/G3ft/xt37f8bd+z/OnbC/0Nad/9DW3j/OnjH/xt37f8bd+35G3ftKf///wH///8B////ARp27BEbd+3RG3ft/xt37f8bd+3/G3ft/xt37f8bd+3/G3ft/xt37f8bd+3/G3ftf////wH///8B////Af///wH///8BG3ftERt27Z0bd+33G3ft/xt37f8bd+3/G3ft/xt37f8bd+zxG3ftdRt27AP///8B////Af///wH///8B////Af///wH///8BG3fsTRt37Zcad+3BG3ft2xt37a0bd+11G3ftHf///wH///8B////Af///wH///8B////Af///wH///8BG3ftBRt27Okcd+37G3bsuxt37bMbd+2DG3ftEf///wH///8B////Af///wH///8B////Af///wH///8B////Af///wEbd+0/GnftXxt37A8ad+xVG3ft7xp27EX///8B////Af///wH///8BAAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//w==
// @match        *://*/*
// @run-at       document-start
// @grant        GM_setValue
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_download
// @grant        GM_openInTab
// @grant        GM_getTab
// @grant        GM_getTabs
// @grant        GM_saveTab
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @connect      *
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEYS = {
    approvedDomains: 'approvedDomains',
    folders: 'folders',
    metadataRun: 'metadataRun',
    folderRevision: 'folderRevision',
    activeFolderId: 'activeFolderId',
    captureState: 'captureState',
    settings: 'settings',
    dailySignRecord: 'dailySignRecord',
    dailySignWorkerTask: 'dailySignWorkerTask',
    dailySignWorkerCloseRequest: 'dailySignWorkerCloseRequest',
    dailySignProgress: 'dailySignProgress',
    dailySignDebugLog: 'dailySignDebugLog',
    dailySignInvisibleEnabled: 'dailySignInvisibleEnabled',
    monthEndSignReminderAcknowledgedMonth: 'monthEndSignReminderAcknowledgedMonth',
    uiMemory: 'uiMemory',
    davConnection: 'davConnection',
    davAuto: 'davAuto',
    davStatus: 'davStatus',
    davHistory: 'davHistory',
    davChange: 'davChange',
    davLock: 'davLock',
  };

  const DEFAULT_SETTINGS = {
    headerTitle: '收藏夹可视化管理器',
    favoriteIntervalMs: 3000,
    favoriteFid: '0',
    thumbWidth: 170,
    pageCutoff: 100,
    thumbHeight: 227,
    autoSyncFavoriteAdd: true,
    autoSyncFavoriteDelete: true,
    takeoverNativeFavorite: false,
    rememberUiState: true,
    rememberLibrary: true,
    minimizeOnAlbum: true,
    phoneLauncher: true,
    desktopLauncher: false,
    metadataInterval: 1500, listInterval: 1500, requestTimeout: 15, failureLimit: 3,
    saveBatch: 25, wheelDelay: 170, wheelPaging: true,
    dailySignAddress: '',
    dailySignUsername: '',
    dailySignPassword: '',
    dailySignDailyId: '',
    dailySignOldStep: '',
    autoDailySignEnabled: true,
    dailySignMode: 'tab',
    dailySignTabActive: false,
    dailySignProgressDisplay: 'both',
    dailySignWaitOfCloudflareSec: 10,
    dailySignDebug: false,
    dailySignDebugLogLimit: 7,
    dailySignCamouflageMode: 'off',
    dailySignCamouflageTitle: '',
    dailySignCamouflageIcon: '',
  };

  const state = {
    uiPage: 1,
    uiPerPage: 20,
    searchQuery: '',
    sortField: 'addedAt',
    sortAsc: true,
    sortStages: null,
    favoriteTimer: null,
    isFullscreen: false,
  };

  const DEFAULT_UI_MEMORY = {
    windowVisible: true,
    sortField: 'addedAt',
    sortAsc: true,
  };

  const sortFields = {
    addedAt:'添加时间', id:'作品 ID', pages:'页数', likes:'喜欢数', published:'上架日期', updated:'更新日期',
  };
  const sortBounds = { pages:'页数', likes:'喜欢数' };

  const ENCRYPTED_EXPORT_MARKER = 'VGhpcyBqYXZhc2NyaXB0IGlzIG1hZGUgYnkgTHVvYm8gd2l0aCBBSS4gVGtzIGZvciB1c2luZyBteSB3b3JrIQ==';

  const domain = window.location.origin;
  const DAILY_SIGN_WORKER_FLAG = 'jm_daily_sign_worker';
  const DAILY_SIGN_WORKER_TOKEN = 'jm_daily_sign_token';
  const DAILY_SIGN_CAMOUFLAGE_ICON_ATTR = 'data-jm-daily-sign-camouflage-icon';
  const DAILY_SIGN_RETRY_DELAY_MS = 2500;
  const DAILY_SIGN_WORKER_TASK_STALE_MS = 30 * 60 * 1000;
  const DAILY_SIGN_WORKER_OPEN_GRACE_MS = 15000;
  const DAILY_SIGN_DEBUG_LOG_LIMIT_MAX = 365;
  // Sign worker state is independent of collection jobs.

  const dailySignCamouflageState = {
    captured: false,
    applied: false,
    originalTitle: '',
    originalIcons: [],
  };

  const invisibleState = {
    enabled: false,
    observer: null,
  };

  const favoriteTakeoverState = {
    mounted: false,
    host: null,
    originalRow: null,
  };

  function getApprovedDomains() {
    return GM_getValue(STORAGE_KEYS.approvedDomains, []);
  }

  function setApprovedDomains(domains) {
    GM_setValue(STORAGE_KEYS.approvedDomains, domains);
  }

  function isDomainApproved() {
    return getApprovedDomains().includes(domain);
  }

  function addApprovedDomainByInput(rawInput) {
    if (/^[a-z][\w+.-]*:\/\//i.test(rawInput) && !/^https?:\/\//i.test(rawInput)) return {ok:false, reason:'invalid'};
    const origin = normalizeSignOrigin(rawInput);
    if (!origin || origin === 'null' || rawInput.includes('@') || /\s/.test(rawInput.trim())) {
      return { ok: false, reason: 'invalid' };
    }
    const domains = getApprovedDomains();
    if (domains.includes(origin)) {
      return { ok: false, reason: 'exists', origin };
    }
    setApprovedDomains([...domains, origin]);
    return { ok: true, origin };
  }

  function removeApprovedDomain(targetOrigin) {
    const next = getApprovedDomains().filter((item) => item !== targetOrigin);
    setApprovedDomains(next);
    const key = STORAGE_KEYS.captureState + ':' + targetOrigin;
    const list = GM_getValue(key, null);
    if (list?.running) GM_setValue(key, { ...list, running:false, paused:true, reason:'已撤销信任' });
    const run = readMetadataRun();
    if (run?.origin === targetOrigin && run.status === 'running') {
      writeMetadataRun({ ...run, status:'paused', owner:'', reason:'已撤销信任' });
    }
    if (targetOrigin === domain) {
      captureJob?.abort();
      metadataJob?.abort();
      stopFavoriteQueue();
    }
  }

  function getSettings() {
    const settings = { ...DEFAULT_SETTINGS, ...GM_getValue(STORAGE_KEYS.settings, {}) };
    for (const key in tuning) settings[key] = tuned(key, settings[key]);
    return settings;
  }

  function setSettings(partial) {
    const current = getSettings();
    GM_setValue(STORAGE_KEYS.settings, { ...current, ...partial });
  }

  function getUiMemory() {
    const raw = GM_getValue(STORAGE_KEYS.uiMemory, null);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_UI_MEMORY };
    }
    return { ...DEFAULT_UI_MEMORY, ...raw };
  }

  function setUiMemory(partial) {
    const current = getUiMemory();
    GM_setValue(STORAGE_KEYS.uiMemory, { ...current, ...partial });
  }

  function clearUiMemory() {
    GM_setValue(STORAGE_KEYS.uiMemory, null);
  }

  function isUiMemoryEnabled() {
    return Boolean(getSettings().rememberUiState);
  }

  function persistUiMemory(partial) {
    if (!isUiMemoryEnabled()) {
      return;
    }
    setUiMemory(partial);
  }

  function applyUiMemoryToState() {
    if (!isUiMemoryEnabled()) {
      return;
    }
    const memory = getUiMemory();
    const v = memory.view;
    if (getSettings().rememberLibrary && v) {
      library.anyTags = v.anyTags === true;
      library.anyExcludedTags = v.anyExcludedTags !== false;
    }
    if (getSettings().rememberLibrary && v && v.folderId === getActiveFolderId()) {
      for (const key of ['scope','group','open','selected','min','max','find','likeMin','likeMax']) {
        if (v[key] != null) library[key] = v[key];
      }
      if (library.group === 'uploader') { library.group = 'likeBand'; library.find = ''; }
      library.selected = library.selected.filter(f=>f.key !== 'uploader');
      library.exclude = v.exclude === true;
      library.cutoff = v.cutoff ?? 100;
      state.searchQuery = v.query || '';
      state.uiPage = v.page || 1;
      state.uiPerPage = v.capacity || 20;
    }
    if (Object.keys(sortFields).includes(memory.sortField)) {
      state.sortField = memory.sortField;
    }
    if (typeof memory.sortAsc === 'boolean') {
      state.sortAsc = memory.sortAsc;
    }
    state.sortStages = null;
    if (memory.sortStages) {
      try {
        setSortStages(validateStages(memory.sortStages));
      } catch {
        // Invalid or newer settings must never silently discard part of the library.
        state.sortStages = null;
      }
    }
  }

  function shouldShowMainWindowOnInit() {
    if (!isUiMemoryEnabled()) {
      return true;
    }
    return getUiMemory().windowVisible !== false;
  }

  function getMainContainer() {
    return document.querySelector('.jm-container[data-jm-main-window="1"]');
  }

  function isMainWindowVisible() {
    const container = getMainContainer();
    return Boolean(container && !container.classList.contains('jm-parked'));
  }

  function setMainWindowVisible(visible) {
    const container = getMainContainer();
    if (visible) {
      if (isFavoriteTakeoverActive() && isTakeoverNativeFavoriteEnabled()) {
        notify('已启用“接管原有的收藏功能”，请在页面内面板操作。');
        return;
      }
      if (!container) mountUI(false);
      else {
        container.classList.remove('jm-parked');
        setMinimized(container, false);
        refreshGrid();
      }
      persistUiMemory({ windowVisible: true, minimized: false });
      syncLauncher();
      return;
    }
    if (container) {
      if (launcherEnabled()) container.classList.add('jm-parked');
      else {
        container.releaseLayout?.();
        container.remove();
      }
    }
    persistUiMemory({ windowVisible: false });
    syncLauncher();
  }

  function getFolders() {
    const folders = GM_getValue(STORAGE_KEYS.folders, []);
    // The durable tail is visible to searches, exports and edits before the next bulk write.
    const run = readMetadataRun();
    if (!run?.pending?.length) return folders;
    return folders.map(folder => {
      if (folder.id !== run.folderId) return folder;
      const items = run.pending.filter(info => {
        const old = folder.items[info.id];
        return old && old.addedAt === info.addedAt && !hasDetail(old);
      });
      return items.length ? addItemsToFolder(folder, items) : folder;
    });
  }

  function setFolders(folders, fromDav = false) {
    GM_setValue(STORAGE_KEYS.folders, folders);
    const rev = generateId('rev');
    GM_setValue(STORAGE_KEYS.folderRevision, rev);
    if (!fromDav && GM_getValue(STORAGE_KEYS.davAuto, null)?.change) {
      GM_setValue(STORAGE_KEYS.davChange, { rev, at:Date.now() });
      scheduleDav();
    }
  }

  function getActiveFolderId() {
    return GM_getValue(STORAGE_KEYS.activeFolderId, null);
  }

  function setActiveFolderId(id) {
    GM_setValue(STORAGE_KEYS.activeFolderId, id);
  }

  function getActiveFolder() {
    const folders = getFolders();
    const activeId = getActiveFolderId();
    return folders.find((folder) => folder.id === activeId) || null;
  }

  function updateFolder(updatedFolder) {
    const folders = getFolders();
    const next = folders.map((folder) => (folder.id === updatedFolder.id ? updatedFolder : folder));
    setFolders(next);
  }

  function notify(message, options = {}) {
    const { position = 'bottom-right', duration = 2600 } = options;
    const toast = document.createElement('div');
    toast.className = 'jm-notify-toast';
    if (position === 'top-right') {
      toast.classList.add('top-right');
    }
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  const signProgressView = { element: null, timer: null, current: null };

  function getSignProgressDisplay(settings) {
    const value = settings.dailySignProgressDisplay;
    return ['both', 'parent', 'worker', 'off'].includes(value) ? value : DEFAULT_SETTINGS.dailySignProgressDisplay;
  }

  function renderSignProgress(progress) {
    const view = signProgressView;
    clearTimeout(view.timer);
    view.current = progress;
    const display = progress && !pageHidden ? getSignProgressDisplay(getSettings()) : 'off';
    const visible = display === 'both' || display === (dailySignWorkerToken ? 'worker' : 'parent');
    if (!visible) {
      view.element?.remove();
      view.element = null;
      if (progress?.outcome) view.current = null;
      return;
    }
    if (!view.element) {
      const element = document.createElement('div');
      element.className = 'jm-sign-progress';
      element.setAttribute('role', 'status');
      element.setAttribute('aria-atomic', 'true');
      document.body.appendChild(element);
      view.element = element;
    }
    const { mode, message, outcome, until = 0 } = progress;
    view.element.dataset.outcome = outcome || 'running';
    const update = () => {
      const remaining = Math.ceil((until - Date.now()) / 1000);
      const countdown = remaining > 0 ? `（${remaining} 秒）` : '';
      view.element.textContent = `${mode} · ${message}${countdown}`;
      if (remaining > 0) view.timer = setTimeout(update, 1000);
    };
    update();
    if (outcome) view.timer = setTimeout(() => renderSignProgress(null), outcome === 'success' ? 4500 : 8000);
  }

  // 只同步展示所需的信息，不将账号、请求内容或响应正文带入页面。
  function reportWorkerProgress(task, message, outcome = '', until = 0) {
    const mode = task.tabActive ? '前台签到' : '后台签到';
    const progress = { token: task.token, mode, message, outcome, until };
    GM_setValue(STORAGE_KEYS.dailySignProgress, progress);
    renderSignProgress(progress);
  }

  function reportDirectProgress(message, outcome = '') {
    renderSignProgress({ mode: '直连签到', message, outcome });
  }

  function getDailySignRecord() {
    return GM_getValue(STORAGE_KEYS.dailySignRecord, {
      lastAttemptDate: '',
      lastSuccessDate: '',
      lastStatus: 'idle',
    });
  }

  function setDailySignRecord(partial) {
    const current = getDailySignRecord();
    GM_setValue(STORAGE_KEYS.dailySignRecord, {
      ...current,
      ...partial,
      updatedAt: Date.now(),
    });
  }

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getMonthKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function isLastDayOfMonth(date = new Date()) {
    const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    return tomorrow.getMonth() !== date.getMonth();
  }

  function hasAcknowledgedMonthEndSignReminder(date = new Date()) {
    return (
      GM_getValue(STORAGE_KEYS.monthEndSignReminderAcknowledgedMonth, '') ===
      getMonthKey(date)
    );
  }

  function acknowledgeMonthEndSignReminder(date = new Date()) {
    GM_setValue(STORAGE_KEYS.monthEndSignReminderAcknowledgedMonth, getMonthKey(date));
  }

  function shouldShowMonthEndSignReminder(date = new Date()) {
    return isLastDayOfMonth(date) && !hasAcknowledgedMonthEndSignReminder(date);
  }

  function showMonthEndSignReminderIfNeeded(settings = getSettings(), date = new Date()) {
    if (
      window.top !== window.self ||
      !shouldShowMonthEndSignReminder(date) ||
      document.querySelector('.jm-month-end-sign-reminder')
    ) {
      return false;
    }

    const monthKey = getMonthKey(date);
    const signOrigin = normalizeSignOrigin(settings.dailySignAddress);
    const overlay = document.createElement('div');
    overlay.className = 'jm-month-end-sign-reminder';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'jm-month-end-sign-reminder-title');

    const dialog = document.createElement('div');
    dialog.className = 'jm-month-end-sign-reminder-dialog';

    const title = document.createElement('h2');
    title.id = 'jm-month-end-sign-reminder-title';
    title.textContent = '本月最后一天提醒';

    const message = document.createElement('p');
    message.textContent = signOrigin
      ? '今天是本月最后一天，请前往签到页面确认本月签到情况。'
      : '今天是本月最后一天，请查看签到页面。当前尚未设置签到地址，可在脚本设置中补充。';

    const hint = document.createElement('p');
    hint.className = 'jm-month-end-sign-reminder-hint';
    hint.textContent = '在你点击“我已查看”前，每次打开页面都会再次提醒。';

    const actions = document.createElement('div');
    actions.className = 'jm-month-end-sign-reminder-actions';

    if (signOrigin) {
      const visitButton = document.createElement('button');
      visitButton.type = 'button';
      visitButton.className = 'jm-month-end-sign-reminder-visit';
      visitButton.textContent = '前往签到页面';
      visitButton.addEventListener('click', () => {
        GM_openInTab(signOrigin, {
          active: true,
          insert: true,
          setParent: true,
        });
      });
      actions.appendChild(visitButton);
    }

    const acknowledgedButton = document.createElement('button');
    acknowledgedButton.type = 'button';
    acknowledgedButton.className = 'jm-month-end-sign-reminder-acknowledge';
    acknowledgedButton.textContent = '我已查看';
    acknowledgedButton.addEventListener('click', () => {
      acknowledgeMonthEndSignReminder(date);
      overlay.remove();
      notify(`${monthKey} 月末签到提醒已确认。`);
    });
    actions.appendChild(acknowledgedButton);

    dialog.append(title, message, hint, actions);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    const initialFocusTarget = actions.querySelector('button');
    if (initialFocusTarget) {
      initialFocusTarget.focus();
    }
    return true;
  }

  function clearTodayDailySignRecordForDebug() {
    const today = getTodayKey();
    const record = getDailySignRecord();
    const needClear = record.lastAttemptDate === today || record.lastSuccessDate === today;
    if (!needClear) {
      return {
        changed: false,
        today,
      };
    }

    setDailySignRecord({
      lastAttemptDate: '',
      lastSuccessDate: record.lastSuccessDate === today ? '' : record.lastSuccessDate || '',
      lastStatus: 'debug_cleared_today',
    });
    return {
      changed: true,
      today,
    };
  }

  function getStoredInvisibleEnabled() {
    return Boolean(GM_getValue(STORAGE_KEYS.dailySignInvisibleEnabled, false));
  }

  function setStoredInvisibleEnabled(enabled) {
    GM_setValue(STORAGE_KEYS.dailySignInvisibleEnabled, Boolean(enabled));
  }

  function invisibleAllowed() {
    return isDomainApproved() || isDailySignAddressPage(getSettings());
  }

  const invisibleMedia = 'img, picture, svg image, audio, video, source, track';
  function removeInvisibleMedia(root) {
    if (!root.isConnected || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    const nodes = [...root.querySelectorAll(invisibleMedia)];
    if (root.matches?.(invisibleMedia)) nodes.push(root);
    for (const node of nodes) {
      if (node instanceof HTMLMediaElement) {
        node.pause();
        node.removeAttribute('src');
        node.srcObject = null;
        node.querySelectorAll('source, track').forEach(child => child.remove());
        node.load();
      }
      node.remove();
    }
  }

  function setInvisibleEnabled(enabled, { persist = true } = {}) {
    if (persist) setStoredInvisibleEnabled(enabled);
    invisibleState.enabled = Boolean(enabled && invisibleAllowed());
    if (invisibleState.enabled) {
      const install = () => {
        if (!invisibleState.enabled) return;
        if (document.documentElement && !invisibleState.style?.isConnected) {
          const style = document.createElement('style');
          style.textContent = `
            html img, html picture, html svg image, html audio, html video, html input[type="image"], html canvas {
              visibility: hidden !important; opacity: 0 !important;
            }
            html, html *, html *::before, html *::after {
              background-image: none !important; border-image-source: none !important;
              list-style-image: none !important;
            }
          `;
          (document.head || document.documentElement).appendChild(style);
          invisibleState.style = style;
        }
        if (document.head && !invisibleState.policy) {
          // Browser policy lasts for the document lifetime, even after removing this node.
          const policy = document.createElement('meta');
          policy.httpEquiv = 'Content-Security-Policy';
          policy.content = "img-src data: blob:; media-src 'none'";
          document.head.prepend(policy);
          invisibleState.policy = policy;
        }
      };
      if (!invisibleState.observer) {
        invisibleState.observer = new MutationObserver(records => {
          if (!invisibleState.enabled) return;
          if (!invisibleState.policy || !invisibleState.style?.isConnected) install();
          for (const record of records) record.addedNodes.forEach(removeInvisibleMedia);
        });
        invisibleState.observer.observe(document, { childList: true, subtree: true });
      }
      install();
      removeInvisibleMedia(document);
    } else {
      invisibleState.observer?.disconnect();
      invisibleState.observer = null;
      invisibleState.style?.remove();
      invisibleState.style = null;
    }
    document.querySelectorAll?.('[data-jm-invisible]').forEach(button => {
      button.textContent = invisibleState.enabled ? '停用媒体拦截' : '启用媒体拦截';
    });
  }

  function toggleInvisible() {
    if (!invisibleAllowed()) return;
    setInvisibleEnabled(!invisibleState.enabled);
    if (!invisibleState.enabled && invisibleState.policy) {
      if (window.confirm('已停用媒体拦截。恢复已移除的图片和音视频、解除请求限制需要刷新。未保存的输入可能丢失。现在刷新本页吗？')) {
        window.location.reload();
      }
    } else if (invisibleState.enabled) {
      notify('正在持续移除图片和音视频，并限制新的媒体请求。');
    }
  }

  function applyStoredInvisibleIfNeeded() {
    if (!getStoredInvisibleEnabled()) {
      return;
    }
    setInvisibleEnabled(true, { persist: false });
  }

  function normalizeSignOrigin(rawAddress) {
    const raw = String(rawAddress || '').trim();
    if (!raw) {
      return '';
    }
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const parsed = new URL(withProtocol);
      return parsed.origin;
    } catch (error) {
      return '';
    }
  }

  let dailySignWorkerToken = '';
  const workerPage = new URL(window.location.href);
  const urlWorkerToken = workerPage.searchParams.get(DAILY_SIGN_WORKER_TOKEN) ||
    new URLSearchParams(workerPage.hash.slice(1)).get(DAILY_SIGN_WORKER_TOKEN);

  // 在页面脚本可能再次跳转之前绑定标签页。只保存任务标识，不保存账号信息。
  async function identifyDailySignWorker() {
    if (window.top !== window.self) return '';
    const task = getDailySignWorkerTask();
    if (!task?.token || !isDailySignWorkerTaskActive(task)) return '';

    const matched = urlWorkerToken === task.token;
    try {
      if (matched) {
        GM_saveTab({ dailySignWorkerToken: task.token });
        return task.token;
      }
      // 仅凭落地路径或最近有签到任务无法区分工作页和用户正常打开的同站页面。
      const tab = await new Promise(resolve => GM_getTab(resolve));
      return tab?.dailySignWorkerToken === task.token ? task.token : '';
    } catch (error) {
      // 未提供标签页存储 API 时仍支持 URL 中的有效标识。
      return matched ? task.token : '';
    }
  }

  function getDailySignCamouflageMode(settings) {
    const mode = String(settings.dailySignCamouflageMode || '').toLowerCase();
    if (mode === 'sign' || mode === 'always') {
      return mode;
    }
    return 'off';
  }

  function isDailySignAddressPage(settings, url = window.location.href) {
    const signOrigin = normalizeSignOrigin(settings?.dailySignAddress);
    if (!signOrigin) {
      return false;
    }
    try {
      const pageUrl = new URL(url, window.location.href);
      return pageUrl.origin === signOrigin;
    } catch (error) {
      return false;
    }
  }

  function shouldApplyDailySignCamouflage(settings) {
    if (!isDailySignAddressPage(settings)) {
      return false;
    }

    const mode = getDailySignCamouflageMode(settings);
    if (mode === 'always') {
      return true;
    }
    if (mode === 'sign') {
      return Boolean(dailySignWorkerToken);
    }
    return false;
  }

  function captureOriginalPageLookForCamouflage() {
    if (dailySignCamouflageState.captured) {
      return;
    }
    dailySignCamouflageState.captured = true;
    dailySignCamouflageState.originalTitle = document.title || '';
    dailySignCamouflageState.originalIcons = Array.from(
      document.querySelectorAll('link[rel*="icon"]')
    ).map((link) => link.cloneNode(true));
  }

  function restoreOriginalPageLookFromCamouflage() {
    if (!dailySignCamouflageState.captured || !dailySignCamouflageState.applied) {
      return;
    }

    document.title = dailySignCamouflageState.originalTitle || document.title;
    const head = document.head || document.documentElement;
    if (head) {
      head.querySelectorAll('link[rel*="icon"]').forEach((link) => link.remove());
      dailySignCamouflageState.originalIcons.forEach((link) => {
        head.appendChild(link.cloneNode(true));
      });
    }
    dailySignCamouflageState.applied = false;
  }

  function replacePageIcon(iconUrl) {
    const head = document.head || document.documentElement;
    if (!head) {
      return;
    }
    head.querySelectorAll('link[rel*="icon"]').forEach((link) => link.remove());
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.type = 'image/x-icon';
    icon.href = iconUrl;
    icon.setAttribute(DAILY_SIGN_CAMOUFLAGE_ICON_ATTR, '1');
    head.appendChild(icon);
  }

  function applyDailySignCamouflageIfNeeded(settings = getSettings()) {
    if (!shouldApplyDailySignCamouflage(settings)) {
      restoreOriginalPageLookFromCamouflage();
      return;
    }

    if (dailySignCamouflageState.applied) {
      restoreOriginalPageLookFromCamouflage();
    }
    captureOriginalPageLookForCamouflage();

    const camouflageTitle = String(settings.dailySignCamouflageTitle || '').trim();
    if (camouflageTitle) {
      document.title = camouflageTitle;
    }

    const camouflageIcon = String(settings.dailySignCamouflageIcon || '').trim();
    if (camouflageIcon) {
      replacePageIcon(camouflageIcon);
    }

    dailySignCamouflageState.applied = true;
  }

  function requestDailySignWorkerTabClose(task, { reason = 'completed', debugEnabled = false, debugSessionId = null } = {}) {
    const token = String(task?.token || '');
    if (!token) {
      return;
    }
    const requestedAt = Date.now();
    setDailySignWorkerCloseRequest({
      token,
      reason,
      requestedAt,
      debugSessionId,
    });
    touchDailySignWorkerTask(task, {
      status: 'close_requested',
      closeReason: reason,
      closeRequestedAt: requestedAt,
    });
    logDailySignDebug(
      debugEnabled,
      '签到工作页已发出关闭请求',
      {
        token,
        reason,
        requestedAt,
      },
      debugSessionId
    );
  }

  function attemptCloseCurrentDailySignWorkerTab() {
    const attempts = [];
    try {
      window.close();
      attempts.push('window.close');
    } catch (error) {
      attempts.push(`window.close_error:${error?.message || error}`);
    }

    try {
      if (typeof unsafeWindow !== 'undefined' && unsafeWindow && unsafeWindow !== window) {
        unsafeWindow.close();
        attempts.push('unsafeWindow.close');
      }
    } catch (error) {
      attempts.push(`unsafeWindow.close_error:${error?.message || error}`);
    }

    try {
      const selfWindow = window.open('', '_self');
      if (selfWindow && typeof selfWindow.close === 'function') {
        selfWindow.close();
        attempts.push('selfWindow.close');
      }
    } catch (error) {
      attempts.push(`selfWindow.close_error:${error?.message || error}`);
    }
    return attempts;
  }

  function scheduleDailySignWorkerTabClose({
    delayMs = 0,
    intervalMs = 1000,
    maxAttempts = 12,
    debugEnabled = false,
    debugSessionId = null,
    reason = 'completed',
  } = {}) {
    const startCloseLoop = () => {
      if (!dailySignWorkerToken) {
        return;
      }

      let attempts = 0;
      const closeStrategies = attemptCloseCurrentDailySignWorkerTab();
      const timer = setInterval(() => {
        if (!dailySignWorkerToken) {
          clearInterval(timer);
          return;
        }
        attempts += 1;
        attemptCloseCurrentDailySignWorkerTab();
        if (attempts >= maxAttempts) {
          clearInterval(timer);
        }
      }, Math.max(300, Number(intervalMs) || 1000));

      logDailySignDebug(
        debugEnabled,
        '签到工作页触发自动关闭重试',
        {
          reason,
          delayMs,
          intervalMs,
          maxAttempts,
          page: window.location.href,
          closeStrategies,
        },
        debugSessionId
      );
    };

    if (delayMs > 0) {
      setTimeout(startCloseLoop, delayMs);
      return;
    }
    startCloseLoop();
  }

  function buildDailySignPayload(config) {
    return `daily_id=${encodeURIComponent(config.dailySignDailyId)}&oldStep=${encodeURIComponent(
      config.dailySignOldStep
    )}`;
  }

  function buildDailyLoginPayload(config) {
    return `username=${encodeURIComponent(config.dailySignUsername)}&password=${encodeURIComponent(
      config.dailySignPassword
    )}&id_remember=on&submit_login=1`;
  }

  function setDailySignWorkerTask(task) {
    GM_setValue(STORAGE_KEYS.dailySignWorkerTask, task);
  }

  function getDailySignWorkerTask() {
    const task = GM_getValue(STORAGE_KEYS.dailySignWorkerTask, null);
    if (!task || typeof task !== 'object') {
      return null;
    }
    return task;
  }

  function clearDailySignWorkerTask() {
    GM_setValue(STORAGE_KEYS.dailySignWorkerTask, null);
  }

  function isDailySignWorkerTaskActive(task) {
    if (!task || typeof task !== 'object') {
      return false;
    }
    const status = String(task.status || '').toLowerCase();
    if (status === 'close_requested' || status === 'closed' || status === 'finished') {
      return false;
    }
    const touchedAt = Number(task.heartbeatAt || task.createdAt || 0);
    return touchedAt > 0 && Date.now() - touchedAt < DAILY_SIGN_WORKER_TASK_STALE_MS;
  }

  function getActiveDailySignWorkerTask() {
    const task = getDailySignWorkerTask();
    if (!task) {
      return null;
    }
    if (isDailySignWorkerTaskActive(task)) {
      return task;
    }
    clearDailySignWorkerTask();
    return null;
  }

  let openedSignTab = null;

  // 持久化任务会在浏览器重启后保留。用油猴按标签页保存的标识核实工作页是否还在。
  async function checkDailySignTab(task) {
    const handle = openedSignTab?.token === task.token ? openedSignTab.handle : null;
    if (handle?.closed) return 'missing';
    let tabs;
    try {
      tabs = await new Promise((resolve) => {
        const timeout = setTimeout(() => resolve(null), 1500);
        GM_getTabs((values) => {
          clearTimeout(timeout);
          resolve(values);
        });
      });
    } catch {
      // 部分脚本管理器不提供 GM_getTabs。查询失败不能当成空列表。
      tabs = null;
    }
    if (handle?.closed) return 'missing';
    if (tabs && Object.values(tabs).some(tab => tab?.dailySignWorkerToken === task.token)) return 'open';
    // 新标签页可能还没加载到 GM_saveTab，给首次导航留出时间。
    if (task.status === 'opening' && Date.now() - task.createdAt < DAILY_SIGN_WORKER_OPEN_GRACE_MS) {
      return 'starting';
    }
    if (handle?.closed === false) return 'open';
    return tabs && typeof tabs === 'object' ? 'missing' : 'unknown';
  }

  function touchDailySignWorkerTask(task, partial = {}) {
    const current = getDailySignWorkerTask();
    if (!current || !task || current.token !== task.token) {
      return;
    }
    setDailySignWorkerTask({
      ...current,
      ...partial,
      heartbeatAt: Date.now(),
    });
  }

  function getDailySignWorkerCloseRequest() {
    const request = GM_getValue(STORAGE_KEYS.dailySignWorkerCloseRequest, null);
    if (!request || typeof request !== 'object') {
      return null;
    }
    return request;
  }

  function setDailySignWorkerCloseRequest(request) {
    GM_setValue(STORAGE_KEYS.dailySignWorkerCloseRequest, request);
  }

  function clearDailySignWorkerCloseRequest(taskToken = '') {
    const current = getDailySignWorkerCloseRequest();
    if (!taskToken || !current || current.token === taskToken) {
      GM_setValue(STORAGE_KEYS.dailySignWorkerCloseRequest, null);
    }
  }

  function getDailySignMode(settings) {
    return settings.dailySignMode === 'xhr' ? 'xhr' : 'tab';
  }

  function getWaitOfCloudflareSec(settings) {
    const value = Number(settings.dailySignWaitOfCloudflareSec);
    if (!Number.isFinite(value)) {
      return DEFAULT_SETTINGS.dailySignWaitOfCloudflareSec;
    }
    return Math.max(0, value);
  }

  function normalizeDailySignDebugLogLimit(value) {
    const parsed = Math.floor(Number(value));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return DEFAULT_SETTINGS.dailySignDebugLogLimit;
    }
    return Math.min(DAILY_SIGN_DEBUG_LOG_LIMIT_MAX, parsed);
  }

  function getDailySignDebugLogLimit(settings = getSettings()) {
    return normalizeDailySignDebugLogLimit(settings.dailySignDebugLogLimit);
  }

  function parseDailySignResponseText(responseText) {
    const text = String(responseText || '').trim();
    if (!text) {
      return null;
    }
    try {
      return JSON.parse(text);
    } catch (error) {
      return null;
    }
  }

  function getDailySignPayloadField(payload, fieldName) {
    if (!payload || typeof payload !== 'object') {
      return undefined;
    }
    if (Object.prototype.hasOwnProperty.call(payload, fieldName)) {
      return payload[fieldName];
    }
    if (
      payload.data &&
      typeof payload.data === 'object' &&
      Object.prototype.hasOwnProperty.call(payload.data, fieldName)
    ) {
      return payload.data[fieldName];
    }
    return undefined;
  }

  function containsErrorWord(value, seen = new Set()) {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === 'string') {
      return value.toLowerCase().includes('error');
    }
    if (typeof value !== 'object') {
      return false;
    }
    if (seen.has(value)) {
      return false;
    }
    seen.add(value);
    if (Array.isArray(value)) {
      return value.some((item) => containsErrorWord(item, seen));
    }
    return Object.keys(value).some(
      (key) => key.toLowerCase().includes('error') || containsErrorWord(value[key], seen)
    );
  }

  function containsDailySignFinishedSignal(value, seen = new Set()) {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      return (
        lower.includes('finished') ||
        lower.includes('completed') ||
        value.includes('已經完成') ||
        value.includes('已经完成') ||
        value.includes('完成每日簽到') ||
        value.includes('完成每日签到')
      );
    }
    if (typeof value !== 'object') {
      return false;
    }
    if (seen.has(value)) {
      return false;
    }
    seen.add(value);
    if (Array.isArray(value)) {
      return value.some((item) => containsDailySignFinishedSignal(item, seen));
    }
    return Object.keys(value).some((key) => containsDailySignFinishedSignal(value[key], seen));
  }

  function isDailySignCompletionMessage(msg) {
    const text = String(msg || '');
    return (
      text.includes('已經完成每日簽到') ||
      text.includes('已经完成每日签到') ||
      text.includes('完成每日簽到') ||
      text.includes('完成每日签到')
    );
  }

  function isDailySignCompletedStatus(status) {
    if (status === true) {
      return true;
    }
    const text = String(status || '').trim().toLowerCase();
    return (
      ['complete', 'completed', 'finished', 'success', 'succeeded', 'done', 'ok'].includes(text) ||
      text.includes('完成')
    );
  }

  function isDailySignCompletedToday(record, today = getTodayKey()) {
    return Boolean(record && record.lastSuccessDate === today);
  }

  function evaluateDailySignResponse({ httpStatus, responseText, record, today }) {
    const parsed = parseDailySignResponseText(responseText);
    const payloadForErrorCheck = parsed || String(responseText || '');
    const msgValue = getDailySignPayloadField(parsed, 'msg');
    const msg = msgValue === undefined || msgValue === null ? '' : String(msgValue);
    const statusValue = getDailySignPayloadField(parsed, 'status');
    const hasExplicitStatus =
      statusValue !== undefined && statusValue !== null && String(statusValue).trim() !== '';
    const hasCompletionMessage = isDailySignCompletionMessage(msg);
    const hasError = containsErrorWord(payloadForErrorCheck);
    const hasFinishedSignal = containsDailySignFinishedSignal(payloadForErrorCheck);
    const httpOk = Number(httpStatus) >= 200 && Number(httpStatus) < 300;
    const statusOk = !hasExplicitStatus || isDailySignCompletedStatus(statusValue) || hasCompletionMessage;

    if (hasFinishedSignal) {
      return {
        completed: true,
        duplicateAfterCompleted: false,
        lastStatus: 'completed_finished',
        reason: 'finished_signal',
        httpOk,
        statusOk: true,
        hasError,
        hasFinishedSignal,
        hasCompletionMessage,
        msg,
        parsed,
      };
    }

    if (isDailySignCompletedToday(record, today) && hasError) {
      return {
        completed: true,
        duplicateAfterCompleted: true,
        lastStatus: 'completed_after_duplicate',
        reason: 'already_completed_today',
        httpOk,
        statusOk,
        hasError,
        hasFinishedSignal,
        msg,
        parsed,
      };
    }

    const problems = [];
    if (!httpOk) {
      problems.push(`http_${httpStatus || 0}`);
    }
    if (!statusOk) {
      problems.push('status_not_completed');
    }
    if (!msg.trim()) {
      problems.push('empty_msg');
    }
    if (hasError) {
      problems.push('contains_error');
    }

    return {
      completed: problems.length === 0,
      duplicateAfterCompleted: false,
      lastStatus: problems.length === 0 ? 'completed' : `incomplete_${problems[0] || 'unknown'}`,
      reason: problems[0] || 'completed',
      problems,
      httpOk,
      statusOk,
      hasError,
      hasFinishedSignal,
      hasCompletionMessage,
      msg,
      parsed,
    };
  }

  function getDailySignTriggerInfo(settings = getSettings(), record = getDailySignRecord(), today = getTodayKey()) {
    const mode = getDailySignMode(settings);
    if (!settings.autoDailySignEnabled) {
      return { willTrigger: false, state: 'disabled', text: '不会触发：自动签到已关闭。' };
    }
    if (!ensureDailySignConfig(settings, false)) {
      return { willTrigger: false, state: 'config_missing', text: '不会触发：签到配置不完整。' };
    }
    if (isDailySignCompletedToday(record, today)) {
      return { willTrigger: false, state: 'completed', text: `不会触发：${today} 已完成。` };
    }
    const activeTask = mode === 'tab' ? getActiveDailySignWorkerTask() : null;
    if (activeTask) {
      return { willTrigger: false, state: 'pending', text: '有未结束的签到记录，触发时会核实签到页是否仍在。' };
    }
    if (record.lastAttemptDate === today) {
      return { willTrigger: true, state: 'retry', text: '会触发：今日上次签到未完成，将继续尝试。' };
    }
    return { willTrigger: true, state: 'ready', text: '会触发：今日尚未完成签到。' };
  }

  function normalizeDailySignDebugLogStore(raw) {
    if (!raw || typeof raw !== 'object') {
      return {
        currentSessionId: '',
        logs: [],
      };
    }

    if (Array.isArray(raw.logs)) {
      const logs = raw.logs.filter((log) => log && typeof log === 'object' && log.sessionId);
      return {
        currentSessionId: String(raw.currentSessionId || logs[0]?.sessionId || ''),
        logs,
      };
    }

    if (raw.sessionId) {
      return {
        currentSessionId: String(raw.sessionId),
        logs: [raw],
      };
    }

    return {
      currentSessionId: '',
      logs: [],
    };
  }

  function getDailySignDebugLogStore() {
    return normalizeDailySignDebugLogStore(GM_getValue(STORAGE_KEYS.dailySignDebugLog, null));
  }

  function setDailySignDebugLogStore(store) {
    const limit = getDailySignDebugLogLimit();
    const logs = (Array.isArray(store?.logs) ? store.logs : []).filter(
      (log) => log && typeof log === 'object' && log.sessionId
    );
    const trimmedLogs = logs.slice(0, limit);
    const requestedCurrentSessionId = String(store?.currentSessionId || '');
    const currentSessionId = trimmedLogs.some((log) => log.sessionId === requestedCurrentSessionId)
      ? requestedCurrentSessionId
      : String(trimmedLogs[0]?.sessionId || '');
    GM_setValue(STORAGE_KEYS.dailySignDebugLog, {
      currentSessionId,
      logs: trimmedLogs,
    });
  }

  function trimDailySignDebugLogs() {
    setDailySignDebugLogStore(getDailySignDebugLogStore());
  }

  function getDailySignDebugLogs() {
    return getDailySignDebugLogStore().logs.slice(0, getDailySignDebugLogLimit());
  }

  function getDailySignDebugLog() {
    const store = getDailySignDebugLogStore();
    if (!store.logs.length) {
      return null;
    }
    return store.logs.find((log) => log.sessionId === store.currentSessionId) || store.logs[0] || null;
  }

  function setDailySignDebugLog(log) {
    if (!log || typeof log !== 'object' || !log.sessionId) {
      return;
    }
    const store = getDailySignDebugLogStore();
    const logs = store.logs.filter((item) => item.sessionId !== log.sessionId);
    setDailySignDebugLogStore({
      currentSessionId: log.sessionId,
      logs: [log, ...logs],
    });
  }

  function clearDailySignDebugLog() {
    GM_setValue(STORAGE_KEYS.dailySignDebugLog, null);
  }

  function normalizeDebugPayload(value, parentKey = '') {
    const key = String(parentKey || '').toLowerCase();
    if (key.includes('password')) {
      return '******';
    }
    if (typeof value === 'string') {
      return value;
    }
    if (value === null || typeof value !== 'object') {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item) => normalizeDebugPayload(item, parentKey));
    }
    const next = {};
    Object.keys(value).forEach((field) => {
      next[field] = normalizeDebugPayload(value[field], field);
    });
    return next;
  }

  function startDailySignDebugSession(enabled, meta) {
    if (!enabled) {
      return null;
    }
    const sessionId = `${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
    setDailySignDebugLog({
      sessionId,
      startedAt: new Date().toISOString(),
      finishedAt: '',
      status: 'running',
      meta: normalizeDebugPayload(meta || {}),
      entries: [],
      summary: {},
    });
    return sessionId;
  }

  function appendDailySignDebugEntry(enabled, debugSessionId, title, payload) {
    if (!enabled || !debugSessionId) {
      return;
    }
    const current = getDailySignDebugLog();
    if (!current || current.sessionId !== debugSessionId) {
      return;
    }
    const entries = Array.isArray(current.entries) ? [...current.entries] : [];
    entries.push({
      at: new Date().toISOString(),
      title,
      payload: normalizeDebugPayload(payload),
    });
    setDailySignDebugLog({
      ...current,
      entries,
    });
  }

  function finishDailySignDebugSession(enabled, debugSessionId, status, summary = {}) {
    if (!enabled || !debugSessionId) {
      return;
    }
    const current = getDailySignDebugLog();
    if (!current || current.sessionId !== debugSessionId) {
      return;
    }
    setDailySignDebugLog({
      ...current,
      finishedAt: new Date().toISOString(),
      status: status || current.status || 'finished',
      summary: normalizeDebugPayload(summary),
    });
  }

  function buildDailySignDebugLogText() {
    const logs = getDailySignDebugLogs();
    if (!logs.length) {
      return '暂无签到调试日志。';
    }
    const lines = [];
    const limit = getDailySignDebugLogLimit();
    lines.push(`保存日志: ${logs.length}/${limit}`);
    logs.forEach((log, logIndex) => {
      lines.push('');
      lines.push(`===== #${logIndex + 1} ${log.startedAt || ''} =====`);
      lines.push(`sessionId: ${log.sessionId || ''}`);
      lines.push(`status: ${log.status || ''}`);
      lines.push(`startedAt: ${log.startedAt || ''}`);
      lines.push(`finishedAt: ${log.finishedAt || ''}`);
      lines.push('');
      lines.push('meta:');
      lines.push(JSON.stringify(log.meta || {}, null, 2));
      lines.push('');
      lines.push('entries:');
      const entries = Array.isArray(log.entries) ? log.entries : [];
      if (!entries.length) {
        lines.push('(empty)');
      } else {
        entries.forEach((entry, index) => {
          lines.push(`[${index + 1}] ${entry.at || ''} ${entry.title || ''}`);
          lines.push(JSON.stringify(entry.payload ?? {}, null, 2));
          lines.push('');
        });
      }
      lines.push('summary:');
      lines.push(JSON.stringify(log.summary || {}, null, 2));
    });
    return lines.join('\n');
  }

  function logDailySignDebug(enabled, title, payload, debugSessionId = null) {
    if (!enabled) {
      return;
    }
    const normalized = normalizeDebugPayload(payload);
    console.log(`[JM签到调试] ${title}`, normalized);
    appendDailySignDebugEntry(enabled, debugSessionId, title, normalized);
  }

  function createDailySignWorkerUrl(signOrigin, taskToken) {
    const workerUrl = new URL(`${signOrigin}/`);
    workerUrl.searchParams.set(DAILY_SIGN_WORKER_FLAG, '1');
    workerUrl.searchParams.set(DAILY_SIGN_WORKER_TOKEN, taskToken);
    // HTTP 重定向可能丢弃整个查询串，未指定新片段时浏览器仍会继承原片段。
    workerUrl.hash = new URLSearchParams({ [DAILY_SIGN_WORKER_TOKEN]: taskToken }).toString();
    return workerUrl.toString();
  }

  function clearDailySignWorkerTaskIfMatches(taskToken) {
    const current = getDailySignWorkerTask();
    if (!current || current.token === taskToken) {
      clearDailySignWorkerTask();
    }
  }

  function watchDailySignWorkerTabClose(tabHandle, taskToken, { debugEnabled = false, debugSessionId = null } = {}) {
    openedSignTab = { token: taskToken, handle: tabHandle };
    const startedAt = Date.now();
    const maxWatchMs = DAILY_SIGN_WORKER_TASK_STALE_MS;
    const syncProgress = (progress) => {
      if (progress?.token === taskToken && signProgressView.current?.token === taskToken) {
        renderSignProgress(progress);
      }
    };
    let listener = null;
    try {
      listener = GM_addValueChangeListener(STORAGE_KEYS.dailySignProgress, (_key, _old, next) => syncProgress(next));
    } catch {
      // 缺少监听权限时复用下方每秒检查工作页的定时器。
    }
    const stop = (reason) => {
      clearInterval(timer);
      if (openedSignTab?.token === taskToken) openedSignTab = null;
      if (listener != null && typeof GM_removeValueChangeListener === 'function') {
        GM_removeValueChangeListener(listener);
      }
      const progress = GM_getValue(STORAGE_KEYS.dailySignProgress, null);
      if (progress?.outcome && !signProgressView.current?.outcome) syncProgress(progress);
      const current = signProgressView.current;
      if (current?.token === taskToken && !current.outcome) {
        renderSignProgress({ ...current, message: reason, outcome: 'error', until: 0 });
      }
    };
    const timer = setInterval(() => {
      const closeRequest = getDailySignWorkerCloseRequest();
      const task = getDailySignWorkerTask();
      const taskStatus = String(task?.status || '').toLowerCase();
      const tabClosed = Boolean(tabHandle?.closed);
      const shouldClose =
        tabClosed ||
        closeRequest?.token === taskToken ||
        (task?.token === taskToken && taskStatus === 'close_requested');

      if (shouldClose) {
        stop('签到页已关闭，未收到结果');
        if (!tabClosed && typeof tabHandle?.close === 'function') {
          try {
            tabHandle.close();
          } catch (error) {
            logDailySignDebug(
              debugEnabled,
              '父页面关闭签到标签页失败',
              {
                token: taskToken,
                error,
              },
              debugSessionId
            );
            return;
          }
        }
        clearDailySignWorkerCloseRequest(taskToken);
        clearDailySignWorkerTaskIfMatches(taskToken);
        logDailySignDebug(
          debugEnabled,
          '父页面已关闭签到标签页',
          {
            token: taskToken,
            tabClosedBeforeClose: tabClosed,
          },
          debugSessionId
        );
        return;
      }

      if (task?.token !== taskToken) {
        stop('任务已结束或被替换');
      } else if (Date.now() - startedAt >= maxWatchMs) {
        stop('等待签到结果超时');
      } else if (listener == null) {
        syncProgress(GM_getValue(STORAGE_KEYS.dailySignProgress, null));
      }
    }, 1000);
  }

  function ensureDailySignConfig(settings, manual) {
    const signOrigin = normalizeSignOrigin(settings.dailySignAddress);
    if (!signOrigin) {
      if (manual) {
        notify('签到地址未设置或格式错误。');
      }
      return null;
    }

    const username = String(settings.dailySignUsername || '').trim();
    const password = String(settings.dailySignPassword || '').trim();
    if (!username || !password) {
      if (manual) {
        notify('请先设置登录账号和密码。');
      }
      return null;
    }

    const dailyId = String(settings.dailySignDailyId || '').trim();
    const oldStep = String(settings.dailySignOldStep || '').trim();
    if (!dailyId || !oldStep) {
      if (manual) {
        notify('请先设置签到编号和上一步数。');
      }
      return null;
    }

    return {
      signOrigin,
      dailySignUsername: username,
      dailySignPassword: password,
      dailySignDailyId: dailyId,
      dailySignOldStep: oldStep,
    };
  }

  function runDailySignViaXhr({ manual, config, today, record, debugEnabled, debugSessionId, attempt = 1 }) {
    const loginUrl = `${config.signOrigin}/login`;
    const loginPayload = buildDailyLoginPayload(config);
    const url = `${config.signOrigin}/ajax/user_daily_sign`;
    const payload = buildDailySignPayload(config);

    logDailySignDebug(
      debugEnabled,
      '发送登录请求（GM_xmlhttpRequest）',
      {
      page: window.location.href,
      manual,
      url: loginUrl,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      data: {
        username: config.dailySignUsername,
        password: '******',
        id_remember: 'on',
        submit_login: '1',
      },
      today,
      attempt,
      },
      debugSessionId
    );
    reportDirectProgress(`正在登录（第 ${attempt} 次）`);

    GM_xmlhttpRequest({
      method: 'POST',
      url: loginUrl,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      data: loginPayload,
      timeout: 15000,
      onload: (loginResponse) => {
        const loginSuccess = loginResponse.status >= 200 && loginResponse.status < 300;
        logDailySignDebug(
          debugEnabled,
          '登录响应（GM_xmlhttpRequest）',
          {
          success: loginSuccess,
          status: loginResponse.status,
          responseText: loginResponse.responseText,
          finalUrl: loginUrl,
          attempt,
          requestData: {
            username: config.dailySignUsername,
            password: '******',
            id_remember: 'on',
            submit_login: '1',
          },
          },
          debugSessionId
        );
        if (!loginSuccess) {
          setDailySignRecord({
            lastAttemptDate: today,
            lastSuccessDate: record.lastSuccessDate || '',
            lastStatus: `login_http_${loginResponse.status}`,
          });
          finishDailySignDebugSession(debugEnabled, debugSessionId, `login_http_${loginResponse.status}`, {
            step: 'login',
            loginStatus: loginResponse.status,
          });
          reportDirectProgress(`登录失败（HTTP ${loginResponse.status}）`, 'error');
          return;
        }

        logDailySignDebug(
          debugEnabled,
          '发送签到请求（GM_xmlhttpRequest）',
          {
          page: window.location.href,
          manual,
          url,
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          data: payload,
          today,
          attempt,
          },
          debugSessionId
        );

        reportDirectProgress(`正在提交签到（第 ${attempt} 次）`);
        GM_xmlhttpRequest({
          method: 'POST',
          url,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          },
          data: payload,
          timeout: 15000,
          onload: (response) => {
            const currentRecord = getDailySignRecord();
            const result = evaluateDailySignResponse({
              httpStatus: response.status,
              responseText: response.responseText,
              record: currentRecord,
              today,
            });
            setDailySignRecord({
              lastAttemptDate: today,
              lastSuccessDate: result.completed ? today : currentRecord.lastSuccessDate || '',
              lastStatus: result.lastStatus,
            });
            logDailySignDebug(
              debugEnabled,
              '签到响应（GM_xmlhttpRequest）',
              {
              success: result.completed,
              evaluation: result,
              status: response.status,
              responseText: response.responseText,
              finalUrl: url,
              requestData: payload,
              attempt,
              },
              debugSessionId
            );
            if (!result.completed) {
              logDailySignDebug(
                debugEnabled,
                '签到未完成，准备重试（GM_xmlhttpRequest）',
                {
                  attempt,
                  nextAttempt: attempt + 1,
                  retryDelayMs: DAILY_SIGN_RETRY_DELAY_MS,
                  evaluation: result,
                },
                debugSessionId
              );
              setTimeout(() => {
                runDailySignViaXhr({
                  manual,
                  config,
                  today,
                  record: getDailySignRecord(),
                  debugEnabled,
                  debugSessionId,
                  attempt: attempt + 1,
                });
              }, DAILY_SIGN_RETRY_DELAY_MS);
              reportDirectProgress(`签到未完成，准备第 ${attempt + 1} 次尝试`);
              return;
            }
            finishDailySignDebugSession(debugEnabled, debugSessionId, result.lastStatus, {
              step: 'sign',
              signStatus: response.status,
              success: result.completed,
              evaluation: result,
            });
            reportDirectProgress('今日签到已完成', 'success');
          },
          onerror: (error) => {
            setDailySignRecord({
              lastAttemptDate: today,
              lastStatus: 'network_error',
            });
            logDailySignDebug(
              debugEnabled,
              '签到请求网络错误（GM_xmlhttpRequest）',
              {
              error,
              finalUrl: url,
              requestData: payload,
              },
              debugSessionId
            );
            finishDailySignDebugSession(debugEnabled, debugSessionId, 'network_error', {
              step: 'sign',
            });
            reportDirectProgress('签到失败，网络错误', 'error');
          },
          ontimeout: () => {
            setDailySignRecord({
              lastAttemptDate: today,
              lastStatus: 'timeout',
            });
            logDailySignDebug(
              debugEnabled,
              '签到请求超时（GM_xmlhttpRequest）',
              {
              finalUrl: url,
              requestData: payload,
              },
              debugSessionId
            );
            finishDailySignDebugSession(debugEnabled, debugSessionId, 'timeout', {
              step: 'sign',
            });
            reportDirectProgress('签到请求超时', 'error');
          },
        });
      },
      onerror: (error) => {
        setDailySignRecord({
          lastAttemptDate: today,
          lastStatus: 'login_network_error',
        });
        logDailySignDebug(
          debugEnabled,
          '登录请求网络错误（GM_xmlhttpRequest）',
          {
          error,
          finalUrl: loginUrl,
          requestData: {
            username: config.dailySignUsername,
            password: '******',
            id_remember: 'on',
            submit_login: '1',
          },
          },
          debugSessionId
        );
        finishDailySignDebugSession(debugEnabled, debugSessionId, 'login_network_error', {
          step: 'login',
        });
        reportDirectProgress('登录失败，网络错误', 'error');
      },
      ontimeout: () => {
        setDailySignRecord({
          lastAttemptDate: today,
          lastStatus: 'login_timeout',
        });
        logDailySignDebug(
          debugEnabled,
          '登录请求超时（GM_xmlhttpRequest）',
          {
          finalUrl: loginUrl,
          requestData: {
            username: config.dailySignUsername,
            password: '******',
            id_remember: 'on',
            submit_login: '1',
          },
          },
          debugSessionId
        );
        finishDailySignDebugSession(debugEnabled, debugSessionId, 'login_timeout', {
          step: 'login',
        });
        reportDirectProgress('登录请求超时', 'error');
      },
    });
  }

  function runDailySignViaWorkerTab({ manual, config, today, debugEnabled, settings, debugSessionId }) {
    const taskToken = `${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
    const waitOfCloudflareSec = getWaitOfCloudflareSec(settings);
    const active = Boolean(settings.dailySignTabActive);
    clearDailySignWorkerCloseRequest();
    setDailySignWorkerTask({
      token: taskToken,
      tabActive: active,
      signOrigin: config.signOrigin,
      dailySignUsername: config.dailySignUsername,
      dailySignPassword: config.dailySignPassword,
      dailySignDailyId: config.dailySignDailyId,
      dailySignOldStep: config.dailySignOldStep,
      waitOfCloudflareSec,
      debugSessionId,
      status: 'opening',
      createdAt: Date.now(),
      heartbeatAt: Date.now(),
    });
    const workerUrl = createDailySignWorkerUrl(config.signOrigin, taskToken);
    const mode = active ? '前台签到' : '后台签到';
    renderSignProgress({ token: taskToken, mode, message: '正在打开签到页' });
    logDailySignDebug(
      debugEnabled,
      '打开签到标签页（GM_openInTab）',
      {
      page: window.location.href,
      manual,
      workerUrl,
      active,
      waitOfCloudflareSec,
      },
      debugSessionId
    );

    try {
      const tabHandle = GM_openInTab(workerUrl, {
        active,
        insert: true,
        setParent: true,
      });
      watchDailySignWorkerTabClose(tabHandle, taskToken, {
        debugEnabled,
        debugSessionId,
      });
      setDailySignRecord({
        lastAttemptDate: today,
        lastStatus: 'opened_tab',
      });
      logDailySignDebug(
        debugEnabled,
        '签到标签页已打开，等待工作页执行',
        {
          workerUrl,
          active,
          waitOfCloudflareSec,
        },
        debugSessionId
      );
    } catch (error) {
      clearDailySignWorkerTask();
      setDailySignRecord({
        lastAttemptDate: today,
        lastStatus: 'open_tab_failed',
      });
      logDailySignDebug(debugEnabled, '打开签到标签页失败（GM_openInTab）', { error, workerUrl }, debugSessionId);
      finishDailySignDebugSession(debugEnabled, debugSessionId, 'open_tab_failed', {
        step: 'open_tab',
      });
      renderSignProgress({ mode, message: '打开签到页失败，请检查油猴权限', outcome: 'error' });
    }
  }

  async function triggerDailySign(options = {}) {
    const { manual = false } = options;
    if (window.top !== window.self) {
      return;
    }

    const settings = getSettings();
    const debugEnabled = Boolean(settings.dailySignDebug);
    const mode = getDailySignMode(settings);
    if (!manual && !settings.autoDailySignEnabled) {
      logDailySignDebug(debugEnabled, '已跳过自动签到：开关关闭', {
        page: window.location.href,
      });
      return;
    }

    const config = ensureDailySignConfig(settings, manual);
    if (!config) {
      logDailySignDebug(debugEnabled, '已跳过签到：配置不完整', {
        dailySignAddress: settings.dailySignAddress || '',
        dailySignUsername: settings.dailySignUsername || '',
        dailySignPassword: settings.dailySignPassword ? '******' : '',
        dailySignDailyId: settings.dailySignDailyId || '',
        dailySignOldStep: settings.dailySignOldStep || '',
      });
      return;
    }

    const today = getTodayKey();
    const record = getDailySignRecord();
    if (!manual && isDailySignCompletedToday(record, today)) {
      logDailySignDebug(debugEnabled, '已跳过自动签到：今日已完成', {
        today,
        lastAttemptDate: record.lastAttemptDate,
        lastSuccessDate: record.lastSuccessDate,
        lastStatus: record.lastStatus,
      });
      return;
    }
    const pending = mode === 'tab' ? getActiveDailySignWorkerTask() : null;
    if (pending) {
      const state = await checkDailySignTab(pending);
      if (pageHidden) return;
      // 查询期间其他页面可能已完成签到或启动了新任务，不能清除新任务。
      const current = getActiveDailySignWorkerTask();
      if (!manual && isDailySignCompletedToday(getDailySignRecord(), today)) return;
      if (current && (current.token !== pending.token || current.heartbeatAt !== pending.heartbeatAt)) {
        if (manual) notify('签到任务已更新，本次不重复打开。', { position: 'top-right' });
        return;
      }
      logDailySignDebug(debugEnabled, '核实签到标签页', { state, manual, status: pending.status });
      if (current && state !== 'missing') {
        const messages = {
          open: '签到页已打开，本次不再打开新页面。',
          starting: '签到页正在启动，尚未确认打开，请稍后重试。',
          unknown: '无法核实签到页，请检查油猴的 GM_getTabs 权限。',
        };
        if (manual) notify(messages[state], { position: 'top-right' });
        return;
      }
      if (current) clearDailySignWorkerTaskIfMatches(pending.token);
    }

    if (!manual) {
      setDailySignRecord({
        lastAttemptDate: today,
        lastStatus: 'pending',
      });
    }

    const debugSessionId = startDailySignDebugSession(debugEnabled, {
      manual,
      mode,
      page: window.location.href,
      signOrigin: config.signOrigin,
      waitOfCloudflareSec: getWaitOfCloudflareSec(settings),
      startedAt: new Date().toISOString(),
    });
    logDailySignDebug(
      debugEnabled,
      '签到流程开始',
      {
        manual,
        mode,
        signOrigin: config.signOrigin,
        waitOfCloudflareSec: getWaitOfCloudflareSec(settings),
      },
      debugSessionId
    );

    if (mode === 'tab') {
      runDailySignViaWorkerTab({
        manual,
        config,
        today,
        debugEnabled,
        settings,
        debugSessionId,
      });
      return;
    }

    runDailySignViaXhr({
      manual,
      config,
      today,
      record,
      debugEnabled,
      debugSessionId,
    });
  }

  function runDailySignWorkerIfNeeded() {
    if (!dailySignWorkerToken) {
      return false;
    }
    const task = getDailySignWorkerTask();
    if (task?.token !== dailySignWorkerToken || !isDailySignWorkerTaskActive(task)) {
      return true;
    }
    if (task.signOrigin !== domain) {
      reportWorkerProgress(task, '跳转后域名已变，等待返回签到站点');
      return true;
    }
    const isCurrentWorker = () => {
      const current = getDailySignWorkerTask();
      const active = current?.token === dailySignWorkerToken && current.signOrigin === domain && isDailySignWorkerTaskActive(current);
      if (!active) renderSignProgress(null);
      return active;
    };

    const settings = getSettings();
    const debugEnabled = Boolean(settings.dailySignDebug);
    const debugSessionId = task.debugSessionId || null;
    if (workerPage.searchParams.get(DAILY_SIGN_WORKER_TOKEN) !== task.token) {
      logDailySignDebug(debugEnabled, '跳转后恢复签到工作页', { url: window.location.href }, debugSessionId);
    }

    const signOrigin = task.signOrigin;
    const loginUrl = `${signOrigin}/login`;
    const loginPayload = buildDailyLoginPayload(task);
    const url = `${signOrigin}/ajax/user_daily_sign`;
    const waitOfCloudflareSec = Math.max(0, Number(task.waitOfCloudflareSec) || 0);
    const payload = `daily_id=${encodeURIComponent(task.dailySignDailyId)}&oldStep=${encodeURIComponent(
      task.dailySignOldStep
    )}`;
    const today = getTodayKey();

    const run = async () => {
      let lastStatus = 'network_error';
      let success = false;
      let responseText = '';
      let lastEvaluation = null;
      const maxAttempts = 3;
      let loginSuccess = false;

      touchDailySignWorkerTask(task, { status: 'running' });

      if (waitOfCloudflareSec > 0) {
        reportWorkerProgress(task, '等待 Cloudflare 验证', '', Date.now() + waitOfCloudflareSec * 1000);
        logDailySignDebug(
          debugEnabled,
          '签到工作页等待 Cloudflare',
          {
            waitOfCloudflareSec,
            url: window.location.href,
          },
          debugSessionId
        );
        await new Promise((resolve) => setTimeout(resolve, waitOfCloudflareSec * 1000));
      }

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        if (!isCurrentWorker()) return;
        touchDailySignWorkerTask(task, { status: 'login', attempt });
        reportWorkerProgress(task, `正在登录（${attempt}/${maxAttempts}）`);
        try {
          const loginResponse = await fetch(loginUrl, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            },
            body: loginPayload,
          });
          const loginResponseText = await loginResponse.text();
          if (!isCurrentWorker()) return;
          loginSuccess = loginResponse.status >= 200 && loginResponse.status < 300;
          logDailySignDebug(
            debugEnabled,
            '签到工作页登录结果',
            {
              attempt,
              maxAttempts,
              success: loginSuccess,
              status: loginResponse.status,
              url: loginUrl,
              requestData: {
                username: task.dailySignUsername,
                password: '******',
                id_remember: 'on',
                submit_login: '1',
              },
              responseText: loginResponseText,
            },
            debugSessionId
          );
          if (loginSuccess || loginResponse.status !== 403 || attempt >= maxAttempts) {
            if (!loginSuccess) {
              lastStatus = `login_http_${loginResponse.status}`;
            }
            break;
          }
        } catch (error) {
          if (!isCurrentWorker()) return;
          lastStatus = 'login_network_error';
          logDailySignDebug(
            debugEnabled,
            '签到工作页登录异常',
            {
              attempt,
              maxAttempts,
              url: loginUrl,
              requestData: {
                username: task.dailySignUsername,
                password: '******',
                id_remember: 'on',
                submit_login: '1',
              },
              error,
            },
            debugSessionId
          );
          if (attempt >= maxAttempts) {
            break;
          }
        }
        reportWorkerProgress(task, `登录未成功，准备第 ${attempt + 1} 次尝试`);
        await new Promise((resolve) => setTimeout(resolve, DAILY_SIGN_RETRY_DELAY_MS));
      }

      if (loginSuccess) {
        let attempt = 1;
        while (!success) {
          if (!isCurrentWorker()) return;
          const latestRecord = getDailySignRecord();
          if (isDailySignCompletedToday(latestRecord, today)) {
            success = true;
            lastStatus = 'completed_by_other_page';
            break;
          }
          touchDailySignWorkerTask(task, { status: 'sign', attempt });
          reportWorkerProgress(task, `正在提交签到（第 ${attempt} 次）`);
          try {
            const response = await fetch(url, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest',
              },
              body: payload,
            });
            responseText = await response.text();
            if (!isCurrentWorker()) return;
            const currentRecord = getDailySignRecord();
            const result = evaluateDailySignResponse({
              httpStatus: response.status,
              responseText,
              record: currentRecord,
              today,
            });
            lastEvaluation = result;
            success = result.completed;
            lastStatus = result.lastStatus;
            setDailySignRecord({
              lastAttemptDate: today,
              lastSuccessDate: success ? today : currentRecord.lastSuccessDate || '',
              lastStatus,
            });
            logDailySignDebug(
              debugEnabled,
              '签到工作页请求结果',
              {
                attempt,
                success,
                evaluation: result,
                status: response.status,
                url,
                requestData: payload,
                responseText,
              },
              debugSessionId
            );
            if (success) {
              break;
            }
            logDailySignDebug(
              debugEnabled,
              '签到工作页未完成，准备重试',
              {
                attempt,
                nextAttempt: attempt + 1,
                retryDelayMs: DAILY_SIGN_RETRY_DELAY_MS,
                evaluation: result,
              },
              debugSessionId
            );
          } catch (error) {
            if (!isCurrentWorker()) return;
            lastStatus = 'network_error';
            setDailySignRecord({
              lastAttemptDate: today,
              lastStatus,
            });
            logDailySignDebug(
              debugEnabled,
              '签到工作页请求异常',
              {
                attempt,
                url,
                requestData: payload,
                error,
              },
              debugSessionId
            );
          }
          reportWorkerProgress(task, `签到未完成，准备第 ${attempt + 1} 次尝试`);
          attempt += 1;
          await new Promise((resolve) => setTimeout(resolve, DAILY_SIGN_RETRY_DELAY_MS));
        }
      }

      const currentRecord = getDailySignRecord();
      setDailySignRecord({
        lastAttemptDate: today,
        lastSuccessDate: success ? today : currentRecord.lastSuccessDate || '',
        lastStatus,
      });
      logDailySignDebug(
        debugEnabled,
        '签到工作页结束，准备关闭标签页',
        {
          success,
          lastStatus,
          loginUrl,
          signUrl: url,
          responseText,
          evaluation: lastEvaluation,
        },
        debugSessionId
      );
      finishDailySignDebugSession(debugEnabled, debugSessionId, lastStatus, {
        success,
        loginUrl,
        signUrl: url,
        evaluation: lastEvaluation,
      });
      const failure = lastStatus.startsWith('login_http_')
        ? `登录失败（HTTP ${lastStatus.slice('login_http_'.length)}）` : '登录失败，网络错误';
      reportWorkerProgress(task, success ? '今日签到已完成' : failure, success ? 'success' : 'error');
      requestDailySignWorkerTabClose(task, {
        reason: 'worker_finished',
        debugEnabled,
        debugSessionId,
      });
      scheduleDailySignWorkerTabClose({
        delayMs: 800,
        intervalMs: 1000,
        maxAttempts: 12,
        debugEnabled,
        debugSessionId,
        reason: 'worker_finished',
      });
    };

    run();
    return true;
  }

  function showDailySignStatus() {
    const settings = getSettings();
    const record = getDailySignRecord();
    const signOrigin = normalizeSignOrigin(settings.dailySignAddress) || '未设置';
    const autoText = settings.autoDailySignEnabled ? '开启' : '关闭';
    const lastDate = record.lastAttemptDate || '无';
    const status = record.lastStatus || 'idle';
    const debugText = settings.dailySignDebug ? '开启' : '关闭';
    const modeText = getDailySignMode(settings) === 'tab' ? '标签页' : '直连';
    const activeText = settings.dailySignTabActive ? '前台' : '后台';
    const waitText = `${getWaitOfCloudflareSec(settings)}s`;
    const modeDetail = modeText === '标签页' ? `(${activeText})` : '';
    const triggerInfo = getDailySignTriggerInfo(settings, record);
    notify(
      `自动签到:${autoText} 今日:${triggerInfo.willTrigger ? '会触发' : '不会触发'} 模式:${modeText}${modeDetail} WaitOfCloudflare:${waitText} 调试:${debugText} 地址:${signOrigin} 最近:${lastDate} 状态:${status}`,
      {
        position: 'top-right',
        duration: 4200,
      }
    );
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
  }

  function ensureFolderExists() {
    if (getFolders().length === 0) {
      notify('请先创建文件夹后再开始获取 ID。');
      return false;
    }
    if (!getActiveFolderId()) {
      notify('请先选择一个文件夹作为当前目标。');
      return false;
    }
    return true;
  }

  function getMaxPages(root = document, href = location.href) {
    const links = Array.from(root.querySelectorAll('.pagination a[href*="page="]'));
    const numbers = links
      .map((link) => {
        const url = new URL(link.getAttribute('href'), href);
        return Number(url.searchParams.get('page'));
      })
      .filter(value => Number.isSafeInteger(value) && value > 0);
    if (numbers.length === 0) {
      return 1;
    }
    return Math.max(...numbers);
  }

  function getCurrentPage() {
    const url = new URL(window.location.href);
    const page = Number(url.searchParams.get('page'));
    return Number.isNaN(page) || page < 1 ? 1 : page;
  }

  function navigateToPage(page) {
    const url = new URL(window.location.href);
    if (page <= 1) {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', String(page));
    }
    window.location.href = url.toString();
  }

  function hasPrevnextButton(root = document, href = location.href, page = getCurrentPage()) {
    return [...root.querySelectorAll('a.prevnext, .prevnext a, .pagination a[rel="next"]')].some(a => {
      if (!a.href || a.closest('.disabled, [aria-disabled="true"]')) return false;
      const target = new URL(a.getAttribute('href'), href);
      return target.origin === domain && Number(target.searchParams.get('page')) > page;
    });
  }

  function captureBase(href) {
    const url = new URL(href, window.location.href);
    url.hash = '';
    url.pathname = url.pathname.replace(/\/+$/, '');
    url.searchParams.delete('page');
    url.searchParams.sort();
    return url.href;
  }

  function cleanTitle(value) {
    const title = typeof value === 'string' ? value.trim() : '';
    return /^(?:未定义$|未定義$|未命名$|[热熱][門门]排行)/.test(title.replace(/\s/g, '')) ? '' : title;
  }

  function normalizeTags(values) {
    if (!Array.isArray(values)) return [];
    return [...new Set(values.filter(v => typeof v === 'string').map(v => v.trim()).filter(Boolean))];
  }

  function readGenres(root) {
    const groups = [...root.querySelectorAll('[itemprop~="genre"], [data-type="tags"]')].filter(group =>
      !group.closest('nav, .top-nav, .dropdown-menu, .jm-container, aside, .related-albums, .recommendation')
      && (!group.closest('[id^="favorites_album_"]') || group.closest('[id^="favorites_album_"]') === root));
    const primary = groups.filter(group => group.closest('.tag-block'));
    // Without a known genre block, multiple independent lists may belong to other works.
    if (!primary.length && groups.length > 1) return [];
    const tags = [];
    for (const group of primary.length ? primary : groups) {
      const links = group.querySelectorAll('a.phone-tags-tag, a.web-tags-tag');
      const nodes = links.length ? links : group.querySelectorAll('a');
      for (const node of nodes) tags.push(node.textContent);
    }
    return normalizeTags(tags);
  }

  function albumPathId(path) {
    return path.match(/^\/album\/(\d+)(?:\/|$)/)?.[1];
  }

  const facetNames = { tags: '标签', authors: '作者', works: '原作', actors: '角色' };
  const detailLabels = { ...facetNames, uploader:'上传者', pages: '页数', published: '上架日期', updated: '更新日期',
    description: '简介', views: '观看', likes: '喜欢数', comments: '评论数' };

  // Whitelist fields for storage and imports. Empty results never erase prior values.
  function detailFields(data) {
    const out = {};
    for (const key of ['authors', 'works', 'actors']) {
      const values = normalizeTags(data?.[key]);
      if (values.length) out[key] = values;
    }
    for (const key of ['uploader', 'published', 'updated', 'description', 'views', 'likes', 'comments']) {
      const value = data?.[key];
      if (typeof value === 'string' && value.trim()) out[key] = value.trim();
    }
    if (Number.isSafeInteger(data?.pages) && data.pages > 0) out.pages = data.pages;
    const parts = normalizeTags(data?.partIds).filter(id => /^\d+$/.test(id));
    if (Number.isSafeInteger(data?.likes) && data.likes >= 0) out.likes = String(data.likes);
    if (parts.length) {
      out.partIds = parts;
      const titles = parts.map(id=>[id,cleanTitle(data?.partTitles?.[id])]).filter(([,title])=>title);
      if (titles.length) out.partTitles = Object.fromEntries(titles);
    }
    if (data?.detailVersion === 1) out.detailVersion = 1;
    return out;
  }

  function readBookFields(root, id) {
    const clean = node => node?.textContent?.replace(/\s+/g, ' ').trim() || '';
    const value = node => node?.getAttribute('content') || clean(node);
    const query = selector => [...root.querySelectorAll(selector)].filter(node =>
      !node.closest('nav, .top-nav, aside, .jm-container, .related-albums, .recommendation') &&
      (!node.closest('[id^="favorites_album_"]') || node.closest('[id^="favorites_album_"]') === root));
    const data = {};
    for (const [key, selector] of Object.entries({
      authors: '[data-type="author"], [itemprop~="author"]:not([data-type])',
      works: '[data-type="works"], [data-type="work"]',
      actors: '[data-type="actor"], [itemprop~="character"]',
    })) {
      data[key] = query(selector).flatMap(group => {
        const links = [...group.querySelectorAll('a')];
        return links.length ? links.map(clean) : [value(group)];
      });
    }
    const pages = value(query('.pagecount, [itemprop="numberOfPages"]')[0]);
    data.pages = Number(pages.match(/\d[\d,]*/)?.[0]?.replace(/,/g,''));
    data.description = value(query('[itemprop="description"]')[0]);
    for (const node of query('h2, div.p-t-5, [itemprop="datePublished"], [itemprop="dateModified"], .pagecount')) {
      const line = clean(node);
      const date = value(node).match(/\d{4}-\d{2}-\d{2}/)?.[0];
      if (/^更新日期/.test(line) || node.matches('[itemprop="dateModified"]')) data.updated ||= date;
      else if (/^上架日期/.test(line) || node.matches('[itemprop="datePublished"]')) data.published ||= date;
      data.uploader ||= line.match(/^上[傳传]者\s*[:：]\s*(.+)$/)?.[1];
      data.description ||= line.match(/^(?:[敘叙]述|[簡简]介)\s*[:：]\s*(.+)$/)?.[1];
      data.pages ||= Number(line.match(/^[頁页][數数]\s*[:：]\s*(\d+)/)?.[1]);
      data.views ||= line.match(/([\d.,]+[KkMm萬万]?)\s*次[觀观]看/)?.[1];
    }
    data.likes = query('[id="albim_likes_' + id + '"],[id="album_likes_' + id + '"]')
      .map(clean).find(text => likeCount(text) !== null);
    data.comments = clean(query('#total_video_comments')[0]);
    return detailFields(data);
  }

  function readDetail(doc, id) {
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    if (canonical) {
      try {
        if (albumPathId(new URL(canonical, domain).pathname) !== id) return null;
      } catch { return null; }
    }
    for (const el of [doc.querySelector('h1#book-name'), ...doc.querySelectorAll('h1.book-name'), doc.getElementById('book-name')]) {
      if (!el) continue;
      if (el.closest('nav, .top-nav, .dropdown, .dropdown-menu, aside, .jm-container, [id^="favorites_album_"]')) continue;
      const heading = el.cloneNode(true);
      heading.querySelectorAll('nav, .dropdown, .dropdown-menu, button, script, style').forEach(node => node.remove());
      const title = cleanTitle(heading.textContent);
      if (!title) continue;
      const books = [...doc.querySelectorAll('[itemscope][itemtype$="/Book"]')].filter(book =>
        !book.closest('aside, .related-albums, .recommendation, .jm-container'));
      const roots = books.filter(book => {
        const link = book.querySelector('#album_photo_cover a[href*="/photo/"]');
        const ref = link?.getAttribute('href')?.match(/\/photo\/(\d+)/)?.[1];
        // A multi-part album can open its first chapter from the cover.
        return !ref || ref === id || (canonical && books.length === 1);
      });
      if (books.length && !roots.length) return null;
      const info = { id, title, tags: [] };
      for (const root of roots.length ? roots : [doc]) {
        const fields = readBookFields(root, id);
        info.tags = normalizeTags([...info.tags, ...readGenres(root)]);
        for (const [key, val] of Object.entries(fields)) {
          if (Array.isArray(val)) info[key] = normalizeTags([...(info[key] || []), ...val]);
          else info[key] ||= val;
        }
      }
      if (info.tags.length || info.pages || info.authors || info.works || info.actors ||
          info.description || info.published || info.uploader) info.detailVersion = 1;
      return info;
    }
    return null;
  }

  // Only use the final album of an actual same-origin redirect with matching page identity.
  async function readAlbumResponse(response,id) {
    if (!response.ok) return {};
    const url = new URL(response.url);
    const target = albumPathId(url.pathname);
    if (url.origin !== domain || !target || (target !== id && !response.redirected)) return {};
    const doc = new DOMParser().parseFromString(await response.text(),'text/html');
    const info = readDetail(doc,target);
    if (target === id) return {info};
    const unverified = {target};
    if (!hasDetail(info)) return unverified;
    const refs = [];
    for (const node of doc.querySelectorAll('link[rel~="canonical"],meta[property="og:url"]')) {
      const raw = node.getAttribute('href') || node.getAttribute('content');
      if (!raw) continue;
      try { refs.push(albumPathId(new URL(raw,url).pathname)); } catch { return unverified; }
    }
    if (!refs.length) {
      for (const link of doc.querySelectorAll('#album_photo_cover a[href*="/photo/"]')) {
        if (!link.closest('aside,.related-albums,.recommendation')) refs.push(link.getAttribute('href').match(/\/photo\/(\d+)/)?.[1]);
      }
    }
    if (!refs.length || refs.some(ref => ref !== target)) return unverified;
    // Chapter titles can differ from the book title. Keep the request key until the pending write is validated.
    return {target,info:{...info,id,resolvedId:target}};
  }

  function readCard(item, id) {
    const title = cleanTitle(item.querySelector('.video-title.title-truncate')?.textContent)
      || cleanTitle(item.querySelector('.video-title')?.textContent);
    return { id, title, tags: readGenres(item), ...readBookFields(item, id) };
  }

  function hasDetail(item) {
    return item?.detailVersion === 1 && Boolean(cleanTitle(item.title));
  }

  function reuseDetails(item, folders) {
    if (hasDetail(item)) return item;
    const known = folders.map(f => f.items?.[item.id]).find(hasDetail);
    if (!known) return item;
    return { ...item, ...detailFields(known), title: known.title,
      tags: normalizeTags(known.tags).length ? known.tags : item.tags };
  }

  function captureCurrentPage(root = document) {
    const items = Array.from(root.querySelectorAll('[id^="favorites_album_"]'));
    if (items.length === 0) {
      return [];
    }

    const folders = getFolders();
    return items
      .map((item) => {
        const match = item.id.match(/^favorites_album_(\d+)$/);
        if (!match) {
          return null;
        }
        return reuseDetails(readCard(item, match[1]), folders);
      })
      .filter(Boolean);
  }

  function joinBook(main,part) {
    const result = {...part,...main,title:cleanTitle(main.title) || part.title || ''};
    for (const key of ['tags','authors','works','actors','partIds']) {
      const values = normalizeTags([...(main[key] || []),...(part[key] || [])]).filter(v => key !== 'partIds' || v !== main.id);
      if (values.length) result[key] = values;
    }
    const titles = {...part.partTitles,...main.partTitles};
    if (main.id !== part.id && cleanTitle(part.title)) titles[part.id] ||= cleanTitle(part.title);
    if (Object.keys(titles).length) result.partTitles = titles;
    if (part.addedAt > 0 && (!main.addedAt || part.addedAt < main.addedAt)) result.addedAt = part.addedAt;
    return result;
  }

  function collapseParts(folder) {
    const owners = new Map();
    for (const id of folder.order) {
      for (const part of folder.items[id]?.partIds || []) {
        if (part !== id) owners.set(part,owners.has(part) && owners.get(part) !== id ? null : id);
      }
    }
    if (!owners.size) return folder;
    const items = {...folder.items}, order = new Set();
    for (const id of folder.order) {
      const main = owners.get(id);
      if (!main || owners.has(main) || !items[main]) { order.add(id); continue; }
      items[main] = joinBook(items[main],items[id]);
      delete items[id];
      order.add(main);
    }
    return {...folder,items,order:[...order]};
  }

  function addItemsToFolder(folder, items) {
    const existing = new Set(folder.order);
    const nextItems = { ...folder.items };
    const nextOrder = [...folder.order];
    items.forEach((item) => {
      if (item.resolvedId && item.resolvedId !== item.id) {
        const id = item.resolvedId;
        const main = {id, ...detailFields(item), title:item.title, tags:normalizeTags(item.tags),
          partIds:[item.id],addedAt:item.addedAt ?? nextItems[item.id]?.addedAt ?? Date.now()};
        nextItems[id] = nextItems[id] ? joinBook(main,nextItems[id]) : main;
        if (!existing.has(id)) { existing.add(id); nextOrder.push(id); }
        return;
      }
      const previous = nextItems[item.id];
      const tags = normalizeTags(item.tags);
      nextItems[item.id] = {
        ...previous,
        ...detailFields(item),
        id: item.id,
        title: cleanTitle(item.title) || previous?.title || '',
        tags: tags.length ? tags : normalizeTags(previous?.tags),
        addedAt: previous?.addedAt ?? item.addedAt ?? Date.now(),
      };
      if (item.partIds?.length || previous?.partIds?.length) {
        nextItems[item.id].partIds = normalizeTags([...(previous?.partIds || []),...(item.partIds || [])]);
        if (previous?.partTitles || item.partTitles) {
          nextItems[item.id].partTitles = {...previous?.partTitles,...nextItems[item.id].partTitles};
        }
      }
      if (!existing.has(item.id)) {
        existing.add(item.id);
        nextOrder.push(item.id);
      }
    });
    return collapseParts({ ...folder, items: nextItems, order: nextOrder });
  }

  function removeItemFromFolder(folder, id) {
    if (!folder.items[id]) {
      return folder;
    }
    const nextItems = { ...folder.items };
    delete nextItems[id];
    const nextOrder = folder.order.filter((itemId) => itemId !== id);
    const next = { ...folder, items: nextItems, order: nextOrder };
    // Only an explicit, successful local removal creates a deletion. Never infer it from a missing ID.
    const auto = davAuto();
    if (davDeletesIn(auto,folder.name)) {
      const prior = davRemovalState(folder,auto);
      const pending = {...prior.pending};
      for (const key of [id,...(folder.items[id].partIds || [])]) pending[key] = generateId('removed');
      next.davRemovals = { ...prior, pending };
    }
    return next;
  }

  function getCaptureState() {
    const local = GM_getValue(STORAGE_KEYS.captureState + ':' + domain, null);
    if (local) return local;
    return GM_getValue(STORAGE_KEYS.captureState, {
      running: false,
      baseUrl: '',
      page: 1,
      maxPages: 1,
      folderId: null,
    });
  }

  function setCaptureState(next) {
    GM_setValue(STORAGE_KEYS.captureState + ':' + domain, next);
    const legacy = GM_getValue(STORAGE_KEYS.captureState, null);
    if (legacy?.running && legacy.baseUrl?.startsWith(domain + '/')) {
      GM_setValue(STORAGE_KEYS.captureState, { ...legacy, running: false });
    }
  }

  function clearCaptureState() {
    setCaptureState({
      running: false,
      baseUrl: '',
      page: 1,
      maxPages: 1,
      folderId: null,
    });
  }

  let captureJob = null;

  function renderCapture(task = getCaptureState()) {
    const own = task.background && task.baseUrl === captureBase(location.href) && task.folderId === getActiveFolderId();
    for (const btn of document.querySelectorAll('.jm-id-start')) {
      btn.textContent = task.background && task.running ? '暂停获取 ID' :
        own && task.paused ? '继续获取 ID' : '获取 ID';
    }
    for (const line of document.querySelectorAll('.jm-id-progress')) {
      line.hidden = !task.background || (!task.running && !task.paused && !own);
      if (line.hidden) continue;
      const status = task.running ? '获取中' : task.paused ? '已暂停' : '完成';
      line.textContent = '列表' + status + ' · ' + location.host + ' · ' + task.folderName +
        ' · 第 ' + task.page + '/' + task.maxPages + ' 页 · 新增 ' + task.added +
        ' 部 · 间隔 ' + task.interval + ' 毫秒' + (task.reason ? ' · ' + task.reason : '');
    }
  }

  function saveCapture(task) {
    setCaptureState(task);
    renderCapture(task);
  }

  function pauseCapture(reason = '手动暂停') {
    const task = getCaptureState();
    saveCapture({ ...task, running: false, paused: true, reason });
    captureJob?.abort();
  }

  function startCapture(combined) {
    const old = getCaptureState();
    if (old.running && old.background) return pauseCapture();
    if (!ensureFolderExists() || !isDomainApproved()) return;
    const folder = getActiveFolder();
    if (!folder) return;
    const baseUrl = captureBase(location.href);
    const continuation = old.background && old.paused && old.baseUrl === baseUrl && old.folderId === folder.id;
    if (!continuation && !document.querySelector('[id^="favorites_album_"]')) {
      return notify('请先打开站点的收藏列表页。');
    }
    const active = readMetadataRun();
    if (combined && active?.status === 'running' && (active.folderId !== folder.id || active.origin !== domain)) {
      return notify('已有其他资料任务，请先暂停，或选择仅获取 ID。');
    }
    const task = {
      ...(continuation ? old : { page: 1, maxPages: getMaxPages(), added: 0 }),
      background: true, running: true, paused: false, token: generateId('list'),
      reason: '', baseUrl, folderId: folder.id, folderName: folder.name, combined,
      interval: getSettings().listInterval,
    };
    saveCapture(task);
    void runCapture(task);
  }

  async function runCapture(task) {
    if (captureJob || !isDomainApproved() || task.baseUrl !== captureBase(location.href)) return;
    const execute = async () => {
      const job = captureJob = new AbortController();
      const owns = () => {
        const current = getCaptureState();
        return !job.signal.aborted && current.running && current.token === task.token && isDomainApproved();
      };
      try {
        while (owns()) {
          const url = new URL(task.baseUrl);
          url.searchParams.set('page', String(task.page));
          let root = document;
          if (getCurrentPage() !== task.page || task.baseUrl !== captureBase(location.href)) {
            const timeout = setTimeout(() => job.abort(), getSettings().requestTimeout * 1000);
            try {
              const response = await fetch(url.href, { credentials:'same-origin', mode:'same-origin', signal:job.signal });
              if (!response.ok) throw Error('HTTP ' + response.status + '，请稍后继续');
              const final = new URL(response.url);
              if (captureBase(final.href) !== task.baseUrl || Number(final.searchParams.get('page') || 1) !== task.page) {
                throw Error('页面发生跳转，请检查是否已登录');
              }
              root = new DOMParser().parseFromString(await response.text(), 'text/html');
            } finally { clearTimeout(timeout); }
          }
          if (!owns()) return;
          const items = captureCurrentPage(root);
          if (!items.length) throw Error('未读到收藏，请检查页面或登录状态');
          const folder = getFolders().find(f => f.id === task.folderId);
          if (!folder) { clearCaptureState(); renderCapture(); return; }
          const merged = addItemsToFolder(folder, items);
          task.combined = getCaptureState().combined;
          task.added += merged.order.length - folder.order.length;
          updateFolder(merged);
          task.maxPages = Math.max(task.maxPages, getMaxPages(root, url.href),
            task.page + Number(hasPrevnextButton(root, url.href, task.page)));
          task.running = task.page < task.maxPages;
          if (task.running) task.page++;
          saveCapture(task);
          refreshFolderList();
          refreshGrid();
          if (task.combined && !metadataJob && readMetadataRun()?.status !== 'running') {
            void fillMetadata(null, false, task.folderId);
          }
          if (!task.running) { notify('列表获取完成，本次新增 ' + task.added + ' 部。'); return; }
          await waitMetadata(task.interval, job.signal);
          if (owns()) task.combined = getCaptureState().combined;
        }
      } catch (error) {
        const current = getCaptureState();
        if (current.running && current.token === task.token) {
          pauseCapture(job.signal.aborted ? '请求超时' : error.message);
          const run = readMetadataRun();
          if (current.combined && run?.status === 'running' && run.origin === domain &&
              run.folderId === current.folderId && /^HTTP (401|403|429)/.test(error.message)) {
            writeMetadataRun({ ...run, owner:'', status:'paused', reason:error.message });
            metadataJob?.abort();
          }
        }
      } finally { captureJob = null; }
    };
    if (navigator.locks?.request) {
      await navigator.locks.request('jmcomic-list', { ifAvailable: true }, lock => lock && execute());
    } else await execute();
  }

  function detachCombined(folderId) {
    const task = getCaptureState();
    if (task.background && task.combined && task.folderId === folderId) {
      saveCapture({ ...task, combined: false });
    }
  }

  function processCaptureState() {
    const captureState = getCaptureState();
    if (captureState.background) {
      renderCapture(captureState);
      if (captureState.running && captureState.baseUrl === captureBase(location.href) && window.top === window.self) {
        void runCapture(captureState);
      }
      return;
    }
    if (!captureState.running) {
      return;
    }

    const currentPage = getCurrentPage();
    // Capture state is shared by all tabs. Only the expected list and page may advance it.
    if (!captureState.baseUrl || captureBase(window.location.href) !== captureBase(captureState.baseUrl)
        || currentPage !== Number(captureState.page)) return;
    const maxPages = Math.max(Number(captureState.maxPages) || 1, getMaxPages());
    const items = captureCurrentPage();
    const folders = getFolders();
    const targetFolder = folders.find((folder) => folder.id === captureState.folderId);
    if (!targetFolder) {
      notify('目标文件夹不存在，已停止获取。');
      clearCaptureState();
      return;
    }

    const updatedFolder = addItemsToFolder(targetFolder, items);
    updateFolder(updatedFolder);

    if (currentPage >= maxPages) {
      if (hasPrevnextButton()) {
        setCaptureState({
          ...captureState,
          page: currentPage + 1,
          maxPages: currentPage + 1,
        });
        navigateToPage(currentPage + 1);
        return;
      }
      notify(`获取完成，共 ${updatedFolder.order.length} 条。`);
      clearCaptureState();
      refreshGrid();
      return;
    }

    setCaptureState({
      ...captureState,
      page: currentPage + 1,
      maxPages,
    });
    navigateToPage(currentPage + 1);
  }

  function ensureDefaultFolder() {
    const folders = getFolders();
    if (folders.length && !folders.some(f => f.id === getActiveFolderId())) setActiveFolderId(folders[0].id);
    if (folders.length === 0) {
      const id = generateId('folder');
      const folder = {
        id,
        name: '默认文件夹',
        createdAt: Date.now(),
        items: {},
        order: [],
      };
      setFolders([folder]);
      setActiveFolderId(id);
    }
  }

  function createFolder(name) {
    const folders = getFolders();
    if (folders.some(f => f.name === name)) return notify('已有同名文件夹，请换一个名称。');
    const id = generateId('folder');
    const folder = {
      id,
      name,
      createdAt: Date.now(),
      items: {},
      order: [],
    };
    setFolders([...folders, folder]);
    setActiveFolderId(id);
    refreshFolderList();
    refreshGrid();
  }

  function renameFolder(id,raw) {
    const name = raw.trim();
    const folders = getFolders();
    const folder = folders.find(f => f.id === id);
    if (!folder) return notify('文件夹已不存在，请刷新。');
    if (!name || /[\r\n]/.test(name)) return notify('请填写有效的文件夹名称。');
    if (name === folder.name) return refreshFolderList();
    if (folders.some(f => f.name === name)) return notify('已有同名文件夹，请换一个名称。');
    const auto = davAuto(), old = folder.name;
    if (davBusy || davLock()?.until > Date.now()) return notify('同步中，请稍后改名。');
    if (auto && (auto.scope.all || auto.scope.names.includes(old))) {
      auto.library ||= generateId('library');
      if (folder.davLink?.key !== auto.library) folder.davLink = {key:auto.library,name:old};
      auto.scope.names = auto.scope.names.map(n => n === old ? name : n);
      GM_setValue(STORAGE_KEYS.davAuto,auto);
    }
    folder.name = name;
    setFolders(folders);
    updateDavNames(old,name);
    refreshFolderList();
    refreshGrid();
    notify('已改名为「' + name + '」。');
  }

  function deleteFolder(id) {
    const folders = getFolders().filter((folder) => folder.id !== id);
    setFolders(folders);
    if (getActiveFolderId() === id) {
      setActiveFolderId(folders[0]?.id || null);
    }
    refreshFolderList();
    refreshGrid();
  }

  function switchFolder(id) {
    setActiveFolderId(id);
    refreshFolderList();
    refreshGrid();
  }

  function buildHeader(container) {
    const settings = getSettings();
    const header = document.createElement('div');
    header.className = 'jm-header';
    const title = document.createElement('div');
    title.className = 'jm-title';
    title.textContent = settings.headerTitle;
    const actions = document.createElement('div');
    actions.className = 'jm-header-actions';
    const maximize = document.createElement('button');
    maximize.type = 'button';
    maximize.textContent = '⬜';
    maximize.title = '切换全屏';
    maximize.setAttribute('aria-label','切换全屏');
    maximize.addEventListener('click', () => toggleFullscreen(container));
    const minimize = document.createElement('button');
    minimize.type = 'button';
    minimize.textContent = '—';
    minimize.title = '最小化或还原';
    minimize.setAttribute('aria-label',minimize.title);
    minimize.addEventListener('click', () => setMinimized(container, !container.classList.contains('minimized')));
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label','关闭悬浮窗');
    close.addEventListener('click', () => {
      setMainWindowVisible(false);
    });
    actions.append(maximize, minimize, close);
    header.append(title, actions);
    container.appendChild(header);
    makeDraggable(container, header);
  }

  let helpTip = null;
  function help(text) {
    const button = document.createElement('button');
    button.className = 'jm-help';
    button.type = 'button';
    button.textContent = '?';
    button.setAttribute('aria-label', '帮助：' + text);
    const hide = () => {
      if (helpTip?.owner === button) { helpTip.remove(); helpTip = null; }
    };
    const show = () => {
      helpTip?.remove();
      helpTip = document.createElement('div');
      helpTip.owner = button;
      helpTip.className = 'jm-help-tip';
      helpTip.setAttribute('role', 'tooltip');
      helpTip.textContent = text;
      document.body.appendChild(helpTip);
      const r = button.getBoundingClientRect();
      helpTip.style.left = Math.max(6, Math.min(innerWidth - helpTip.offsetWidth - 6, r.left - 10)) + 'px';
      helpTip.style.top = (r.bottom + helpTip.offsetHeight + 12 < innerHeight ? r.bottom + 6 : Math.max(4,r.top - helpTip.offsetHeight - 6)) + 'px';
    };
    button.addEventListener('mouseenter', show);
    button.addEventListener('mouseleave', hide);
    button.addEventListener('focus', show);
    button.addEventListener('blur', hide);
    button.addEventListener('click', show);
    button.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    return button;
  }

  const tuning = {
    pageCutoff: ['页数分段上限（页）',1,200,'每 20 页一档，超过此值合为一档。更改后清除已选页数分段。'],
    metadataInterval: ['详情间隔（毫秒）',500,60000,'每部作品返回后再等这么久，数值越大越慢。'],
    listInterval: ['列表间隔（毫秒）',500,60000,'获取下一页 ID 前的等待时间。'],
    requestTimeout: ['请求超时（秒）',3,120,'单次请求超时后保留旧资料。'],
    failureLimit: ['连续失败暂停（次）',1,20,'遇到 401、403、429 会直接暂停。'],
    saveBatch: ['合并写入（部）',1,100,'每部都会记录进度，分批合并可减少大收藏库写入。'],
    thumbWidth: ['卡片宽度（像素）',120,450,'宽度越小，每行能容纳的作品越多。'],
    thumbHeight: ['封面高度（像素）',100,600,'画廊会根据可用高度调整行数。'],
    wheelDelay: ['滚轮间隔（毫秒）',50,1500,'防止触控板一次滑动连翻多页。'],
  };

  function tuned(key, value) {
    const [,min,max] = tuning[key];
    return value === '' || !Number.isFinite(Number(value)) ? DEFAULT_SETTINGS[key] :
      Math.min(max, Math.max(min, Math.round(Number(value))));
  }

  function rememberView() {
    if (!getSettings().rememberLibrary || !isUiMemoryEnabled()) return;
    const { scope, group, open, selected, min, max, find, exclude, cutoff, anyTags, anyExcludedTags } = library;
    persistUiMemory({ view: { scope, group, open, selected, min, max, find, exclude, cutoff, anyTags, anyExcludedTags,
      likeMin:library.likeMin, likeMax:library.likeMax,
      folderId: getActiveFolderId(), query: state.searchQuery, page: state.uiPage, capacity: state.uiPerPage } });
  }

  function buildTabs(container) {
    const tabs = document.createElement('div');
    tabs.className = 'jm-tabs';
    const tabButtons = [
      { id: 'albums', label: '画廊列表' },
      { id: 'folders', label: '文件夹管理' },
      { id: 'trusted-domains', label: '信任域名管理' },
      { id: 'export', label: '导入/导出' },
      { id: 'settings', label: '设置' },
    ];
    const content = document.createElement('div');
    content.className = 'jm-tab-content';

    tabButtons.forEach((tab, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label',tab.label);
      const wide = document.createElement('span'), compact = document.createElement('span');
      wide.textContent = tab.label;
      compact.textContent = ['画廊','文件夹','域名','备份','设置'][index];
      compact.className = 'jm-phone-only';
      wide.className = 'jm-wide-only';
      button.append(wide,compact);
      button.dataset.tab = tab.id;
      if (index === 0) {
        button.classList.add('active');
      }
      button.addEventListener('click', () => {
        if (getSettings().rememberLibrary) persistUiMemory({ panel: tab.id });
        tabs.querySelectorAll('button').forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');
        content.querySelectorAll('.jm-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.panel === tab.id);
        });
      });
      tabs.appendChild(button);
    });

    container.append(tabs, content);
    buildAlbumsPanel(content);
    buildFolderPanel(content);
    buildTrustedDomainPanel(content);
    buildExportPanel(content);
    buildSettingsPanel(content);
    const memory = isUiMemoryEnabled() && getSettings().rememberLibrary && getUiMemory();
    if (memory?.panel) [...tabs.children].find(b => b.dataset.tab === memory.panel)?.click();
    const albums = content.querySelector('[data-panel="albums"]');
    for (const event of ['input','change','click','wheel']) {
      albums.addEventListener(event, e => {
        if (e.type === 'wheel' && !e.defaultPrevented) return;
        queueMicrotask(rememberView);
      });
    }
    content.addEventListener('scroll', () => { helpTip?.remove(); helpTip = null; }, true);
  }

  const library = {
    exclude: false, cutoff: 100, anyTags: false, anyExcludedTags: true,
    scope: 'all', group: 'tags', open: false, selected: [], min: '', max: '',
    folderId: undefined, find: '', likeMin:'', likeMax:'', limit: 60,
  };

  function fold(value) {
    return String(value ?? '').normalize('NFKC').toLowerCase();
  }

  const filterNames = { ...facetNames, likeBand:'喜欢数', pageBand: '页数分段' };
  const likeBands = [[10000,'1 万及以上'],[5000,'5000–9999'],[1000,'1000–4999'],
    [500,'500–999'],[100,'100–499'],[0,'0–99'],[null,'喜欢数未知']];

  function likeCount(raw) {
    const text = fold(raw).trim().replace(/[\s,]/g,'');
    const match = text.match(/^(?:喜欢|喜歡|likes?)?[:：]?(\d+(?:\.\d+)?)([kmb万萬亿億]?)\+?$/);
    if (!match) return null;
    const scale = {k:1e3,m:1e6,b:1e9,'万':1e4,'萬':1e4,'亿':1e8,'億':1e8};
    const value = Math.round(Number(match[1]) * (scale[match[2]] || 1));
    return Number.isSafeInteger(value) ? value : null;
  }

  function likeBand(raw) {
    const value = likeCount(raw);
    return likeBands.find(([min]) => value === null ? min === null : value >= min)[1];
  }

  function pageBand(pages) {
    if (!Number.isSafeInteger(pages) || pages < 1) return '页数未知';
    if (pages > library.cutoff) return '大于 ' + library.cutoff + ' 页';
    const start = Math.floor((pages - 1) / 20) * 20 + 1;
    const end = Math.min(start + 19, library.cutoff);
    return (start === end ? start : start + '–' + end) + ' 页';
  }

  function fieldValues(item, key) {
    if (key === 'pageBand') return [pageBand(item?.pages)];
    if (key === 'likeBand') return [likeBand(item?.likes)];
    const v = key === 'title' ? cleanTitle(item?.title) : item?.[key];
    return Array.isArray(v) ? v : v == null || v === '' ? [] : [String(v)];
  }

  function matchesLibrary(item, id, keyword, countingGroup = '') {
    if (library.likeMin || library.likeMax) {
      const likes = likeCount(item?.likes);
      if (likes === null || likes < Number(library.likeMin) ||
          (library.likeMax && likes > Number(library.likeMax))) return false;
    }
    if ((library.min || library.max) && (!item?.pages ||
        item.pages < Number(library.min) || (library.max && item.pages > Number(library.max)))) return false;
    let needsBand = false, matchedBand = false;
    let needsLikes = false, matchedLikes = false;
    let needsTag = false, matchedTag = false;
    let hasExcludedTags = false, matchesAllExcluded = true;
    for (const { key, value, exclude } of library.selected) {
      if (key === countingGroup && (key === 'pageBand' || key === 'likeBand' ||
          (key === 'tags' && (exclude ? !library.anyExcludedTags : library.anyTags)))) continue;
      const matches = fieldValues(item, key).includes(value);
      if (exclude && key === 'tags' && !library.anyExcludedTags) {
        hasExcludedTags = true;
        matchesAllExcluded &&= matches;
      } else if (exclude) {
        if (matches) return false;
      } else if (key === 'likeBand') {
        needsLikes = true;
        matchedLikes ||= matches;
      } else if (key === 'pageBand') {
        needsBand = true;
        matchedBand ||= matches;
      } else if (key === 'tags' && library.anyTags) {
        needsTag = true;
        matchedTag ||= matches;
      } else if (!matches) return false;
    }
    if ((hasExcludedTags && matchesAllExcluded) || (needsBand && !matchedBand) ||
        (needsLikes && !matchedLikes) || (needsTag && !matchedTag)) return false;
    if (!keyword) return true;
    const keys = library.scope === 'all' ? ['id', 'title', ...Object.keys(detailLabels)] : [library.scope];
    return keys.some(key => key === 'id' ? String(id).includes(keyword) || item?.partIds?.some(part => part.includes(keyword))
      : fieldValues(item, key).some(value => fold(value).includes(keyword)));
  }

  function resetLibrary(keepModes = false) {
    if (!keepModes) Object.assign(library, { anyTags: false, anyExcludedTags: true });
    Object.assign(library, { scope: 'all', selected: [], exclude: false, min: '', max: '', likeMin:'', likeMax:'', find: '', limit: 60 });
    state.searchQuery = '';
    state.uiPage = 1;
  }

  function choice(label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  }

  function changeFilter() {
    state.uiPage = 1;
    library.limit = 60;
    refreshGrid();
  }

  function toggleFacet(key, value, exclude = false) {
    const index = library.selected.findIndex(f => f.key === key && f.value === value);
    if (index < 0) library.selected.push({ key, value, exclude });
    else if (Boolean(library.selected[index].exclude) === exclude) library.selected.splice(index, 1);
    else library.selected[index].exclude = exclude;
    library.find = '';
    changeFilter();
  }

  function buildFilters(tools, search) {
    const scope = document.createElement('select');
    scope.className = 'jm-scope';
    scope.setAttribute('aria-label', '搜索范围');
    for (const [value, label] of Object.entries({ all: '综合搜索', title: '标题', id: 'ID', ...detailLabels })) {
      scope.add(new Option(label, value));
    }
    scope.addEventListener('change', () => { library.scope = scope.value; changeFilter(); });
    const drawer = document.createElement('div');
    drawer.className = 'jm-filter-box';
    drawer.innerHTML = `
      <div class="jm-filter-active"></div>
      <div class="jm-filter-drawer">
        <div class="jm-filter-head">
          <div class="jm-filter-mode" role="group" aria-label="筛选方式"></div>
          <div class="jm-groups"></div>
          <div class="jm-tag-logic">
            <label><input type="checkbox" class="jm-any-tags"> 包含广泛匹配</label>
            <label><input type="checkbox" class="jm-any-excluded-tags"> 排除广泛匹配</label>
          </div>
          <input class="jm-find" type="search" aria-label="查找筛选项" placeholder="查找筛选项">
          <label>页数 <input type="number" min="1" data-bound="min" aria-label="最少页数" placeholder="最少">
          至 <input type="number" min="1" data-bound="max" aria-label="最多页数" placeholder="最多"></label>
          <div class="jm-like-range"><label>喜欢数 <input type="number" min="0" data-bound="likeMin" aria-label="最少喜欢数" placeholder="最少">
          至 <input type="number" min="0" data-bound="likeMax" aria-label="最多喜欢数" placeholder="最多"></label></div>
        </div>
        <div class="jm-options"></div>
      </div>`;
    const toggle = choice('高级筛选', () => { library.open = !library.open; refreshGrid(); });
    toggle.className = 'jm-advanced';
    const clear = choice('重置', () => { resetLibrary(); refreshGrid(); });
    clear.className = 'jm-clear-filters';
    clear.title = '清除关键词、搜索范围和高级筛选，保留排序规则';
    tools.prepend(scope);
    search.after(toggle, help('普通条件须同时满足，多个页数段取并集。标签的包含与排除可分别设置。'), clear);
    const modes = drawer.querySelector('.jm-filter-mode');
    for (const [label, exclude] of [['包含',false],['排除',true]]) {
      const mode = choice(label, () => {
        library.exclude = exclude;
        renderOptions(drawer);
      });
      mode.dataset.mode = exclude ? 'exclude' : 'include';
      modes.append(mode);
    }
    modes.append(help('先选包含或排除，再点筛选项。点上方已选条件可撤销。'));
    for (const [selector, key, tip] of [
      ['.jm-any-tags', 'anyTags', '开启时含任一选中标签即可，关闭时须全部包含。'],
      ['.jm-any-excluded-tags', 'anyExcludedTags', '开启时命中任一排除标签就剔除，关闭时只剔除同时含全部排除标签的作品。'],
    ]) {
      const input = drawer.querySelector(selector);
      input.parentElement.after(help(tip));
      input.addEventListener('change', () => {
        library[key] = input.checked;
        changeFilter();
      });
    }
    for (const [key, label] of Object.entries(filterNames)) {
      const button = choice(label, () => {
        library.group = key;
        library.find = '';
        library.limit = 60;
        refreshGrid();
      });
      button.dataset.group = key;
      drawer.querySelector('.jm-groups').append(button);
    }
    drawer.querySelector('.jm-find').addEventListener('input', e => {
      library.find = e.target.value;
      library.limit = 60;
      renderOptions(drawer);
    });
    drawer.querySelectorAll('[data-bound]').forEach(input => {
      input.addEventListener('input', () => {
        library[input.dataset.bound] = input.value;
        changeFilter();
      });
    });
    return drawer;
  }

  function renderOptions(box) {
    const list = box.querySelector('.jm-options');
    for (const mode of box.querySelectorAll('[data-mode]')) {
      mode.setAttribute('aria-pressed', (mode.dataset.mode === 'exclude') === library.exclude);
    }
    list.classList.toggle('jm-excluding', library.exclude);
    const group = library.group;
    const needle = fold(library.find.trim());
    const entries = (box.choices || []).filter(([name]) => fold(name).includes(needle));
    const offset = list.scrollTop;
    list.replaceChildren();
    for (const [name, count] of entries.slice(0, library.limit)) {
      const selected = library.selected.find(s => s.key === group && s.value === name);
      const chip = choice(name, () => toggleFacet(group, name, library.exclude));
      chip.setAttribute('aria-pressed', Boolean(selected));
      chip.classList.toggle('jm-negative', Boolean(selected?.exclude));
      chip.title = (selected && Boolean(selected.exclude) === library.exclude ? '取消' : '') +
        (library.exclude ? '排除' : '包含') + ' · ' + name + '（' + count + ' 部）';
      const badge = document.createElement('span');
      badge.textContent = count;
      chip.append(badge);
      list.append(chip);
    }
    if (!entries.length) list.textContent = needle ? '没有匹配的选项' : '当前结果没有可用的' + filterNames[group] + '，可尝试补全资料。';
    if (entries.length > library.limit) list.append(choice('更多（剩余 ' + (entries.length - library.limit) + '）', () => {
      library.limit += 60;
      renderOptions(box);
    }));
    list.scrollTop = library.limit > 60 ? offset : 0;
  }

  function renderFilters(panel, folder, ids) {
    const box = panel.querySelector('.jm-filter-box');
    if (!box) return;
    const search = panel.querySelector('.jm-album-tools input');
    if (search !== document.activeElement && search.value.trim() !== state.searchQuery) search.value = state.searchQuery;
    panel.querySelector('.jm-scope').value = library.scope;
    const toggle = panel.querySelector('.jm-advanced');
    toggle.setAttribute('aria-expanded', library.open);
    toggle.textContent = library.open ? '收起筛选' : '高级筛选';
    const active = box.querySelector('.jm-filter-active');
    active.replaceChildren();
    if (state.sortStages) {
      const summary = state.sortStages.map(s => {
        const keys = s.rules.map(r => sortFields[r.field] + (r.asc ? '↑' : '↓')).join(' › ');
        const bounds = Object.entries(sortBounds).filter(([k])=>s[k+'Min'] != null || s[k+'Max'] != null)
          .map(([k,label]) => label + (s[k+'Min'] ?? '不限') + '–' + (s[k+'Max'] ?? '不限'));
        const keep = s.keep === 'all' ? '' : ' 前' + s.limit + (s.keep === 'count' ? '部' : '%');
        return [...bounds,keys].join(' · ') + keep;
      }).join(' → ');
      const edit = choice(summary, () => panel.querySelector('.jm-sort-open').click());
      edit.className = 'jm-sort-summary';
      edit.title = summary;
      active.append(edit);
    }
    for (const { key, value, exclude = false } of library.selected) {
      const prefix = exclude ? (key === 'tags' && !library.anyExcludedTags ? '联合排除 ' : '排除 ') :
        key === 'tags' && library.anyTags ? '任一' : '';
      const chip = choice(prefix + filterNames[key] + ' · ' + value + ' ×',
        () => toggleFacet(key, value, exclude));
      chip.classList.toggle('jm-negative', exclude);
      active.append(chip);
    }
    if (library.min || library.max) active.append(choice((library.min || 1) + '–' + (library.max || '不限') + ' 页 ×', () => {
      library.min = library.max = '';
      changeFilter();
    }));
    if (library.likeMin || library.likeMax) active.append(choice('喜欢数 ' + (library.likeMin || 0) + '–' + (library.likeMax || '不限') + ' ×', () => {
      library.likeMin = library.likeMax = '';
      changeFilter();
    }));
    box.querySelector('.jm-filter-drawer').hidden = !library.open;
    if (!library.open) { box.choices = []; return; }
    box.querySelector('.jm-tag-logic').hidden = library.group !== 'tags';
    box.querySelector('.jm-like-range').hidden = library.group !== 'likeBand';
    box.querySelector('.jm-any-tags').checked = library.anyTags;
    box.querySelector('.jm-any-excluded-tags').checked = library.anyExcludedTags;
    box.querySelectorAll('[data-bound]').forEach(el => { if (el.value !== library[el.dataset.bound]) el.value = library[el.dataset.bound]; });
    box.querySelector('.jm-find').value = library.find;
    for (const btn of box.querySelectorAll('[data-group]')) {
      btn.setAttribute('aria-pressed', btn.dataset.group === library.group);
    }
    const counts = new Map();
    const bands = library.group === 'pageBand';
    const keyword = fold(state.searchQuery);
    // Keep alternatives available even when they share no works with the first selection.
    const union = bands || library.group === 'likeBand' || (library.group === 'tags' && (library.anyTags || !library.anyExcludedTags));
    const sourceIds = union && library.selected.some(f => f.key === library.group) && folder
      ? folder.order.filter(id => matchesLibrary(folder.items[id], id, keyword, library.group)) : ids;
    for (const id of sourceIds) {
      for (const name of new Set(fieldValues(folder.items[id], library.group))) {
        counts.set(name, (counts.get(name) || 0) + 1);
      }
    }
    if (library.group === 'likeBand') {
      box.choices = likeBands.filter(([,name])=>counts.has(name)).map(([,name])=>[name,counts.get(name)]);
    } else if (bands) {
      const order = [];
      for (let n = 1; n <= library.cutoff; n += 20) order.push(pageBand(n));
      order.push(pageBand(library.cutoff + 1), pageBand(null));
      box.choices = order.filter(name => counts.has(name)).map(name => [name, counts.get(name)]);
    } else {
      box.choices = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'));
    }
    renderOptions(box);
  }

  function showSortEditor(panel, apply) {
    const dialog = document.createElement('dialog');
    dialog.className = 'jm-details jm-sort-dialog';
    dialog.setAttribute('aria-label','组合排序');
    dialog.innerHTML = `
      <div class="jm-sort-head"><strong>组合排序</strong><span>从上往下比较，遇到并列再看下一条。下一阶段只排上一步留下的作品。</span></div>
      <div class="jm-sort-body"><div class="jm-stages"></div></div>
      <div class="jm-sort-footer"><div role="status"></div><div class="jm-sort-actions"></div></div>`;
    const body = dialog.querySelector('.jm-sort-body');
    const list = dialog.querySelector('.jm-stages');
    const status = dialog.querySelector('[role=status]');
    const folder = getActiveFolder();
    const matches = folder ? libraryMatches(folder) : [];
    let draft = state.sortStages ? JSON.parse(JSON.stringify(state.sortStages)) : [newSortStage()];
    function preview() {
      try {
        const stages = validateStages(draft);
        const counts = [matches.length];
        rankLibrary(folder, matches.slice(), stages, counts);
        status.textContent = '预览　' + counts.join(' → ') + ' 部';
        status.classList.remove('jm-sort-error');
        return stages;
      } catch (error) {
        status.textContent = error.message;
        status.classList.add('jm-sort-error');
        return null;
      }
    }
    function menu(label, options, current, onChange) {
      const select = document.createElement('select');
      select.setAttribute('aria-label', label);
      for (const [key, name] of Object.entries(options)) select.add(new Option(name,key));
      select.value = current;
      select.addEventListener('change', () => onChange(select.value));
      return select;
    }
    function number(label, stage, key, placeholder) {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.placeholder = placeholder;
      input.setAttribute('aria-label', label);
      input.value = stage[key] ?? '';
      input.addEventListener('input', () => { stage[key] = input.value.trim(); preview(); });
      return input;
    }
    function controls(row, array, i, name, stageIndex) {
      for (const [symbol, action, delta] of [['↑','上移',-1],['↓','下移',1],['×','删除',0]]) {
        const button = choice(symbol, () => {
          const [moved] = array.splice(i,1);
          if (delta) array.splice(i+delta,0,moved);
          draw(array === draft ? i+delta : stageIndex, array === draft ? null : i+delta);
        });
        button.disabled = delta ? !array[i+delta] : array.length === 1;
        button.title = action + name;
        button.setAttribute('aria-label',button.title);
        row.append(button);
      }
    }
    function draw(focusStage, focusRule) {
      list.replaceChildren();
      draft.forEach((stage, i) => {
        const box = document.createElement('div');
        box.className = 'jm-stage';
        box.innerHTML = `<div class="jm-stage-head"><strong>阶段 ${i+1}</strong></div>
          <details><summary>限定页数和喜欢数</summary></details>
          <div class="jm-rules"></div><div class="jm-keep"></div>`;
        controls(box.firstElementChild,draft,i,'阶段',i);
        const bounds = box.querySelector('details');
        bounds.open = stage.expanded ?? Object.keys(sortBounds).some(k => stage[k+'Min'] != null || stage[k+'Max'] != null);
        bounds.addEventListener('toggle',()=> { stage.expanded = bounds.open; });
        for (const [field, label] of Object.entries(sortBounds)) {
          const row = document.createElement('div');
          row.className = 'jm-sort-bounds';
          row.append(label, number(label+'下限',stage,field+'Min','不限'), '至',
            number(label+'上限',stage,field+'Max','不限'));
          bounds.append(row);
        }
        const rules = box.querySelector('.jm-rules');
        const available = Object.keys(sortFields).filter(k => !stage.rules.some(r => r.field === k));
        stage.rules.forEach((rule, j) => {
          const row = document.createElement('div');
          row.className = 'jm-sort-rule';
          const field = menu('第 '+(j+1)+' 排序条件',sortFields,rule.field, key => {
            rule.field = key;
            rule.asc = key !== 'likes';
            draw(i,j);
          });
          for (const option of field.options) option.disabled = option.value !== rule.field && !available.includes(option.value);
          row.append(field, menu('第 '+(j+1)+' 排序方向',{asc:'升序',desc:'降序'},rule.asc?'asc':'desc', direction => {
            rule.asc = direction === 'asc';
            preview();
          }));
          controls(row,stage.rules,j,'条件',i);
          rules.append(row);
        });
        if (available.length) rules.append(choice('＋ 添加排序条件', () => {
          const field = ['likes','pages'].find(k => available.includes(k)) || available[0];
          stage.rules.push({field,asc:field !== 'likes'});
          draw(i,stage.rules.length-1);
        }));
        const keep = box.querySelector('.jm-keep');
        const limit = number('保留量',stage,'limit','数量');
        function syncLimit() {
          limit.hidden = stage.keep === 'all';
          limit.placeholder = stage.keep === 'percent' ? '1–100' : '数量';
        }
        keep.append('保留', menu('保留方式',{all:'全部',count:'前 N 部',percent:'前 N %'}, stage.keep, mode => {
          stage.keep = mode;
          syncLimit();
          preview();
        }),limit);
        syncLimit();
        list.append(box);
      });
      preview();
      if (focusStage != null) {
        const target = list.children[Math.min(focusStage,draft.length-1)];
        const rows = target.querySelectorAll('.jm-sort-rule');
        const el = focusRule == null ? target.firstElementChild : rows[Math.min(focusRule,rows.length-1)];
        el.scrollIntoView({block:'nearest'});
      }
    }
    body.append(choice('＋ 添加阶段', () => {
      draft.push(newSortStage('pages',true));
      draw(draft.length-1);
      body.scrollTop = body.scrollHeight;
    }));
    dialog.querySelector('.jm-sort-actions').append(
      choice('恢复默认', () => { draft = [newSortStage('addedAt',true)]; draw(0); }),
      choice('取消', () => dialog.close()),
      choice('应用排序', () => {
        const stages = preview();
        if (!stages) return;
        dialog.close();
        apply(stages);
      }));
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    draw();
    panel.append(dialog);
    dialog.showModal();
  }

  function showBookDetails(card, item, id) {
    const dialog = document.createElement('dialog');
    dialog.className = 'jm-details';
    dialog.setAttribute('aria-label', '作品资料');
    const heading = document.createElement('h3');
    heading.textContent = cleanTitle(item?.title) || '作品 ' + id;
    const close = choice('关闭', () => dialog.close());
    const list = document.createElement('dl');
    for (const [key, label] of Object.entries({ id: '作品 ID', partIds:'已合并分篇 ID', ...detailLabels })) {
      const values = key === 'id' ? [id] : key === 'partIds' ?
        (item.partIds || []).map(part => [part,item.partTitles?.[part]].filter(Boolean).join(' ')) : fieldValues(item, key);
      if (!values.length) continue;
      const term = document.createElement('dt');
      term.textContent = label;
      const row = document.createElement('dd');
      if (Object.hasOwn(facetNames, key)) {
        for (const value of values) {
          const selected = library.selected.some(f => f.key === key && f.value === value);
          const filter = choice((selected ? '✓ ' : '') + value, () => {
            dialog.close();
            library.group = key;
            toggleFacet(key, value);
          });
          filter.title = selected ? '取消此筛选' : '按此项筛选';
          row.append(filter);
        }
      } else row.textContent = values.join('、');
      list.append(term, row);
    }
    dialog.append(close, heading, list);
    if (!item?.detailVersion) dialog.append('资料不完整，可打开作品页或点击「补全资料」。');
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    card.closest('.jm-panel').append(dialog);
    dialog.showModal();
  }

  function showMergeRecords(panel) {
    const dialog = document.createElement('dialog');
    dialog.className = 'jm-details jm-merges';
    dialog.setAttribute('aria-label','合并记录');
    dialog.innerHTML = '<h3>合并记录</h3><div class="jm-form-row"><select aria-label="合并记录文件夹"></select>' +
      '<input type="search" placeholder="搜索分篇或主作品的 ID、标题" aria-label="搜索合并记录"></div>' +
      '<div class="jm-merge-summary" role="status"></div><div class="jm-merge-list"></div>';
    dialog.prepend(choice('关闭',()=>dialog.close()));
    const select = dialog.querySelector('select'), search = dialog.querySelector('input');
    const list = dialog.querySelector('.jm-merge-list'), summary = dialog.querySelector('.jm-merge-summary');
    const records = [];
    const minimizeOnAlbum = getSettings().minimizeOnAlbum;
    select.add(new Option('全部文件夹',''));
    for (const folder of getFolders()) {
      select.add(new Option(folder.name,folder.id));
      for (const id of folder.order) {
        const item = folder.items[id];
        if (!item?.partIds?.length) continue;
        const main = [id,cleanTitle(item.title)].filter(Boolean).join(' ');
        for (const part of new Set(item.partIds)) {
          if (part === id || !/^\d+$/.test(part)) continue;
          const original = [part,cleanTitle(item.partTitles?.[part])].filter(Boolean).join(' ');
          records.push({folder:folder.id,name:folder.name,id,main,original,query:fold(original+' '+main)});
        }
      }
    }
    let hits = [], limit = 80;
    const save = choice('导出清单',()=>{
      const lines = hits.map(r=>'['+r.name+'] '+r.original+' → '+r.main);
      downloadFile(lines.join('\n'),'jmcomic-merges-'+Date.now()+'.txt',true);
    });
    dialog.querySelector('.jm-form-row').append(save);
    const render = () => {
      const q = fold(search.value.trim());
      hits = records.filter(r=>(!select.value || select.value === r.folder) && r.query.includes(q));
      save.disabled = !hits.length;
      summary.textContent = hits.length ? hits.length+' 条分篇记录 → '+new Set(hits.map(r=>r.id)).size+' 部主作品' :
        records.length ? '没有匹配的记录' : '当前收藏中没有保存合并记录。';
      list.replaceChildren();
      for (const r of hits.slice(0,limit)) {
        const row = document.createElement('div'), name = document.createElement('small');
        name.textContent = r.name;
        const link = albumLink(r.id,minimizeOnAlbum);
        link.textContent = r.main;
        row.append(name,r.original+' → ',link);
        list.append(row);
      }
      if (hits.length > limit) list.append(choice('更多（剩余 '+(hits.length-limit)+'）',()=>{limit+=80;render();}));
    };
    select.onchange = search.oninput = () => {limit=80;render();};
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    panel.append(dialog);
    render();
    dialog.showModal();
  }

  const PHONE_QUERY = '(max-width:600px), (pointer:coarse) and (max-height:540px)';
  function phoneLayout() {
    return window.matchMedia?.(PHONE_QUERY)?.matches;
  }

  function gridCapacity(grid) {
    if (!grid.clientWidth || !grid.clientHeight) return state.uiPerPage;
    const style = getComputedStyle(grid);
    const width = parseFloat(style.getPropertyValue('--jm-thumb-width')) || 170;
    const height = parseFloat(style.getPropertyValue('--jm-thumb-height')) || 227;
    if (phoneLayout()) {
      const cols = Math.max(2,Math.floor((grid.clientWidth + 8) / (Math.max(130,Math.min(width,178)) + 8)));
      const tileWidth = (grid.clientWidth - (cols-1)*8) / cols;
      const cover = Math.round(Math.max(110,Math.min(tileWidth*height/width,240)));
      grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0,1fr))';
      grid.style.setProperty('--jm-fit-height',cover + 'px');
      return cols * Math.max(3,Math.ceil(grid.clientHeight / (invisibleState.enabled ? 160 : cover+152)));
    }
    const gap = 12;
    const meta = 130;
    const minCover = invisibleState.enabled ? 24 : Math.ceil(height * 0.51);
    const rows = Math.max(1, Math.floor((grid.clientHeight + gap) / (meta + minCover + gap)));
    const available = Math.floor((grid.clientHeight + gap) / rows) - gap - meta;
    const coverHeight = Math.max(76, Math.min(height * 1.22, available));
    const targetWidth = invisibleState.enabled ? width : width * Math.max(0.84, Math.min(1, coverHeight / height));
    const cols = Math.max(1, Math.floor((grid.clientWidth - 4 + gap) / (targetWidth + gap)));
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0,1fr))';
    grid.style.setProperty('--jm-fit-height', Math.floor(coverHeight) + 'px');
    return rows * cols;
  }

  function wireGallery(panel, grid, prev, next) {
    grid.tabIndex = 0;
    grid.setAttribute('aria-label', '点击画廊空白处后可用滚轮或左右键翻页，Esc 退出');
    grid.title = '点击空白处启用滚轮翻页，Esc 退出';
    let touch = null;
    grid.addEventListener('touchstart',e => {
      const first = e.touches[0];
      touch = phoneLayout() && e.touches.length === 1 && first.clientX > 22 && first.clientX < innerWidth - 22
        ? {x:first.clientX,y:first.clientY,time:Date.now()} : null;
    },{passive:true});
    grid.addEventListener('touchcancel',()=>{ touch = null; });
    grid.addEventListener('touchend',e => {
      const start = touch;
      touch = null;
      if (!start || e.touches.length || Date.now() - start.time > 850) return;
      const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) < Math.max(60,grid.clientWidth*.18) || Math.abs(dx) < Math.abs(dy)*2.2) return;
      if (e.cancelable) e.preventDefault();
      if (getGridTotalPages() > 1) (dx < 0 ? next : prev).click();
    },{passive:false});
    let wheel = 0, last = 0, locked = false;
    grid.addEventListener('mousedown', event => {
      if (event.target !== grid && document.activeElement === grid) grid.blur();
    });
    grid.addEventListener('click', event => {
      if (event.target === grid) {
        grid.focus({ preventScroll: true });
        grid.dataset.paging = '1';
      } else delete grid.dataset.paging;
    });
    grid.addEventListener('blur', () => { delete grid.dataset.paging; wheel = 0; locked = false; });
    grid.addEventListener('keydown', event => {
      if (event.target !== grid || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === 'Escape') grid.blur();
      if (event.key === 'ArrowLeft') prev.click();
      if (event.key === 'ArrowRight') next.click();
    });
    grid.addEventListener('wheel', event => {
      if (!getSettings().wheelPaging || !grid.dataset.paging || document.activeElement !== grid || event.ctrlKey || event.shiftKey ||
          !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - last > getSettings().wheelDelay) { wheel = 0; locked = false; }
      last = now;
      if (locked) return;
      wheel += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 300 : 1);
      if (Math.abs(wheel) < 40) return;
      locked = true;
      if (getGridTotalPages() > 1) (wheel > 0 ? next : prev).click();
    }, { passive: false });
    if (typeof ResizeObserver !== 'undefined') {
      let frame;
      const observer = new ResizeObserver(() => {
        if (!grid.isConnected) { observer.disconnect(); return; }
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (grid.isConnected && grid.clientWidth && gridCapacity(grid) !== state.uiPerPage) refreshGrid();
        });
      });
      observer.observe(grid);
    }
  }

  function buildAlbumsPanel(content) {
    const panel = document.createElement('div');
    panel.className = 'jm-panel active';
    panel.dataset.panel = 'albums';

    const actions = document.createElement('div');
    actions.className = 'jm-actions';

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'jm-id-start';
    startBtn.textContent = '获取 ID';
    const mode = document.createElement('select');
    mode.className = 'jm-capture-mode';
    mode.setAttribute('aria-label','采集方式');
    mode.add(new Option('仅获取 ID','ids'));
    mode.add(new Option('获取并补全','both'));
    const savedCapture = getCaptureState();
    mode.value = savedCapture.running && savedCapture.combined ? 'both' :
      isUiMemoryEnabled() && getUiMemory().combined ? 'both' : 'ids';
    mode.addEventListener('change', () => persistUiMemory({ combined: mode.value === 'both' }));
    startBtn.addEventListener('click', () => startCapture(mode.value === 'both'));
    const captureProgress = document.createElement('div');
    captureProgress.className = 'jm-id-progress';
    captureProgress.hidden = true;

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.textContent = '快速导出明文';
    exportBtn.title = '导出当前整个文件夹。仅导出筛选结果请在「导入/导出」中选择范围。';
    exportBtn.addEventListener('click', () => {
      handleExport({
        mode: 'plain',
        scope: 'current',
      });
    });

    const favoriteBtn = document.createElement('button');
    favoriteBtn.type = 'button';
    favoriteBtn.textContent = '一键收藏(当前文件夹)';
    favoriteBtn.addEventListener('click', () => startFavoriteQueue('current'));

    const stopFavoriteBtn = document.createElement('button');
    stopFavoriteBtn.type = 'button';
    stopFavoriteBtn.textContent = '停止收藏队列';
    stopFavoriteBtn.addEventListener('click', stopFavoriteQueue);

    actions.append(mode, startBtn, help('在站点收藏页开始。获取并补全会同时读取列表和作品资料，可分别暂停。'), exportBtn, favoriteBtn, stopFavoriteBtn);

    const tools = document.createElement('div');
    tools.className = 'jm-form-row jm-album-tools';
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = '输入关键词';
    searchInput.setAttribute('aria-label', '搜索作品');
    searchInput.value = state.searchQuery;
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value.trim();
      state.uiPage = 1;
      refreshGrid();
    });

    const sortSelect = document.createElement('select');
    sortSelect.setAttribute('aria-label', '作品排序');
    for (const [field,label] of Object.entries(sortFields)) sortSelect.add(new Option(label,field));
    const sortOrderBtn = choice('', () => updatePrimary(state.sortField,!state.sortAsc));
    const editorBtn = choice('组合排序', () => showSortEditor(panel,applySort));
    editorBtn.className = 'jm-sort-open';
    function syncSortControls() {
      sortSelect.value = state.sortField;
      sortOrderBtn.textContent = state.sortAsc ? '从小到大' : '从大到小';
      sortSelect.title = sortOrderBtn.title = state.sortStages ? '修改第一阶段的首要条件' : '作品排序';
    }
    function applySort(stages) {
      setSortStages(stages);
      syncSortControls();
      state.uiPage = 1;
      persistUiMemory({ sortField:state.sortField, sortAsc:state.sortAsc, sortStages:state.sortStages });
      refreshGrid();
    }
    function updatePrimary(field, asc) {
      const stages = state.sortStages || [newSortStage()];
      const rules = stages[0].rules;
      const existing = rules.findIndex(rule => rule.field === field);
      if (existing > 0) rules.splice(existing,1);
      else rules.shift();
      rules.unshift({field,asc});
      applySort(stages);
    }
    sortSelect.addEventListener('change', () => updatePrimary(sortSelect.value,sortSelect.value !== 'likes' && state.sortAsc));
    syncSortControls();

    const fill = document.createElement('button');
    fill.type = 'button';
    fill.textContent = '补全资料';
    fill.className = 'jm-fill';
    fill.title = '仅补全缺少详情的作品。关页后下次打开本站自动继续，手动暂停后需点击继续。';
    fill.addEventListener('click', () => fillMetadata(fill));
    const progress = document.createElement('div');
    progress.className = 'jm-fill-progress';
    progress.hidden = true;
    tools.append(searchInput, sortSelect, sortOrderBtn, editorBtn, fill, help('跳过已有详情。关页后重新打开原站会续跑，手动暂停需点继续。'));
    const filters = buildFilters(tools, searchInput);
    filters.querySelector('.jm-like-range').append(choice('喜欢数从高到低',()=>{
      sortSelect.value = 'likes';
      sortSelect.dispatchEvent(new Event('change',{bubbles:true}));
    }));
    const searchLine = document.createElement('div');
    searchLine.className = 'jm-search-line';
    searchLine.append(tools.querySelector('.jm-scope'),searchInput);
    tools.prepend(searchLine);
    for (const extra of [sortSelect,sortOrderBtn,editorBtn,fill,fill.nextElementSibling]) extra.classList.add('jm-extra-tool');
    const more = choice('工具', () => {
      const expanded = panel.classList.toggle('jm-show-tools');
      more.setAttribute('aria-expanded',String(expanded));
      more.textContent = expanded ? '收起工具' : '工具';
    });
    more.className = 'jm-phone-only jm-more-tools';
    more.setAttribute('aria-expanded','false');
    tools.append(more);

    const grid = document.createElement('div');
    grid.className = 'jm-grid';

    const pager = document.createElement('div');
    pager.className = 'jm-pager';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = '上一页';
    prevBtn.addEventListener('click', () => {
      const totalPages = getGridTotalPages();
      state.uiPage = state.uiPage <= 1 ? totalPages : state.uiPage - 1;
      refreshGrid();
    });
    const pageInfo = document.createElement('span');
    pageInfo.className = 'jm-page-info';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = '下一页';
    nextBtn.addEventListener('click', () => {
      const totalPages = getGridTotalPages();
      state.uiPage = state.uiPage >= totalPages ? 1 : state.uiPage + 1;
      refreshGrid();
    });
    const jumpWrap = document.createElement('div');
    jumpWrap.className = 'jm-jump-wrap';
    jumpWrap.innerHTML = `跳转至 <input type="number" min="1" class="jm-jump-input"> 页`;
    const jumpInput = jumpWrap.querySelector('input');
    const jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.textContent = '跳转';
    jumpBtn.addEventListener('click', () => {
      const totalPages = getGridTotalPages();
      const target = Number(jumpInput.value);
      if (!Number.isInteger(target) || target < 1 || target > totalPages) {
        notify(`请输入 1-${totalPages} 之间的页码。`);
        return;
      }
      state.uiPage = target;
      refreshGrid();
    });
    jumpWrap.appendChild(jumpBtn);
    pager.append(prevBtn, pageInfo, nextBtn, help('点击画廊空白处后可滚轮翻页，按 Esc 退出。'), jumpWrap);
    grid.setAttribute('aria-description','手机可左右滑动翻页，点击页数跳转。');
    const pageButton = choice('跳页', () => {
      const expanded = pager.classList.toggle('jm-show-jump');
      pageButton.setAttribute('aria-expanded',String(expanded));
      if (expanded) { jumpInput.focus(); jumpInput.select(); }
    });
    pageButton.className = 'jm-phone-only jm-phone-page';
    pageButton.setAttribute('aria-label','显示或隐藏跳页输入框');
    nextBtn.before(pageButton);
    jumpInput.setAttribute('aria-label','跳转页码');
    jumpBtn.addEventListener('click', () => {
      if (phoneLayout() && Number(jumpInput.value) === state.uiPage) {
        jumpInput.blur();
        pager.classList.remove('jm-show-jump');
        pageButton.setAttribute('aria-expanded','false');
      }
    });

    jumpInput.addEventListener('keydown', event => { if (event.key === 'Enter') jumpBtn.click(); });
    wireGallery(panel, grid, prevBtn, nextBtn);
    const queueProgress = document.createElement('div');
    queueProgress.className = 'jm-queue-progress';
    queueProgress.hidden = true;
    panel.append(actions, tools, captureProgress, progress, queueProgress, filters, grid, pager);
    content.appendChild(panel);
  }

  function buildFolderPanel(content) {
    const panel = document.createElement('div');
    panel.className = 'jm-panel';
    panel.dataset.panel = 'folders';

    const list = document.createElement('div');
    list.className = 'jm-folder-list';
    list.dataset.role = 'folder-list';

    const creator = document.createElement('div');
    creator.className = 'jm-folder-create';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '新文件夹名称';
    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.textContent = '创建文件夹';
    createBtn.addEventListener('click', () => {
      const name = input.value.trim();
      if (!name) {
        notify('请输入文件夹名称。');
        return;
      }
      createFolder(name);
      input.value = '';
    });
    creator.append(input, createBtn);

    const history = choice('合并记录',()=>showMergeRecords(panel));
    history.className = 'jm-merge-open';
    history.title = '查看当前收藏中保留的分篇 ID 和主作品';
    panel.append(history,list, creator);
    content.appendChild(panel);
  }

  function buildTrustedDomainPanel(content) {
    const panel = document.createElement('div');
    panel.className = 'jm-panel';
    panel.dataset.panel = 'trusted-domains';

    const list = document.createElement('div');
    list.className = 'jm-folder-list';
    list.dataset.role = 'trusted-domain-list';

    const creator = document.createElement('div');
    creator.className = 'jm-folder-create';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '输入域名或完整 URL（如 example.com）';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.textContent = '添加信任域名';
    addBtn.addEventListener('click', () => {
      const value = input.value.trim();
      if (!value) {
        notify('请输入要添加的域名。');
        return;
      }
      const result = addApprovedDomainByInput(value);
      if (!result.ok) {
        if (result.reason === 'exists') {
          notify('该域名已在信任列表中。');
        } else {
          notify('域名格式无效，请检查后重试。');
        }
        return;
      }
      input.value = '';
      refreshTrustedDomainList();
      notify(`已添加信任域名：${result.origin}`);
    });
    creator.append(input, addBtn);

    panel.append(list, creator);
    content.appendChild(panel);
  }

  // WebDAV holds one authenticated, encrypted collection. Transport credentials stay on this device.
  function dav64(bytes) {
    let text = '';
    for (let i = 0; i < bytes.length; i += 16384) text += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(text);
  }

  async function davCrypt(pass, data, decrypt = false) {
    if (!globalThis.crypto?.subtle) throw Error('请在 HTTPS 页面使用同步。');
    const enc = new TextEncoder();
    const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
    try {
      const packet = decrypt ? JSON.parse(data) : {};
      if (decrypt && packet.format !== 'jm-library-v1') throw Error();
      const salt = decrypt ? decode(packet.salt) : crypto.getRandomValues(new Uint8Array(16));
      const iv = decrypt ? decode(packet.iv) : crypto.getRandomValues(new Uint8Array(12));
      const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt, iterations:600000},
        base, {name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
      if (decrypt) {
        const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv}, key, decode(packet.body));
        return JSON.parse(new TextDecoder().decode(plain));
      }
      const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv}, key, enc.encode(JSON.stringify(data)));
      return JSON.stringify({format:'jm-library-v1', salt:dav64(salt), iv:dav64(iv), body:dav64(new Uint8Array(encrypted))});
    } catch {
      throw Object.assign(Error(decrypt ? '同步口令错误或云端文件损坏，已停止。' : '加密失败，未上传。'),
        {pauseAuto:decrypt});
    }
  }

  function davRequest(config, method, url, data, match) {
    return new Promise((resolve,reject) => {
      const headers = { 'Cache-Control':'no-cache' };
      if (config.user) headers.Authorization = 'Basic ' + dav64(new TextEncoder().encode(config.user + ':' + config.password));
      if (method === 'PROPFIND') {
        headers.Depth = '0';
        if (data) headers['Content-Type'] = 'application/xml; charset=utf-8';
      }
      if (method === 'PUT') {
        headers['Content-Type'] = 'application/json; charset=utf-8';
        if (match) headers['If-Match'] = match;
        else headers['If-None-Match'] = '*';
      }
      let request;
      const timer = setTimeout(() => {
        reject(Error('WebDAV 请求超时，请检查服务器状态。'));
        request?.abort?.();
      }, 45000);
      const fail = () => { clearTimeout(timer); reject(Error('连接失败，请检查地址、证书和扩展权限。')); };
      try {
        request = GM_xmlhttpRequest({
          method, url, headers, data, anonymous:true, redirect:'error',
          onabort:fail, ontimeout:fail, onerror:fail,
          onload:r => {
            clearTimeout(timer);
            if (r.finalUrl && r.finalUrl !== url) return reject(Error('服务器发生重定向，请填写最终目录地址。'));
            if (method === 'GET' && r.status === 404) return resolve(null);
            if (r.status === 412) return reject(Error('云端版本已改变，请重新读取后再同步。'));
            if (r.status < 200 || r.status >= 300) {
              return reject(Object.assign(Error('WebDAV ' + method + ' 返回 HTTP ' + r.status),
                {pauseAuto:[401,403].includes(r.status)}));
            }
            if (method === 'PUT' && (![200,201,204].includes(r.status) || /^\s*<(?:!doctype html|html)\b/i.test(r.responseText || ''))) {
              return reject(Error('服务器未确认文件写入，请先读取云端核对。'));
            }
            resolve(r);
          },
        });
      } catch { fail(); }
    });
  }

  function davFolder(folder) {
    if (typeof folder?.name !== 'string' || !folder.name.trim() || !Array.isArray(folder.order)) throw Error('文件夹格式异常。');
    const order = [...new Set(folder.order.map(String))];
    const items = {};
    for (const id of order) {
      const item = folder.items?.[id];
      if (!/^\d+$/.test(id) || !item || typeof item !== 'object') throw Error('作品记录异常，已停止。');
      items[id] = { id, title:typeof item.title === 'string' ? item.title : '', tags:normalizeTags(item.tags),
        ...detailFields(item), addedAt:Number.isSafeInteger(item.addedAt) ? item.addedAt : 0 };
    }
    return { name:folder.name, order, items };
  }

  function davIndex(folders) {
    const index = new Map();
    for (const folder of folders) {
      if (index.has(folder.name)) throw Error('存在同名文件夹，请先处理重名。');
      index.set(folder.name, folder);
    }
    return index;
  }

  function davMergeFolder(local, remote, preferRemote) {
    const first = preferRemote ? remote : local;
    const second = preferRemote ? local : remote;
    if (!first || !second) return first || second;
    const order = [...new Set([...first.order,...second.order])];
    const items = {};
    for (const id of order) {
      const a = first.items[id], b = second.items[id];
      if (!a || !b) { items[id] = a || b; continue; }
      const merged = { ...b, ...a, title:cleanTitle(a.title) || b.title || a.title, addedAt:a.addedAt || b.addedAt };
      if (a.partTitles || b.partTitles) merged.partTitles = {...b.partTitles,...a.partTitles};
      for (const field of ['tags','authors','actors','works','partIds']) {
        const values = normalizeTags([...(a[field] || []), ...(b[field] || [])]);
        if (values.length) merged[field] = values;
      }
      items[id] = merged;
    }
    // Keep the same field order as davFolder even when one side had missing metadata.
    return davFolder(collapseParts({ name:first.name, order, items }));
  }

  function davSettings(settings) {
    const out = {};
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      if (['dailySignPassword','dailySignUsername','dailySignAddress'].includes(key)) continue;
      if (typeof settings?.[key] === typeof value) out[key] = settings[key];
    }
    return out;
  }

  function davLocalConfig(folders) {
    const settings = getSettings();
    const active = folders.find(f => f.id === getActiveFolderId());
    const ui = getUiMemory();
    // Device-specific folder IDs are replaced by name at the receiving end.
    if (ui.view) delete ui.view.folderId;
    return {
      settings:davSettings(settings),
      memory:{ ui, active:active?.name, invisible:getStoredInvisibleEnabled() },
      domains:getApprovedDomains(),
      login:{ address:settings.dailySignAddress, user:settings.dailySignUsername, password:settings.dailySignPassword },
    };
  }

  function davDeletesIn(auto,name) {
    return Boolean(auto?.deleteKey && (auto.scope.all || auto.scope.names.includes(name)));
  }

  function davRemovalState(folder,auto) {
    return folder?.davRemovals?.key === auto.deleteKey ? folder.davRemovals :
      {key:auto.deleteKey, pending:{}, seen:{}};
  }

  function davDeleted(folder) {
    const deleted = folder?.deleted ?? {};
    if (typeof deleted !== 'object' || Array.isArray(deleted) || Object.entries(deleted).some(([id,token]) =>
      !/^\d+$/.test(id) || typeof token !== 'string' || !token || folder.items?.[id])) {
      throw Error('云端删除记录异常，已停止同步。');
    }
    return deleted;
  }

  function davWithoutDeleted(folder,deleted) {
    if (!folder || !Object.keys(deleted).length) return folder;
    const order = folder.order.filter(id => !deleted[id]);
    return { ...folder,order,items:Object.fromEntries(order.map(id => [id,folder.items[id]])) };
  }

  // Count changes by folder membership. Keep the summary exact and the local log bounded.
  function davChanges(side) {
    let added = 0, removed = 0, updated = 0, reordered = 0, folders = 0;
    const lines = [];
    const fields = {...detailLabels,title:'标题',addedAt:'添加时间',partIds:'分篇',partTitles:'分篇标题',detailVersion:'资料状态'};
    const brief = text => text.replace(/\s+/g,' ').trim().slice(0,120);
    const record = (name, text, item) => {
      const title = item && cleanTitle(item.title);
      lines.push(side + ' · 「' + brief(name) + '」' + text + (title ? ' · ' + brief(title) : ''));
    };
    function compare(name, before, after, previousName = name) {
      if (!before && !after) return;
      if (!before || !after || previousName !== name) {
        folders++;
        record(name,!before ? '新建文件夹' : !after ? '删除文件夹' : '原名「' + brief(previousName) + '」');
      }
      const old = before?.items || {}, next = after?.items || {};
      const oldOrder = before?.order || [], order = after?.order || [];
      let cursor = 0, moved = false;
      for (const id of oldOrder) if (!next[id]) {
        removed++;
        record(name,'移除 ' + id,old[id]);
      }
      for (const id of order) {
        if (!old[id]) {
          added++;
          record(name,'新增 ' + id,next[id]);
          continue;
        }
        while (cursor < oldOrder.length && !next[oldOrder[cursor]]) cursor++;
        if (oldOrder[cursor++] !== id) moved = true;
        if (old[id] === next[id] || JSON.stringify(old[id]) === JSON.stringify(next[id])) continue;
        updated++;
        const changed = Object.keys(fields).filter(k=>JSON.stringify(old[id][k]) !== JSON.stringify(next[id][k]));
        record(name,'更新 ' + id + ' · ' + changed.map(k=>fields[k]).join('、'),next[id]);
      }
      if (moved) { reordered++; record(name,'作品顺序变化'); }
    }
    function finish(keys, from, to) {
      const config = keys.filter(k=>JSON.stringify(from[k]) !== JSON.stringify(to[k]));
      const parts = [];
      if (added || removed || updated) parts.push('新增 ' + added + '、移除 ' + removed + '、更新 ' + updated);
      if (folders) parts.push('文件夹变动 ' + folders);
      if (reordered) parts.push('顺序变动 ' + reordered + ' 个文件夹');
      if (config.length) parts.push('配置变动 ' + config.length + ' 组');
      if (config.length) lines.push(side + ' · 配置变动 · ' + config.map(k=>davGroups[k]).join('、'));
      return {summary:side + ' · ' + (parts.join(' · ') || '无变化'),lines};
    }
    return {compare,finish};
  }

  function davPlan(local, cloud, scope, direction, preferRemote, auto = null) {
    const push = direction === 'push', pull = direction === 'pull';
    const localChanges = davChanges('本机'), remoteChanges = davChanges('云端');
    const remoteRenames = new Map();
    const renames = new Map(), links = new Map();
    const selected = name => scope.all || scope.names.includes(name);
    let remoteFolders = cloud.folders, renamedCloud = false;
    if (!push && !pull && auto?.library) {
      local = local.slice();
      remoteFolders = cloud.folders.slice();
      const conflict = () => { throw Object.assign(Error('文件夹改名冲突，请先检查两端的名称。'),{pauseAuto:true}); };
      for (const [i,f] of local.entries()) {
        const link = f.davLink;
        if (!selected(f.name) || link?.key !== auto.library) continue;
        const j = remoteFolders.findIndex(r => link.uid ? r.uid === link.uid : r.name === link.name);
        const remote = remoteFolders[j];
        if (f.name !== link.name) {
          // A local rename must not silently merge an unrelated remote folder.
          if (remoteFolders.some(r => r.name === f.name && r !== remote) ||
              (remote && remote.name !== link.name && remote.name !== f.name)) conflict();
          if (remote && remote.name !== f.name) {
            remoteFolders[j] = {...remote,name:f.name};
            remoteRenames.set(f.name,remote.name);
            renamedCloud = true;
          }
        } else if (remote && remote.name !== f.name) {
          if (local.some(other => other.name === remote.name)) conflict();
          renames.set(f.name,remote.name);
          local[i] = {...f,name:remote.name};
        }
      }
    }
    const originals = davIndex(local);
    const left = davIndex(local.map(davFolder));
    const right = davIndex(remoteFolders);
    if (scope.all && ((pull && !right.size && left.size) || (push && !left.size && right.size))) {
      throw Error('来源端没有文件夹，已阻止清空目标端。仅同步设置请选「仅配置」。');
    }
    const names = scope.all ? [...new Set([...left.keys(),...right.keys()])] : scope.names.map(n=>renames.get(n) || n);
    const merged = new Map();
    const removals = new Map();
    let sent = 0, received = 0;
    for (const name of names) {
      const remote = right.has(name) ? davFolder(right.get(name)) : undefined;
      const deleted = {...davDeleted(right.get(name))};
      const here = left.get(name);
      const oldName = [...renames].find(([,next]) => next === name)?.[0] || name;
      const enabled = davDeletesIn(auto,oldName);
      if (enabled) {
        const state = davRemovalState(originals.get(name),auto);
        if (!pull) {
          for (const [id,token] of Object.entries(state.pending)) {
            if (!here?.items[id] && !deleted[id]) {
              deleted[id] = token;
              sent++;
            }
          }
          // An add can undo a deletion this device has already seen, never a newer unknown one.
          for (const [id,token] of Object.entries(deleted)) {
            if (!here?.items[id]) continue;
            if (state.seen[id] === token || state.pending[id] === token) delete deleted[id];
            else if (!push) received++;
          }
        }
        removals.set(name,{key:auto.deleteKey,pending:{},seen:deleted});
      }
      if (push) {
        for (const id of here?.order || []) delete deleted[id];
      }
      const folder = push ? left.get(name) : pull ? remote :
        davMergeFolder(here,remote,preferRemote);
      if (!folder && !scope.all) throw Error('来源端缺少所选文件夹，请检查同步方向。');
      const live = davWithoutDeleted(folder,deleted);
      // An opted-out device keeps its own copies but must not revive a cloud deletion.
      merged.set(name,enabled ? live : folder);
      if (!push) localChanges.compare(name,here,merged.get(name),oldName);
      if (!pull) remoteChanges.compare(name,remote,live,remoteRenames.get(name));
      if (live) {
        const out = {...live};
        if (Object.keys(deleted).length) out.deleted = deleted;
        const uid = right.get(name)?.uid;
        if (uid) out.uid = uid;
        if (auto?.library && !push && !pull && (auto.scope.all || auto.scope.names.includes(oldName))) {
          out.uid ||= generateId('syncFolder');
          links.set(name,{key:auto.library,name,uid:out.uid});
        }
        right.set(name,out);
      }
      else right.delete(name);
    }
    const localPrefs = davLocalConfig(local);
    const prefs = { ...cloud.prefs };
    for (const key of scope.keys) {
      const here = localPrefs[key], there = prefs[key];
      if (pull && !there) throw Error('云端缺少所选配置，请取消该项或改用双向合并。');
      if (key === 'domains') {
        prefs.domains = push ? here : pull ? there : [...new Set([...here,...(there || [])])];
        if (prefs.domains.some(s => typeof s !== 'string' || !/^https?:\/\//.test(s) || normalizeSignOrigin(s) !== s)) {
          throw Error('信任域名格式异常。');
        }
      } else if (key === 'login') {
        const account = !push && there?.password && (pull || preferRemote || !here.password) ? there : here;
        if (!account.password || !account.user || !account.address ||
            normalizeSignOrigin(account.address) !== account.address || !account.address.startsWith('https://')) {
          throw Error('同步登录资料需要完整的 HTTPS 签到地址、账号和密码。');
        }
        prefs.login = { address:account.address, user:account.user, password:account.password };
      } else if (key === 'settings') {
        prefs.settings = !push && (pull || preferRemote) && there ? { ...here, ...davSettings(there) } : here;
      } else if (key === 'memory') {
        prefs.memory = !push && (pull || preferRemote) && there ? there : here;
        if (!prefs.memory.ui || typeof prefs.memory.ui !== 'object') throw Error('云端界面记忆格式异常。');
      }
    }
    const sides = [];
    if (!push) sides.push(localChanges.finish(scope.keys,localPrefs,prefs));
    if (!pull && !cloud.snapshot) sides.push(remoteChanges.finish(scope.keys,cloud.prefs,prefs));
    const changes = {summary:sides.map(s=>s.summary).join('\n'), lines:sides.flatMap(s=>s.lines)};
    return { merged, removals, sent, received, links, renames, renamedCloud, changes, payload:{ folders:[...right.values()], prefs }, prefs };
  }

  function davApply(plan, keys, pull) {
    const folders = getFolders();
    for (const f of folders) f.name = plan.renames.get(f.name) || f.name;
    const index = davIndex(folders);
    for (const [name, folder] of plan.merged) {
      if (!folder) { index.delete(name); continue; }
      const target = index.get(name) || {id:generateId('folder'), createdAt:Date.now(), name, items:{}};
      const items = {};
      for (const id of folder.order) items[id] = { ...(pull ? {} : target.items[id]), ...folder.items[id] };
      Object.assign(target, { items, order:folder.order });
      if (plan.removals.has(name)) target.davRemovals = plan.removals.get(name);
      if (plan.links.has(name)) target.davLink = plan.links.get(name);
      index.set(name,target);
    }
    if (plan.merged.size) {
      setFolders([...index.values()], true);
      if (plan.renames.size) {
        const auto = davAuto();
        if (auto) {
          auto.scope.names = auto.scope.names.map(n => plan.renames.get(n) || n);
          GM_setValue(STORAGE_KEYS.davAuto,auto);
        }
        for (const [old,name] of plan.renames) updateDavNames(old,name);
      }
      if (!index.has(getActiveFolder()?.name)) setActiveFolderId([...index.values()][0]?.id ?? null);
    }
    const prefs = plan.prefs;
    if (keys.includes('settings')) setSettings(davSettings(prefs.settings));
    if (keys.includes('domains')) setApprovedDomains(prefs.domains);
    if (keys.includes('login')) {
      const login = prefs.login;
      setSettings({dailySignAddress:login.address, dailySignUsername:login.user, dailySignPassword:login.password});
    }
    if (keys.includes('memory')) {
      const {ui,active,invisible} = prefs.memory;
      const activeId = index.get(active)?.id;
      if (activeId) setActiveFolderId(activeId);
      if (ui.view) ui.view.folderId = activeId;
      GM_setValue(STORAGE_KEYS.uiMemory, ui);
      setStoredInvisibleEnabled(Boolean(invisible));
    }
    if (keys.includes('settings') || keys.includes('login')) {
      const oldPanel = document.querySelector('.jm-container [data-panel="settings"]');
      const content = oldPanel?.parentElement;
      if (content) {
        oldPanel.remove();
        buildSettingsPanel(content);
      }
    }
    refreshGrid();
    refreshFolderList();
    refreshTrustedDomainList();
  }

  const davGroups = {settings:'脚本设置', memory:'界面记忆与媒体拦截', domains:'信任域名', login:'签到地址、账号和密码'};
  let davBusy = false;
  let davTimer, davOpened = 0, davInstalled = false, renderDavStatus = () => {}, updateDavNames = () => {};
  const davAuto = () => GM_getValue(STORAGE_KEYS.davAuto, null);
  const davStatus = () => GM_getValue(STORAGE_KEYS.davStatus, null);
  const davHistory = () => {
    const entries = GM_getValue(STORAGE_KEYS.davHistory, []);
    return Array.isArray(entries) ? entries.slice(0,100) : [];
  };
  let renderDavHistory = () => {};

  // Never include connection parameters, configuration values, or raw error messages.
  function davFailure(error) {
    const text = String(error?.message || '');
    const http = text.match(/WebDAV (GET|PUT|PROPFIND) 返回 HTTP \d{3}/);
    if (http) return http[0];
    for (const [pattern, reason] of [
      [/云端已写入/, '已写入云端，本机变化，请重新同步'],
      [/云端版本已改变|版本变化/, '云端版本已改变，已阻止覆盖'],
      [/ETag|PROPFIND|核验/, '无法安全核验云端版本'],
      [/口令|解密/, '请检查同步口令及加密文件'],
      [/超时/, '请求超时'], [/连接失败|重定向/, '连接或地址异常'],
      [/正在同步|同步在执行|资料或任务|采集|暂停列表/, '任务冲突或本机数据有变化'],
      [/文件夹|配置|快照|筛选/, '请检查同步范围和数据'],
    ]) if (pattern.test(text)) return reason;
    return '同步未完成，请检查连接和配置';
  }

  function logDav(mode, result, detail, changes) {
    try {
      const entry = {at:Date.now(),mode,result,detail};
      if (changes?.lines.length) entry.lines = changes.lines;
      const history = [entry,...davHistory()].slice(0,100);
      // Preserve the latest nonempty report in full, even for very large libraries.
      let used = 0;
      for (const row of history) {
        if (!row.lines?.length) continue;
        if (used && used + row.lines.length > 5000) {
          delete row.lines;
          row.expired = true;
          used = 5000;
        } else used += row.lines.length;
      }
      GM_setValue(STORAGE_KEYS.davHistory,history);
      renderDavHistory();
    } catch { /* Logging must not turn a completed write into a retry. */ }
  }
  const davChange = () => GM_getValue(STORAGE_KEYS.davChange, null);
  const davLock = () => GM_getValue(STORAGE_KEYS.davLock, null);
  const davCollecting = () => readMetadataRun()?.status === 'running' || getCaptureState().running ||
    getApprovedDomains().some(origin => GM_getValue(STORAGE_KEYS.captureState + ':' + origin, null)?.running);

  // GM storage spans JM origins. Recheck ownership after competing tabs have had a turn.
  async function withDavLock(run) {
    if (davBusy || davLock()?.until > Date.now()) throw Error('已有同步在执行，请稍后再试。');
    davBusy = true;
    const owner = generateId('dav');
    const owns = () => {
      const lock = davLock();
      return lock?.owner === owner && lock.until > Date.now();
    };
    try {
      // A write with an ETag fallback may need five requests, each with a 45s timeout.
      GM_setValue(STORAGE_KEYS.davLock, { owner, until:Date.now() + 270000 });
      await new Promise(resolve => setTimeout(resolve, 100));
      if (!owns()) throw Error('其他页面正在同步，请稍后再试。');
      return await run(owns);
    } finally {
      if (davLock()?.owner === owner) GM_setValue(STORAGE_KEYS.davLock, null);
      davBusy = false;
      scheduleDav();
    }
  }

  function davStrongTag(value) {
    const tag = value?.trim();
    return /^"[\x21\x23-\x7e\x80-\xff]*"$/.test(tag) ? tag : null;
  }

  function davHeaderTag(response) {
    const tags = (response?.responseHeaders || '').split(/\r?\n/).filter(line=>/^etag:/i.test(line));
    return tags.length === 1 ? davStrongTag(tags[0].slice(5)) : null;
  }

  function davSameFile(href,file) {
    if (!href) return false;
    try {
      const got = new URL(href,file), expected = new URL(file);
      const path = url => url.pathname.split('/').map(s=>encodeURIComponent(decodeURIComponent(s))).join('/');
      return got.origin === expected.origin && !got.username && !got.password && !got.search && !got.hash &&
        path(got) === path(expected);
    } catch { return false; }
  }

  async function davPropertyTag(config,file) {
    const body = '<?xml version="1.0" encoding="utf-8"?>' +
      '<D:propfind xmlns:D="DAV:"><D:prop><D:getetag/></D:prop></D:propfind>';
    const r = await davRequest(config,'PROPFIND',file,body);
    const invalid = () => Error('PROPFIND 未返回该文件唯一有效的强 ETag，未覆盖云端。');
    if (r.status !== 207 || !r.responseText || /<!DOCTYPE/i.test(r.responseText)) throw invalid();
    const root = new DOMParser().parseFromString(r.responseText,'application/xml').documentElement;
    if (root?.namespaceURI !== 'DAV:' || root.localName !== 'multistatus') throw invalid();
    const children = (el,name) => [...el.children].filter(n=>n.namespaceURI === 'DAV:' && n.localName === name);
    const single = (el,name) => {
      const nodes = children(el,name);
      if (nodes.length !== 1) throw invalid();
      return nodes[0];
    };
    // Depth 0 must identify this file, not a parent collection or a different resource.
    const response = single(root,'response');
    if (!davSameFile(single(response,'href').textContent.trim(),file) || children(response,'status').length) throw invalid();
    const tags = [];
    for (const block of children(response,'propstat')) {
      if (!/^HTTP\/\d+(?:\.\d+)?\s+200(?:\s|$)/i.test(single(block,'status').textContent.trim())) continue;
      for (const node of children(single(block,'prop'),'getetag')) {
        if (node.children.length) throw invalid();
        tags.push(davStrongTag(node.textContent));
      }
    }
    if (tags.length !== 1 || !tags[0]) throw invalid();
    return tags[0];
  }

  async function davVerifiedTag(config,file,read) {
    if (!read.exists || read.tag) return read.tag;
    // Never strip W/ or attach a later version to stale data. Bracket a fresh GET
    // with identical strong file properties, then keep If-Match for the final PUT.
    const changed = () => Error('云端版本已改变，请重新读取后再同步。');
    const before = await davPropertyTag(config,file);
    const check = await davRequest(config,'GET',file);
    if (check?.status !== 200 || check.responseText !== read.encrypted) throw changed();
    const direct = davHeaderTag(check);
    if (direct && direct !== before) throw changed();
    const after = await davPropertyTag(config,file);
    if (before !== after) throw changed();
    return after;
  }

  async function davRead(config, file, pass) {
    const r = await davRequest(config,'GET',file);
    const cloud = r ? await davCrypt(pass,r.responseText,true) : { folders:[],prefs:{} };
    if (!Array.isArray(cloud?.folders) || !cloud.prefs || typeof cloud.prefs !== 'object') throw Error('云端文件格式异常。');
    const names = [...davIndex(cloud.folders.map(davFolder)).keys()];
    const tag = davHeaderTag(r);
    return { cloud, names, tag, exists:Boolean(r), encrypted:tag ? null : r?.responseText };
  }

  function davBaseline(local, keys) {
    const prefs = davLocalConfig(local);
    return JSON.stringify([local,...keys.map(key => prefs[key])]);
  }

  async function davCommit({config,file,pass,tag,local,plan,keys,direction,write,before,valid,watchKeys = keys}) {
    const unchanged = () => valid() && isDomainApproved() && !davCollecting() &&
      before === davBaseline(getFolders(), watchKeys);
    if (write) {
      const payload = await davCrypt(pass,plan.payload);
      if (!unchanged()) throw Error('本机资料或任务已变化，未上传，请重试。');
      await davRequest(config,'PUT',file,payload,tag);
    }
    if (direction === 'push') return;
    if (!unchanged()) throw Error((write ? '云端已写入。' : '') + '本机资料或任务已变化，未覆盖本机，请重新同步。');
    if (!plan.merged.size && !keys.length) return;
    const run = readMetadataRun();
    if (plan.merged.size && run?.pending?.length) {
      setFolders(local,true);
      writeMetadataRun({...run,pending:[]});
    }
    davApply(plan,keys,direction === 'pull');
  }

  function davDue(auto, status, change) {
    const last = status?.id === auto.id ? status : {};
    if (last.paused) return null;
    const times = [];
    if (auto.open && davOpened && davOpened > (last.started || 0)) times.push([davOpened + 2000,'打开页面']);
    if (auto.change && change && change.rev !== last.rev) times.push([change.at + auto.delay * 1000,'收藏变动']);
    if (auto.periodic) times.push([(last.ok || auto.since) + auto.minutes * 60000,'定时']);
    if (last.retry) times.push([last.retry,'失败重试']);
    if (!times.length) return null;
    const [time,reason] = times.sort((a,b) => a[0] - b[0])[0];
    return { time:Math.max(time,last.retry || 0), reason };
  }

  function scheduleDav() {
    clearTimeout(davTimer);
    renderDavStatus();
    if (!davInstalled || pageHidden || !isDomainApproved()) return;
    const auto = davAuto();
    const due = auto && davDue(auto,davStatus(),davChange());
    if (!due) return;
    const wait = due.time - Date.now();
    const busy = wait <= 0 && (davBusy || davLock()?.until > Date.now() || davCollecting());
    davTimer = setTimeout(runAutoDav, busy ? 5000 : Math.max(100,wait));
  }

  async function runAutoDav() {
    if (pageHidden || !isDomainApproved() || !davAuto()) return;
    if (davBusy || davLock()?.until > Date.now() || davCollecting()) return scheduleDav();
    try {
      await withDavLock(async owns => {
        const auto = davAuto(), last = davStatus(), change = davChange();
        const due = auto && davDue(auto,last,change);
        const started = Date.now();
        const valid = () => owns() && !pageHidden && isDomainApproved() && davAuto()?.id === auto.id;
        if (!due || due.time > started || !valid() || davCollecting()) return;
        const {config,pass,name,scope,preferRemote} = auto;
        const file = config.dir + encodeURIComponent(name);
        try {
          const read = await davRead(config,file,pass);
          const {cloud,exists} = read;
          if (!valid()) return;
          if (cloud.snapshot) throw Error('快照不能自动同步。');
          if (davCollecting()) return;
          const local = getFolders();
          const before = davBaseline(local,scope.keys);
          const plan = davPlan(local,cloud,scope,'merge',preferRemote,auto);
          const folderCount = plan.merged.size;
          // A fresh IV changes ciphertext even for identical data. Compare plaintext instead.
          const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
          const outgoing = davIndex(plan.payload.folders);
          const write = !exists || plan.renamedCloud || !equal(plan.payload.prefs,cloud.prefs) ||
            plan.payload.folders.length !== cloud.folders.length ||
            cloud.folders.some(f => plan.merged.has(f.name) && (
              outgoing.get(f.name).uid !== f.uid || !equal(davFolder(outgoing.get(f.name)),davFolder(f)) ||
              !equal(davDeleted(outgoing.get(f.name)),davDeleted(f))));
          const tag = write ? await davVerifiedTag(config,file,read) : null;
          if (!valid()) return;
          const index = davIndex(local);
          let changedFolders = false;
          for (const [name,folder] of plan.merged) {
            const current = index.get(name);
            if (!current || !equal(davFolder(current),folder)) { changedFolders = true; continue; }
            if ((!plan.links.has(name) || equal(current.davLink,plan.links.get(name))) &&
                (!plan.removals.has(name) || equal(current.davRemovals,plan.removals.get(name)))) plan.merged.delete(name);
          }
          const here = davLocalConfig(local);
          const keys = scope.keys.filter(key => !equal(here[key],plan.prefs[key]));
          await davCommit({config,file,pass,tag,local,plan,keys,direction:'merge',write,
            before,valid,watchKeys:scope.keys});
          if (!valid()) return;
          const applied = changedFolders || keys.length;
          const text = due.reason + ' · ' + (write ? applied ? '已合并' : '已上传' : applied ? '已更新本机' : '双方一致') +
              (write && exists && !read.tag ? ' · PROPFIND 已核验' : '') +
              (plan.sent || plan.received ? ' · 删除记录上传 ' + plan.sent + ' 条，本机移除 ' + plan.received + ' 部' : '');
          const report = text + ' · 范围 ' + folderCount + ' 个文件夹 · ' + scope.keys.length + ' 组配置\n' + plan.changes.summary;
          GM_setValue(STORAGE_KEYS.davStatus, {id:auto.id,started,ok:Date.now(),rev:change?.rev,text:report});
          logDav('自动合并','成功',report,plan.changes);
        } catch (err) {
          if (!valid()) return;
          if (err.pauseAuto) {
            logDav('自动合并','已暂停',due.reason + ' · ' + davFailure(err));
            GM_setValue(STORAGE_KEYS.davStatus,{...last,id:auto.id,paused:true,retry:0,
              text:'已暂停 · ' + err.message + ' 请核对后重新保存。'});
            return;
          }
          const failures = (last?.failures || 0) + 1;
          const retry = Date.now() + Math.min(60, 2 ** Math.min(6,failures - 1)) * 60000;
          logDav('自动合并','失败',due.reason + ' · ' + davFailure(err) + ' · ' + new Date(retry).toLocaleString() + ' 重试');
          GM_setValue(STORAGE_KEYS.davStatus,{...last,id:auto.id,failures,retry,text:'失败 · ' + err.message});
        }
      });
    } catch { scheduleDav(); }
  }

  function installDavAuto() {
    if (window.top !== window || urlWorkerToken || workerPage.searchParams.has(DAILY_SIGN_WORKER_FLAG)) return;
    davInstalled = true;
    davOpened = Date.now();
    if (typeof GM_addValueChangeListener === 'function') {
      for (const key of [STORAGE_KEYS.davAuto, STORAGE_KEYS.davChange, STORAGE_KEYS.davStatus]) {
        GM_addValueChangeListener(key, (_key, _old, _next, remote) => { if (remote) scheduleDav(); });
      }
      GM_addValueChangeListener(STORAGE_KEYS.davHistory, (_key,_old,_next,remote) => { if (remote) renderDavHistory(); });
    }
    window.addEventListener('pagehide', () => { pageHidden = true; clearTimeout(davTimer); });
    window.addEventListener('pageshow', e => {
      if (e.persisted) { pageHidden = false; davOpened = Date.now(); scheduleDav(); }
    });
    scheduleDav();
  }

  function davSummary(plan, local, cloud, scope, direction) {
    const target = davIndex(direction === 'push' ? cloud.folders : local);
    let removed = 0, added = 0, deleted = 0;
    const lines = [];
    for (const [name,folder] of plan.merged) {
      const old = target.get(name);
      const ids = new Set(folder?.order || []);
      const minus = (old?.order || []).filter(id => !ids.has(id)).length;
      const plus = [...ids].filter(id => !old?.items[id]).length;
      removed += minus;
      added += plus;
      if (!folder) deleted++;
      lines.push(name + (folder ? ' → ' + ids.size + ' 部' : '（删除文件夹）'));
    }
    const warning = direction === 'merge' ? (plan.removals.size ?
      '按 ID 合并并同步作品删除。上传删除记录 ' + plan.sent + ' 条，本机移除 ' + plan.received + ' 部。' :
      '同名文件夹按 ID 合并，不传播删除。') :
      '将覆盖' + (direction === 'push' ? '云端' : '本机') + '选中范围，新增 ' + added +
      ' 条，移除 ' + removed + ' 条，删除 ' + deleted + ' 个文件夹。';
    const parts = [warning, '预计变化',plan.changes.summary, '文件夹 ' + lines.length + ' 个', ...lines.slice(0,8)];
    if (lines.length > 8) parts.push('另有 ' + (lines.length - 8) + ' 个文件夹');
    if (scope.keys.length) parts.push('配置：' + scope.keys.map(k=>davGroups[k]).join('、'));
    if (scope.keys.includes('domains')) parts.push('信任域名：' + plan.prefs.domains.join('、'));
    if (scope.keys.includes('login')) parts.push('签到地址：' + plan.prefs.login.address + '，含密码');
    return parts.join('\n');
  }

  function buildDavPanel() {
    const host = document.createElement('div');
    host.className = 'jm-section jm-dav';
    const shadow = host.attachShadow({mode:'closed'});
    shadow.innerHTML = `
      <style>
        :host{display:block;color:#eff4ff;font:14px/1.6 "Segoe UI",sans-serif}
        *{box-sizing:border-box} h4{margin:0;font-size:16px} details{padding:2px}
        summary{cursor:pointer;font-weight:600;font-size:16px}
        .row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0}
        input,button,select{color:#f4f7ff;background:#1c222d;border:1px solid #54637a;border-radius:5px;padding:6px;font:inherit;max-width:100%}
        input:not([type=checkbox]){min-width:110px;flex:1}
        input[type=checkbox]{vertical-align:middle;accent-color:#729cff}
        button{cursor:pointer;padding:5px 12px}button:hover{border-color:#b0cffd}
        button:disabled{opacity:.6;cursor:wait} #sync{background:#3056b5}
        #sync.danger{background:#903342} #names{max-height:150px;overflow:auto}
        [hidden]{display:none!important} #message{color:#c1d9ff;overflow-wrap:anywhere;white-space:pre-line}
        #message.error,#autoStatus.error{color:#ffb6b6} fieldset{border:0;min-width:0;padding:0;margin:0}
        .auto{border-top:1px solid #54637a;margin-top:12px;padding-top:10px}
        .auto input[type=number]{width:74px;min-width:0}
        #autoStatus{overflow-wrap:anywhere;white-space:pre-line;color:#b9e6d3}
        #history{max-height:min(35vh,320px);overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere}
        #history div{padding:8px 0;border-top:1px solid #485872;white-space:pre-line}
        #history .error{color:#ffc0ae}
        #history button{display:block;margin-top:5px}
        #changes[open]{display:flex;flex-direction:column;width:min(620px,96vw);max-width:96vw;
          max-height:88vh;max-height:88dvh;margin:auto;padding:12px;border:1px solid #58749b;
          border-radius:10px;background:#1e2633;color:#eff4ff;overflow:hidden}
        #changes::backdrop{background:#0009}
        #changes .row{margin:0 0 8px}
        #changeTitle{flex:1;min-width:0;overflow-wrap:anywhere}
        #changeRows{overflow:auto;overscroll-behavior:contain;min-height:0}
        #changeRows div{padding:8px 3px;border-top:1px solid #465873;overflow-wrap:anywhere}
        #changeSide{max-width:100%}
        #changeCount{font-size:13px;color:#bddcff}
        button.jm-help{width:17px;height:17px;padding:0;border-radius:50%;line-height:1;font-size:12px}
        @media(max-width:600px),(pointer:coarse) and (max-height:540px) {
          .row{gap:7px;margin:10px 0}
          .row>*{max-width:100%;min-width:0}
          input:not([type=checkbox]),select{font-size:16px;min-height:42px}
          button:not(.jm-help),label,summary{min-height:40px}
          button.jm-help{width:24px;height:24px}
          label{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px}
          input[type=checkbox]{width:18px;height:18px}
          #dir,#user,#password,#pass{flex-basis:80%}
          #file{width:100%}
          #groups{flex-direction:column;align-items:flex-start}
          #sync{width:100%}
        }
      </style>
      <details><summary>WebDAV 同步</summary>
        <fieldset>
          <div class="row"><input id="dir" type="url" aria-label="WebDAV 目录" placeholder="https://服务器/已有目录/"></div>
          <div class="row"><label>同步文件 <input id="file" value="jmcomic-sync.json" autocomplete="off"></label></div>
          <div class="row"><input id="user" autocomplete="off" placeholder="WebDAV 用户名">
            <input id="password" type="password" autocomplete="new-password" placeholder="应用密码">
            <label><input type="checkbox" id="remember">本机记住连接</label></div>
          <div class="row"><input id="pass" type="password" autocomplete="new-password" placeholder="独立同步口令（至少 8 位）">
            <button id="test">测试连接</button><button id="read">读取云端</button><button id="forget">清除连接</button></div>
          <div class="row"><label>同步方向 <select id="direction">
            <option value="merge">双向合并</option><option value="push">强制推送（本机覆盖云端）</option>
            <option value="pull">强制拉取（云端覆盖本机）</option></select></label>
            <select id="prefer" aria-label="冲突优先级"><option value="local">冲突时本机优先</option>
            <option value="remote">冲突时云端优先</option></select></div>
          <div class="row"><label>收藏范围 <select id="scope">
            <option value="all">全部文件夹</option><option value="current">当前文件夹</option>
            <option value="choose">自选文件夹</option><option value="none">仅配置</option>
            <option value="filtered">筛选快照（独立文件）</option></select></label>
            <button id="refresh">刷新文件夹</button></div>
          <div class="row" id="names" hidden></div>
          <div class="row" id="groups"></div>
          <div class="row"><button id="sync">双向合并</button><span id="hint"></span>
            <button type="button" id="recentChanges">最近变化</button></div>
          <div class="auto">
            <h4>自动同步 · 双向合并</h4>
            <div class="row">
              <label><input id="autoOpen" type="checkbox"> 打开页面时</label>
              <label><input id="autoChange" type="checkbox"> 收藏变动后</label>
              <label>等待 <input type="number" id="delay" value="30" min="5" max="3600"> 秒</label>
            </div>
            <div class="row">
              <label><input id="autoDelete" type="checkbox"> 同步作品删除（双向）</label>
            </div>
            <div class="row">
              <label><input id="autoPeriodic" type="checkbox"> 每隔</label>
              <label><input type="number" id="minutes" value="30" min="1" max="1440"> 分钟</label>
              <button id="saveAuto">保存并启用</button>
              <button id="stopAuto" type="button">停用并清除自动同步凭据</button>
            </div>
          </div>
        </fieldset>
        <div id="autoStatus" role="status"></div>
        <div id="message" role="status">首次使用请先测试连接。</div>
        <div class="row"><button type="button" id="showHistory" aria-expanded="false">同步日志</button>
          <button type="button" id="clearHistory" hidden>清空日志</button></div>
        <div id="history" hidden></div>
        <dialog id="changes" aria-labelledby="changeTitle">
          <div class="row"><strong id="changeTitle"></strong><button id="closeChanges">关闭</button></div>
          <div class="row"><select id="changeSide" aria-label="变化位置">
            <option value="">两端</option><option>本机</option><option>云端</option></select>
            <input type="search" id="changeQuery" aria-label="搜索同步变化" placeholder="ID、标题、文件夹或字段"></div>
          <div class="row"><span id="changeCount" role="status"></span></div>
          <div id="changeRows"></div>
        </dialog>
      </details>`;
    const el = id => shadow.getElementById(id);
    function showChanges(entry) {
      const dialog = el('changes'), rows = el('changeRows');
      const query = el('changeQuery'), side = el('changeSide');
      el('changeTitle').textContent = entry ? entry.mode + ' · ' + new Date(entry.at).toLocaleString() : '最近变化';
      query.value = side.value = '';
      const render = () => {
        const term = fold(query.value.trim());
        const matches = (entry?.lines || []).filter(line=>
          (!side.value || line.startsWith(side.value + ' · ')) && (!term || fold(line).includes(term)));
        let offset = 0;
        rows.replaceChildren();
        rows.scrollTop = 0;
        el('changeCount').textContent = entry ? '共 ' + matches.length + ' 条变化' : '暂无可查看的变化，旧版日志没有作品明细。';
        const more = choice('显示更多',append);
        function append() {
          more.remove();
          const end = Math.min(offset+60,matches.length);
          while (offset < end) {
            const row = document.createElement('div');
            row.textContent = matches[offset++];
            rows.append(row);
          }
          if (offset < matches.length) rows.append(more);
        }
        append();
      };
      query.oninput = side.onchange = render;
      render();
      el('closeChanges').onclick = () => dialog.close();
      dialog.addEventListener('close',()=>{
        query.oninput = side.onchange = null;
        rows.replaceChildren();
        query.value = '';
      },{once:true});
      dialog.showModal();
    }
    el('recentChanges').onclick = () => showChanges(davHistory().find(row=>row.lines?.length));
    renderDavHistory = () => {
      if (!host.isConnected || el('history').hidden) return;
      const list = el('history');
      list.replaceChildren();
      for (const entry of davHistory()) {
        const row = document.createElement('div');
        if (entry.result !== '成功') row.className = 'error';
        row.textContent = new Date(entry.at).toLocaleString() + ' · ' + entry.mode + ' · ' + entry.result + '\n' + entry.detail;
        if (Array.isArray(entry.lines) && entry.lines.length) {
          row.append(choice('查看变化',()=>showChanges(entry)));
        } else if (entry.expired) row.append('（仅保留摘要）');
        list.append(row);
      }
      if (!list.childElementCount) list.textContent = '暂无同步记录。仅本机保留最近 100 条。';
    };
    el('showHistory').onclick = () => {
      const open = el('history').hidden;
      el('history').hidden = el('clearHistory').hidden = !open;
      el('showHistory').setAttribute('aria-expanded',String(open));
      renderDavHistory();
    };
    el('clearHistory').onclick = () => {
      if (!confirm('清空本机 WebDAV 同步日志？')) return;
      GM_setValue(STORAGE_KEYS.davHistory,[]);
      renderDavHistory();
    };
    const manualMode = () => el('scope').value === 'filtered' ? '筛选快照' :
      ({merge:'手动合并',push:'强制推送',pull:'强制拉取'})[el('direction').value];
    const initial = davAuto();
    const manual = GM_getValue(STORAGE_KEYS.davConnection, null);
    const saved = initial?.config || manual;
    el('dir').value = saved?.dir || '';
    el('user').value = saved?.user || '';
    el('remember').checked = Boolean(manual);
    if (saved?.password) el('password').placeholder = '已保存，留空沿用';
    let remoteNames = [];
    const message = (text,error=false) => {
      el('message').textContent = text;
      el('message').classList.toggle('error',error);
    };
    const check = (key,label,parent,checked=false) => {
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = key;
      input.checked = checked;
      const wrapper = document.createElement('label');
      wrapper.append(input,label);
      parent.append(wrapper);
    };
    const checked = id => [...el(id).querySelectorAll('input:checked')].map(i=>i.value);
    for (const [key,label] of Object.entries(davGroups)) check(key,label,el('groups'));
    el('groups').append(help('配置按组选择。签到密码只放入加密文件；连接密码和同步口令不上传。'));
    el('pass').after(help('各设备使用同一口令。仅启用自动同步时在本机保存。请勿复用登录密码。'));
    el('autoOpen').parentElement.after(help('仅信任站点的顶层页面。关闭所有页面后，定时任务等下次打开再继续。'));
    el('delay').parentElement.after(help('5–3600 秒。连续变动只在最后一次之后同步，采集期间会顺延。'));
    el('minutes').parentElement.after(help('1–1440 分钟。按最近成功时间计算。'));
    el('autoDelete').parentElement.after(help('按文件夹同步明确删除的作品，含云端已有删除记录。不删除文件夹，不操作站点。关闭后保留本机副本。'));
    el('saveAuto').after(help('保存上方范围和冲突优先级。未启用同步删除时，本机删除的作品可能被恢复。'));
    el('dir').after(help('填写已有目录的 HTTPS 地址，使用 Basic 认证。'));
    el('file').parentElement.after(help('各设备填写相同文件名。恢复快照时填入快照文件名，选择合并到本机。'));
    el('prefer').after(help('合并保留双方独有作品。强制操作会删除目标端选中范围内独有的记录。'));
    const populate = () => {
      const prior = new Set(checked('names'));
      const local = getFolders().map(f=>f.name);
      el('names').replaceChildren();
      for (const name of new Set([...local,...remoteNames])) {
        check(name,name + (local.includes(name) ? '' : '（仅云端）'),el('names'),prior.has(name));
      }
    };
    const update = () => {
      const filtered = el('scope').value === 'filtered';
      const choose = el('scope').value === 'choose';
      el('names').hidden = el('refresh').hidden = !choose;
      const snapshot = el('file').value.trim().startsWith('jmcomic-filtered-');
      el('direction').disabled = filtered;
      el('prefer').hidden = filtered || el('direction').value !== 'merge';
      el('groups').hidden = filtered || snapshot;
      el('sync').textContent = filtered ? '上传筛选快照' : snapshot && el('direction').value === 'merge'
        ? '合并到本机' : el('direction').selectedOptions[0].textContent;
      el('sync').classList.toggle('danger',!filtered && el('direction').value !== 'merge');
      el('hint').textContent = filtered ? '单独保存，不改动同步库' : snapshot ? '选择双向合并，只恢复作品到本机' : '';
      if (choose) populate();
    };
    el('direction').onchange = el('scope').onchange = update;
    for (const field of ['dir','user','file']) el(field).oninput = () => {
      remoteNames = [];
      update();
    };
    el('refresh').onclick = populate;
    updateDavNames = (old,name) => {
      const keep = checked('names').map(n => n === old ? name : n);
      remoteNames = remoteNames.map(n => n === old ? name : n);
      populate();
      for (const input of el('names').querySelectorAll('input')) input.checked = keep.includes(input.value);
      renderDavStatus();
    };
    if (initial) {
      el('file').value = initial.name;
      el('autoOpen').checked = initial.open;
      el('autoChange').checked = initial.change;
      el('autoDelete').checked = Boolean(initial.deleteKey);
      el('autoPeriodic').checked = initial.periodic;
      el('delay').value = initial.delay;
      el('minutes').value = initial.minutes;
      el('prefer').value = initial.preferRemote ? 'remote' : 'local';
      el('scope').value = initial.scope.all ? 'all' : initial.scope.names.length ? 'choose' : 'none';
      remoteNames = initial.scope.names;
      update();
      for (const input of el('names').querySelectorAll('input')) input.checked = remoteNames.includes(input.value);
      for (const input of el('groups').querySelectorAll('input')) input.checked = initial.scope.keys.includes(input.value);
      el('pass').placeholder = '自动同步已保存，手动操作需输入口令';
    }
    renderDavStatus = () => {
      const auto = davAuto(), status = davStatus();
      const out = el('autoStatus');
      el('stopAuto').disabled = !auto;
      out.classList.toggle('error',Boolean(auto && (status?.retry || status?.paused)));
      if (!auto) { out.textContent = '自动同步已关闭'; return; }
      const due = davDue(auto,status,davChange());
      const triggers = [auto.open && '打开页面', auto.change && '变动后 ' + auto.delay + ' 秒',
        auto.periodic && '每 ' + auto.minutes + ' 分钟'].filter(Boolean);
      const range = [auto.scope.all ? '全部文件夹' : auto.scope.names.join('、'),
        ...auto.scope.keys.map(k=>davGroups[k])].filter(Boolean);
      const time = t => new Date(t).toLocaleString();
      out.textContent = (status?.paused ? '已暂停 · ' : '已启用 · ') + triggers.join(' / ') + ' · ' + range.join('、') +
        (auto.deleteKey ? ' · 双向同步删除' : ' · 不同步删除') +
        '\n' + auto.config.dir + auto.name + ' · ' + (auto.preferRemote ? '云端' : '本机') + '优先' +
        (status?.ok ? '\n上次成功 ' + time(status.ok) : '') + (status?.text ? ' · ' + status.text : '') +
        (due ? '\n' + (due.time > Date.now() ? '下次计划 ' + time(due.time) :
          davCollecting() ? '等待采集完成' : '等待同步') : '');
    };
    renderDavStatus();
    const stopAuto = () => {
      for (const key of [STORAGE_KEYS.davAuto,STORAGE_KEYS.davStatus,STORAGE_KEYS.davChange]) GM_setValue(key,null);
      for (const id of ['autoOpen','autoChange','autoPeriodic','autoDelete']) el(id).checked = false;
      el('pass').value = el('password').value = '';
      el('pass').placeholder = '独立同步口令（至少 8 位）';
      el('password').placeholder = GM_getValue(STORAGE_KEYS.davConnection,null)?.password ? '已保存，留空沿用' : '应用密码';
      scheduleDav();
    };
    el('stopAuto').onclick = event => {
      if (!event.isTrusted) return;
      stopAuto();
      message('已停用并清除自动同步凭据。手动记住的连接可另行清除。');
    };
    el('forget').onclick = () => {
      GM_setValue(STORAGE_KEYS.davConnection,null);
      stopAuto();
      for (const id of ['dir','user','password','pass']) el(id).value = '';
      el('password').placeholder = '应用密码';
      el('file').value = 'jmcomic-sync.json';
      el('remember').checked = false;
      remoteNames = [];
      update();
      populate();
      message('已清除本机连接信息。');
    };

    async function execute(action,owns) {
      if (!isDomainApproved()) throw Error('仅在已信任站点使用同步。');
      let dir;
      try { dir = new URL(el('dir').value.trim()); } catch { throw Error('请填写 WebDAV HTTPS 目录。'); }
      if (dir.protocol !== 'https:' || dir.username || dir.password || dir.search || dir.hash) {
        throw Error('请使用不含账号、密码、参数或片段的 HTTPS 目录地址。');
      }
      if (!dir.pathname.endsWith('/')) dir.pathname += '/';
      const user = el('user').value.trim();
      const stored = GM_getValue(STORAGE_KEYS.davConnection,null);
      const reusable = stored?.dir === dir.href && stored.user === user;
      const active = davAuto();
      const match = active?.config.dir === dir.href && active.config.user === user;
      const password = el('password').value || (match ? active.config.password : reusable ? stored.password : '');
      if (user.includes(':') || Boolean(user) !== Boolean(password)) throw Error('请核对 WebDAV 用户名和应用密码。');
      const config = {dir:dir.href,user,password};
      const name = el('file').value.trim();
      const pass = el('pass').value || (action === 'saveAuto' && match && active.name === name ? active.pass : '');
      if (action !== 'test' && (pass.length < 8 || pass === password)) throw Error('请输入独立的同步口令，至少 8 位。');
      if (!/^[^\\/?#\x00-\x1f]+\.json$/i.test(name)) throw Error('请输入单个 .json 文件名，不含目录。');
      const file = dir.href + encodeURIComponent(name);
      const store = () => {
        GM_setValue(STORAGE_KEYS.davConnection, el('remember').checked ? config : null);
        if (el('remember').checked && password) {
          el('password').value = '';
          el('password').placeholder = '已保存，留空沿用';
        }
      };
      if (action === 'test') {
        const r = await davRequest(config,'PROPFIND',dir.href);
        if (r.status !== 207) throw Error('未收到 WebDAV 目录响应，请核对地址。');
        store();
        return message('已连接。目录可读，写入权限将在同步时验证。');
      }
      const type = el('scope').value;
      if (action === 'sync' && type === 'filtered') {
        const data = exportFolderData('filtered');
        const size = data.folders[0]?.order.length;
        if (!size) throw Error('当前筛选为空或文件夹已切换。');
        if (!window.confirm('将 ' + size + ' 部筛选结果单独备份到 ' + dir.href + '，继续吗？')) return message('已取消。');
        const filename = 'jmcomic-filtered-' + Date.now() + '.json';
        const url = dir.href + filename;
        await davRequest(config,'PUT',url,await davCrypt(pass,{snapshot:true,folders:data.folders.map(davFolder),prefs:{}}));
        logDav('筛选快照','成功','已上传 ' + size + ' 部');
        store();
        return message('已上传 ' + size + ' 部快照 · ' + filename + '。可填入同步文件名后读取。');
      }
      const selected = checked('names');
      const direction = el('direction').value;
      let options;
      if (action === 'saveAuto') {
        if (window.top !== window || !davInstalled) throw Error('请在已信任的普通主页面启用自动同步。');
        if (direction !== 'merge' || type === 'filtered' || name.startsWith('jmcomic-filtered-')) {
          throw Error('自动同步仅支持双向合并，请选择常规同步文件及范围。');
        }
        const open = el('autoOpen').checked, change = el('autoChange').checked, periodic = el('autoPeriodic').checked;
        if (!open && !change && !periodic) throw Error('请至少选择一个自动同步条件。');
        const delay = Number(el('delay').value), minutes = Number(el('minutes').value);
        if (!Number.isInteger(delay) || delay < 5 || delay > 3600) throw Error('变动后等待时间请填 5–3600 秒的整数。');
        if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) throw Error('定时间隔请填 1–1440 分钟的整数。');
        options = {open,change,periodic,delay,minutes};
      }
      const read = await davRead(config,file,pass);
      const {cloud,exists:r,names} = read;
      remoteNames = names;
      populate();
      if (action === 'read') {
        if (!r) return message('未找到同步文件。首次合并会新建加密文件。');
        store();
        return message('已读取云端 ' + remoteNames.length + ' 个文件夹。可在自选文件夹中查看。');
      }
      const push = direction === 'push', pull = direction === 'pull';
      const snapshot = cloud.snapshot === true || name.startsWith('jmcomic-filtered-');
      if (snapshot && options) throw Error('快照不能自动同步。');
      if (snapshot && (push || pull || !r)) throw Error('请读取已有快照并选择双向合并，仅合并到本机。');
      if (pull && !r) throw Error('云端没有同步文件，未修改本机。');
      const fallback = !pull && !snapshot && r && !read.tag;
      if (fallback) message('GET 未提供强 ETag，正在通过 PROPFIND 核验云端版本…');
      const tag = fallback ? await davVerifiedTag(config,file,read) : read.tag;
      const scope = {all:type === 'all', names:type === 'choose' ? selected :
        type === 'current' ? [getActiveFolder()?.name].filter(Boolean) : [], keys:snapshot ? [] : checked('groups')};
      if (snapshot && scope.all) { scope.all = false; scope.names = remoteNames; }
      if (!scope.all && !scope.names.length && !scope.keys.length) throw Error('请选择文件夹或配置项。');
      if (!options && davCollecting()) throw Error('请先暂停列表与资料任务再同步。');
      const local = getFolders();
      const before = davBaseline(local,scope.keys);
      const preferRemote = el('prefer').value === 'remote';
      const sameFile = !snapshot && match && active.name === name;
      let deletionPolicy = sameFile ? active : null;
      if (options) {
        options.library = (sameFile && active.library) || generateId('library');
        if (el('autoDelete').checked) {
          if (!scope.all && !scope.names.length) throw Error('同步作品删除需选择收藏文件夹。');
          const sameRange = sameFile && active.scope.all === scope.all &&
            JSON.stringify([...active.scope.names].sort()) === JSON.stringify([...scope.names].sort());
          options.deleteKey = sameRange && active.deleteKey || generateId('deletions');
        }
        deletionPolicy = {...options,scope};
      }
      const plan = davPlan(local,snapshot ? {...cloud,snapshot:true} : cloud,scope,direction,preferRemote,deletionPolicy);
      const summary = davSummary(plan,local,cloud,scope,direction);
      if (options) {
        if (options.change && !scope.all && !scope.names.length) throw Error('按收藏变动同步需选择文件夹。');
        const range = scope.all ? '全部文件夹（含以后新增）' : scope.names.join('、') || '仅配置';
        if (!window.confirm('启用自动双向合并？\n' + dir.href + name + '\n' + range + ' · ' +
          (preferRemote ? '云端优先' : '本机优先') + '\n' + summary +
          (options.deleteKey ? '\n将同步启用后的作品删除，并应用已有云端删除记录。不会删除整个文件夹或操作站点。' :
            '\n不同步作品删除，单边删除可能被恢复。') +
          '\n自动运行会在本机脚本存储中明文保存连接密码及同步口令，直至停用。')) return message('已取消。');
        if (!owns() || !isDomainApproved() || davAuto()?.id !== active?.id) throw Error('状态已变化，请重新保存。');
        const id = generateId('auto'), since = Date.now();
        GM_setValue(STORAGE_KEYS.davStatus,{id,started:since,rev:active?.change ? davStatus()?.rev : davChange()?.rev});
        GM_setValue(STORAGE_KEYS.davAuto,{...options,id,since,scope,preferRemote,config,name,pass});
        if (el('remember').checked) store();
        el('password').value = el('pass').value = '';
        el('password').placeholder = '已保存，留空沿用';
        el('pass').placeholder = '自动同步已保存，手动操作需输入口令';
        return message('已保存。' + (fallback ? 'PROPFIND 已核验。' : '') + '将在下次触发时自动合并。');
      }
      if (!window.confirm(el('sync').textContent + ' · ' + dir.href + name + '\n' + summary + '\n确认执行？')) return message('已取消。');
      if ((push || pull) && !window.confirm('再次确认：强制覆盖' + (push ? '云端' : '本机') + '所选数据？建议先导出备份。')) return message('已取消。');
      await davCommit({config,file,pass,tag,local,plan,keys:scope.keys,direction,write:!pull && !snapshot,before,
        valid:() => owns() && (!sameFile || davAuto()?.id === active.id)});
      store();
      if (!snapshot) {
        remoteNames = plan.payload.folders.map(folder => folder.name);
        populate();
      }
      const report = '范围 ' + plan.merged.size + ' 个文件夹 · ' + scope.keys.length + ' 组配置' +
        (fallback ? ' · PROPFIND 已核验' : '') +
        (plan.sent || plan.received ? ' · 删除记录上传 ' + plan.sent + ' 条，本机移除 ' + plan.received + ' 部' : '') +
        '\n' + plan.changes.summary;
      logDav(snapshot ? '快照恢复' : manualMode(),'成功',report,plan.changes);
      message('同步完成 · ' + new Date().toLocaleTimeString() + ' · ' + report +
        (scope.keys.length && !push ? '。请刷新页面应用配置。' : ''));
    }
    for (const id of ['test','read','sync','saveAuto']) {
      el(id).onclick = async event => {
        if (!event.isTrusted || davBusy) return;
        shadow.querySelector('fieldset').disabled = true;
        message('正在连接 WebDAV…');
        try { await withDavLock(owns => execute(id,owns)); }
        catch (error) {
          if (id === 'sync') logDav(manualMode(),'失败',davFailure(error));
          message(error.message || '同步失败，请重试。',true);
        }
        finally {
          shadow.querySelector('fieldset').disabled = false;
        }
      };
    }
    return host;
  }

  function buildExportPanel(content) {
    const panel = document.createElement('div');
    panel.className = 'jm-panel';
    panel.dataset.panel = 'export';

    const exportSection = document.createElement('div');
    exportSection.className = 'jm-section';
    exportSection.innerHTML = '<h4>导出设置</h4>';

    const modeRow = document.createElement('div');
    modeRow.className = 'jm-form-row';
    modeRow.innerHTML = `
      <label><input type="radio" name="export-mode" value="plain" checked> 明文导出</label>
      <label><input type="radio" name="export-mode" value="encrypted"> Base64 编码导出</label>
    `;

    const scopeRow = document.createElement('div');
    scopeRow.className = 'jm-form-row';
    scopeRow.innerHTML = `
      <label><input type="radio" name="export-scope" value="current" checked> 当前文件夹</label>
      <label><input type="radio" name="export-scope" value="filtered"> 当前筛选结果（<span class="jm-export-count">0</span> 部）</label>
      <label><input type="radio" name="export-scope" value="all"> 全部文件夹</label>
    `;
    scopeRow.append(help('筛选结果按画廊排序导出所有匹配页，只保存作品资料，不含偏好设置。'));

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.textContent = '执行导出';
    const exportSelected = browserDownload => {
      const mode = modeRow.querySelector('input[name="export-mode"]:checked').value;
      const scope = scopeRow.querySelector('input[name="export-scope"]:checked').value;
      handleExport({ mode, scope, browserDownload });
    };
    exportBtn.addEventListener('click', () => exportSelected(false));
    const browserBtn = choice('浏览器下载', () => exportSelected(true));

    modeRow.append(help('Base64 仅编码，不加密。导出不含签到账号、密码和登录地址。'));
    const buttons = document.createElement('div');
    buttons.className = 'jm-form-row';
    buttons.append(exportBtn, browserBtn, help('篡改猴下载失败时，可使用浏览器直接保存同一份备份。'));
    exportSection.append(modeRow, scopeRow, buttons);

    const importSection = document.createElement('div');
    importSection.className = 'jm-section';
    importSection.innerHTML = '<h4>导入</h4>';

    const importInput = document.createElement('input');
    importInput.type = 'file';
    const importScopeRow = document.createElement('div');
    importScopeRow.className = 'jm-form-row';
    const importScopeSelect = document.createElement('select');
    importScopeSelect.innerHTML = `
      <option value="current">导入到当前文件夹</option>
      <option value="merge-folders">按文件夹名称合并/创建</option>
    `;
    const loadPrefs = document.createElement('input');
    loadPrefs.type = 'checkbox';
    const label = document.createElement('label');
    label.append(loadPrefs,' 一并恢复偏好设置');
    importScopeRow.append(importScopeSelect, label, help('默认只导入收藏。恢复偏好后请刷新，登录资料保持不变。'));
    const importHint = document.createElement('div');
    importHint.className = 'jm-hint';
    importHint.textContent = '自动识别明文和 Base64。';
    const importBtn = document.createElement('button');
    importBtn.type = 'button';
    importBtn.textContent = '执行导入';
    importBtn.addEventListener('click', () => {
      if (importScopeSelect.value === 'current' && !ensureFolderExists()) {
        return;
      }
      const file = importInput.files?.[0];
      if (!file) {
        notify('请选择要导入的文件。');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const content = String(reader.result || '').trim();
        importContent(content, importScopeSelect.value, loadPrefs.checked);
      };
      reader.onerror = () => notify('读取文件失败。');
      reader.readAsText(file);
    });

    importSection.append(importInput, importScopeRow, importHint, importBtn);

    panel.append(exportSection, importSection, buildDavPanel());
    content.appendChild(panel);
  }

  function buildSettingsPanel(content) {
    const panel = document.createElement('div');
    panel.className = 'jm-panel';
    panel.dataset.panel = 'settings';

    const settings = getSettings();

    const headerRow = document.createElement('div');
    headerRow.className = 'jm-form-row';
    const headerLabel = document.createElement('label');
    headerLabel.textContent = '标题文字：';
    const headerInput = document.createElement('input');
    headerInput.type = 'text';
    headerInput.value = settings.headerTitle;
    headerRow.append(headerLabel, headerInput);

    const favoriteRow = document.createElement('div');
    favoriteRow.className = 'jm-form-row';
    const intervalLabel = document.createElement('label');
    intervalLabel.textContent = '一键收藏间隔（ms）';
    const intervalInput = document.createElement('input');
    intervalInput.type = 'number';
    intervalInput.min = '500';
    intervalInput.value = String(settings.favoriteIntervalMs);
    intervalInput.dataset.field = 'favorite-interval';
    intervalLabel.appendChild(intervalInput);
    const fidLabel = document.createElement('label');
    fidLabel.textContent = '站点收藏夹编号 ';
    const fidInput = document.createElement('input');
    fidInput.type = 'text';
    fidInput.value = settings.favoriteFid;
    fidInput.dataset.field = 'favorite-fid';
    fidLabel.appendChild(fidInput);
    favoriteRow.append(intervalLabel, fidLabel);

    const syncRow = document.createElement('div');
    syncRow.className = 'jm-form-row';
    syncRow.innerHTML = `
      <label><input type="checkbox" data-sync-add ${settings.autoSyncFavoriteAdd ? 'checked' : ''}> 自动同步收藏新增</label>
      <label><input type="checkbox" data-sync-delete ${settings.autoSyncFavoriteDelete ? 'checked' : ''}> 自动同步收藏删除</label>
    `;

    const optionsBox = document.createElement('details');
    optionsBox.className = 'jm-section jm-tuning-section';
    optionsBox.innerHTML = '<summary>请求与画廊</summary><div class="jm-tuning"></div>';
    for (const [key,[label,min,max,tip]] of Object.entries(tuning)) {
      const row = document.createElement('div');
      row.className = 'jm-form-row';
      const input = document.createElement('input');
      input.type = 'number';
      input.min = min;
      input.max = max;
      input.dataset.tune = key;
      input.value = settings[key];
      input.setAttribute('aria-label', label);
      row.append(label, input, help(tip));
      optionsBox.querySelector('.jm-tuning').append(row);
    }
    const uiMemoryRow = document.createElement('div');
    uiMemoryRow.className = 'jm-form-row';
    uiMemoryRow.innerHTML = `
      <label><input type="checkbox" data-remember-ui-state ${settings.rememberUiState ? 'checked' : ''}> 记忆悬浮窗显示、全屏、最小化、位置、大小比例和排序规则（含优先级与阶段）</label>
    `;

    for (const [key,label,tip] of [
      ['rememberLibrary','记忆浏览位置和筛选','需开启悬浮窗记忆。保留面板、搜索词、筛选和页码。'],
      ['minimizeOnAlbum','打开作品后自动最小化','从画廊或合并记录打开作品时收成标题栏，点「—」还原。'],
      ['phoneLauncher','手机关闭后显示小按钮','拖动可换位置，轻点重新打开管理器。'],
      ['desktopLauncher','电脑关闭后显示小按钮','关闭后保留可拖动的入口，也可从脚本菜单打开。'],
      ['wheelPaging','滚轮翻页','点击画廊空白处后才生效。'],
    ]) {
      const wrap = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = settings[key];
      check.dataset.pref = key;
      wrap.append(check, ' ' + label);
      uiMemoryRow.append(wrap, help(tip));
    }
    const takeoverNativeFavoriteRow = document.createElement('div');
    takeoverNativeFavoriteRow.className = 'jm-form-row';
    takeoverNativeFavoriteRow.innerHTML = `
      <label><input type="checkbox" data-takeover-native-favorite ${settings.takeoverNativeFavorite ? 'checked' : ''}> 接管原有的收藏功能</label>
    `;

    takeoverNativeFavoriteRow.append(help('在站点收藏页内显示本地画廊。此处删除也会请求站点删除。'));
    syncRow.append(help('按站点返回结果同步到发起请求时选中的文件夹。'));
    favoriteRow.append(help('一键收藏把本地作品提交到站点。编号 0 代表默认收藏夹。'));
    const signAddressRow = document.createElement('div');
    signAddressRow.className = 'jm-form-row';
    const signAddressLabel = document.createElement('label');
    signAddressLabel.textContent = '签到地址 ';
    const signAddressInput = document.createElement('input');
    signAddressInput.type = 'text';
    signAddressInput.dataset.signAddress = '1';
    signAddressInput.value = settings.dailySignAddress || '';
    signAddressInput.placeholder = 'example.com 或 https://example.com';
    signAddressLabel.appendChild(signAddressInput);
    signAddressRow.appendChild(signAddressLabel);

    const signAuthRow = document.createElement('div');
    signAuthRow.className = 'jm-form-row';
    const signUsernameLabel = document.createElement('label');
    signUsernameLabel.textContent = '用户名 ';
    const signUsernameInput = document.createElement('input');
    signUsernameInput.type = 'text';
    signUsernameInput.dataset.signUsername = '1';
    signUsernameInput.value = settings.dailySignUsername || '';
    signUsernameLabel.appendChild(signUsernameInput);
    const signPasswordLabel = document.createElement('label');
    signPasswordLabel.textContent = '密码 ';
    const signPasswordInput = document.createElement('input');
    signPasswordInput.type = 'password';
    signPasswordInput.dataset.signPassword = '1';
    signPasswordInput.autocomplete = 'new-password';
    signPasswordInput.placeholder = settings.dailySignPassword ? '已保存，留空不变' : '未设置';
    const forgetPassword = document.createElement('input');
    forgetPassword.type = 'checkbox';
    const forgetLabel = document.createElement('label');
    forgetLabel.append(forgetPassword, ' 清除密码');
    signPasswordLabel.appendChild(signPasswordInput);
    signAuthRow.append(signUsernameLabel, signPasswordLabel, forgetLabel);

    const signParamsRow = document.createElement('div');
    signParamsRow.className = 'jm-form-row';
    const signDailyIdLabel = document.createElement('label');
    signDailyIdLabel.textContent = '签到编号 ';
    const signDailyIdInput = document.createElement('input');
    signDailyIdInput.type = 'text';
    signDailyIdInput.dataset.signDailyId = '1';
    signDailyIdInput.value = settings.dailySignDailyId || '';
    signDailyIdLabel.appendChild(signDailyIdInput);
    const signOldStepLabel = document.createElement('label');
    signOldStepLabel.textContent = '上一步数 ';
    const signOldStepInput = document.createElement('input');
    signOldStepInput.type = 'text';
    signOldStepInput.dataset.signOldStep = '1';
    signOldStepInput.value = settings.dailySignOldStep || '';
    signOldStepLabel.appendChild(signOldStepInput);
    signParamsRow.append(signDailyIdLabel, signOldStepLabel, help('对应签到请求中的 daily_id 和 oldStep。'));

    const signModeRow = document.createElement('div');
    signModeRow.className = 'jm-form-row';
    const signModeLabel = document.createElement('label');
    signModeLabel.textContent = '签到触发方式 ';
    const signModeSelect = document.createElement('select');
    signModeSelect.dataset.signMode = '1';
    signModeSelect.innerHTML = `
      <option value="tab">标签页执行（推荐）</option>
      <option value="xhr">直接请求</option>
    `;
    signModeSelect.value = getDailySignMode(settings);
    signModeLabel.appendChild(signModeSelect);
    const signTabActiveLabel = document.createElement('label');
    signTabActiveLabel.innerHTML = `
      <input type="checkbox" data-sign-tab-active ${settings.dailySignTabActive ? 'checked' : ''}>
      标签页前台激活（关闭则后台打开）
    `;
    const signWaitLabel = document.createElement('label');
    signWaitLabel.textContent = '验证等待（秒） ';
    const signWaitInput = document.createElement('input');
    signWaitInput.type = 'number';
    signWaitInput.min = '0';
    signWaitInput.step = '1';
    signWaitInput.dataset.signWaitOfCloudflare = '1';
    signWaitInput.value = String(getWaitOfCloudflareSec(settings));
    signWaitLabel.appendChild(signWaitInput);
    signModeRow.append(signModeLabel, signTabActiveLabel, signWaitLabel);

    const signProgressRow = document.createElement('div');
    signProgressRow.className = 'jm-form-row';
    signProgressRow.innerHTML = `
      <label>签到进度显示
        <select data-sign-progress-display>
          <option value="both">发起页和签到页</option>
          <option value="parent">仅发起页</option>
          <option value="worker">仅签到页</option>
          <option value="off">关闭</option>
        </select>
      </label>
      <span class="jm-hint">进度显示在右上角。直接请求模式只有发起页。</span>
    `;
    const signProgressSelect = signProgressRow.querySelector('select');
    signProgressSelect.value = getSignProgressDisplay(settings);

    const signOptionsRow = document.createElement('div');
    signOptionsRow.className = 'jm-form-row';
    signOptionsRow.innerHTML = `
      <label><input type="checkbox" data-auto-daily-sign ${settings.autoDailySignEnabled ? 'checked' : ''}> 启用自动签到（每天仅一次）</label>
      <label><input type="checkbox" data-daily-sign-debug ${settings.dailySignDebug ? 'checked' : ''}> 启用签到调试日志（控制台）</label>
    `;

    const signCamouflageModeRow = document.createElement('div');
    signCamouflageModeRow.className = 'jm-form-row';
    const signCamouflageModeLabel = document.createElement('label');
    signCamouflageModeLabel.textContent = '页面伪装 ';
    const signCamouflageModeSelect = document.createElement('select');
    signCamouflageModeSelect.dataset.signCamouflageMode = '1';
    signCamouflageModeSelect.innerHTML = `
      <option value="off">关闭</option>
      <option value="sign">仅签到时</option>
      <option value="always">始终开启</option>
    `;
    signCamouflageModeSelect.value = getDailySignCamouflageMode(settings);
    signCamouflageModeLabel.appendChild(signCamouflageModeSelect);
    const signCamouflageTitleLabel = document.createElement('label');
    signCamouflageTitleLabel.textContent = '伪装标题 ';
    const signCamouflageTitleInput = document.createElement('input');
    signCamouflageTitleInput.type = 'text';
    signCamouflageTitleInput.dataset.signCamouflageTitle = '1';
    signCamouflageTitleInput.value = settings.dailySignCamouflageTitle || '';
    signCamouflageTitleLabel.appendChild(signCamouflageTitleInput);
    signCamouflageModeRow.append(signCamouflageModeLabel, signCamouflageTitleLabel, help('只修改签到域名的标签页标题与图标。'));

    const signCamouflageIconRow = document.createElement('div');
    signCamouflageIconRow.className = 'jm-form-row';
    const signCamouflageIconLabel = document.createElement('label');
    signCamouflageIconLabel.textContent = '伪装图标地址 ';
    const signCamouflageIconInput = document.createElement('input');
    signCamouflageIconInput.type = 'text';
    signCamouflageIconInput.dataset.signCamouflageIcon = '1';
    signCamouflageIconInput.value = settings.dailySignCamouflageIcon || '';
    signCamouflageIconInput.placeholder = 'https://example.com/favicon.ico';
    signCamouflageIconLabel.appendChild(signCamouflageIconInput);
    signCamouflageIconRow.append(signCamouflageIconLabel);

    const signDebugRow = document.createElement('div');
    signDebugRow.className = 'jm-form-row';
    const signDebugBtn = document.createElement('button');
    signDebugBtn.type = 'button';
    signDebugBtn.textContent = '签到调试（立即触发）';
    signDebugBtn.title = '会先保存当前设置，再立即发起一次签到请求';
    const signDebugLogLimitLabel = document.createElement('label');
    signDebugLogLimitLabel.textContent = '保留日志次数 ';
    const signDebugLogLimitInput = document.createElement('input');
    signDebugLogLimitInput.type = 'number';
    signDebugLogLimitInput.min = '1';
    signDebugLogLimitInput.max = String(DAILY_SIGN_DEBUG_LOG_LIMIT_MAX);
    signDebugLogLimitInput.step = '1';
    signDebugLogLimitInput.dataset.dailySignDebugLogLimit = '1';
    signDebugLogLimitInput.value = String(getDailySignDebugLogLimit(settings));
    signDebugLogLimitLabel.appendChild(signDebugLogLimitInput);
    signDebugRow.append(signDebugBtn, help('先保存当前设置，再立即发起签到请求。'), signDebugLogLimitLabel);

    const debugLogSection = document.createElement('div');
    debugLogSection.className = 'jm-section';
    const debugLogTitle = document.createElement('h4');
    debugLogTitle.textContent = '签到调试日志';
    const debugLogHint = document.createElement('div');
    debugLogHint.className = 'jm-hint';
    debugLogHint.textContent =
      '每次新签到会保存一条日志（包含请求参数、返回状态与响应内容）。可清除今日签到记录用于复现流程，不会立即自动签到。';
    const dailySignTriggerStatus = document.createElement('div');
    dailySignTriggerStatus.className = 'jm-hint';
    const debugLogActions = document.createElement('div');
    debugLogActions.className = 'jm-form-row';
    const refreshDebugLogBtn = document.createElement('button');
    refreshDebugLogBtn.type = 'button';
    refreshDebugLogBtn.textContent = '刷新日志';
    const clearDebugLogBtn = document.createElement('button');
    clearDebugLogBtn.type = 'button';
    clearDebugLogBtn.textContent = '清空日志';
    const clearTodaySignBtn = document.createElement('button');
    clearTodaySignBtn.type = 'button';
    clearTodaySignBtn.textContent = '清除今日签到记录';
    const invisibleToggleBtn = document.createElement('button');
    invisibleToggleBtn.type = 'button';
    invisibleToggleBtn.dataset.jmInvisible = '1';
    invisibleToggleBtn.title = '持续移除认可站点与签到域名的图片和音视频，并限制请求。停用后刷新恢复。';
    debugLogActions.append(refreshDebugLogBtn, clearDebugLogBtn, clearTodaySignBtn);
    const debugLogTextarea = document.createElement('textarea');
    debugLogTextarea.className = 'jm-debug-log-textarea';
    debugLogTextarea.readOnly = true;
    debugLogSection.append(debugLogTitle, debugLogHint, dailySignTriggerStatus, debugLogActions, debugLogTextarea);

    const collectAndSaveSettings = () => {
      const normalizedSignOrigin = normalizeSignOrigin(signAddressInput.value);
      const rememberUiState = uiMemoryRow.querySelector('input[data-remember-ui-state]').checked;
      const debugEnabled = signOptionsRow.querySelector('input[data-daily-sign-debug]').checked;
      const extra = {};
      optionsBox.querySelectorAll('[data-tune]').forEach(input => {
        const key = input.dataset.tune;
        extra[key] = tuned(key, input.value);
        input.value = extra[key];
      });
      uiMemoryRow.querySelectorAll('[data-pref]').forEach(input => { extra[input.dataset.pref] = input.checked; });
      setSettings({
        ...extra,
        headerTitle: headerInput.value.trim() || DEFAULT_SETTINGS.headerTitle,
        favoriteIntervalMs: Math.max(500, Number(intervalInput.value) || DEFAULT_SETTINGS.favoriteIntervalMs),
        favoriteFid: fidInput.value.trim() || DEFAULT_SETTINGS.favoriteFid,
        autoSyncFavoriteAdd: syncRow.querySelector('input[data-sync-add]').checked,
        autoSyncFavoriteDelete: syncRow.querySelector('input[data-sync-delete]').checked,
        takeoverNativeFavorite: takeoverNativeFavoriteRow.querySelector('input[data-takeover-native-favorite]').checked,
        rememberUiState,
        dailySignAddress: normalizedSignOrigin,
        dailySignUsername: String(signUsernameInput.value || '').trim(),
        dailySignPassword: forgetPassword.checked ? '' : signPasswordInput.value ||
          (normalizedSignOrigin === normalizeSignOrigin(getSettings().dailySignAddress) &&
            signUsernameInput.value.trim() === getSettings().dailySignUsername ? getSettings().dailySignPassword : ''),
        dailySignDailyId: String(signDailyIdInput.value || '').trim(),
        dailySignOldStep: String(signOldStepInput.value || '').trim(),
        dailySignMode: signModeSelect.value === 'xhr' ? 'xhr' : 'tab',
        dailySignTabActive: signModeRow.querySelector('input[data-sign-tab-active]').checked,
        dailySignProgressDisplay: signProgressSelect.value,
        dailySignWaitOfCloudflareSec: Math.max(
          0,
          signWaitInput.value === '' ? DEFAULT_SETTINGS.dailySignWaitOfCloudflareSec : Number(signWaitInput.value)
        ),
        autoDailySignEnabled: signOptionsRow.querySelector('input[data-auto-daily-sign]').checked,
        dailySignDebug: debugEnabled,
        dailySignDebugLogLimit: normalizeDailySignDebugLogLimit(signDebugLogLimitInput.value),
        dailySignCamouflageMode: getDailySignCamouflageMode({
          dailySignCamouflageMode: signCamouflageModeSelect.value,
        }),
        dailySignCamouflageTitle: String(signCamouflageTitleInput.value || '').trim(),
        dailySignCamouflageIcon: String(signCamouflageIconInput.value || '').trim(),
      });
      signPasswordInput.value = '';
      forgetPassword.checked = false;
      signPasswordInput.placeholder = getSettings().dailySignPassword ? '已保存，留空不变' : '未设置';
      if (signProgressView.current) renderSignProgress(signProgressView.current);
      if (!rememberUiState) {
        clearUiMemory();
      } else {
        setUiMemory({
          ...(!extra.rememberLibrary ? { view: null, panel: null } : { panel: 'settings' }),
          ...(getMainContainer() ? windowPreferences(getMainContainer()) : {}),
          sortField: state.sortField,
          sortAsc: state.sortAsc,
          sortStages: state.sortStages,
        });
      }
      signDebugLogLimitInput.value = String(getDailySignDebugLogLimit());
      trimDailySignDebugLogs();
      return {
        normalizedSignOrigin,
        rememberUiState,
        debugEnabled,
      };
    };

    const renderDailySignTriggerStatus = () => {
      const info = getDailySignTriggerInfo();
      dailySignTriggerStatus.textContent = `今日自动签到：${info.text}`;
    };

    const renderDebugLogView = () => {
      renderDailySignTriggerStatus();
      debugLogTitle.textContent = `签到调试日志（最近 ${getDailySignDebugLogLimit()} 次）`;
      debugLogTextarea.value = buildDailySignDebugLogText();
      debugLogTextarea.scrollTop = 0;
    };

    const renderInvisibleButton = () => {
      invisibleToggleBtn.textContent = invisibleState.enabled ? '停用媒体拦截' : '启用媒体拦截';
    };

    const updateDebugLogVisibility = () => {
      const checked = signOptionsRow.querySelector('input[data-daily-sign-debug]').checked;
      debugLogSection.style.display = checked ? '' : 'none';
      if (checked) {
        renderDebugLogView();

      }
    };

    refreshDebugLogBtn.addEventListener('click', () => {
      renderDebugLogView();
      notify('调试日志已刷新。');
    });
    clearDebugLogBtn.addEventListener('click', () => {
      clearDailySignDebugLog();
      renderDebugLogView();
      notify('调试日志已清空。');
    });
    clearTodaySignBtn.addEventListener('click', () => {
      const checked = signOptionsRow.querySelector('input[data-daily-sign-debug]').checked;
      if (!checked) {
        notify('仅在启用调试日志时可用。');
        return;
      }
      const result = clearTodayDailySignRecordForDebug();
      if (result.changed) {
        notify('已清除今日签到记录（不会立刻自动签到）。');
      } else {
        notify('今日签到记录本来就是空。');
      }
      renderDebugLogView();
    });
    invisibleToggleBtn.addEventListener('click', toggleInvisible);
    renderInvisibleButton();
    signOptionsRow.querySelector('input[data-daily-sign-debug]').addEventListener('change', () => {
      updateDebugLogVisibility();
    });
    signDebugLogLimitInput.addEventListener('change', () => {
      signDebugLogLimitInput.value = String(normalizeDailySignDebugLogLimit(signDebugLogLimitInput.value));
    });
    updateDebugLogVisibility();

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.textContent = '保存设置';
    saveBtn.addEventListener('click', () => {
      const result = collectAndSaveSettings();
      const rawSignAddress = signAddressInput.value.trim();
      if (rawSignAddress && !result.normalizedSignOrigin) {
        notify('签到地址格式无效，已清空签到地址。');
      }
      updateDebugLogVisibility();
      notify(result.rememberUiState ? '设置已保存。' : '设置已保存，记忆内容已清空。');
      rememberView();
      const container = panel.closest('.jm-container');
      if (container) {
        const saved = getSettings();
        container.style.setProperty('--jm-thumb-width', saved.thumbWidth + 'px');
        container.style.setProperty('--jm-thumb-height', saved.thumbHeight + 'px');
        refreshGrid();
      }
      const header = document.querySelector('.jm-title');
      if (header) {
        header.textContent = getSettings().headerTitle;
      }
      applyDailySignCamouflageIfNeeded(getSettings());
      const inPage = applyNativeFavoriteTakeoverIfNeeded(getSettings());
      if (!inPage && !getMainContainer() && shouldShowMainWindowOnInit()) mountUI();
      syncLauncher();
    });

    signDebugBtn.addEventListener('click', () => {
      const result = collectAndSaveSettings();
      triggerDailySign({ manual: true });
      if (result.debugEnabled) {
        setTimeout(() => {
          renderDebugLogView();
        }, 800);
      }
    });

    panel.append(
      headerRow,
      favoriteRow,
      syncRow,
      takeoverNativeFavoriteRow,
      uiMemoryRow,
      optionsBox,
      signAddressRow,
      signAuthRow,
      signParamsRow,
      signModeRow,
      signProgressRow,
      signOptionsRow,
      signCamouflageModeRow,
      signCamouflageIconRow,
      invisibleToggleBtn,
      signDebugRow,
      debugLogSection,
      saveBtn
    );
    content.appendChild(panel);
  }

  function refreshFolderList() {
    const list = document.querySelector('[data-role="folder-list"]');
    if (!list) {
      return;
    }
    list.innerHTML = '';
    const folders = getFolders();
    const activeId = getActiveFolderId();

    folders.forEach((folder) => {
      const card = document.createElement('div');
      card.className = 'jm-folder-card';
      if (folder.id === activeId) {
        card.classList.add('active');
      }
      const info = document.createElement('div');
      info.className = 'jm-folder-info';
      info.innerHTML = '<strong></strong><span></span>';
      info.firstChild.textContent = folder.name;
      info.lastChild.textContent = folder.order.length + ' 条';

      const actions = document.createElement('div');
      actions.className = 'jm-folder-actions';
      const switchBtn = document.createElement('button');
      switchBtn.type = 'button';
      switchBtn.textContent = '切换';
      switchBtn.addEventListener('click', () => switchFolder(folder.id));
      const renameBtn = choice('改名', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.setAttribute('aria-label','新的文件夹名称');
        input.value = folder.name;
        const save = () => renameFolder(folder.id,input.value);
        input.addEventListener('keydown',e => {
          if (e.isComposing) return;
          if (e.key === 'Enter') save();
          if (e.key === 'Escape') refreshFolderList();
        });
        info.replaceChildren(input);
        actions.replaceChildren(choice('保存',save),choice('取消',refreshFolderList));
        input.focus();
        input.select();
      });
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', () => {
        if (window.confirm(`确认删除文件夹「${folder.name}」？`)) {
          deleteFolder(folder.id);
        }
      });
      actions.append(switchBtn,renameBtn,deleteBtn);

      card.append(info, actions);
      list.appendChild(card);
    });
  }

  function refreshTrustedDomainList() {
    const list = document.querySelector('[data-role="trusted-domain-list"]');
    if (!list) {
      return;
    }
    list.innerHTML = '';
    const domains = [...getApprovedDomains()].sort((left, right) => left.localeCompare(right));
    if (!domains.length) {
      list.innerHTML = '<div class="jm-empty">当前没有信任域名。</div>';
      return;
    }

    domains.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'jm-folder-card';
      if (item === domain) {
        card.classList.add('active');
      }

      const info = document.createElement('div');
      info.className = 'jm-folder-info';
      info.innerHTML = '<strong></strong><span></span>';
      info.firstChild.textContent = item;
      info.lastChild.textContent = item === domain ? '当前站点' : '已信任域名';

      const actions = document.createElement('div');
      actions.className = 'jm-folder-actions';
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', () => {
        const isCurrent = item === domain;
        const confirmText = isCurrent
          ? `确认删除当前域名「${item}」？删除后请刷新页面，脚本将停止。`
          : `确认删除信任域名「${item}」？`;
        if (!window.confirm(confirmText)) {
          return;
        }
        removeApprovedDomain(item);
        refreshTrustedDomainList();
        notify(`已删除信任域名：${item}`);
      });
      actions.append(deleteBtn);

      card.append(info, actions);
      list.appendChild(card);
    });
  }

  function newSortStage(field = state.sortField, asc = state.sortAsc) {
    return { rules:[{field, asc}], keep:'all', limit:null };
  }

  function validateStages(stages) {
    if (!Array.isArray(stages) || !stages.length) throw Error('请添加一个阶段');
    return stages.map((stage, index) => {
      const fail = message => { throw Error('阶段 ' + (index + 1) + ' · ' + message); };
      const integer = (value, min, label) => {
        if (!['string','number'].includes(typeof value) || !/^\d+$/.test(String(value)) ||
            !Number.isSafeInteger(+value) || +value < min) fail(label + '须为不小于 ' + min + ' 的整数');
        return +value;
      };
      const {rules, keep} = stage;
      if (!Array.isArray(rules) || !rules.length || new Set(rules.map(r=>r.field)).size !== rules.length)
        fail('排序条件不能为空或重复');
      if (!['all','count','percent'].includes(keep)) fail('请选择保留方式');
      const result = { rules:rules.map(({field,asc}) => {
        if (!Object.keys(sortFields).includes(field) || typeof asc !== 'boolean') fail('排序条件无效');
        return {field,asc};
      }), keep, limit:keep === 'all' ? null : integer(stage.limit, 1, '保留量') };
      if (keep === 'percent' && result.limit > 100) fail('比例不能超过 100%');
      for (const [field, label] of Object.entries(sortBounds)) {
        const min = field+'Min', max = field+'Max';
        for (const key of [min,max]) {
          if (stage[key] != null && stage[key] !== '')
            result[key] = integer(stage[key], field === 'pages' ? 1 : 0, label);
        }
        if (result[min] > result[max]) fail(label + '下限不能超过上限');
      }
      return result;
    });
  }

  function setSortStages(stages) {
    const first = stages[0];
    state.sortField = first.rules[0].field;
    state.sortAsc = first.rules[0].asc;
    const simple = stages.length === 1 && first.rules.length === 1 && first.keep === 'all' &&
      !Object.keys(sortBounds).some(k => first[k+'Min'] != null || first[k+'Max'] != null);
    state.sortStages = simple ? null : stages;
  }

  function libraryMatches(folder) {
    const keyword = fold(state.searchQuery);
    return folder.order.filter(id => matchesLibrary(folder.items[id], id, keyword));
  }

  // Work on a fresh list. Later stages keep the previous ranking for equal keys.
  function rankLibrary(folder, ids, stages, counts) {
    const likes = new Map();
    function value(id, field) {
      const item = folder.items[id];
      if (field === 'id') return Number(id);
      if (field === 'addedAt') return Number(item?.addedAt) || 0;
      if (field === 'pages') return Number(item?.pages) || null;
      if (field !== 'likes') return item?.[field] || null;
      if (!likes.has(id)) likes.set(id, likeCount(item?.likes));
      return likes.get(id);
    }
    for (const [index, stage] of stages.entries()) {
      const {rules, keep, limit} = stage;
      for (const field of Object.keys(sortBounds)) {
        const min = stage[field+'Min'], max = stage[field+'Max'];
        if (min == null && max == null) continue;
        ids = ids.filter(id => {
          const v = value(id,field);
          return v != null && (min == null || v >= min) && (max == null || v <= max);
        });
      }
      const direction = rules[0].asc ? 1 : -1;
      ids.sort((left,right) => {
        for (const {field,asc} of rules) {
          const a = value(left,field), b = value(right,field);
          if (a === b) continue;
          if (a == null || b == null) return a == null ? 1 : -1;
          return (a > b ? 1 : -1) * (asc ? 1 : -1);
        }
        if (index || (rules.length === 1 && ['likes','pages','published','updated'].includes(rules[0].field)
                      && value(left,rules[0].field) == null)) return 0;
        return (value(left,'addedAt') - value(right,'addedAt') || Number(left) - Number(right)) * direction;
      });
      if (keep !== 'all') ids = ids.slice(0, keep === 'count' ? limit : Math.ceil(ids.length * limit / 100));
      counts?.push(ids.length);
    }
    return ids;
  }

  function getFilteredSortedIds(folder, matches = libraryMatches(folder)) {
    return rankLibrary(folder, matches, state.sortStages || [newSortStage()]);
  }

  function getGridTotalPages() {
    const folder = getActiveFolder();
    if (!folder) {
      return 1;
    }
    const ids = getFilteredSortedIds(folder);
    return Math.max(1, Math.ceil(ids.length / state.uiPerPage));
  }

  const MINIMIZED_ALBUM_HASH = '#jm-minimized';
  function albumLink(id, minimize) {
    const link = document.createElement('a');
    link.href = domain + '/album/' + id + '/' + (minimize ? MINIMIZED_ALBUM_HASH : '');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (minimize) {
      const collapse = event => {
        if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
        const main = link.closest('[data-jm-main-window]');
        if (!main) return;
        link.closest('dialog')?.close();
        setMinimized(main,true);
      };
      link.addEventListener('click',collapse);
      link.addEventListener('auxclick',collapse);
    }
    return link;
  }

  function refreshGrid() {
    const grid = document.querySelector('.jm-grid');
    const pageInfo = document.querySelector('.jm-page-info');
    if (!grid || !pageInfo) {
      return;
    }
    const folder = getActiveFolder();
    const {pageCutoff:cutoff,minimizeOnAlbum} = getSettings();
    if (library.cutoff !== cutoff) {
      library.cutoff = cutoff;
      library.selected = library.selected.filter(f => f.key !== 'pageBand');
    }
    renderMetadataRun(readMetadataRun(), folder?.id);
    renderCapture();
    if (library.folderId !== folder?.id) {
      if (library.folderId !== undefined) resetLibrary(true);
      library.folderId = folder?.id;
    }
    const panel = grid.closest('.jm-panel');
    const phonePage = panel?.querySelector('.jm-phone-page');
    const count = grid.closest('.jm-container')?.querySelector('.jm-export-count');
    if (!folder) {
      if (count) count.textContent = '0';
      if (panel) renderFilters(panel, null, []);
      grid.innerHTML = '<div class="jm-empty">暂无数据，请先创建并选择文件夹。</div>';
      pageInfo.textContent = '';
      if (phonePage) phonePage.textContent = '暂无作品';
      return;
    }

    // Facets precede ranking, so even works outside the current top N remain discoverable.
    const matches = libraryMatches(folder);
    const ids = getFilteredSortedIds(folder, matches);
    if (count) count.textContent = String(ids.length);
    if (panel) renderFilters(panel, folder, matches);
    const capacity = gridCapacity(grid);
    if (capacity !== state.uiPerPage) {
      const first = (state.uiPage - 1) * state.uiPerPage;
      state.uiPage = Math.floor(first / capacity) + 1;
      state.uiPerPage = capacity;
    }
    const totalPages = Math.max(1, Math.ceil(ids.length / state.uiPerPage));
    if (state.uiPage > totalPages) {
      state.uiPage = totalPages;
    }
    const startIndex = (state.uiPage - 1) * state.uiPerPage;
    const pageIds = ids.slice(startIndex, startIndex + state.uiPerPage);

    grid.innerHTML = '';
    grid.scrollTop = 0;
    if (pageIds.length === 0) {
      grid.innerHTML = '<div class="jm-empty">当前筛选条件下暂无收藏。</div>';
    }

    pageIds.forEach((id) => {
      const item = folder.items[id];
      const card = document.createElement('div');
      card.className = 'jm-card';
      const link = albumLink(id,minimizeOnAlbum);
      const img = document.createElement('img');
      img.alt = cleanTitle(item?.title);
      if (!invisibleState.enabled) {
        img.addEventListener('error', () => {
          if (!invisibleState.enabled) {
            link.classList.add('jm-missing-cover');
            img.remove();
          }
        }, { once: true });
        img.src = `${domain}/media/albums/${id}_3x4.jpg`;
        link.appendChild(img);
      }
      link.className = 'jm-cover-link';
      link.dataset.albumId = id;
      const title = choice('', () => showBookDetails(card, item, id));
      title.className = 'jm-card-title jm-details-open';
      title.textContent = img.alt || '待补全标题';
      title.title = title.textContent + ' · 点击查看资料';
      const tags = document.createElement('div');
      tags.className = 'jm-card-title jm-card-meta';
      tags.title = tags.textContent = normalizeTags(item?.tags).join(' · ');
      const bottom = document.createElement('div');
      bottom.className = 'jm-card-bottom';
      const meta = document.createElement('div');
      meta.className = 'jm-card-meta';
      meta.textContent = 'ID ' + id + (item?.pages ? ' · ' + item.pages + ' 页' : '');
      const authors = document.createElement('div');
      authors.className = 'jm-card-title jm-byline';
      authors.textContent = normalizeTags(item?.authors).join('、') || '作者未收录';
      authors.title = Object.entries(detailLabels).map(([key, label]) => {
        const text = fieldValues(item, key).join('、');
        return text ? label + '：' + text : '';
      }).filter(Boolean).join('\n');
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'jm-delete-btn';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', async () => {
        if (!window.confirm(`确认删除 ID: ${id} 吗？`)) {
          return;
        }
        if (!window.confirm('请再次确认：删除后不可恢复。')) {
          return;
        }
        const shouldDeleteOnSite = isFavoriteTakeoverActive() && isTakeoverNativeFavoriteEnabled();
        if (shouldDeleteOnSite) {
          deleteBtn.disabled = true;
          if (!await requestDeleteFavoriteAlbumFromSite(id)) {
            deleteBtn.disabled = false;
            notify(`站点未确认删除，保留本地记录。ID: ${id}`);
            return;
          }
        }
        const latest = getFolders().find(f => f.id === folder.id);
        if (!latest) return;
        const nextFolder = removeItemFromFolder(latest, id);
        updateFolder(nextFolder);
        refreshGrid();
        refreshFolderList();
        notify(`已删除 ID: ${id}`);
      });
      bottom.append(meta, deleteBtn);
      card.append(link, title, authors, tags);
      const likes = likeCount(item?.likes);
      if (likes !== null || item?.partIds?.length) {
        const badge = document.createElement('span');
        badge.className = 'jm-book-stats';
        badge.textContent = [likes !== null ? '♥ '+item.likes : '',item?.partIds?.length ?
          '合并 '+item.partIds.length : ''].filter(Boolean).join(' · ');
        badge.setAttribute('aria-label',badge.textContent.replace('♥','喜欢数'));
        card.append(badge);
      }
      card.append(bottom);
      grid.appendChild(card);
    });

    pageInfo.textContent = `第 ${state.uiPage} / ${totalPages} 页 · ${ids.length} / ${folder.order.length} 部 · 每页 ${capacity} 部`;
    if (phonePage) phonePage.textContent = state.uiPage + '/' + totalPages + ' 页 · ' + ids.length + ' 部';
  }

  function exportFolderData(scope) {
    const folders = getFolders();
    if (scope === 'all') {
      return { folders, settings: getSettings() };
    }
    const activeId = getActiveFolderId();
    const current = folders.find(f => f.id === activeId);
    if (!current) {
      return { folders: [], settings: getSettings() };
    }
    if (scope === 'filtered') {
      if (current.id !== library.folderId) return { folders: [], changed: true };
      const order = getFilteredSortedIds(current);
      const items = Object.fromEntries(order.map(id => [id, current.items[id]]));
      return { folders: [{ name: current.name, order, items }], settings: null };
    }
    return {
      folders: [current],
      settings: getSettings(),
    };
  }

  function formatPlainExport(data) {
    const lines = [];
    data.folders.forEach((folder) => {
      const name = String(folder.name).replace(/[\r\n]+/g, ' ');
      lines.push(name === 'SETTINGS_JSON' || name.startsWith('JM_FOLDER=') ? '# JM_FOLDER=' + JSON.stringify(name) : '# ' + name);
      folder.order.forEach((id) => {
        const item = folder.items[id];
        const title = String(item?.title || '').replace(/[\r\n\t]+/g, ' ');
        const tags = normalizeTags(item?.tags);
        const metadata = { ...detailFields(item), addedAt: item?.addedAt };
        lines.push(`${id}\t${title}\tJM_META=${JSON.stringify(metadata)}` +
          (tags.length ? '\tJM_TAGS=' + JSON.stringify(tags) : ''));
      });
    });
    if (data.settings === null) return lines.join('\n');
    lines.push('# SETTINGS_JSON');
    const prefs = { ...(data.settings || getSettings()) };
    for (const key of ['dailySignUsername','dailySignPassword','dailySignAddress']) delete prefs[key];
    lines.push(JSON.stringify(prefs));
    return lines.join('\n');
  }

  function encodeBase64Text(content) {
    return btoa(unescape(encodeURIComponent(content)));
  }

  function decodeBase64Text(content) {
    return decodeURIComponent(escape(atob(content)));
  }

  function downloadFile(content, filename, browserDownload) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    if (!browserDownload && typeof GM_download === 'function') {
      const url = URL.createObjectURL(blob);
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        URL.revokeObjectURL(url);
        notify(ok ? '备份下载完成。' : '下载失败或取消。可在「导入/导出」中选择「浏览器下载」。');
      };
      const failed = () => finish(false);
      try {
        const request = GM_download({ url, name: filename, saveAs: true, onload: () => finish(true), onerror: failed, ontimeout: failed });
        request?.catch?.(failed);
      } catch { failed(); }
    } else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      notify('已请求浏览器下载，请查看下载记录。');
    }
  }

  function handleExport({ mode, scope, browserDownload = false }) {
    const data = exportFolderData(scope);
    if (data.changed) return notify('当前文件夹已切换，请回画廊确认筛选结果后再导出。');
    if (!data.folders.length) return notify('没有可导出的文件夹。');
    const filtered = scope === 'filtered';
    const size = data.folders[0].order.length;
    if (filtered && !size) return notify('当前筛选结果为空，没有导出文件。');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const prefix = filtered ? 'jmcomic-filtered-' + size : 'jmcomic-export';
    const plain = formatPlainExport(data);
    if (mode === 'encrypted') {
      downloadFile(`${ENCRYPTED_EXPORT_MARKER}${encodeBase64Text(plain)}`, `${prefix}-${timestamp}.b64.txt`, browserDownload);
      return;
    }
    downloadFile(plain, `${prefix}-${timestamp}.txt`, browserDownload);
  }

  function parsePlainImport(content) {
    const lines = content.split(/\r?\n/);
    const folders = [];
    let currentFolder = null;
    let settingsJson = null;
    let inSettings = false;

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) {
        return;
      }
      if (line === '# SETTINGS_JSON') {
        inSettings = true;
        return;
      }
      if (inSettings) {
        settingsJson = settingsJson ? `${settingsJson}${line}` : line;
        return;
      }
      if (line.startsWith('#')) {
        let name = line.replace(/^#\s*/, '').trim() || `导入文件夹-${Date.now()}`;
        if (name.startsWith('JM_FOLDER=')) {
          try {
            const decoded = JSON.parse(name.slice(10));
            if (typeof decoded === 'string' && decoded.trim()) name = decoded;
          } catch { /* Old literal folder name. */ }
        }
        currentFolder = { name, items: {}, order: [] };
        folders.push(currentFolder);
        return;
      }
      if (!currentFolder) {
        return;
      }
      let entry = line;
      let tags = [];
      const marker = entry.lastIndexOf('\tJM_TAGS=');
      if (marker >= 0) {
        try {
          const values = JSON.parse(entry.slice(marker + '\tJM_TAGS='.length));
          if (Array.isArray(values)) {
            tags = normalizeTags(values);
            entry = entry.slice(0, marker);
          }
        } catch { /* Preserve legacy title text. */ }
      }
      let metadata = {};
      const extra = entry.lastIndexOf('\tJM_META=');
      if (extra >= 0) {
        try {
          const obj = JSON.parse(entry.slice(extra + '\tJM_META='.length));
          if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            metadata = detailFields(obj);
            if (Number.isSafeInteger(obj.addedAt) && obj.addedAt > 0) metadata.addedAt = obj.addedAt;
            entry = entry.slice(0, extra);
          }
        } catch { /* A legacy title can contain arbitrary text. */ }
      }
      const [id] = entry.split(/\s+/, 1);
      if (!/^\d+$/.test(id || '')) {
        return;
      }
      const title = entry.slice(id.length).trim();
      if (!currentFolder.items[id]) {
        currentFolder.items[id] = {
          id,
          title,
          tags,
          addedAt: Date.now(),
          ...metadata,
        };
        currentFolder.order.push(id);
      }
    });

    let settings = null;
    if (settingsJson) {
      try {
        settings = JSON.parse(settingsJson);
      } catch (error) {
        settings = null;
      }
    }
    return { folders, settings };
  }

  function importContent(content, scope, restorePrefs = false) {
    let plainText = content;
    if (content.startsWith(ENCRYPTED_EXPORT_MARKER)) {
      const encoded = content.slice(ENCRYPTED_EXPORT_MARKER.length).trim();
      try {
        plainText = decodeBase64Text(encoded);
      } catch (error) {
        notify('编码导入失败，无法解码。');
        return;
      }
    }

    const parsed = parsePlainImport(plainText);
    if (!parsed.folders.length) {
      notify('导入内容为空或格式错误。');
      return;
    }

    if (restorePrefs && parsed.settings && typeof parsed.settings === 'object') {
      const prefs = {};
      for (const [key,value] of Object.entries(DEFAULT_SETTINGS)) {
        if (['dailySignUsername','dailySignPassword','dailySignAddress'].includes(key)) continue;
        if (typeof parsed.settings[key] === typeof value) prefs[key] = parsed.settings[key];
      }
      setSettings(prefs);
      if (prefs.rememberUiState === false) clearUiMemory();
    }

    if (scope === 'merge-folders') {
      const folders = getFolders();
      const mergedFolders = [...folders];
      parsed.folders.forEach((incoming) => {
        let target = mergedFolders.find((folder) => folder.name === incoming.name);
        if (!target) {
          target = {
            id: generateId('folder'),
            name: incoming.name || `导入-${Date.now()}`,
            createdAt: Date.now(),
            items: {},
            order: [],
          };
          mergedFolders.push(target);
        }
        const items = incoming.order.map(id => incoming.items[id]);
        const updated = addItemsToFolder(target, items);
        Object.assign(target, updated);
      });
      setFolders(mergedFolders);
      ensureDefaultFolder();
      refreshFolderList();
      refreshGrid();
      notify('已按文件夹合并导入。');
      return;
    }

    const folder = getActiveFolder();
    if (!folder) {
      return;
    }
    const merged = parsed.folders.reduce((acc, incoming) => {
      const items = incoming.order.map(id => incoming.items[id]);
      return addItemsToFolder(acc, items);
    }, folder);

    updateFolder(merged);
    refreshGrid();
    notify('导入完成。');
  }

  function startFavoriteQueue(scope) {
    if (state.favoriteTimer) return notify('收藏队列已在运行。');
    const settings = getSettings();
    const ids = [...new Set(exportFolderData(scope).folders.flatMap(folder => folder.order))];
    if (!ids.length) return notify('当前没有可收藏的 ID。');
    const delay = Math.max(500, Number(settings.favoriteIntervalMs) || 3000);
    const job = state.favoriteTimer = { timer:null, request:null };
    let index = 0;
    const progress = document.querySelector('.jm-queue-progress');
    const show = text => {
      if (progress) { progress.hidden = false; progress.textContent = text; }
    };
    const post = () => {
      if (state.favoriteTimer !== job) return;
      const id = ids[index];
      show('提交收藏 ' + (index+1) + '/' + ids.length + ' · ID ' + id + ' · 间隔 ' + delay + ' 毫秒');
      const fail = reason => {
        if (state.favoriteTimer !== job) return;
        state.favoriteTimer = null;
        show('收藏队列停止 · 已确认 ' + index + '/' + ids.length + ' · ID ' + id + ' · ' + reason);
      };
      try {
        job.request = GM_xmlhttpRequest({
          method: 'POST', url: domain + '/ajax/favorite_album',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          data: new URLSearchParams({album_id:id, fid:settings.favoriteFid}).toString(),
          timeout: settings.requestTimeout * 1000,
          onload: response => {
            if (state.favoriteTimer !== job) return;
            if (!favoriteResult(response.status, response.responseText)) return fail('站点未确认，HTTP ' + response.status);
            if (++index < ids.length) job.timer = setTimeout(post, delay);
            else { state.favoriteTimer = null; show('收藏完成 · 已确认 ' + index + ' 部'); }
          },
          onerror: () => fail('网络错误'), ontimeout: () => fail('请求超时'),
        });
      } catch { fail('无法发起请求'); }
    };
    post();
  }

  function stopFavoriteQueue() {
    const job = state.favoriteTimer;
    if (!job) return;
    state.favoriteTimer = null;
    clearTimeout(job.timer);
    job.request?.abort?.();
    const progress = document.querySelector('.jm-queue-progress');
    if (progress) progress.textContent = '收藏队列已停止';
  }

  function parseAlbumIdFromBody(body) {
    if (!body) {
      return null;
    }
    if (typeof body.get === 'function') return body.get('album_id');
    if (typeof body !== 'string') {
      return null;
    }
    if (body.trim().startsWith('{')) {
      try { return String(JSON.parse(body).album_id ?? ''); } catch { return null; }
    }
    const params = new URLSearchParams(body);
    return params.get('album_id');
  }

  function isTakeoverNativeFavoriteEnabled(settings = getSettings()) {
    return Boolean(settings.takeoverNativeFavorite);
  }

  function isFavoriteTakeoverActive() {
    return Boolean(favoriteTakeoverState.mounted && favoriteTakeoverState.host && document.body.contains(favoriteTakeoverState.host));
  }

  // Only exact same-origin favorite endpoints are synchronized.

  function favoriteAction(url) {
    try {
      const target = new URL(url, window.location.href);
      if (target.origin !== domain) return '';
      const path = target.pathname.replace(/\/$/, '');
      if (path === '/ajax/favorite_album') return 'add';
      if (path === '/ajax/delete_favorite_album') return 'delete';
    } catch { /* Leave invalid URLs to the native request implementation. */ }
    return '';
  }

  // Internal deletes are confirmed separately by the button handler.
  const siteFetch = window.fetch?.bind(window);

  function requestDeleteFavoriteAlbumFromSite(albumId) {
    if (!albumId) {
      return Promise.resolve(false);
    }
    const settings = getSettings();
    const payload = `album_id=${encodeURIComponent(albumId)}&fid=${encodeURIComponent(settings.favoriteFid || '0')}`;
    const endpoint = `${window.location.origin}/ajax/delete_favorite_album`;
    return siteFetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: payload,
    })
      .then(async response => favoriteResult(response.status, await response.text()))
      .catch(() => false);
  }

  // Re-read storage after network waits. Never recreate deleted entries.
  function saveDetail(info, folderId) {
    if (!info) return false;
    let changed = false;
    const folders = getFolders().map(folder => {
      if (folderId != null && folder.id !== folderId) return folder;
      const old = folder.items?.[info.id];
      if (!old || !folder.order.includes(info.id)) return folder;
      const fields = { ...detailFields(info), title: info.title };
      if (info.tags?.length) fields.tags = info.tags;
      if (!info.resolvedId && Object.entries(fields).every(([k,v]) => JSON.stringify(v) === JSON.stringify(old[k]))) return folder;
      changed = true;
      return addItemsToFolder(folder, [info]);
    });
    if (changed) setFolders(folders);
    return changed;
  }

  function watchAlbum() {
    const id = albumPathId(window.location.pathname);
    if (!id) return;
    const collect = () => {
      if (albumPathId(window.location.pathname) !== id) return;
      if (saveDetail(readDetail(document, id))) refreshGrid();
    };
    collect();
    for (const ms of [1000, 3500, 10000]) setTimeout(collect, ms);
  }

  const METADATA_BATCH = 25;
  const METADATA_INTERVAL = 1500;
  let metadataJob = null;

  function readMetadataRun() {
    return GM_getValue(STORAGE_KEYS.metadataRun, null);
  }

  function renderMetadataRun(run, activeId = getActiveFolderId()) {
    const running = run?.status === 'running';
    const current = run && run.folderId === activeId;
    const label = running ? (run.origin === domain ? '暂停补全' : '其他站点补全中') : current && run.status === 'paused' ? '继续补全'
      : current && (run.failed || run.unverified) ? '重试缺项' : '补全资料';
    document.querySelectorAll('.jm-fill').forEach(button => { button.textContent = label; });
    document.querySelectorAll('.jm-fill-progress').forEach(el => {
      el.hidden = !run || (!current && !running) || (run.status === 'done' && !run.failed && !run.unverified);
      if (el.hidden) return;
      const status = running ? '正在补全' : run.status === 'paused' ? '已暂停' : '已结束';
      el.textContent = status + ' · ' + run.origin + ' · ' + run.folderName + ' · 已有资料 ' + run.done + '/' + run.total +
        ' · 单路请求 · 间隔 ' + (run.interval ?? METADATA_INTERVAL) + ' 毫秒' +
        (run.rate ? ' · 实测 ' + run.rate + ' 部/分' : '') + (run.lastId ? ' · 最近 ID ' + run.lastId : '') +
        (run.redirects ? ' · 已合并分篇 ' + run.redirects : '') +
        (run.unverified ? ' · 跳转待核实 ' + run.unverified + '（最近 ' + run.lastUnverified + '）' : '') +
        ' · 本轮失败 ' + run.failed + (run.reason ? ' · ' + run.reason : '') +
        (running ? ' · 重新打开本站可自动继续' : '');
    });
  }

  function writeMetadataRun(run) {
    GM_setValue(STORAGE_KEYS.metadataRun, run);
    renderMetadataRun(run);
  }

  function checkpointMetadata(run, flush = false) {
    // Write the tail first. A crash between these writes can replay a merge, never a successful request.
    writeMetadataRun(run);
    if (!run.pending.length || (!flush && run.pending.length < (run.batch || METADATA_BATCH))) return;
    setFolders(getFolders());
    run.pending = [];
    writeMetadataRun(run);
    if (getActiveFolderId() === run.folderId) refreshGrid();
  }

  function waitMetadata(ms, signal) {
    if (ms <= 0 || signal.aborted) return Promise.resolve();
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', finish);
        resolve();
      };
      const timer = setTimeout(finish, ms);
      signal.addEventListener('abort', finish, { once: true });
    });
  }

  function installMetadataResume() {
    if (window.top !== window.self) return;
    const resume = () => {
      const run = readMetadataRun();
      if (run?.status === 'running' && run.origin === domain && !metadataJob && isDomainApproved()) {
        void fillMetadata(null, true);
      }
    };
    window.addEventListener('pagehide', () => {
      if (!metadataJob) return;
      const run = readMetadataRun();
      metadataJob.abort();
      if (run?.owner === metadataJob.owner && run.status === 'running') {
        writeMetadataRun({ ...run, owner: '', leaseUntil: 0 });
      }
    });
    window.addEventListener('pageshow', e => { if (e.persisted) resume(); });
    if (typeof GM_addValueChangeListener === 'function') {
      GM_addValueChangeListener(STORAGE_KEYS.metadataRun, (_, old, run, remote) => {
        if (!remote) return;
        renderMetadataRun(run);
        if (metadataJob && (run?.owner !== metadataJob.owner || run.status !== 'running')) {
          metadataJob.abort();
        }
      });
    }
    resume();
  }

  async function fillMetadata(button, resume = false, targetId = getActiveFolderId()) {
    const previous = readMetadataRun();
    if (previous?.status === 'running' && previous.origin !== domain) {
      if (!resume) notify('请在 ' + previous.origin + ' 管理正在运行的补全任务。');
      return;
    }
    if (!resume && previous?.status === 'running') {
      detachCombined(previous.folderId);
      writeMetadataRun({ ...previous, status: 'paused', owner: '', reason: '手动暂停' });
      metadataJob?.abort();
      refreshGrid();
      return;
    }
    if (metadataJob || (resume && previous?.status !== 'running')) return;
    const launch = async () => {
      const current = readMetadataRun();
      if (resume && (current?.status !== 'running' || current.origin !== domain)) return;
      if (!resume && current?.status === 'running') return;
      const controller = new AbortController();
      controller.owner = generateId('metadata');
      metadataJob = controller;
      try {
        await runMetadata(controller, current, resume, targetId);
      } catch (error) {
        console.error('JM 补全中断', error);
        const last = readMetadataRun();
        if (last?.owner === controller.owner) {
          writeMetadataRun({ ...last, status: 'paused', reason: '存储或页面异常，请检查后继续' });
        }
        notify('补全中断，请检查存储空间和控制台。');
      } finally {
        metadataJob = null;
      }
    };
    // Same-origin tabs share one exclusive worker. A released lock also recovers after a crash.
    if (navigator.locks?.request) {
      await navigator.locks.request('jmcomic-metadata', { ifAvailable: true }, lock => {
        if (lock) return launch();
        if (!resume) notify('其他页面正在补全，请稍后再试。');
      });
    } else {
      if (resume && previous.leaseUntil > Date.now()) {
        setTimeout(() => {
          if (readMetadataRun()?.owner === previous.owner && isDomainApproved()) void fillMetadata(null, true);
        }, previous.leaseUntil - Date.now() + 200);
        return;
      }
      await launch();
    }
  }

  async function runMetadata(job, previous, resume, targetId) {
    if (previous?.pending?.length) {
      // Materialize interrupted progress before replacing the last task, including a folder switch.
      setFolders(getFolders());
    }
    const folderId = resume ? previous.folderId : targetId;
    const settings = getSettings();
    let folders = getFolders();
    let folder = folders.find(f => f.id === folderId);
    if (!folder) {
      if (resume) writeMetadataRun(null);
      return notify('目标文件夹不存在。');
    }
    const cached = [], ids = [];
    const all = [...new Set(folder.order.filter(id => /^\d+$/.test(id) && folder.items[id]))];
    for (const id of all) {
      if (hasDetail(folder.items[id])) continue;
      const known = reuseDetails({ id }, folders);
      if (hasDetail(known)) cached.push(known);
      else ids.push(id);
    }
    if (cached.length) {
      folder = addItemsToFolder(folder, cached);
      updateFolder(folder);
      refreshGrid();
    }
    const run = {
      folderId, folderName: folder.name, origin: domain, owner: job.owner,
      interval: settings.metadataInterval, batch: settings.saveBatch,
      status: 'running', pending: [], total: all.length, done: all.length - ids.length,
      failed: 0, redirects: 0, unverified: 0, reason: '', leaseUntil: Date.now() + 30000, nextAt: resume ? previous.nextAt : 0,
    };
    if (!ids.length) {
      writeMetadataRun({ ...run, status: 'done' });
      return notify(cached.length ? '已从其他文件夹补全 ' + cached.length + ' 部，无需联网。' : '没有需要补全的作品。');
    }
    writeMetadataRun(run);
    const owns = () => {
      const saved = readMetadataRun();
      return !job.signal.aborted && saved?.owner === job.owner && saved.status === 'running';
    };
    let revision = GM_getValue(STORAGE_KEYS.folderRevision, '');
    let consecutiveFailures = 0;
    const seen = new Set(all);
    const completed = new Set(folder.order.filter(id => hasDetail(folder.items[id])));
    const started = Date.now();
    let responses = 0;
    for (let index = 0; ; index++) {
      if (index === ids.length) {
        const latest = getFolders().find(f => f.id === folderId);
        for (const next of latest?.order || []) {
          if (seen.has(next) || !/^\d+$/.test(next)) continue;
          seen.add(next);
          ids.push(next);
          run.total++;
        }
        if (index === ids.length) break;
      }
      const id = ids[index];
      if (completed.has(id)) continue;
      await waitMetadata((run.nextAt || 0) - Date.now(), job.signal);
      if (!owns()) return;
      const latestRevision = GM_getValue(STORAGE_KEYS.folderRevision, '');
      if (revision !== latestRevision) {
        folders = getFolders();
        folder = folders.find(f => f.id === folderId);
        revision = latestRevision;
      }
      if (!folder) { writeMetadataRun(null); return; }
      const old = folder.items[id];
      if (!old) { run.total--; continue; }
      if (hasDetail(old)) { completed.add(id); run.done++; continue; }
      let info = reuseDetails({ id }, folders);
      let redirectTarget;
      if (!hasDetail(info)) {
        info = null;
        const request = new AbortController();
        const cancel = () => request.abort();
        job.signal.addEventListener('abort', cancel);
        const timer = setTimeout(cancel, settings.requestTimeout * 1000);
        run.lastId = id;
        try {
          const response = await fetch(domain + '/album/' + id + '/', {
            signal: request.signal, credentials: 'same-origin', mode: 'same-origin',
          });
          if ([401, 403, 429].includes(response.status)) {
            run.reason = 'HTTP ' + response.status + '，请稍后手动继续';
          } else if (response.ok) {
            ({info,target:redirectTarget} = await readAlbumResponse(response,id));
          }
        } catch (error) {
          if (!job.signal.aborted) console.warn('JM 作品补全失败', id, error);
        } finally {
          clearTimeout(timer);
          job.signal.removeEventListener('abort', cancel);
        }
        run.nextAt = Date.now() + run.interval;
        responses++;
        if (responses >= 2) run.rate = ((responses - 1) * 60000 / Math.max(1, Date.now() - started)).toFixed(1);
      }
      if (!owns()) return;
      if (run.reason) break;
      if (info) run.pending.push({ ...info, addedAt: old.addedAt });
      if (hasDetail(info)) {
        if (redirectTarget) {
          run.redirects++;
          if (seen.has(redirectTarget)) run.total--;
          seen.add(redirectTarget);
        }
        completed.add(redirectTarget || id);
        run.done = completed.size;
        consecutiveFailures = 0;
      } else if (redirectTarget) {
        run.unverified++;
        run.lastUnverified = id + ' → ' + redirectTarget;
        consecutiveFailures = 0;
      } else {
        run.failed++;
        if (++consecutiveFailures >= settings.failureLimit) run.reason = '连续 ' + consecutiveFailures + ' 次未取得详情，请检查网络或登录状态';
      }
      run.leaseUntil = Date.now() + 30000;
      checkpointMetadata(run);
      if (run.reason) break;
    }
    if (!owns()) return;
    if (run.redirects) {
      checkpointMetadata(run,true);
      const saved = getFolders().find(f => f.id === folderId);
      if (!saved) { writeMetadataRun(null); return; }
      run.total = saved.order.length;
      run.done = saved.order.filter(id => hasDetail(saved.items[id])).length;
    }
    run.status = run.reason ? 'paused' : 'done';
    if (run.reason) {
      const task = getCaptureState();
      if (task.running && task.combined && task.folderId === folderId && /^HTTP (401|403|429)/.test(run.reason)) {
        pauseCapture(run.reason);
      } else detachCombined(folderId);
    }
    if (!run.reason && (run.failed || run.unverified)) run.reason = '可点击重试缺项';
    checkpointMetadata(run, true);
    notify((run.status === 'paused' ? '补全已暂停' : '补全结束') +
      '，已有资料 ' + run.done + '/' + run.total + ' 部。' +
      (run.redirects ? '已合并分篇 ' + run.redirects + ' 条。' : '') +
      (run.unverified ? '跳转待核实 ' + run.unverified + ' 部。' : '') + run.reason);
  }

  const pendingDetails = new Map();
  async function resolveAddedDetail(folderId, id, previousTitle) {
    const key = JSON.stringify([folderId, id]);
    if (pendingDetails.has(key)) return;
    const request = new AbortController();
    pendingDetails.set(key, request);
    const timer = setTimeout(() => request.abort(), getSettings().requestTimeout * 1000);
    try {
      const response = await fetch(domain + '/album/' + id + '/', {
        signal: request.signal, credentials: 'same-origin', mode: 'same-origin',
      });
      const {info} = await readAlbumResponse(response,id);
      const latest = getFolders().find(f => f.id === folderId)?.items?.[id];
      if (!latest || latest.title !== previousTitle || !getSettings().autoSyncFavoriteAdd) return;
      if (saveDetail(info, folderId) && getActiveFolderId() === folderId) refreshGrid();
    } catch (error) {
      console.warn('JM 自动同步作品详情失败', id, error);
    } finally {
      clearTimeout(timer);
      pendingDetails.delete(key);
    }
  }

  function syncFavoriteChange(action, albumId, folderId = getActiveFolderId()) {
    if (typeof albumId !== 'string' || !/^\d+$/.test(albumId)) {
      return;
    }
    const settings = getSettings();
    if (action === 'add' && !settings.autoSyncFavoriteAdd) {
      return;
    }
    if (action === 'delete' && !settings.autoSyncFavoriteDelete) {
      return;
    }
    const folder = getFolders().find(f => f.id === folderId);
    if (!folder) {
      return;
    }
    if (action === 'add') {
      const detail = albumPathId(window.location.pathname) === albumId && readDetail(document, albumId);
      const card = document.getElementById('favorites_album_' + albumId);
      const info = detail || reuseDetails(card ? readCard(card, albumId) : { id: albumId }, getFolders());
      const updated = addItemsToFolder(folder, [info]);
      updateFolder(updated);
      refreshGrid();
      if (!detail && updated.items[albumId] && !hasDetail(updated.items[albumId])) {
        void resolveAddedDetail(folder.id, albumId, updated.items[albumId].title);
      }
      return;
    }
    const updated = removeItemFromFolder(folder, albumId);
    updateFolder(updated);
    refreshGrid();
  }

  function favoriteResult(status, raw) {
    if (status < 200 || status >= 300) return false;
    if (status === 204) return true;
    try {
      const result = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return Number(result?.status) === 1 || result?.success === true;
    } catch { return false; }
  }

  function finishFavorite(action, id, folderId, status, raw) {
    if (!id || !folderId || !isDomainApproved()) return;
    const ok = favoriteResult(status, raw);
    if (!ok) {
      let rejected = false;
      try { rejected = Number((typeof raw === 'string' ? JSON.parse(raw) : raw)?.status) === 0; } catch {}
      if (!(action === 'add' && rejected && status === 200 && getSettings().autoSyncFavoriteAdd &&
          isTakeoverNativeFavoriteEnabled())) return;
      notify('站点未确认收藏，已按接管设置仅保存到本地。');
    }
    syncFavoriteChange(action, id, folderId);
    refreshFolderList();
  }

  function interceptAjax() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const originalFetch = page.fetch;
    if (originalFetch) {
      page.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : input?.url || input?.href || '';
        const action = favoriteAction(url);
        if (!action) return originalFetch.apply(this, arguments);
        const folderId = getActiveFolderId();
        let body = init?.body;
        if (!body && input?.clone && !input.bodyUsed) {
          try {
            const copy = input.clone();
            body = (/multipart/i.test(copy.headers.get('content-type')) ? copy.formData() : copy.text()).catch(() => null);
          } catch {}
        }
        return originalFetch.apply(this, arguments).then(async response => {
          try {
            const id = parseAlbumIdFromBody(await body);
            if (id) finishFavorite(action, id, folderId, response.status, await response.clone().text());
          } catch (error) { console.warn('收藏同步失败', error); }
          return response;
        });
      };
    }
    const proto = page.XMLHttpRequest.prototype;
    const open = proto.open, send = proto.send;
    const actions = new WeakMap();
    proto.open = function (method, url, ...rest) {
      const result = open.call(this, method, url, ...rest);
      actions.set(this, favoriteAction(url));
      return result;
    };
    proto.send = function (body) {
      const action = actions.get(this);
      const id = action && parseAlbumIdFromBody(body);
      if (id) {
        const folderId = getActiveFolderId();
        const done = () => {
          if (this.responseType && !['text','json'].includes(this.responseType)) return;
          finishFavorite(action, id, folderId, this.status, this.responseType === 'json' ? this.response : this.responseText);
        };
        this.addEventListener('load', done, { once: true });
        this.addEventListener('loadend', () => this.removeEventListener('load', done), { once: true });
      }
      return send.call(this, body);
    };
  }

  // Fractions of the travel available to each compact control, independent of the expanded window.
  function floatingArea(element) {
    const viewport = window.visualViewport;
    const rect = element.getBoundingClientRect();
    return {
      left:viewport?.offsetLeft || 0, top:viewport?.offsetTop || 0,
      width:Math.max(0,(viewport?.width || innerWidth) - rect.width),
      height:Math.max(0,(viewport?.height || innerHeight) - rect.height),
    };
  }

  function placeFloating(element, position) {
    const area = floatingArea(element);
    element.style.left = (area.left + area.width * position.x) + 'px';
    element.style.top = (area.top + area.height * position.y) + 'px';
  }

  function moveFloating(element, position, left, top) {
    const area = floatingArea(element);
    if (area.width) position.x = Math.max(0,Math.min(1,(left-area.left)/area.width));
    if (area.height) position.y = Math.max(0,Math.min(1,(top-area.top)/area.height));
    placeFloating(element,position);
  }

  function floatingPosition(saved, x, y) {
    const valid = value => Number.isFinite(value) && value >= 0 && value <= 1;
    return valid(saved?.x) && valid(saved?.y) ? {x:saved.x,y:saved.y} : {x,y};
  }

  function setMinimized(container, minimized) {
    container.classList.toggle('minimized',minimized);
    layoutWindow(container);
    persistUiMemory({ minimized });
  }

  let launcher = null, launcherPosition;
  function launcherEnabled() {
    const settings = getSettings();
    return phoneLayout() ? settings.phoneLauncher : settings.desktopLauncher;
  }

  function syncLauncher() {
    if (isMainWindowVisible() || isFavoriteTakeoverActive() || !launcherEnabled()) {
      launcher?.remove();
      launcher = null;
      return;
    }
    if (!launcher) {
      const memory = isUiMemoryEnabled() ? getUiMemory() : {};
      launcherPosition ??= floatingPosition(memory.launcherPosition,1,.7);
      let drag = null, moved = false, tapTimer;
      const button = choice('JM', event => {
        clearTimeout(tapTimer);
        event.stopPropagation();
        if (moved && event.detail) return;
        setMainWindowVisible(true);
      });
      button.className = 'jm-launcher';
      button.title = '打开收藏夹管理器（可拖动）';
      button.setAttribute('aria-label','打开收藏夹管理器');
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        clearTimeout(tapTimer);
        const rect = button.getBoundingClientRect();
        moved = false;
        drag = { id:event.pointerId, x:event.clientX, y:event.clientY, left:rect.left, top:rect.top };
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener('pointermove', event => {
        if (event.pointerId !== drag?.id) return;
        const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
        if (!moved && Math.hypot(dx,dy) < 5) return;
        moved = true;
        moveFloating(button,launcherPosition,drag.left+dx,drag.top+dy);
      });
      // Some touch browsers suppress the first click following a drag. Allow a native
      // click first so the tap cannot land on the control exposed underneath.
      button.addEventListener('pointerup', event => {
        if (event.pointerType !== 'touch' || drag?.id !== event.pointerId || moved) return;
        tapTimer = setTimeout(() => {
          if (button.isConnected && !drag && !moved) setMainWindowVisible(true);
        },350);
      });
      button.addEventListener('lostpointercapture', () => {
        if (drag && moved) persistUiMemory({ launcherPosition:{...launcherPosition} });
        drag = null;
      });
      launcher = button;
      document.body.append(button);
    }
    placeFloating(launcher,launcherPosition);
  }

  function watchLauncher() {
    const reposition = () => { if (launcher) placeFloating(launcher,launcherPosition); };
    window.addEventListener('resize',reposition);
    window.visualViewport?.addEventListener('resize',reposition);
    window.visualViewport?.addEventListener('scroll',reposition);
    window.matchMedia?.(PHONE_QUERY)?.addEventListener?.('change',syncLauncher);
    syncLauncher();
  }

  function windowPreferences(container) {
    return { windowVisible: !container.classList.contains('jm-parked'), fullscreen: container.classList.contains('fullscreen'),
      minimized: container.classList.contains('minimized'), bounds: { ...container.jmBounds } };
  }

  function layoutWindow(container) {
    const viewport = window.visualViewport;
    if (container.classList.contains('jm-parked')) return;
    if (container.classList.contains('minimized')) {
      container.style.width = Math.min(380,viewport?.width || innerWidth)+'px';
      placeFloating(container,container.jmBar);
      return;
    }
    if (viewport && phoneLayout() && viewport.scale === 1) {
      container.style.setProperty('--jm-visible-height',viewport.height+'px');
      container.style.setProperty('--jm-visible-top',viewport.offsetTop+'px');
    }
    const b = container.jmBounds;
    const w = innerWidth || 1, h = innerHeight || 1;
    const width = Math.min(w, Math.max(Math.min(w * .9, 338), b.width * w));
    const height = Math.min(h, Math.max(Math.min(h * .9, 290), b.height * h));
    Object.assign(container.style, {
      width: (b.width * 100) + 'vw', height: (b.height * 100) + 'vh',
      left: (100 * Math.min(1 - width / w, b.left)) + 'vw',
      top: (100 * Math.min(1 - height / h, b.top)) + 'vh',
    });
    container.jmApplied = [width, height];
  }

  function toggleFullscreen(container) {
    container.classList.remove('minimized');
    state.isFullscreen = container.classList.toggle('fullscreen');
    layoutWindow(container);
    persistUiMemory(windowPreferences(container));
  }

  function makeDraggable(container, handle) {
    let drag = null;
    const saveBounds = () => persistUiMemory(container.classList.contains('minimized')
      ? {barPosition:{...container.jmBar}} : {bounds:{...container.jmBounds}});
    const apply = () => layoutWindow(container);
    const resize = new ResizeObserver(() => {
      if (!container.isConnected || container.matches('.jm-parked')) return;
      if (container.matches('.minimized')) { apply(); return; }
      if (container.matches('.fullscreen') || !container.jmApplied) return;
      if (!container.style.width.endsWith('px') && !container.style.height.endsWith('px')) return;
      const r = container.getBoundingClientRect();
      const [w,h] = container.jmApplied;
      if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1) return;
      container.jmBounds.width = Math.min(1, r.width / innerWidth);
      container.jmBounds.height = Math.min(1, r.height / innerHeight);
      apply();
      saveBounds();
    });
    resize.observe(container);
    window.addEventListener('resize', apply);
    window.visualViewport?.addEventListener('resize',apply);
    window.visualViewport?.addEventListener('scroll',apply);
    container.releaseLayout = () => {
      resize.disconnect();
      window.removeEventListener('resize', apply);
      window.visualViewport?.removeEventListener('resize',apply);
      window.visualViewport?.removeEventListener('scroll',apply);
    };
    handle.addEventListener('pointerdown', e => {
      if (((state.isFullscreen || phoneLayout()) && !container.classList.contains('minimized')) ||
          !e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
      const r = container.getBoundingClientRect();
      drag = { x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      if (e.pointerId !== drag?.id) return;
      if (container.classList.contains('minimized')) {
        moveFloating(container,container.jmBar,e.clientX-drag.x,e.clientY-drag.y);
        return;
      }
      const b = container.jmBounds;
      b.left = Math.max(0, Math.min(innerWidth - container.offsetWidth, e.clientX - drag.x)) / innerWidth;
      b.top = Math.max(0, Math.min(innerHeight - container.offsetHeight, e.clientY - drag.y)) / innerHeight;
      apply();
    });
    handle.addEventListener('lostpointercapture', () => { if (drag) saveBounds(); drag = null; });
  }

  function findNativeFavoriteRowContainer() {
    const entries = [...document.querySelectorAll('[id^="favorites_album_"]')];
    let row = entries[0]?.parentElement?.closest('div.row');
    while (row && !entries.every(el => row.contains(el))) row = row.parentElement?.closest('div.row');
    return row && !row.querySelector('nav, .top-nav, .jm-container') ? row : null;
  }

  function mountNativeFavoriteTakeover() {
    if (favoriteTakeoverState.mounted && favoriteTakeoverState.host && document.body.contains(favoriteTakeoverState.host)) {
      return true;
    }
    const originalRow = findNativeFavoriteRowContainer();
    if (!originalRow || !originalRow.parentElement) {
      return false;
    }

    const host = document.createElement('div');
    host.className = 'jm-takeover-host';

    const container = document.createElement('div');
    container.className = 'jm-container jm-takeover-container';
    const settings = getSettings();
    container.style.setProperty('--jm-thumb-width', `${settings.thumbWidth}px`);
    container.style.setProperty('--jm-thumb-height', `${settings.thumbHeight}px`);
    buildTabs(container);
    host.appendChild(container);

    const main = getMainContainer();
    main?.releaseLayout?.();
    main?.remove();
    favoriteTakeoverState.display = originalRow.style.display;
    originalRow.style.display = 'none';
    originalRow.parentElement.insertBefore(host, originalRow);

    favoriteTakeoverState.mounted = true;
    favoriteTakeoverState.host = host;
    favoriteTakeoverState.originalRow = originalRow;

    const folder = getActiveFolder();
    if (folder) {
      const merged = addItemsToFolder(folder, captureCurrentPage());
      updateFolder(merged);
    }
    refreshFolderList();
    refreshTrustedDomainList();
    refreshGrid();
    return true;
  }

  function unmountNativeFavoriteTakeover() {
    if (favoriteTakeoverState.host && document.body.contains(favoriteTakeoverState.host)) {
      favoriteTakeoverState.host.remove();
    }
    if (favoriteTakeoverState.originalRow) {
      favoriteTakeoverState.originalRow.style.display = favoriteTakeoverState.display || '';
    }
    favoriteTakeoverState.mounted = false;
    favoriteTakeoverState.host = null;
    favoriteTakeoverState.originalRow = null;
  }

  function applyNativeFavoriteTakeoverIfNeeded(settings = getSettings()) {
    if (!isTakeoverNativeFavoriteEnabled(settings)) {
      unmountNativeFavoriteTakeover();
      return false;
    }
    return mountNativeFavoriteTakeover();
  }

  function mountUI(minimized) {
    if (getMainContainer()) {
      return;
    }
    const container = document.createElement('div');
    container.className = 'jm-container';
    container.dataset.jmMainWindow = '1';
    const memory = isUiMemoryEnabled() ? getUiMemory() : {};
    const bounds = memory.bounds;
    container.jmBounds = bounds && ['left','top','width','height'].every(k =>
      Number.isFinite(bounds[k]) && bounds[k] >= 0 && bounds[k] <= 1) ? { ...bounds } : {
        left: Math.min(.04, 30 / innerWidth), top: Math.min(.04, 30 / innerHeight),
        width: Math.min(.92, 820 / innerWidth), height: Math.min(.9, 720 / innerHeight),
      };
    state.isFullscreen = Boolean(memory.fullscreen);
    container.jmBar = floatingPosition(memory.barPosition,container.jmBounds.left,container.jmBounds.top);
    container.classList.toggle('fullscreen', state.isFullscreen);
    container.classList.toggle('minimized', minimized ?? Boolean(memory.minimized));
    const settings = getSettings();
    container.style.setProperty('--jm-thumb-width', `${settings.thumbWidth}px`);
    container.style.setProperty('--jm-thumb-height', `${settings.thumbHeight}px`);

    buildHeader(container);
    buildTabs(container);

    document.body.appendChild(container);
    layoutWindow(container);
    refreshFolderList();
    refreshTrustedDomainList();
    refreshGrid();
    if (!memory.bounds) persistUiMemory({ bounds: container.jmBounds });
  }

  function addToastStyles() {
    GM_addStyle(`
      .jm-sign-progress {
        position: fixed;
        z-index: 2147483645;
        top: 16px;
        right: 16px;
        display: flex;
        align-items: center;
        gap: 9px;
        box-sizing: border-box;
        max-width: calc(100vw - 32px);
        padding: 10px 15px;
        border: 1px solid #ffffff26;
        border-radius: 10px;
        background: #19212ef5;
        color: #f8fafc;
        font: 500 14px/1.5 "Segoe UI", "Microsoft YaHei", sans-serif;
        box-shadow: 0 4px 16px #0003;
        pointer-events: none;
      }
      .jm-sign-progress::before {
        content: "";
        flex: 0 0 8px;
        height: 8px;
        border-radius: 50%;
        background: #7dd3fc;
      }
      .jm-sign-progress[data-outcome="success"]::before { background: #4ade80; }
      .jm-sign-progress[data-outcome="error"]::before { background: #fb923c; }
      .jm-sign-progress ~ .jm-notify-toast.top-right { top: 76px; }
      .jm-notify-toast {
        position: fixed;
        right: 20px;
        bottom: 20px;
        top: auto;
        left: auto;
        padding: 10px 14px;
        background: #2d2d2d;
        color: #fff;
        border-radius: 6px;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.2s ease;
        z-index: 99999;
        pointer-events: none;
      }
      .jm-notify-toast.top-right {
        top: 20px;
        bottom: auto;
      }
      .jm-notify-toast.show {
        opacity: 1;
        transform: translateY(0);
      }
      .jm-month-end-sign-reminder {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 24px;
        background: rgba(0, 0, 0, 0.68);
        font-family: "Segoe UI", "PingFang SC", sans-serif;
      }
      .jm-month-end-sign-reminder-dialog {
        width: min(440px, 100%);
        box-sizing: border-box;
        padding: 24px;
        border: 1px solid #4b5563;
        border-radius: 12px;
        background: #1f1f1f;
        color: #fff;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.5);
      }
      .jm-month-end-sign-reminder-dialog h2 {
        margin: 0 0 12px;
        font-size: 22px;
        line-height: 1.35;
      }
      .jm-month-end-sign-reminder-dialog p {
        margin: 0 0 10px;
        color: #e5e7eb;
        font-size: 15px;
        line-height: 1.65;
      }
      .jm-month-end-sign-reminder-dialog .jm-month-end-sign-reminder-hint {
        color: #fbbf24;
        font-size: 13px;
      }
      .jm-month-end-sign-reminder-actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 20px;
      }
      .jm-month-end-sign-reminder-actions button {
        min-height: 38px;
        padding: 8px 14px;
        border: 1px solid #5680ff;
        border-radius: 7px;
        background: transparent;
        color: #dbe5ff;
        font: inherit;
        cursor: pointer;
      }
      .jm-month-end-sign-reminder-actions button:hover,
      .jm-month-end-sign-reminder-actions button:focus-visible {
        background: rgba(86, 128, 255, 0.16);
        outline: 2px solid rgba(126, 160, 255, 0.8);
        outline-offset: 2px;
      }
      .jm-month-end-sign-reminder-actions .jm-month-end-sign-reminder-acknowledge {
        background: #5680ff;
        color: #fff;
      }
      .jm-month-end-sign-reminder-actions .jm-month-end-sign-reminder-acknowledge:hover,
      .jm-month-end-sign-reminder-actions .jm-month-end-sign-reminder-acknowledge:focus-visible {
        background: #416be7;
      }
    `);
  }

  function registerMenus() {
      let contextAlbumId = '';
      document.addEventListener('pointerdown', e => { if (e.button === 0) contextAlbumId = ''; }, true);
      document.addEventListener('keydown', () => { contextAlbumId = ''; }, true);
      document.addEventListener('contextmenu', e => {
          const el = e.target;
          const selected = el && typeof el.selectionStart === 'number' ? el.value.slice(el.selectionStart, el.selectionEnd) : String(window.getSelection());
          contextAlbumId = selected.length > 0 && selected.length < 8 && !/[^0-9]/.test(selected) ? selected : '';
      }, true);
      GM_registerMenuCommand('打开选中号码的 JM 页面', () => {
          if (!contextAlbumId) return;
          GM_openInTab('https://jmcomic-zzz.one/album/' + contextAlbumId, { active: true, insert: true });
          contextAlbumId = '';
      });

    GM_registerMenuCommand('显示/隐藏主悬浮窗', () => {
      if (!isDomainApproved()) {
        notify('当前域名未被认可，无法显示主悬浮窗。');
        return;
      }
      const nextVisible = !isMainWindowVisible();
      if (isFavoriteTakeoverActive()) return notify('当前收藏页已使用内嵌面板。');
      setMainWindowVisible(nextVisible);
      notify(nextVisible ? '主悬浮窗已显示。' : '主悬浮窗已隐藏。');
    });

    GM_registerMenuCommand('立即触发签到(忽略每日限制)', () => {
      triggerDailySign({ manual: true });
    });
    GM_registerMenuCommand('查看自动签到状态', () => {
      showDailySignStatus();
    });

    GM_registerMenuCommand('认可当前域名', () => {
      const result = addApprovedDomainByInput(domain);
      if (result.ok) {
        notify('已认可当前域名，请刷新页面生效。');
        window.alert('已认可当前域名，请刷新页面生效。');
        refreshTrustedDomainList();
      } else {
        notify('当前域名已被认可。');
      }
    });
    GM_registerMenuCommand('撤销当前域名认可', () => {
      removeApprovedDomain(domain);
      refreshTrustedDomainList();
      notify('已撤销认可，请刷新页面停止脚本。');
    });
    if (invisibleAllowed()) GM_registerMenuCommand('切换媒体拦截（invisible）', toggleInvisible);
  }

  // Apply before DOMContentLoaded, including pages opened after enabling the switch.
  applyStoredInvisibleIfNeeded();
  let invisibleListener = null;
  window.addEventListener('pageshow', () => {
    if (!invisibleAllowed() || invisibleListener != null) return;
    if (getStoredInvisibleEnabled() !== invisibleState.enabled) {
      setInvisibleEnabled(getStoredInvisibleEnabled(), { persist: false });
    }
    if (typeof GM_addValueChangeListener !== 'function') return;
    invisibleListener = GM_addValueChangeListener(STORAGE_KEYS.dailySignInvisibleEnabled, (_, old, enabled, remote) => {
      if (remote) setInvisibleEnabled(Boolean(enabled), { persist: false });
    });
  });
  window.addEventListener('pagehide', () => {
    if (invisibleListener != null && typeof GM_removeValueChangeListener === 'function') {
      GM_removeValueChangeListener(invisibleListener);
      invisibleListener = null;
    }
  });
  const workerIdentity = identifyDailySignWorker();
  let pageHidden = false;
  window.addEventListener('pagehide', () => {
    pageHidden = true;
    dailySignWorkerToken = '';
    if (signProgressView.current) renderSignProgress(null);
  }, { once: true });

  async function init() {
    const token = await workerIdentity;
    if (pageHidden) return;
    dailySignWorkerToken = token;
    addToastStyles();
    applyDailySignCamouflageIfNeeded(getSettings());
    if (runDailySignWorkerIfNeeded()) {
      return;
    }
    showMonthEndSignReminderIfNeeded(getSettings());
    applyUiMemoryToState();
    registerMenus();
    // 过期工作页不能启动新任务，也不能清除其他标签页正在执行的任务。
    if (!urlWorkerToken && !workerPage.searchParams.has(DAILY_SIGN_WORKER_FLAG)) {
      triggerDailySign();
    }

    if (!isDomainApproved()) {
      return;
    }

    addStyles();
    ensureDefaultFolder();
    interceptAjax();
    watchAlbum();
    installMetadataResume();
    if (typeof GM_addValueChangeListener === 'function') {
      GM_addValueChangeListener(STORAGE_KEYS.folders, (_, old, next, remote) => {
        if (remote && document.querySelector('.jm-grid')) {
          refreshFolderList();
          refreshGrid();
        }
      });
    }
    const settings = getSettings();
    // A one-use fragment also works with memory disabled and when opening in a new tab.
    const fromGallery = location.hash === MINIMIZED_ALBUM_HASH && /^\/album\/\d+\/?$/.test(location.pathname);
    if (fromGallery) {
      try { history.replaceState(history.state,'',location.pathname+location.search); } catch {}
    }
    const takeoverMounted = applyNativeFavoriteTakeoverIfNeeded(settings);
    const startMinimized = fromGallery && settings.minimizeOnAlbum;
    if (!takeoverMounted && (startMinimized || shouldShowMainWindowOnInit())) {
      mountUI(startMinimized ? true : undefined);
    }
    watchLauncher();
    processCaptureState();
    installDavAuto();
  }

  function addStyles() {
    GM_addStyle(`
      .jm-container {
        position: fixed;
        background: #1f1f1f;
        color: #fff;
        border-radius: 12px;
        box-shadow: 0 12px 28px rgba(0,0,0,0.4);
        z-index: 99999;
        display: flex;
        flex-direction: column;
        font-family: "Segoe UI", "PingFang SC", sans-serif;
        resize: both;
        overflow: hidden;
        min-width: min(338px, 90vw);
        min-height: min(290px, 90vh);
        color-scheme: dark;
        font-size: 15px;
        line-height: 1.55;
        max-width: 100vw;
        max-height: 100vh;
      }
      .jm-takeover-host {
        margin-bottom: 14px;
      }
      .jm-takeover-container {
        position: relative;
        left: auto !important;
        top: auto !important;
        width: 100%;
        height: 760px;
        min-width: 0;
        min-height: 520px;
        max-width: 100%;
        max-height: none;
        resize: none;
        border-radius: 10px;
      }
      .jm-container.fullscreen:not(.minimized) {
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        max-width: 100vw !important;
        max-height: 100vh !important;
        border-radius: 0;
        resize: none;
      }
      .jm-container.minimized {
        height: auto !important; min-height: 0; min-width:0; bottom: auto !important; resize: none;
      }
      .jm-container.minimized .jm-title { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
      .jm-container.jm-parked { display:none!important; }
      button.jm-launcher {
        all:initial;position:fixed;z-index:99999;box-sizing:border-box;width:40px;height:40px;
        display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;
        -webkit-user-select:none;-webkit-touch-callout:none;isolation:isolate;
        font:700 12px/1 system-ui,sans-serif;color:#fff;
      }
      button.jm-launcher::before {
        content:"";position:absolute;inset:3px;border-radius:50%;background:#243956;
        border:1px solid #9cbdf0;box-shadow:0 2px 5px #0005;z-index:-1;
      }
      button.jm-launcher:focus-visible { outline:2px solid #86baff;border-radius:50%; }
      button.jm-launcher:active::before {background:#315797}
      .jm-container .jm-header { touch-action: none; user-select: none; }
      .jm-container.minimized .jm-tabs,
      .jm-container.minimized .jm-tab-content {
        display: none;
      }
      .jm-header {
        padding: 12px 16px;
        background: #2b2b2b;
        border-radius: 12px 12px 0 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: move;
      }
      .jm-title {
        font-size: 18px;
        font-weight: 600;
      }
      .jm-header-actions button {
        margin-left: 8px;
        background: #444;
        color: #fff;
        border: none;
        border-radius: 6px;
        width: 30px;
        height: 30px;
        cursor: pointer;
      }
      .jm-tabs {
        display: flex;
        padding: 8px 16px;
        gap: 8px;
        background: #2a2a2a;
      }
      .jm-tabs button {
        background: #3a3a3a;
        color: #fff;
        border: none;
        padding: 8px 14px;
        border-radius: 6px;
        cursor: pointer;
      }
      .jm-tabs button.active {
        background: #5680ff;
      }
      .jm-tab-content {
        flex: 1;
        min-height: 0;
        min-width: 0;
        padding: 16px;
        overflow: hidden;
      }
      .jm-panel {
        display: none;
        flex-direction: column;
        height: 100%;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        padding-right: 6px;
        overflow-wrap: anywhere;
      }
      .jm-container, .jm-container * { box-sizing: border-box; }
      .jm-container .jm-panel > :not(.jm-grid):not(.jm-folder-list) { flex-shrink: 0; }
      .jm-container .jm-grid, .jm-container .jm-folder-list { min-height: 130px; }
      .jm-container .jm-header, .jm-container .jm-tabs { flex-shrink: 0; }
      .jm-container .jm-header-actions { flex-shrink: 0; }
      .jm-container .jm-title { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .jm-container .jm-tabs { overflow-x: auto; white-space: nowrap; }
      .jm-container :is(label, strong, h4, .jm-hint, .jm-page-info) {
        color: #f1f4fa; font-size: 15px; line-height: 1.55; text-shadow: none;
      }
      .jm-container .jm-form-row > * { max-width: 100%; min-width: 0; }
      .jm-container :is(input, select, textarea, button) {
        font-family: inherit; font-size: 14px; line-height: 1.5; max-width: 100%;
        text-shadow: none; color: #fff;
      }
      .jm-container :is(input, select, textarea, option) { background-color: #191c22; color: #fff; }
      .jm-container input::placeholder, .jm-container textarea::placeholder { color: #c3cad6; opacity: 1; }
      .jm-container .jm-form-row label :is(input,select) { max-width: calc(100% - 8px); }
      .jm-container .jm-panel button:not(.jm-delete-btn), .jm-container .jm-tabs button.active {
        background: #3056b5; color: white; border: 1px solid #6787d6; border-radius: 6px;
        padding: 7px 12px; cursor: pointer;
      }
      .jm-container .jm-panel button:not(.jm-delete-btn):hover { background: #25479a; }
      .jm-container .jm-panel button.jm-help:not(.jm-delete-btn),
      .jm-container .jm-panel button.jm-help:not(.jm-delete-btn):hover {
        display:inline-flex; flex:0 0 17px; align-items:center; justify-content:center;
        width:17px; height:17px; padding:0; border-radius:50%; border:1px solid #90a6c7;
        color:#d5e5ff; background:#2a3442; font:600 12px/1 Arial; cursor:help; vertical-align:middle;
      }
      .jm-help-tip { position:fixed; z-index:2147483647; max-width:min(260px,90vw); padding:8px 11px;
        background:#121923; color:#f4f7ff; border:1px solid #576786; border-radius:7px; pointer-events:none;
        box-shadow:0 4px 18px #0006; font:14px/1.55 "Segoe UI",sans-serif; }
      .jm-tuning { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(265px,100%),1fr)); gap:6px; }
      .jm-tuning-section summary { cursor:pointer; font-weight:600; font-size:16px; padding:6px 0; }
      .jm-tuning-section[open] summary { margin-bottom:10px; color:#bdd8ff; }
      .jm-container .jm-phone-only { display:none; }
      .jm-container .jm-search-line { display:contents; }
      .jm-tuning .jm-form-row { gap:6px; }
      .jm-tuning input { width:84px; }
      .jm-container .jm-panel[data-panel="settings"] > button:last-child {
        position:sticky; bottom:0; z-index:1; box-shadow:0 -4px 10px #19191999;
      }
      .jm-container .jm-folder-info span, .jm-container .jm-card-meta { color: #d1d8e3; font-size: 13px; }
      @media (max-width: 880px), (max-height: 780px) {
        .jm-container .jm-tab-content { padding: 10px; }
      }
      .jm-panel.active {
        display: flex;
      }
      .jm-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 12px;
      }
      .jm-actions button {
        background: #4b4b4b;
        border: none;
        color: #fff;
        padding: 8px 12px;
        border-radius: 6px;
        cursor: pointer;
      }
      .jm-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--jm-thumb-width, 170px), 1fr));
        gap: 12px;
        overflow-y: auto;
        padding-right: 4px;
        align-content: start;
      }
      .jm-container .jm-album-tools { gap: 6px; }
      .jm-container .jm-actions { align-items:center; gap:6px; }
      .jm-container .jm-capture-mode { padding:6px; border-radius:5px; }
      .jm-container .jm-id-progress:not([hidden]), .jm-container .jm-fill-progress:not([hidden]) {
        color: #c6defc; font-size: 13px; line-height: 1.6; padding: 3px 0 8px; overflow-wrap: anywhere;
      }
      .jm-container .jm-album-tools :is(input,select) { margin: 0; height: 36px; }
      .jm-container .jm-album-tools input { flex: 1 1 126px; }
      .jm-container .jm-filter-box { font-size: 14px; }
      .jm-container .jm-filter-drawer[hidden], .jm-filter-active:empty { display: none; }
      .jm-filter-drawer { background: #272b33; border-radius: 8px; padding: 9px; margin-bottom: 8px; }
      .jm-filter-head, .jm-options, .jm-groups, .jm-filter-active {
        display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
      }
      .jm-filter-active { margin-bottom: 7px; max-height: 72px; overflow: auto; }
      .jm-options { margin-top: 8px; max-height: clamp(68px, 12vh, 140px); overflow: auto; overscroll-behavior: contain; }
      .jm-filter-head input { background: #181b20; border: 1px solid #596476; border-radius: 5px; padding: 4px 6px; }
      .jm-filter-head input[type=number] { width: 72px; }
      .jm-filter-head .jm-find { flex: 1 1 100px; min-width: 94px; }
      .jm-container .jm-panel .jm-filter-box button:not(.jm-delete-btn) {
        padding: 4px 9px; border: 1px solid #495466; border-radius: 6px; background: #343c48;
        color: #f2f6ff; overflow-wrap: anywhere; white-space: normal;
      }
      .jm-container .jm-panel .jm-filter-box button[aria-pressed=true]:not(.jm-delete-btn),
      .jm-container .jm-panel .jm-filter-active button:not(.jm-delete-btn) {
        background: #194a73; border-color: #75befa;
      }
      .jm-options button span { color: #b6dfff; margin-left: 7px; font-variant-numeric: tabular-nums; }
      .jm-filter-mode { display:flex; align-items:center; gap:5px; }
      .jm-tag-logic:not([hidden]) { display:flex; flex-wrap:wrap; align-items:center; gap:5px; }
      .jm-tag-logic[hidden] { display:none; }
      .jm-container .jm-tag-logic label { font-size:14px; margin:0; cursor:pointer; }
      .jm-container .jm-panel .jm-filter-box button.jm-negative:not(.jm-delete-btn),
      .jm-container .jm-panel .jm-filter-box button[data-mode="exclude"][aria-pressed="true"]:not(.jm-delete-btn) {
        background:#662d38; border-color:#ff899d; color:#fff1f3;
      }
      .jm-container .jm-panel .jm-filter-box .jm-excluding button:not(.jm-delete-btn):hover {
        background:#662d38; border-color:#ff899d;
      }
      .jm-filter-box .jm-options .jm-negative span { color:#ffd0da; }
      .jm-container .jm-panel .jm-filter-box .jm-filter-mode button.jm-help:not(.jm-delete-btn) {
        padding:0; border-radius:50%; font-size:12px;
      }
      .jm-container .jm-grid[data-paging] { outline: 2px solid #7bbdff; outline-offset: -2px; }
      .jm-container .jm-grid { min-height: 214px; }
      .jm-container .jm-card { position:relative;min-width: 0; gap: 4px; }
      .jm-container .jm-book-stats { position:absolute;top:10px;right:10px;pointer-events:none;
        max-width:calc(100% - 20px);background:#111927ed;color:#ffe3ea;font:600 12px/1.6 "Segoe UI",sans-serif;
        border-radius:5px;padding:1px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis }
      .jm-card:has(.jm-cover-link:empty) .jm-book-stats { position:static;align-self:flex-start;max-width:100% }
      .jm-container .jm-merge-open { align-self:flex-start;margin:0 0 10px }
      .jm-container .jm-merges .jm-form-row { clear:both;gap:7px }
      .jm-container .jm-merges input {flex:1 1 190px;padding:6px;border-radius:5px;border:1px solid #64728a}
      .jm-container .jm-merge-summary {color:#c1d5f9}
      .jm-container .jm-merge-list > div {border-bottom:1px solid #485163;padding:10px 0;overflow-wrap:anywhere}
      .jm-container .jm-merge-list small {display:block;color:#b5c3d7}
      .jm-container .jm-merge-list a {color:#9bccff}
      .jm-container .jm-like-range[hidden] { display:none!important }
      .jm-container .jm-like-range {display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      .jm-container .jm-like-range input[type=number] {width:82px}
      .jm-container .jm-card-title { height: 21px; line-height: 21px; }
      .jm-container .jm-byline { font-size: 13px; color: #acd5ff; }
      .jm-container .jm-card-bottom { margin-top: auto; }
      .jm-container .jm-cover-link { display: block; line-height: 22px; }
      .jm-container .jm-cover-link.jm-missing-cover {
        height: var(--jm-fit-height, 227px); display: grid; place-items: center;
        background: #1e2229; border-radius: 6px; text-decoration: none;
      }
      .jm-container .jm-card img { height: var(--jm-fit-height, var(--jm-thumb-height)); display: block; object-fit: contain; }
      .jm-container .jm-panel .jm-card button.jm-details-open:not(.jm-delete-btn) {
        padding: 0; color: #fff; background: none; text-align: left; border: 0; border-radius: 0;
      }
      .jm-container .jm-panel .jm-card button.jm-details-open:hover { text-decoration: underline; }
      .jm-container dialog.jm-details {
        margin: auto; width: min(520px, 94vw); max-height: 80vh; overflow: auto;
        background: #242932; color: #ecf2ff; border: 1px solid #526478; padding: 22px; border-radius: 12px;
      }
      .jm-details::backdrop { background: rgba(0,0,0,.62); }
      .jm-details > button { float: right; margin-left: 12px; }
      .jm-container .jm-details h3 { margin: 0 0 15px; color: white; font-size: 18px; line-height: 1.5; }
      .jm-details dl { clear: both; display: grid; grid-template-columns: 74px 1fr; gap: 10px; }
      .jm-details dt { color: #b6c8de; }
      .jm-details dd { margin: 0; overflow-wrap: anywhere; min-width: 0; }
      .jm-details dd button { margin: 0 5px 5px 0; }
      .jm-container .jm-page-info { font-size: 13px; font-variant-numeric: tabular-nums; }
      .jm-container .jm-jump-input { width: 56px; border: 1px solid #596476; border-radius: 5px; padding: 4px; }
      .jm-container .jm-empty { grid-column: 1 / -1; }
      @media (max-width: 600px) {
        .jm-container .jm-panel[data-panel="albums"] { padding-right: 0; }
        .jm-container .jm-filter-drawer { max-height: 230px; overflow: auto; }
        .jm-container .jm-panel .jm-album-tools button:not(.jm-delete-btn) { padding: 5px 7px; }
      }
      .jm-card {
        background: #2d2d2d;
        border-radius: 8px;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .jm-container .jm-cover-link:empty::after {
        content: '打开作品 ' attr(data-album-id);
        color: #aacaff;
      }
      .jm-card img {
        width: 100%;
        height: var(--jm-thumb-height, 227px);
        border-radius: 6px;
        background: #1a1a1a;
        object-fit: cover;
      }
      .jm-card-title {
        font-size: 14px;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .jm-card-meta {
        font-size: 12px;
        color: #b0b0b0;
      }
      .jm-card-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .jm-delete-btn {
        border: none;
        border-radius: 4px;
        background: #a93a3a;
        color: #fff;
        font-size: 12px;
        padding: 4px 8px;
        cursor: pointer;
      }
      .jm-pager {
        margin-top: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .jm-pager button {
        background: #3a3a3a;
        border: none;
        color: #fff;
        padding: 6px 12px;
        border-radius: 6px;
        cursor: pointer;
      }
      .jm-jump-wrap {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-left: auto;
      }
      .jm-jump-input {
        width: 72px;
      }
      .jm-folder-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow-y: auto;
        flex: 1;
      }
      .jm-folder-card {
        background: #2d2d2d;
        border-radius: 8px;
        padding: 12px;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
      }
      .jm-folder-card.active {
        border: 1px solid #5680ff;
      }
      .jm-folder-info {min-width:0;flex:1 1 140px;overflow-wrap:anywhere}
      .jm-folder-info input {width:100%;box-sizing:border-box;color:#fff;background:#202634;border:1px solid #7ea2eb;padding:6px}
      .jm-folder-info span {
        display: block;
        color: #9a9a9a;
        font-size: 12px;
      }
      .jm-folder-actions button {
        margin-left: 6px;
        background: #3a3a3a;
        border: none;
        color: #fff;
        padding: 6px 10px;
        border-radius: 6px;
        cursor: pointer;
      }
      .jm-folder-create {
        display: flex;
        gap: 10px;
        margin-top: 12px;
      }
      .jm-folder-create input {
        flex: 1;
        padding: 6px 8px;
        border-radius: 6px;
        border: 1px solid #444;
        background: #1f1f1f;
        color: #fff;
      }
      .jm-section {
        background: #2d2d2d;
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 12px;
      }
      .jm-section h4 {
        margin: 0 0 8px;
      }
      .jm-form-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 8px;
        align-items: center;
      }
      .jm-form-row input[type="text"],
      .jm-form-row input[type="password"],
      .jm-form-row input[type="number"],
      .jm-form-row select {
        margin-left: 6px;
        padding: 4px 6px;
        border-radius: 4px;
        border: 1px solid #444;
        background: #1f1f1f;
        color: #fff;
      }
      .jm-section button {
        background: #5680ff;
        border: none;
        color: #fff;
        padding: 6px 10px;
        border-radius: 6px;
        cursor: pointer;
      }
      .jm-debug-log-textarea {
        width: 100%;
        min-height: 260px;
        padding: 10px;
        border-radius: 6px;
        border: 1px solid #444;
        background: #181818;
        color: #ddd;
        font-family: Consolas, "Courier New", monospace;
        font-size: 12px;
        line-height: 1.5;
        resize: vertical;
        box-sizing: border-box;
      }
      .jm-empty {
        color: #aaa;
        font-size: 14px;
      }
      .jm-notify-toast {
        position: fixed;
        right: 20px;
        bottom: 20px;
        padding: 10px 14px;
        background: #2d2d2d;
        color: #fff;
        border-radius: 6px;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.2s ease;
        z-index: 99999;
      }
      .jm-notify-toast.show {
        opacity: 1;
        transform: translateY(0);
      }
      @media(max-width:600px),(pointer:coarse) and (max-height:540px) {
        .jm-container[data-jm-main-window]:not(.minimized) {
          inset:var(--jm-visible-top,0px) 0 auto 0 !important;
          height:var(--jm-visible-height,100dvh) !important; width:100% !important;
          min-width:0;min-height:0;max-height:100dvh!important;resize:none;border-radius:0;
          padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
          overscroll-behavior:contain;
        }
        .jm-container.jm-takeover-container{height:92dvh;min-height:320px}
        .jm-container .jm-wide-only,.jm-container .jm-header-actions button:first-child{display:none}
        .jm-container .jm-phone-only{display:inline-block}
        .jm-container .jm-header{padding:3px 9px;border-radius:0}
        .jm-container .jm-title{font-size:16px}
        .jm-container .jm-header-actions button{width:40px;height:38px;margin-left:5px;font-size:19px}
        .jm-container .jm-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:4px 6px}
        .jm-container .jm-tabs button{padding:4px 1px;min-height:40px;font-size:14px}
        .jm-container .jm-tab-content{padding:7px}
        .jm-container .jm-panel{scrollbar-gutter:auto;padding-right:0;min-width:0;overscroll-behavior:contain}
        .jm-container .jm-panel :is(select,textarea,input:not([type=checkbox],[type=radio])){font-size:16px;min-height:40px;max-width:100%}
        .jm-container .jm-panel :is(input[type=checkbox],input[type=radio]){width:18px;height:18px;vertical-align:middle;accent-color:#739bff}
        .jm-container .jm-panel :is(button:not(.jm-help),summary){min-height:40px;touch-action:manipulation}
        .jm-container .jm-panel button.jm-help:not(.jm-delete-btn){width:23px;height:23px;flex-basis:23px}
        .jm-container .jm-form-row{gap:8px;margin-bottom:12px}
        .jm-container .jm-form-row label{padding:4px 0;overflow-wrap:anywhere}
        .jm-container .jm-form-row label :is(input,select){margin-left:0}
        .jm-container .jm-section{padding:10px;min-width:0}
        .jm-container .jm-folder-create input{min-width:0;flex:1}
        .jm-container .jm-folder-actions{display:flex;gap:5px}
        .jm-container .jm-folder-actions button{margin:0}
        .jm-container .jm-panel:not(.jm-show-tools) .jm-actions,
        .jm-container .jm-panel:not(.jm-show-tools) .jm-album-tools>.jm-extra-tool{display:none}
        .jm-container .jm-panel .jm-album-tools{display:flex;gap:5px;margin:0 0 6px;order:-1}
        .jm-container .jm-album-tools .jm-search-line{display:grid;grid-template-columns:112px minmax(0,1fr);gap:5px;flex:1 1 100%}
        .jm-container .jm-album-tools .jm-scope{width:100%}
        .jm-container .jm-album-tools .jm-search-line input{box-sizing:border-box;width:100%;min-width:0;margin:0}
        .jm-container .jm-album-tools .jm-more-tools{order:0}
        .jm-container .jm-album-tools .jm-extra-tool{order:1}
        .jm-container .jm-panel .jm-album-tools :is(.jm-clear-filters,.jm-more-tools):not(.jm-delete-btn){background:#303b50;border-color:#495e81}
        .jm-container .jm-album-tools :is(.jm-advanced,.jm-clear-filters,.jm-more-tools){flex:1 1 auto}
        .jm-container .jm-panel .jm-more-tools[aria-expanded=true]{background:#234775}
        .jm-container .jm-filter-drawer{max-height:none;overflow:visible}
        .jm-container .jm-filter-active{max-height:90px}
        .jm-container .jm-options{max-height:34dvh;overscroll-behavior:auto}
        .jm-container .jm-filter-head>*{max-width:100%;min-width:0}
        .jm-container .jm-grid{min-height:175px;gap:8px;padding:0;touch-action:pan-y pinch-zoom}
        .jm-container .jm-card{padding:7px}
        .jm-container .jm-card .jm-details-open{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
          overflow-wrap:anywhere;height:42px;font-size:15px}
        .jm-container .jm-card-bottom{gap:4px}
        .jm-container .jm-card-bottom .jm-card-meta{font-size:12px;overflow-wrap:anywhere}
        .jm-container .jm-card .jm-delete-btn{min-width:43px;padding:4px;flex-shrink:0}
        .jm-container .jm-pager{position:sticky;bottom:0;background:#1f1f1f;gap:5px;margin:5px 0 0;padding:2px 0;z-index:1}
        .jm-container .jm-pager .jm-page-info,.jm-container .jm-pager button.jm-help:not(.jm-delete-btn),
        .jm-container .jm-pager:not(.jm-show-jump) .jm-jump-wrap{display:none}
        .jm-container .jm-panel .jm-pager button:not(.jm-delete-btn){padding:5px 8px}
        .jm-container .jm-panel .jm-pager .jm-phone-page:not(.jm-delete-btn){flex:1;min-width:0;background:#2a3442;color:#dceaff;border-color:#45536b}
        .jm-container .jm-pager .jm-jump-wrap{flex-basis:100%;justify-content:center}
        .jm-container dialog.jm-details{max-height:85dvh;padding:13px;overscroll-behavior:contain}
        .jm-container .jm-details>button{position:sticky;top:0}
        .jm-notify-toast{max-width:90vw;overflow-wrap:anywhere}
      }
      @media(pointer:coarse) and (max-height:540px) and (min-width:640px) {
        .jm-container .jm-panel .jm-album-tools{flex-wrap:wrap}
        .jm-container .jm-album-tools .jm-search-line{flex:1 1 275px}
        .jm-container .jm-album-tools :is(.jm-advanced,.jm-clear-filters,.jm-more-tools){flex:0 0 auto}
        .jm-container .jm-tabs{padding:2px 6px}
        .jm-container .jm-grid{min-height:148px}
      }
      .jm-container dialog.jm-sort-dialog[open] {
        display:flex;flex-direction:column;width:min(590px,96vw);padding:0;
        max-width:96vw;max-height:92vh;max-height:92dvh;overflow:hidden;
        font-size:14px;line-height:1.5;text-align:left;
      }
      .jm-sort-head,.jm-sort-footer{padding:12px 16px;background:#1e2430;flex:none}
      .jm-sort-head strong{font-size:18px;margin-right:12px}
      .jm-sort-head span,.jm-stage summary{color:#bed1ea}
      .jm-sort-body{overflow:auto;overscroll-behavior:contain;padding:12px;min-height:0}
      .jm-stage{border:1px solid #505f76;border-radius:9px;padding:10px;margin-bottom:10px;background:#2c3441}
      .jm-stage-head,.jm-sort-actions,.jm-keep{display:flex;align-items:center;gap:6px}
      .jm-stage-head strong,.jm-sort-actions button:first-child{margin-right:auto}
      .jm-stage summary{cursor:pointer;padding:7px 0}
      .jm-sort-rule,.jm-sort-bounds{display:grid;gap:6px;align-items:center;margin-bottom:7px}
      .jm-sort-bounds{grid-template-columns:3em minmax(0,1fr) auto minmax(0,1fr)}
      .jm-sort-rule{grid-template-columns:minmax(0,1fr) minmax(0,0.7fr) repeat(3,40px)}
      .jm-container .jm-sort-dialog :is(input,select){min-width:0;width:100%;margin:0;border:1px solid #63728a;padding:4px;border-radius:6px;min-height:38px}
      .jm-container .jm-panel .jm-sort-dialog button:not(.jm-delete-btn){padding:5px 9px;margin:0;min-height:38px}
      .jm-container .jm-panel .jm-sort-dialog button:not(.jm-delete-btn,.jm-sort-actions button:last-child){background:#35445a;border-color:#63728a}
      .jm-container .jm-panel .jm-sort-actions button:first-child:not(.jm-delete-btn){margin-right:auto}
      .jm-container .jm-panel .jm-sort-dialog :is(.jm-stage-head,.jm-sort-rule) button:not(.jm-delete-btn){width:40px;font-size:18px;padding:0}
      .jm-sort-dialog button:disabled{opacity:.4;cursor:default}
      .jm-keep{margin-top:9px;border-top:1px solid #475469;padding-top:9px;white-space:nowrap}
      .jm-container .jm-keep :is(select,input){max-width:135px;flex:1}
      .jm-container .jm-keep input[hidden]{display:none!important}
      .jm-sort-dialog [role=status]{color:#9edaff;overflow:auto;white-space:nowrap;margin-bottom:8px}
      .jm-sort-dialog [role=status].jm-sort-error{color:#ffc4b7;white-space:normal}
      .jm-container .jm-panel button.jm-sort-summary:not(.jm-delete-btn){background:#23465a;border-color:#4793a7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
      @media(max-width:540px),(pointer:coarse) {
        .jm-sort-head,.jm-sort-footer,.jm-sort-body,.jm-stage{padding:8px}
        .jm-sort-rule{grid-template-columns:minmax(0,1fr) 68px repeat(3,40px);gap:4px}
        .jm-container .jm-panel .jm-sort-dialog button:not(.jm-delete-btn){min-height:40px;padding:4px 7px}
        .jm-container .jm-panel .jm-sort-dialog :is(select,input){font-size:16px;padding:2px}
      }
      @media(max-width:365px) {
        .jm-sort-rule{grid-template-columns:1fr repeat(3,40px)}
        .jm-sort-rule select:first-child{grid-column:1/-1}
      }
      @media(max-height:460px) {
        .jm-sort-head,.jm-sort-footer{padding:5px 9px}
        .jm-sort-head span{display:none}
        .jm-sort-footer{display:flex;gap:8px;align-items:center;justify-content:space-between}
        .jm-sort-actions{flex-shrink:0}
      }
    `);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
