/* Loads local JSON data with in-memory caching and fallbacks. */

const DataStore = (() => {
  let content = null;
  let chatbotData = null;

  const CONTENT_FALLBACK = { needsVsWants: [], moneyMistakes: [], savingsTips: [] };
  const CHATBOT_FALLBACK = {
    disclaimer: 'I can help with basic budgeting education, not professional financial advice.',
    suggestedPrompts: ['What is a need?', 'How much should I save?', 'What is the 50-30-20 rule?'],
    fallback: "I don't have an answer for that yet. Try asking about needs, wants, savings, budgeting, or the 50-30-20 rule.",
    entries: []
  };

  async function loadContent() {
    if (content) return content;
    try {
      const res = await fetch('data/content.json?v=24');
      if (!res.ok) throw new Error('content.json missing: ' + res.status);
      content = await res.json();
    } catch (err) {
      console.warn('[BudgetBasics] Could not load data/content.json: using empty fallback. Serve the site over http:// (e.g. python -m http.server) so fetch() works.', err);
      content = { ...CONTENT_FALLBACK };
    }
    return content;
  }

  async function loadChatbot() {
    if (chatbotData) return chatbotData;
    try {
      const res = await fetch('data/chatbot.json?v=24');
      if (!res.ok) throw new Error('chatbot.json missing: ' + res.status);
      chatbotData = await res.json();
    } catch (err) {
      console.warn('[BudgetBasics] Could not load data/chatbot.json. Using built-in fallback.', err);
      chatbotData = { ...CHATBOT_FALLBACK };
    }
    return chatbotData;
  }

  return { loadContent, loadChatbot };
})();
