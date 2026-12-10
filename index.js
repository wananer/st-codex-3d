// 魔导躯壳观测录 (Codex 3D) · SillyTavern 原生第三方扩展入口
// 功能：单实例 WebGL 侧滑抽屉 + 按聊天隔离持久化 (chat_metadata) + 自动提示词注入 (setExtensionPrompt)

const EXT_KEY = 'codex_3d';
const PROMPT_KEY = 'codex_3d_state';
const META_STATE_KEY = 'codex_3d_state';
const META_PROMPTS_KEY = 'codex_3d_prompts';
const BASE_URL = new URL('.', import.meta.url).href;

const DEFAULT_SETTINGS = {
  enabled: true,
  mode: 'full',       // 'full' | 'surface'
  blindInner: false,  // 附带防提前剧透约束
  depth: 1,           // IN_CHAT 注入深度
  showFab: true       // 显示右下角悬浮蜡封按钮
};

let iframeEl = null;
let iframeReady = false;
let drawerOpen = false;
let latestPrompts = null;

function getCtx() {
  return window.SillyTavern?.getContext?.() || null;
}

function getSettings() {
  const ctx = getCtx();
  if (!ctx) return { ...DEFAULT_SETTINGS };
  ctx.extensionSettings[EXT_KEY] = {
    ...DEFAULT_SETTINGS,
    ...(ctx.extensionSettings[EXT_KEY] || {})
  };
  return ctx.extensionSettings[EXT_KEY];
}

function saveSettings() {
  const ctx = getCtx();
  ctx?.saveSettingsDebounced?.();
}

function getActivePromptText(prompts, settings) {
  if (!prompts) return '';
  if (settings.mode === 'surface') return prompts.promptSurface || '';
  return settings.blindInner ? (prompts.promptFullBlind || prompts.promptFull || '') : (prompts.promptFull || '');
}

function applyExtensionPrompt() {
  const ctx = getCtx();
  if (!ctx?.setExtensionPrompt) return;
  const settings = getSettings();
  const cached = ctx.chatMetadata?.[META_PROMPTS_KEY] || latestPrompts;
  const text = settings.enabled ? getActivePromptText(cached, settings) : '';
  // position = 1 (IN_CHAT), role = 0 (SYSTEM)
  ctx.setExtensionPrompt(PROMPT_KEY, text, 1, Number(settings.depth) || 1, false, 0);
  updateStatusBadge(text);
}

function updateStatusBadge(text = '') {
  const badge = document.getElementById('codex3d-status-badge');
  if (!badge) return;
  const settings = getSettings();
  if (!settings.enabled) {
    badge.textContent = '未注入';
    return;
  }
  const chars = text.length;
  badge.textContent = chars ? `已自动注入 · ${chars}字` : '待同步';
}

function postStateToIframe() {
  if (!iframeEl || !iframeReady || !iframeEl.contentWindow) return;
  const ctx = getCtx();
  const settings = getSettings();
  const savedState = ctx?.chatMetadata?.[META_STATE_KEY] || null;
  iframeEl.contentWindow.postMessage({
    type: 'st:loadState',
    state: savedState,
    blindInner: !!settings.blindInner
  }, '*');
}

