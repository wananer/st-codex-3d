// 魔导躯壳观测录 (Codex 3D) · SillyTavern 原生第三方扩展 v1.1.0
// 特性：单实例 WebGL 侧滑抽屉 + 多角色花名册(在场过滤) + AI 增量自动同步(<状态变动>自动剥离) + 楼层/Swipe 隔离快照 + 自动提示词注入

import { createFivePanelStore, parseDeltaBlock, DELTA_CONTRACT_PROMPT } from './shared/state-layer-data.js';

const EXT_KEY = 'codex_3d';
const PROMPT_KEY = 'codex_3d_state';
const META_ROSTER_KEY = 'codex_3d_roster';
const META_STATE_KEY = 'codex_3d_state';
const META_PROMPTS_KEY = 'codex_3d_prompts';
const META_SNAPS_KEY = 'codex_3d_snapshots';
const MAX_SNAPSHOTS = 30;
const BASE_URL = new URL('.', import.meta.url).href;
const DELTA_TAG_RE = /<状态变动>[\s\S]*?<\/状态变动>/g;

const DEFAULT_SETTINGS = {
  enabled: true,
  mode: 'full',       // 'full' | 'surface'
  blindInner: false,  // 附带防提前剧透约束
  autoDelta: true,    // 允许 AI 回复末尾附 <状态变动> 自动同步，并自动剥离历史标签
  depth: 1,           // IN_CHAT 注入深度
  showFab: true       // 显示右下角悬浮蜡封按钮
};

// 后台无头 store（即使未打开 3D 抽屉，也能在收到 AI 回复/切换 Swipe 时静默结算状态与提示词）
const bgStore = createFivePanelStore();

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
  getCtx()?.saveSettingsDebounced?.();
}

function ensureRosterFromMeta(ctx) {
  if (!ctx?.chatMetadata) return null;
  let roster = ctx.chatMetadata[META_ROSTER_KEY];
  if (roster?.activeId && roster?.chars?.[roster.activeId]) return roster;
  const legacyState = ctx.chatMetadata[META_STATE_KEY] || null;
  bgStore.loadStateObject(legacyState, { silent: true });
  const charName = ctx.name2 || '艾琳·瓦伦';
  roster = {
    activeId: 'char_1',
    chars: {
      char_1: { id: 'char_1', name: charName, present: true, state: structuredClone(bgStore.state) }
    }
  };
  ctx.chatMetadata[META_ROSTER_KEY] = roster;
  return roster;
}

function buildPromptsFromRoster(roster) {
  if (!roster?.chars) return { promptFull: '', promptFullBlind: '', promptSurface: '' };
  const presentChars = Object.values(roster.chars).filter(c => c.present);
  if (!presentChars.length) {
    return { promptFull: '[当前无在场角色状态]', promptFullBlind: '[当前无在场角色状态]', promptSurface: '[当前无在场角色状态]' };
  }
  const multi = Object.keys(roster.chars).length > 1;
  const fullArr = [];
  const blindArr = [];
  const surfArr = [];
  presentChars.forEach((c, idx) => {
    bgStore.loadStateObject(c.state, { silent: true });
    const cname = multi ? c.name : '';
    fullArr.push(bgStore.exportSTPrompt(false, { blindInner: false, charName: cname }));
    blindArr.push(bgStore.exportSTPrompt(false, { blindInner: idx === 0, charName: cname }));
    surfArr.push(bgStore.exportSTPrompt(true, { charName: cname }));
  });
  return {
    promptFull: fullArr.join('\n\n'),
    promptFullBlind: blindArr.join('\n\n'),
    promptSurface: surfArr.join('\n\n')
  };
}

function getActivePromptText(prompts, settings) {
  if (!prompts) return '';
  let base = '';
  if (settings.mode === 'surface') base = prompts.promptSurface || '';
  else base = settings.blindInner ? (prompts.promptFullBlind || prompts.promptFull || '') : (prompts.promptFull || '');
  if (!base) return '';
  return settings.autoDelta ? `${base}\n\n${DELTA_CONTRACT_PROMPT}` : base;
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
  const roster = ensureRosterFromMeta(ctx);
  iframeEl.contentWindow.postMessage({
    type: 'st:loadState',
    roster: roster ? structuredClone(roster) : null,
    state: ctx?.chatMetadata?.[META_STATE_KEY] || null,
    blindInner: !!settings.blindInner
  }, '*');
}

// --- 楼层 & Swipe（候选回复）隔离快照 ---
function getFloorSwipeKey(ctx, msgIndex) {
  const msg = ctx?.chat?.[msgIndex];
  const swipeId = typeof msg?.swipe_id === 'number' ? msg.swipe_id : 0;
  return `${msgIndex}:${swipeId}`;
}

