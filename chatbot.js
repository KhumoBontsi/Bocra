/**
 * BOCRA Digital Platform — Cypher Chatbot (Bilingual: English & Botswana Setswana)
 * Features: Speech-to-Text, Text-to-Speech, Topic Detection, Responsive Design.
 */
const SUPABASE_URL = 'https://ogxrciggczztwzrsikem.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9neHJjaWdnY3p6dHd6cnNpa2VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MTE0MDEsImV4cCI6MjA5MDE4NzQwMX0.exzXDppQNxqUJYQAHWrxzk6Qecxdzs-R0YMbpRxgHSo';

const CypherBot = (() => {
  let lang = 'en'; // 'en' or 'tn' (Setswana)
  let conversationHistory = [];
  let isTyping = false;
  let recognition;
  let isListening = false;

  // ---- Knowledge Base (Bilingual) ----
  const kb = {
    greetings: {
      en: ['Hello! I\'m Cypher, BOCRA\'s smart assistant. How can I help you today? 😊', 'Hi there! Cypher here — your BOCRA guide. What can I assist you with?', 'Welcome to BOCRA! I\'m Cypher. Choose a topic below or type your question!'],
      tn: ['Dumela! Ke Cypher, mothusi wa BOCRA. Nka go thusa ka eng gompieno? 😊', 'Dumelang! Ke Cypher — mothusi wa lona kwa BOCRA. Go na le sengwe se nka se dirang?', 'O amogelesegile kwa BOCRA! Ke Cypher. Kopa thuso mo tsebeng e!']
    },
    fallback: {
      en: ['I\'m not sure about that. Let me connect you to a human agent — call us at +267 395 7755 or email info@bocra.org.bw.', 'That\'s beyond my knowledge right now. Please contact BOCRA directly at +267 395 7755.', 'I didn\'t quite understand. Could you rephrase? Or type "help" to see what I can assist with.'],
      tn: ['Ga ke na bosupi ka seo. Mmametle ke go kopanye le modiri — re letse kwa +267 395 7755 kgotsa o romele imeile: info@bocra.org.bw.', 'Kitso ya me ga e fitlhe kwa go seo gompieno. Kopa o ikopanye le BOCRA ka tlhamalalo mo +267 395 7755.', 'Ga ke a go tlhaloganya sentle. A o ka mpuelela gape? Kgotsa o kwale "thuso" go bona se nka go thusang ka sone.']
    },
    topics: {
      complaint: {
        keywords: ['complaint', 'complain', 'problem', 'issue', 'report', 'network', 'service', 'overcharged', 'signal', 'tshwaelo', 'bothata', 'ngongorego'],
        en: '📝 **Filing a Complaint**\n\nTo file a complaint:\n1. Click **"File a Complaint"**\n2. Select operator and issue\n3. Describe problem & attach evidence\n\nCall us: **+267 395 7755**',
        tn: '📝 **Go Tisa Ngongorego**\n\nGo tisa ngongorego:\n1. Tobetsa **"Tisa Tshwaelo"**\n2. Khetha motirisi le mathata\n3. Tlhalosa bothata ka botlalo\n\nLetsetsa rona: **+267 395 7755**'
      },
      license: {
        keywords: ['license', 'verify', 'permit', 'operating', 'laesense', 'tiiso', 'teseletso'],
        en: '🔍 **License Verification**\n\nTo verify a license:\n1. Go to **Services → License Verification**\n2. Enter company name or ID\n\nAll licensed operators are in our registry.',
        tn: '🔍 **Thomamiso ya Laesense**\n\nGo thomamisa teseletso:\n1. Ya kwa go **Ditirelo → Thomamiso ya Laesense**\n2. Tsenya leina la khamphani\n\nBakwalo botlhe ba ditedisetso ba mo bukaneng ya rona.'
      },
      data_protection: {
        keywords: ['data', 'privacy', 'dpa', 'tshireletso', 'sephiri'],
        en: '🔒 **Data Protection**\n\nBOCRA enforces the **Botswana Data Protection Act (2018)**. You have the right to know what data is collected and request its deletion.',
        tn: '🔒 **Tshireletso ya Tshedimosetso**\n\nBOCRA e diragatsa **Molao wa Tshireletso ya Tshedimosetso (2018)**. O na le ditshwanelo tsa go itse gore go tsewa eng ka wena.'
      }
    }
  };

  const quickReplies = {
    en: ['File a Complaint', 'Verify License', 'Data Protection', 'Help'],
    tn: ['Tisa Ngongorego', 'Thomamiso ya Laesense', 'Tshireletso ya Data', 'Thuso']
  };

  // ---- Core Logic ----
  function detectTopic(message) {
    const lower = message.toLowerCase();
    for (const [topic, data] of Object.entries(kb.topics)) {
      if (data.keywords.some(kw => lower.includes(kw))) return data;
    }
    return null;
  }

  function processMessage(message) {
    conversationHistory.push({ role: 'user', content: message });
    const topic = detectTopic(message);
    let response;

    if (topic) {
      response = topic[lang];
    } else {
      const lower = message.toLowerCase();
      if (lower.includes('hello') || lower.includes('dumela')) {
        response = kb.greetings[lang][0];
      } else if (lower.includes('thank') || lower.includes('leboga')) {
        response = lang === 'en' ? '😊 You\'re welcome!' : '😊 Ke a leboga! A go na le sengwe gape?';
      } else {
        response = kb.fallback[lang][0];
      }
    }

    conversationHistory.push({ role: 'assistant', content: response });
    return response;
  }

  // ---- UI Rendering ----
  function renderMessage(content, type = 'bot') {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-message ${type}`;
    const time = new Date().toLocaleTimeString('en-BW', { hour: '2-digit', minute: '2-digit' });

    if (type === 'bot') {
      msgDiv.innerHTML = `
        <div class="chat-avatar" aria-hidden="true">🤖</div>
        <div style="flex:1;">
          <div class="chat-bubble" role="status">
            ${content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
          </div>
          <div style="display:flex;align-items:center;gap:0.75rem;margin-top:0.35rem;">
            <div class="chat-msg-time">${time}</div>
            <button class="chat-voice-mini" onclick="CypherBot.speak(\`${content.replace(/`/g, '\\`').replace(/\*/g, '')}\`)" title="Read aloud">🔊</button>
          </div>
        </div>`;
    } else {
      msgDiv.innerHTML = `
        <div style="flex:1; display:flex; flex-direction:column; align-items:flex-end;">
          <div class="chat-bubble">${content}</div>
          <div class="chat-msg-time">${time}</div>
        </div>`;
    }

    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
  }

  // ---- Voice Features ----
  function initSpeechRecognition() {
    window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!window.SpeechRecognition) return;
    recognition = new window.SpeechRecognition();
    recognition.lang = lang === 'en' ? 'en-GB' : 'en-ZA';
    recognition.onresult = (e) => {
      document.getElementById('chat-input').value = e.results[0][0].transcript;
      sendMessage();
    };
    recognition.onstart = () => document.getElementById('chat-voice-btn').classList.add('listening');
    recognition.onend = () => document.getElementById('chat-voice-btn').classList.remove('listening');
  }

  function toggleListen() {
    if (!recognition) initSpeechRecognition();
    isListening ? recognition.stop() : recognition.start();
    isListening = !isListening;
  }

  function speak(text) {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-GB' : 'en-ZA';
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(text) {
    if (isTyping) return;
    const input = document.getElementById('chat-input');
    const msg = (text || input.value.trim());
    if (!msg) return;
    if (input && !text) input.value = '';

    renderMessage(msg, 'user');
    isTyping = true;
    const response = processMessage(msg);
    setTimeout(() => {
      renderMessage(response, 'bot');
      isTyping = false;
    }, 600);
  }

  function setLanguage(newLang) {
    lang = newLang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === newLang));
    renderQuickReplies();
    renderMessage(lang === 'en' ? '🌐 Switched to English.' : '🌐 Go fetogile go Setswana.', 'bot');
  }

  function renderQuickReplies() {
    const container = document.getElementById('quick-replies');
    if (!container) return;
    container.innerHTML = '';
    quickReplies[lang].forEach(reply => {
      const btn = document.createElement('button');
      btn.className = 'quick-reply';
      btn.textContent = reply;
      btn.onclick = () => sendMessage(reply);
      container.appendChild(btn);
    });
  }

  function init() {
    const trigger = document.querySelector('.chatbot-trigger');
    const window_ = document.querySelector('.chatbot-window');
    const closeBtn = document.getElementById('chat-close');
    const sendBtn = document.getElementById('chat-send');

    if (trigger && window_) trigger.onclick = () => window_.classList.toggle('open');
    if (closeBtn) closeBtn.onclick = () => window_.classList.remove('open');
    if (sendBtn) sendBtn.onclick = () => sendMessage();

    // Voice button injection
    const voiceBtn = document.createElement('button');
    voiceBtn.id = 'chat-voice-btn';
    voiceBtn.className = 'chat-send';
    voiceBtn.innerHTML = '🎤';
    voiceBtn.style.marginRight = '8px';
    voiceBtn.onclick = toggleListen;
    document.querySelector('.chat-input-row')?.prepend(voiceBtn);

    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.onclick = () => setLanguage(btn.dataset.lang);
    });

    renderQuickReplies();
  }

  return { init, sendMessage, setLanguage, speak };
})();

document.addEventListener('DOMContentLoaded', () => CypherBot.init());