function ensureDrawer() {
  if (document.getElementById('codex3d-drawer')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'codex3d-backdrop';
  backdrop.addEventListener('click', () => setDrawerOpen(false));
  document.body.appendChild(backdrop);

  const drawer = document.createElement('div');
  drawer.id = 'codex3d-drawer';
  drawer.innerHTML = `
    <div class="codex3d-bar">
      <div class="codex3d-bar-title">
        <span>☉ 魔导躯壳观测录</span>
        <span class="codex3d-badge" id="codex3d-status-badge">就绪</span>
      </div>
      <button type="button" class="codex3d-close" id="codex3d-close-btn">收起 ✕</button>
    </div>
  `;
  document.body.appendChild(drawer);

  document.getElementById('codex3d-close-btn').addEventListener('click', () => setDrawerOpen(false));

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.id = 'codex3d-fab';
  fab.title = '打开魔导躯壳观测录 (Codex 3D)';
  fab.innerHTML = '<span>☉</span><span>观测录</span>';
  fab.addEventListener('click', () => setDrawerOpen(!drawerOpen));
  document.body.appendChild(fab);
  syncFabVisibility();
}

function ensureIframeMounted() {
  if (iframeEl) return;
  const drawer = document.getElementById('codex3d-drawer');
  if (!drawer) return;
  iframeEl = document.createElement('iframe');
  iframeEl.id = 'codex3d-iframe';
  iframeEl.src = `${BASE_URL}demo-d-codex.html?st_embed=1`;
  iframeEl.allow = 'clipboard-write';
  drawer.appendChild(iframeEl);
}

function setDrawerOpen(open) {
  ensureDrawer();
  if (open) ensureIframeMounted();
  drawerOpen = !!open;
  document.getElementById('codex3d-drawer')?.classList.toggle('is-open', drawerOpen);
  document.getElementById('codex3d-backdrop')?.classList.toggle('is-open', drawerOpen);
}

function syncFabVisibility() {
  const settings = getSettings();
  document.getElementById('codex3d-fab')?.classList.toggle('is-hidden', !settings.showFab);
}

function mountSettingsUI() {
  const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (!container || document.getElementById('codex3d-settings-root')) return;

  const settings = getSettings();
  const root = document.createElement('div');
  root.id = 'codex3d-settings-root';
  root.className = 'inline-drawer';
  root.innerHTML = `
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>☉ 魔导躯壳观测录 (Codex 3D)</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
      <div class="codex3d-settings-box">
        <div class="codex3d-settings-row">
          <button type="button" class="menu_button" id="codex3d-open-btn" style="width:100%">
            <i class="fa-solid fa-book-open"></i> 打开魔导躯壳观测录面板
          </button>
        </div>
        <div class="codex3d-settings-row">
          <label><input type="checkbox" id="codex3d-opt-enabled" ${settings.enabled ? 'checked' : ''} /> 自动注入角色状态提示词</label>
        </div>
        <div class="codex3d-settings-row">
          <span>注入模式</span>
          <select id="codex3d-opt-mode" class="text_pole" style="width:auto">
            <option value="full" ${settings.mode === 'full' ? 'selected' : ''}>完整状态（自动省略常态轨）</option>
            <option value="surface" ${settings.mode === 'surface' ? 'selected' : ''}>仅公开表层</option>
          </select>
        </div>
        <div class="codex3d-settings-row">
          <label><input type="checkbox" id="codex3d-opt-blind" ${settings.blindInner ? 'checked' : ''} /> 附带「角色不知晓里层」防剧透约束</label>
        </div>
        <div class="codex3d-settings-row">
          <span>注入深度 (In-Chat Depth)</span>
          <input type="number" id="codex3d-opt-depth" class="text_pole" min="0" max="20" value="${settings.depth}" style="width:72px" />
        </div>
        <div class="codex3d-settings-row">
          <label><input type="checkbox" id="codex3d-opt-fab" ${settings.showFab ? 'checked' : ''} /> 显示右下角悬浮「观测录」按钮</label>
        </div>
        <div class="codex3d-hint">
          状态按当前对话自动隔离保存于 <code>chat_metadata</code>，切换角色或新开对话时自动切换。
        </div>
      </div>
    </div>
  `;
  container.appendChild(root);

  root.querySelector('#codex3d-open-btn').addEventListener('click', () => setDrawerOpen(true));
  root.querySelector('#codex3d-opt-enabled').addEventListener('change', (e) => {
    getSettings().enabled = e.target.checked;
    saveSettings();
    applyExtensionPrompt();
  });
  root.querySelector('#codex3d-opt-mode').addEventListener('change', (e) => {
    getSettings().mode = e.target.value;
    saveSettings();
    applyExtensionPrompt();
  });
  root.querySelector('#codex3d-opt-blind').addEventListener('change', (e) => {
    getSettings().blindInner = e.target.checked;
    saveSettings();
    applyExtensionPrompt();
    postStateToIframe();
  });
  root.querySelector('#codex3d-opt-depth').addEventListener('change', (e) => {
    getSettings().depth = Math.max(0, Math.min(20, Number(e.target.value) || 1));
    saveSettings();
    applyExtensionPrompt();
  });
  root.querySelector('#codex3d-opt-fab').addEventListener('change', (e) => {
    getSettings().showFab = e.target.checked;
    saveSettings();
    syncFabVisibility();
  });
}

window.addEventListener('message', (ev) => {
  if (!iframeEl || ev.source !== iframeEl.contentWindow) return;
  const msg = ev.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'codex:ready') {
    iframeReady = true;
    postStateToIframe();
  } else if (msg.type === 'codex:stateUpdated' && msg.payload) {
    const ctx = getCtx();
    const settings = getSettings();
    latestPrompts = {
      promptFull: msg.payload.promptFull,
      promptFullBlind: msg.payload.promptFullBlind,
      promptSurface: msg.payload.promptSurface
    };
    if (typeof msg.payload.blindInner === 'boolean' && settings.blindInner !== msg.payload.blindInner) {
      settings.blindInner = msg.payload.blindInner;
      const chk = document.getElementById('codex3d-opt-blind');
      if (chk) chk.checked = settings.blindInner;
      saveSettings();
    }
    if (ctx?.chatMetadata) {
      ctx.chatMetadata[META_STATE_KEY] = msg.payload.state;
      ctx.chatMetadata[META_PROMPTS_KEY] = latestPrompts;
      ctx.saveMetadataDebounced?.();
    }
    applyExtensionPrompt();
  }
});

function initExtension() {
  ensureDrawer();
  mountSettingsUI();
  applyExtensionPrompt();

  const ctx = getCtx();
  if (ctx?.eventSource && ctx?.eventTypes) {
    ctx.eventSource.on(ctx.eventTypes.CHAT_CHANGED, () => {
      latestPrompts = ctx.chatMetadata?.[META_PROMPTS_KEY] || null;
      applyExtensionPrompt();
      if (iframeReady) postStateToIframe();
    });
  }
}

if (typeof window.jQuery === 'function') {
  window.jQuery(initExtension);
} else if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExtension);
} else {
  initExtension();
}
