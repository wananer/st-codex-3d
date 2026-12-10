// 共享 SillyTavern 变更导出弹窗 & 轻量 Toast
export function mountSTModal(store) {
  const modal = document.createElement('div');
  modal.className = 'st-modal-backdrop';
  modal.innerHTML = `
    <div class="st-modal">
      <div class="st-modal-head">
        <div>
          <div class="st-modal-title">SillyTavern 状态同步预览</div>
          <div class="st-modal-sub">变更摘要 · 可直接粘贴至世界书 / 作者注释 / 聊天变量</div>
        </div>
        <button class="st-close-btn" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="st-tabs">
        <button class="st-tab is-active" data-tab="prompt" type="button">Prompt 块</button>
        <button class="st-tab" data-tab="codex" type="button">手稿记录</button>
        <button class="st-tab" data-tab="diff" type="button">变更 (<span class="st-diff-num">0</span>)</button>
        <button class="st-tab" data-tab="json" type="button">JSON</button>
      </div>
      <pre class="st-code"></pre>
      <div class="st-modal-foot">
        <button class="st-btn st-btn-ghost" data-act="reset" type="button">重置修改</button>
        <button class="st-btn st-btn-primary" data-act="copy" type="button">复制当前内容</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const toast = document.createElement('div');
  toast.className = 'st-toast';
  document.body.appendChild(toast);

  let currentTab = 'prompt';
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 1800);
  }

  function renderContent() {
    const diffs = store.getDiffs();
    modal.querySelector('.st-diff-num').textContent = diffs.length;
    const pre = modal.querySelector('.st-code');
    if (currentTab === 'prompt') {
      pre.textContent = store.exportSTPrompt();
    } else if (currentTab === 'codex') {
      pre.textContent = store.exportCodexLog();
    } else if (currentTab === 'diff') {
      pre.textContent = diffs.length
        ? diffs.map((d, i) => `${i + 1}. ${d}`).join('\n')
        : '暂无相对初始态的变更。试着调整档位、数值或增删词条后再查看。';
    } else {
      pre.textContent = store.exportJSON();
    }
  }

  modal.querySelector('.st-close-btn').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });
  modal.querySelectorAll('.st-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentTab = btn.dataset.tab;
      modal.querySelectorAll('.st-tab').forEach(b => b.classList.toggle('is-active', b === btn));
      renderContent();
    });
  });
  modal.querySelector('[data-act="copy"]').addEventListener('click', async () => {
    const text = modal.querySelector('.st-code').textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast('已复制到剪贴板，可直接粘贴到 SillyTavern');
    } catch {
      showToast('复制失败，请手动选中上方文本');
    }
  });
  modal.querySelector('[data-act="reset"]').addEventListener('click', () => {
    store.resetAll();
    renderContent();
    showToast('已重置为初始状态');
  });

  return {
    open(tab = 'prompt') {
      currentTab = tab;
      modal.querySelectorAll('.st-tab').forEach(b => b.classList.toggle('is-active', b.dataset.tab === tab));
      renderContent();
      modal.classList.add('is-open');
    },
    showToast
  };
}
