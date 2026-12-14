/* Rule-based budgeting assistant: local keyword matching, no network. */

const Chatbot = (() => {
  let data = null;
  let greeted = false;
  let launcher = null;
  let win = null;
  let input = null;
  let lastTrigger = null;

  function addMessage(text, sender) {
    const messages = document.getElementById('chatbotMessages');
    const div = document.createElement('div');
    div.className = 'chat-msg ' + sender;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function findResponse(question) {
    const q = question.toLowerCase();
    const entries = (data && data.entries) || [];
    for (const entry of entries) {
      if ((entry.keywords || []).some((kw) => q.includes(kw))) {
        return entry.response;
      }
    }
    return data.fallback;
  }

  function renderPrompts() {
    const promptsBox = document.getElementById('chatbotPrompts');
    promptsBox.innerHTML = '';
    (data.suggestedPrompts || []).forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = p;
      btn.addEventListener('click', () => handleQuestion(p));
      promptsBox.appendChild(btn);
    });
  }

  function handleQuestion(text) {
    addMessage(text, 'user');
    const messages = document.getElementById('chatbotMessages');
    const typing = document.createElement('div');
    typing.className = 'chat-msg bot typing';
    typing.setAttribute('aria-hidden', 'true');
    typing.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;
    const response = findResponse(text);
    setTimeout(() => {
      typing.remove();
      addMessage(response, 'bot');
    }, 380);
  }

  function openChat(trigger) {
    lastTrigger = trigger || document.activeElement;
    if (typeof Router !== 'undefined' && Router.closeDrawer) Router.closeDrawer(false);
    win.classList.add('is-open');
    document.body.classList.add('chat-open');
    const backdrop = document.getElementById('chatbotBackdrop');
    if (backdrop) backdrop.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      addMessage(data.disclaimer, 'bot');
      renderPrompts();
      greeted = true;
    }
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }

  function closeChat(returnFocus) {
    win.classList.remove('is-open');
    document.body.classList.remove('chat-open');
    const backdrop = document.getElementById('chatbotBackdrop');
    if (backdrop) backdrop.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      const nav = document.getElementById('mainNav');
      const drawerOpen = nav && nav.classList.contains('is-open');
      const usable = lastTrigger && document.contains(lastTrigger) && (!nav || !nav.contains(lastTrigger) || drawerOpen);
      (usable ? lastTrigger : launcher).focus({ preventScroll: true });
    }
  }

  function toggleOpen(trigger) {
    if (win.classList.contains('is-open')) closeChat(true);
    else openChat(trigger);
  }

  async function init() {
    data = await DataStore.loadChatbot();

    launcher = document.getElementById('chatbotLauncher');
    const navBtn = document.getElementById('navChatbotBtn');
    win = document.getElementById('chatbotWindow');
    const closeBtn = document.getElementById('chatbotClose');
    const form = document.getElementById('chatbotForm');
    input = document.getElementById('chatbotInput');

    launcher.addEventListener('click', () => toggleOpen(launcher));
    if (navBtn) navBtn.addEventListener('click', () => openChat(navBtn));

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open-chat]');
      if (opener) openChat(opener);
    });

    closeBtn.addEventListener('click', () => closeChat(true));
    const backdrop = document.getElementById('chatbotBackdrop');
    if (backdrop) backdrop.addEventListener('click', () => closeChat(true));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && win.classList.contains('is-open')) closeChat(true);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      handleQuestion(text);
      input.value = '';
      input.focus();
    });
  }

  return { init, openChat };
})();
