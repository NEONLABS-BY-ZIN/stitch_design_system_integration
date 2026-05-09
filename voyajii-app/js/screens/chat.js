// chat.js — support client (historique + envoi)
VoyajiiRouter.register('chat', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center gap-md px-container-padding h-16 shadow-[0_4px_20px_rgba(108,43,217,0.08)]">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors shrink-0">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <div class="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center border border-border-subtle shrink-0">
      <span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">support_agent</span>
    </div>
    <div class="flex flex-col flex-1 min-w-0">
      <h1 class="font-label-bold text-label-bold text-on-surface truncate">Support Voyajii</h1>
      <span class="font-caption text-caption text-status-success">En ligne</span>
    </div>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors shrink-0">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main id="chat-scroll" class="flex-1 px-container-padding py-md flex flex-col gap-md overflow-y-auto pb-[88px]">
    <div id="chat-msgs" class="flex flex-col gap-md"></div>
  </main>
  <footer class="bg-surface-container-lowest p-container-padding border-t border-border-subtle/30 flex-shrink-0 z-50 sticky bottom-0">
    <div class="flex items-center gap-base">
      <div class="flex-1 bg-surface-container rounded-full border border-border-subtle flex items-center px-md h-input-height focus-within:border-primary-container transition-all">
        <input id="chat-input" class="w-full bg-transparent border-none outline-none font-body-md text-body-md text-white placeholder-text-muted focus:ring-0 p-0" placeholder="Votre message…" type="text"/>
      </div>
      <button type="button" onclick="window.chatSend()" class="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center shadow-md">
        <span class="material-symbols-outlined text-white" style="font-variation-settings: 'FILL' 1;">send</span>
      </button>
    </div>
  </footer>
</div>
`);

function chatBubble(m) {
  const mine = m.from === 'user';
  return mine
    ? `<div class="flex justify-end"><div class="bg-[#6C2BD9] p-md rounded-xl rounded-br-none max-w-[85%] shadow-lg"><p class="font-body-md text-white">${escapeChat(
        m.text
      )}</p><span class="text-[10px] text-white/60">${m.time}</span></div></div>`
    : `<div class="flex justify-start gap-sm"><div class="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-primary text-[18px]">support_agent</span></div><div class="bg-[#2A1660] p-md rounded-xl rounded-bl-none max-w-[80%] border border-border-subtle/50"><p class="font-body-md text-white">${escapeChat(
        m.text
      )}</p><span class="text-[10px] text-text-muted">${m.time}</span></div></div>`;
}

function escapeChat(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

window.chatSend = async function () {
  const input = document.getElementById('chat-input');
  const user = VoyajiiState.get('user');
  const text = input?.value?.trim();
  if (!text || !user) return;
  input.value = '';
  try {
    const m = await VoyajiiAPI.sendChatMessage(user.id, text);
    const box = document.getElementById('chat-msgs');
    if (box) box.insertAdjacentHTML('beforeend', chatBubble(m));
    const sc = document.getElementById('chat-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  } catch {
    showToast('Envoi impossible.', 'error');
  }
};

window['onScreen_chat'] = async function () {
  const user = VoyajiiState.get('user');
  const box = document.getElementById('chat-msgs');
  if (!user) {
    VoyajiiRouter.navigate('login', { role: 'student', tab: 'login' });
    return;
  }
  if (box) {
    box.innerHTML =
      '<div class="flex justify-center py-8"><div class="w-8 h-8 border-2 border-primary-container border-t-transparent rounded-full animate-spin"></div></div>';
  }
  try {
    const list = await VoyajiiAPI.getChatHistory(user.id);
    if (box) box.innerHTML = list.map(chatBubble).join('');
    const sc = document.getElementById('chat-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  } catch {
    if (box) box.innerHTML = '<p class="text-status-error text-center">Historique indisponible.</p>';
  }
};