function saveSnapshot(ctx, key, roster) {
  if (!ctx?.chatMetadata || !roster) return;
  const snaps = (ctx.chatMetadata[META_SNAPS_KEY] ||= {});
  snaps[key] = { ts: Date.now(), roster: structuredClone(roster) };
  const keys = Object.keys(snaps);
  if (keys.length > MAX_SNAPSHOTS) {
    keys.sort((a, b) => (snaps[a]?.ts || 0) - (snaps[b]?.ts || 0));
    keys.slice(0, keys.length - MAX_SNAPSHOTS).forEach(k => delete snaps[k]);
  }
}

function findLatestSnapshotBefore(ctx, maxMsgIndex) {
  const snaps = ctx?.chatMetadata?.[META_SNAPS_KEY];
  if (!snaps) return null;
  let best = null;
  let bestIdx = -1;
  Object.entries(snaps).forEach(([k, v]) => {
    const idx = Number(k.split(':')[0]);
    if (Number.isFinite(idx) && idx <= maxMsgIndex && idx >= bestIdx) {
      bestIdx = idx;
      best = v.roster;
    }
  });
  return best ? structuredClone(best) : null;
}

// --- 在后台解析并应用 AI 回复里的 <状态变动> ---
function applyDeltaTextToRoster(roster, text) {
  const groups = parseDeltaBlock(text);
  if (!groups.length || !roster?.chars) return [];
  const notes = [];
  groups.forEach(g => {
    let target = roster.chars[roster.activeId];
    if (g.charName) {
      const matched = Object.values(roster.chars).find(c => c.name === g.charName || c.name.includes(g.charName));
      if (matched) target = matched;
      else {
        const newId = `char_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const fresh = structuredClone(bgStore.initial);
        fresh.resume.versions['世俗表册'].surface.identity = `${g.charName} · 剧情自动建档`;
        target = { id: newId, name: g.charName, present: true, state: fresh };
        roster.chars[newId] = target;
        notes.push(`建档:${g.charName}`);
      }
    }
    if (!target) return;
    g.ops.forEach(op => {
      if (op.key === '在场') {
        target.present = op.val !== '否' && op.val !== 'false';
        notes.push(`${target.name}:${target.present ? '在场' : '离场'}`);
      }
    });
    bgStore.loadStateObject(target.state, { silent: true });
    const applied = bgStore.applyDeltaOps(g.ops);
    target.state = structuredClone(bgStore.state);
    notes.push(...applied);
  });
  return notes;
}

// --- 聊天界面把 <状态变动> 折叠成羊皮纸小印章（不破坏正文阅读）---
function foldDeltaTagsInChatDOM() {
  document.querySelectorAll('#chat .mes .mes_text').forEach(el => {
    if (el.dataset.codexFolded === el.innerHTML.length.toString()) return;
    if (!el.innerHTML.includes('&lt;状态变动&gt;') && !el.innerHTML.includes('<状态变动>')) return;
    el.innerHTML = el.innerHTML
      .replace(/&lt;状态变动&gt;([\s\S]*?)&lt;\/状态变动&gt;/g, (_, body) => {
        const clean = body.replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, '').trim();
        return `<details class="codex3d-delta-fold"><summary>☉ 魔导观测录已自动同步状态</summary><div class="codex3d-delta-body">${clean}</div></details>`;
      })
      .replace(/<状态变动>([\s\S]*?)<\/状态变动>/g, (_, body) => {
        const clean = body.replace(/<br\s*\/?>/gi, ' · ').replace(/<[^>]+>/g, '').trim();
        return `<details class="codex3d-delta-fold"><summary>☉ 魔导观测录已自动同步状态</summary><div class="codex3d-delta-body">${clean}</div></details>`;
      });
    el.dataset.codexFolded = el.innerHTML.length.toString();
  });
}

function handleMessageDelta(msgIndex, { isSwipe = false } = {}) {
  const ctx = getCtx();
  if (!ctx?.chat || !ctx?.chatMetadata) return;
  const settings = getSettings();
  const msg = ctx.chat[msgIndex];
  if (!msg || msg.is_user) return;

  const snapKey = getFloorSwipeKey(ctx, msgIndex);
  const snaps = ctx.chatMetadata[META_SNAPS_KEY] || {};
  let roster;

  if (isSwipe && snaps[snapKey]?.roster) {
    // 已有该候选回复的独立快照，直接无损恢复！
    roster = structuredClone(snaps[snapKey].roster);
  } else {
    // 基于上一楼层快照（或当前花名册）应用本楼层 <状态变动>
    roster = (isSwipe ? findLatestSnapshotBefore(ctx, msgIndex - 1) : null) || ensureRosterFromMeta(ctx);
    if (settings.autoDelta && typeof msg.mes === 'string' && msg.mes.includes('<状态变动>')) {
      applyDeltaTextToRoster(roster, msg.mes);
    }
    saveSnapshot(ctx, snapKey, roster);
  }

  ctx.chatMetadata[META_ROSTER_KEY] = roster;
  ctx.chatMetadata[META_STATE_KEY] = roster.chars[roster.activeId]?.state;
  latestPrompts = buildPromptsFromRoster(roster);
  ctx.chatMetadata[META_PROMPTS_KEY] = latestPrompts;
  ctx.saveMetadataDebounced?.();
  applyExtensionPrompt();
  if (iframeReady) postStateToIframe();
  setTimeout(foldDeltaTagsInChatDOM, 60);
}

function handleFloorDeleted() {
  const ctx = getCtx();
  if (!ctx?.chat || !ctx?.chatMetadata) return;
  const lastIdx = ctx.chat.length - 1;
  const prevRoster = findLatestSnapshotBefore(ctx, lastIdx);
  if (!prevRoster) return;
  ctx.chatMetadata[META_ROSTER_KEY] = prevRoster;
  ctx.chatMetadata[META_STATE_KEY] = prevRoster.chars[prevRoster.activeId]?.state;
  latestPrompts = buildPromptsFromRoster(prevRoster);
  ctx.chatMetadata[META_PROMPTS_KEY] = latestPrompts;
  ctx.saveMetadataDebounced?.();
  applyExtensionPrompt();
  if (iframeReady) postStateToIframe();
}

// --- 抽屉与悬浮按钮 ---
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
          <label><input type="checkbox" id="codex3d-opt-enabled" ${settings.enabled ? 'checked' : ''} /> 自动注入在场角色状态提示词</label>
        </div>
        <div class="codex3d-settings-row">
          <label><input type="checkbox" id="codex3d-opt-delta" ${settings.autoDelta ? 'checked' : ''} /> 允许 AI 末尾输出 &lt;状态变动&gt; 自动同步（自动剥离历史标签）</label>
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
          支持多角色花名册（仅注入在场角色）、楼层与 Swipe 重摇独立快照回溯，以及确定性生理周期/淫纹引擎。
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
  root.querySelector('#codex3d-opt-delta').addEventListener('change', (e) => {
    getSettings().autoDelta = e.target.checked;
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
      if (msg.payload.roster) ctx.chatMetadata[META_ROSTER_KEY] = msg.payload.roster;
      ctx.chatMetadata[META_STATE_KEY] = msg.payload.state;
      ctx.chatMetadata[META_PROMPTS_KEY] = latestPrompts;
      if (Array.isArray(ctx.chat) && ctx.chat.length > 0 && msg.payload.roster) {
        saveSnapshot(ctx, getFloorSwipeKey(ctx, ctx.chat.length - 1), msg.payload.roster);
      }
      ctx.saveMetadataDebounced?.();
    }
    applyExtensionPrompt();
  }
});

function initExtension() {
  ensureDrawer();
  mountSettingsUI();
  applyExtensionPrompt();
  setTimeout(foldDeltaTagsInChatDOM, 200);

  const ctx = getCtx();
  if (ctx?.eventSource && ctx?.eventTypes) {
    const ev = ctx.eventTypes;
    ctx.eventSource.on(ev.CHAT_CHANGED, () => {
      const roster = ensureRosterFromMeta(ctx);
      latestPrompts = ctx.chatMetadata?.[META_PROMPTS_KEY] || (roster ? buildPromptsFromRoster(roster) : null);
      applyExtensionPrompt();
      if (iframeReady) postStateToIframe();
      setTimeout(foldDeltaTagsInChatDOM, 150);
    });
    if (ev.MESSAGE_RECEIVED) {
      ctx.eventSource.on(ev.MESSAGE_RECEIVED, (msgIndex) => {
        const idx = typeof msgIndex === 'number' ? msgIndex : (ctx.chat?.length ? ctx.chat.length - 1 : -1);
        if (idx >= 0) handleMessageDelta(idx, { isSwipe: false });
      });
    }
    if (ev.MESSAGE_SWIPED) {
      ctx.eventSource.on(ev.MESSAGE_SWIPED, (msgIndex) => {
        const idx = typeof msgIndex === 'number' ? msgIndex : (ctx.chat?.length ? ctx.chat.length - 1 : -1);
        if (idx >= 0) handleMessageDelta(idx, { isSwipe: true });
      });
    }
    if (ev.MESSAGE_DELETED) {
      ctx.eventSource.on(ev.MESSAGE_DELETED, () => handleFloorDeleted());
    }
    if (ev.CHARACTER_MESSAGE_RENDERED) {
      ctx.eventSource.on(ev.CHARACTER_MESSAGE_RENDERED, () => setTimeout(foldDeltaTagsInChatDOM, 40));
    }
    // 发送前自动剥离历史消息中的 <状态变动> 标签（零历史 Token 污染）
    if (ev.CHAT_COMPLETION_PROMPT_READY) {
      ctx.eventSource.on(ev.CHAT_COMPLETION_PROMPT_READY, (data) => {
        if (!Array.isArray(data?.chat)) return;
        data.chat.forEach(m => {
          if (m?.role === 'assistant' && typeof m.content === 'string' && m.content.includes('<状态变动>')) {
            m.content = m.content.replace(DELTA_TAG_RE, '').trim();
          }
        });
      });
    }
  }
}

if (typeof window.jQuery === 'function') {
  window.jQuery(initExtension);
} else if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExtension);
} else {
  initExtension();
}
