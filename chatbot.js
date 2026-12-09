(function () {
  if (document.getElementById('bmb-chat-launcher')) return;

  const WEB3FORMS_KEY = 'ae455f58-79aa-4dfb-8c69-cb560e6bf9dc';
  const PHONE_RAW = '2282133019';
  const PHONE_DISPLAY = '(228) 213-3019';

  // Detect page context (city or service) to tailor greeting automatically
  const pageTitle = (document.title || '').toLowerCase();
  const pathName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  const cityMap = {
    'biloxi': 'Biloxi',
    'gulfport': 'Gulfport',
    'ocean-springs': 'Ocean Springs',
    'long-beach': 'Long Beach',
    'bay-st-louis': 'Bay St. Louis',
    'pass-christian': 'Pass Christian',
    'diamondhead': 'Diamondhead',
    'diberville': "D'Iberville",
    'gautier': 'Gautier',
    'pascagoula': 'Pascagoula',
    'moss-point': 'Moss Point',
    'kiln': 'Kiln',
    'saucier': 'Saucier',
    'vancleave': 'Vancleave',
    'waveland': 'Waveland'
  };

  let detectedCity = '';
  for (const [slug, label] of Object.entries(cityMap)) {
    if (pathName.includes(slug) || pageTitle.includes(label.toLowerCase())) {
      detectedCity = label;
      break;
    }
  }

  const state = {
    step: 0,
    answers: {
      city: detectedCity,
      service: '',
      treeSize: '',
      hazard: '',
      timeline: '',
      name: '',
      phone: '',
      email: ''
    },
    unlocked: false,
    lastReport: null
  };

  const style = document.createElement('style');
  style.textContent = `
    #bmb-chat-launcher {
      position: fixed;
      bottom: 5.5rem;
      left: 1.1rem;
      z-index: 9990;
      background: #1b4332;
      color: #ffffff;
      border: 2px solid #d4af37;
      border-radius: 50px;
      padding: 0.65rem 1.05rem;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(0,0,0,0.28);
      display: flex;
      align-items: center;
      gap: 0.45rem;
      transition: transform 0.2s ease, background 0.2s ease;
    }
    #bmb-chat-launcher:hover {
      transform: translateY(-2px);
      background: #2d6a4f;
    }
    #bmb-chat-launcher .bmb-badge {
      background: #d4af37;
      color: #1a1a1a;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 10px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    #bmb-chat-window {
      position: fixed;
      bottom: 9.1rem;
      left: 1.1rem;
      width: 370px;
      max-width: calc(100vw - 2.2rem);
      height: 520px;
      max-height: calc(100vh - 10.5rem);
      background: #f8f9f5;
      border: 2px solid #1b4332;
      border-radius: 14px;
      box-shadow: 0 12px 35px rgba(0,0,0,0.32);
      z-index: 9995;
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #bmb-chat-window.open { display: flex; }
    .bmb-chat-header {
      background: #1b4332;
      color: #fff;
      padding: 0.8rem 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #d4af37;
    }
    .bmb-chat-header h4 {
      margin: 0;
      font-size: 0.96rem;
      color: #fff;
    }
    .bmb-chat-header small {
      display: block;
      font-size: 0.74rem;
      color: #d4af37;
      font-weight: 500;
    }
    .bmb-close-btn {
      background: transparent;
      border: none;
      color: #fff;
      font-size: 1.5rem;
      cursor: pointer;
      line-height: 1;
      padding: 0 0.2rem;
    }
    .bmb-messages {
      flex: 1;
      padding: 0.9rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .bmb-msg {
      max-width: 88%;
      padding: 0.65rem 0.85rem;
      border-radius: 12px;
      font-size: 0.87rem;
      line-height: 1.45;
      color: #1a1a1a;
    }
    .bmb-msg.bot {
      background: #ffffff;
      border: 1px solid #d8e2dc;
      align-self: flex-start;
      border-bottom-left-radius: 2px;
    }
    .bmb-msg.user {
      background: #2d6a4f;
      color: #ffffff;
      align-self: flex-end;
      border-bottom-right-radius: 2px;
    }
    .bmb-options {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-top: 0.2rem;
    }
    .bmb-opt-btn {
      background: #ffffff;
      border: 1.5px solid #2d6a4f;
      color: #1b4332;
      padding: 0.42rem 0.72rem;
      border-radius: 20px;
      font-size: 0.81rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;
      text-align: left;
    }
    .bmb-opt-btn:hover {
      background: #1b4332;
      color: #ffffff;
    }
    .bmb-lead-card {
      background: #fff;
      border: 1.5px solid #d4af37;
      border-radius: 10px;
      padding: 0.75rem;
      margin-top: 0.3rem;
    }
    .bmb-lead-card input {
      width: 100%;
      box-sizing: border-box;
      padding: 0.5rem 0.6rem;
      margin-bottom: 0.45rem;
      border: 1px solid #ccc;
      border-radius: 6px;
      font-size: 0.84rem;
    }
    .bmb-submit-btn {
      width: 100%;
      background: #d4af37;
      color: #1a1a1a;
      border: none;
      padding: 0.62rem;
      border-radius: 6px;
      font-weight: 700;
      font-size: 0.88rem;
      cursor: pointer;
    }
    .bmb-submit-btn:hover { background: #c29e2b; }
    .bmb-report-box {
      background: #eef5f0;
      border-left: 4px solid #1b4332;
      padding: 0.7rem;
      margin-top: 0.45rem;
      border-radius: 6px;
      font-size: 0.82rem;
    }
    .bmb-dl-btn {
      display: inline-block;
      margin-top: 0.5rem;
      background: #1b4332;
      color: #fff !important;
      text-decoration: none;
      padding: 0.45rem 0.75rem;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      border: none;
    }
    .bmb-input-bar {
      display: flex;
      border-top: 1px solid #ddd;
      background: #fff;
      padding: 0.45rem;
      gap: 0.4rem;
    }
    .bmb-input-bar input {
      flex: 1;
      border: 1px solid #ccc;
      border-radius: 20px;
      padding: 0.45rem 0.8rem;
      font-size: 0.84rem;
      outline: none;
    }
    .bmb-input-bar button {
      background: #1b4332;
      color: #fff;
      border: none;
      border-radius: 20px;
      padding: 0 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const launcher = document.createElement('button');
  launcher.id = 'bmb-chat-launcher';
  launcher.setAttribute('aria-label', 'Open Instant Tree Risk & Estimate Assistant');
  launcher.innerHTML = `🌲 Tree Estimate & Risk Check <span class="bmb-badge">Free</span>`;

  const win = document.createElement('div');
  win.id = 'bmb-chat-window';
  win.innerHTML = `
    <div class="bmb-chat-header">
      <div>
        <h4>🪓 John's B.M.B Tree Assistant</h4>
        <small>Combat Veteran-Owned • MS Gulf Coast</small>
      </div>
      <button class="bmb-close-btn" id="bmb-close-chat" aria-label="Close Chat">&times;</button>
    </div>
    <div class="bmb-messages" id="bmb-messages"></div>
    <form class="bmb-input-bar" id="bmb-text-form">
      <input type="text" id="bmb-text-input" placeholder="Type your answer or ask a question..." autocomplete="off" />
      <button type="submit">Send</button>
    </form>
  `;

  document.body.appendChild(launcher);
  document.body.appendChild(win);

  const msgBox = document.getElementById('bmb-messages');
  const textForm = document.getElementById('bmb-text-form');
  const textInput = document.getElementById('bmb-text-input');

  function esc(s) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(String(s)));
    return d.innerHTML;
  }

  function addMessage(html, sender = 'bot') {
    const div = document.createElement('div');
    div.className = `bmb-msg ${sender}`;
    if (sender === 'user') {
      div.textContent = html;
    } else {
      div.innerHTML = html;
    }
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
    return div;
  }

  function addOptions(options, onSelect) {
    const wrap = document.createElement('div');
    wrap.className = 'bmb-options';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bmb-opt-btn';
      btn.textContent = opt;
      btn.onclick = () => {
        wrap.remove();
        addMessage(opt, 'user');
        onSelect(opt);
      };
      wrap.appendChild(btn);
    });
    msgBox.appendChild(wrap);
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function generateLeadMagnet() {
    const { city, service, treeSize, hazard, timeline } = state.answers;
    let baseLow = 450;
    let baseHigh = 1100;
    let riskLevel = 'Moderate';
    let riskScore = '5.5 / 10';
    let advice = 'Schedule a routine canopy thin before peak Gulf hurricane season (June–November).';
    let checklist = [
      'Inspect root flare for soil heaving or fungal conks after heavy coastal rain',
      'Maintain 10+ ft clearance between overhanging limbs and roof shingles',
      'Never top Live Oaks or Southern Pines—use selective crown thinning to cut wind drag',
      'Photograph high-value trees prior to tropical storm warnings for insurance baseline'
    ];

    if (service.includes('Removal')) {
      baseLow = 650;
      baseHigh = 1600;
      advice = 'Requires controlled sectional rigging to protect nearby structures/septic lines and optional stump grinding to prevent Formosan termite nesting.';
    } else if (service.includes('Storm') || timeline.includes('Emergency')) {
      baseLow = 850;
      baseHigh = 2400;
      riskLevel = 'CRITICAL / IMMEDIATE';
      riskScore = '9.4 / 10';
      advice = 'Document all storm damage with photos before cutting. John provides itemized invoices formatted for Mississippi homeowner insurance claims.';
    } else if (service.includes('Trimming')) {
      baseLow = 350;
      baseHigh = 900;
      riskLevel = 'Preventative';
      riskScore = '4.0 / 10';
      advice = 'Structural pruning reduces wind-sail resistance by up to 30% during Gulf squalls while preserving tree health.';
    } else if (service.includes('Stump')) {
      baseLow = 150;
      baseHigh = 450;
      riskLevel = 'Low';
      riskScore = '2.5 / 10';
      advice = 'Sub-grade grinding (6–8" below grade) eliminates mower hazards and stops subterranean termites.';
    } else if (service.includes('Health')) {
      baseLow = 0;
      baseHigh = 0;
      riskLevel = 'Diagnostic Priority';
      riskScore = '6.0 / 10';
      advice = 'On-site visual & structural evaluation is 100% FREE across the Mississippi Gulf Coast.';
    }

    if (baseHigh > 0) {
      if (treeSize.includes('Large') || treeSize.includes('60+')) {
        baseLow = Math.round(baseLow * 1.45);
        baseHigh = Math.round(baseHigh * 1.65);
      } else if (treeSize.includes('Medium')) {
        baseLow = Math.round(baseLow * 1.15);
        baseHigh = Math.round(baseHigh * 1.25);
      }

      if (hazard.includes('House') || hazard.includes('Power') || hazard.includes('Leaning')) {
        baseLow = Math.round(baseLow * 1.25);
        baseHigh = Math.round(baseHigh * 1.35);
        if (!riskLevel.includes('CRITICAL')) {
          riskLevel = 'HIGH PRIORITY';
          riskScore = '8.2 / 10';
        }
      }
    }

    const range = baseHigh === 0
      ? '$0 (100% Free On-Site Evaluation)'
      : `$${baseLow.toLocaleString()} – $${baseHigh.toLocaleString()}+`;

    return { range, riskLevel, riskScore, advice, checklist, city, service, treeSize, hazard, timeline };
  }

  function downloadLeadMagnetFile(report) {
    const content = [
      "================================================================",
      "JOHN'S B.M.B TREE SERVICE LLC — CUSTOM GULF COAST TREE REPORT",
      "Combat Veteran-Owned | Licensed & Insured | (228) 213-3019",
      "https://johnsbmbtreeservice.com",
      "================================================================",
      "",
      `PREPARED FOR: ${state.answers.name}`,
      `PROPERTY AREA: ${report.city}, MS`,
      `SERVICE REQUESTED: ${report.service}`,
      `TREE SCALE: ${report.treeSize}`,
      `SITE HAZARDS: ${report.hazard}`,
      `TIMELINE: ${report.timeline}`,
      "",
      "----------------------------------------------------------------",
      "1. RISK & BALLPARK ESTIMATE SUMMARY",
      "----------------------------------------------------------------",
      `Wind & Hazard Risk Score: ${report.riskScore} (${report.riskLevel})`,
      `Estimated MS Gulf Coast Price Range: ${report.range}`,
      "*Note: Exact firm pricing is confirmed free on-site by John Chase.",
      "",
      "----------------------------------------------------------------",
      "2. ARBORIST RECOMMENDATION",
      "----------------------------------------------------------------",
      report.advice,
      "",
      "----------------------------------------------------------------",
      "3. MISSISSIPPI GULF COAST HURRICANE & TREE SAFETY CHECKLIST",
      "----------------------------------------------------------------",
      ...report.checklist.map((item, idx) => `[ ] ${idx + 1}. ${item}`),
      "",
      "Need 24/7 Emergency Dispatch or Your Free Exact On-Site Quote?",
      "Call or Text John Directly: (228) 213-3019"
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Johns-BMB-Tree-Assessment-${(report.city || 'MS-Coast').replace(/[^a-z0-9]/gi, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function answerFaq(text) {
    const q = text.toLowerCase();
    if (q.includes('price') || q.includes('cost') || q.includes('much') || q.includes('quote') || q.includes('estimate')) {
      return `Tree removal & trimming on the MS Gulf Coast typically ranges from <strong>$350 to $2,500+</strong> depending on height, lean, and proximity to roofs or power lines. On-site quotes and tree health evaluations are <strong>100% free</strong>—call/text <a href="tel:${PHONE_RAW}">${PHONE_DISPLAY}</a>.`;
    }
    if (q.includes('insur') || q.includes('licens')) {
      return `Yes—John's B.M.B Tree Service is <strong>Combat Veteran-Owned, fully licensed, and insured</strong> across Harrison, Jackson, and Hancock Counties.`;
    }
    if (q.includes('emergen') || q.includes('storm') || q.includes('hurricane') || q.includes('24/7')) {
      return `We offer <strong>24/7 emergency tree removal and storm cleanup</strong> from Bay St. Louis to Pascagoula & Hattiesburg. For urgent hazards on a house or driveway, call <a href="tel:${PHONE_RAW}">${PHONE_DISPLAY}</a> right away.`;
    }
    if (q.includes('stump')) {
      return `We grind stumps 6–8 inches below grade so you can replant or sod right over the spot and keep Formosan termites away.`;
    }
    return `Good question! Every tree and yard on the Gulf Coast is different. You can ask John directly or request a free on-site assessment at <strong><a href="tel:${PHONE_RAW}">${PHONE_DISPLAY}</a></strong>.`;
  }

  function runFlow() {
    if (state.step === 0) {
      if (detectedCity) {
        addMessage(`👋 Welcome! Want a 30-second **${detectedCity} Ballpark Tree Estimate** + our **Gulf Coast Hurricane Tree Safety Checklist**?<br><br>Confirming your property is in **${detectedCity}**, or is it in another Coast city?`);
        addOptions([`Yes, ${detectedCity}`, 'Biloxi / D’Iberville', 'Gulfport / Long Beach', 'Ocean Springs / Gautier', 'Other MS Coast'], (val) => {
          state.answers.city = val.startsWith('Yes, ') ? detectedCity : val;
          state.step = 1;
          runFlow();
        });
      } else {
        addMessage("👋 Need a quick ballpark estimate or a **Custom Gulf Coast Tree Risk & Hurricane Prep Report**? Let's build yours in 30 seconds.<br><br>First, which **city or area** is the property in?");
        addOptions(['Biloxi / D’Iberville', 'Gulfport / Long Beach', 'Ocean Springs / Gautier', 'Bay St. Louis / Pass Christian', 'Pascagoula / Moss Point', 'Other MS Coast'], (val) => {
          state.answers.city = val;
          state.step = 1;
          runFlow();
        });
      }
    } else if (state.step === 1) {
      addMessage(`Got it (${esc(state.answers.city)}). What **primary service** do you need?`);
      addOptions(['Tree Removal', 'Tree Trimming / Pruning', 'Storm / Emergency Cleanup', 'Stump Grinding', 'Free Health Evaluation'], (val) => {
        state.answers.service = val;
        state.step = 2;
        runFlow();
      });
    } else if (state.step === 2) {
      addMessage("Roughly how **tall or large** is the main tree (or scope of work)?");
      addOptions(['Small (Under 30 ft)', 'Medium (30–60 ft)', 'Large Pine / Live Oak (60+ ft)', 'Multiple Trees / Lot'], (val) => {
        state.answers.treeSize = val;
        state.step = 3;
        runFlow();
      });
    } else if (state.step === 3) {
      addMessage("Are there any **obstacles or warning signs** near the tree(s)?");
      addOptions(['Close to House / Roof', 'Near Power Lines', 'Leaning / Dead Limbs', 'Open Yard / Easy Access'], (val) => {
        state.answers.hazard = val;
        state.step = 4;
        runFlow();
      });
    } else if (state.step === 4) {
      addMessage("How soon are you looking to have John take a look?");
      addOptions(['Emergency / ASAP', 'Within 1–2 Weeks', 'Just Planning / Budgeting'], (val) => {
        state.answers.timeline = val;
        state.step = 5;
        runFlow();
      });
    } else if (state.step === 5) {
      const report = generateLeadMagnet();
      state.lastReport = report;
      addMessage(
        `✅ **Your Custom Assessment is Ready!**<br>` +
        `• **Wind/Hazard Score:** ${report.riskScore} (${report.riskLevel})<br>` +
        `• **Local Price Range:** <em>Ready to unlock</em><br><br>` +
        `Enter your details below to **unlock your ballpark estimate + downloadable Hurricane Tree Safety Checklist** and lock in your free on-site quote:`
      );

      const gate = document.createElement('div');
      gate.className = 'bmb-lead-card';
      gate.innerHTML = `
        <form id="bmb-gate-form">
          <input type="text" id="bmb-lead-name" placeholder="Your Name *" required />
          <input type="tel" id="bmb-lead-phone" placeholder="Phone Number (for text/call) *" required />
          <input type="email" id="bmb-lead-email" placeholder="Email Address *" required />
          <button type="submit" class="bmb-submit-btn">Unlock My Estimate & Checklist ➔</button>
        </form>
      `;
      msgBox.appendChild(gate);
      msgBox.scrollTop = msgBox.scrollHeight;

      document.getElementById('bmb-gate-form').onsubmit = async function (e) {
        e.preventDefault();
        const btn = gate.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Unlocking Report...';

        state.answers.name = document.getElementById('bmb-lead-name').value.trim();
        state.answers.phone = document.getElementById('bmb-lead-phone').value.trim();
        state.answers.email = document.getElementById('bmb-lead-email').value.trim();

        const formData = new FormData();
        formData.append('access_key', WEB3FORMS_KEY);
        formData.append('subject', `AI CHATBOT LEAD: ${state.answers.service} in ${state.answers.city}`);
        formData.append('from_name', "John's BMB AI Estimator");
        formData.append('name', state.answers.name);
        formData.append('phone', state.answers.phone);
        formData.append('email', state.answers.email);
        formData.append('city', state.answers.city);
        formData.append('service', state.answers.service);
        formData.append('message',
          `[AI Lead Magnet Diagnostic]\n` +
          `Page: ${pathName}\n` +
          `Service: ${state.answers.service}\n` +
          `Location: ${state.answers.city}\n` +
          `Tree Size: ${state.answers.treeSize}\n` +
          `Site Conditions: ${state.answers.hazard}\n` +
          `Timeline: ${state.answers.timeline}\n` +
          `Generated Ballpark: ${report.range} (${report.riskLevel} - ${report.riskScore})`
        );

        try {
          const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData });
          const data = await res.json();
          if (!data || !data.success) {
            throw new Error((data && data.message) || 'Submission failed');
          }
          if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'AI_Chatbot' });
        } catch (err) {
          btn.disabled = false;
          btn.textContent = 'Unlock My Estimate & Checklist ➔';
          let errEl = gate.querySelector('.bmb-form-error');
          if (!errEl) {
            errEl = document.createElement('p');
            errEl.className = 'bmb-form-error';
            errEl.style.cssText = 'margin:0.6rem 0 0;font-size:0.9rem;font-weight:600;color:#b02a37;text-align:center;';
            gate.appendChild(errEl);
          }
          errEl.textContent = 'Something went wrong sending the form. Please call or text (228) 213-3019 directly.';
          return;
        }

        gate.remove();
        state.unlocked = true;
        state.step = 6;

        const smsBody = encodeURIComponent(
          `Hi John, I used your site's Tree Estimator:\nName: ${state.answers.name}\nCity: ${state.answers.city}\nService: ${state.answers.service} (${state.answers.treeSize}, ${state.answers.hazard})\nEst: ${report.range}`
        );

        const resMsg = addMessage(
          `🎉 **Unlocked for ${esc(state.answers.name)}!**<br>` +
          `<div class="bmb-report-box">` +
          `<strong>📍 Area:</strong> ${esc(report.city)}<br>` +
          `<strong>🌲 Service:</strong> ${esc(report.service)} (${esc(report.treeSize)})<br>` +
          `<strong>⚠️ Risk Score:</strong> ${report.riskScore} — ${report.riskLevel}<br>` +
          `<strong>💵 Typical MS Coast Range:</strong> ${report.range}<br><br>` +
          `<strong>Arborist Note:</strong> ${report.advice}<br>` +
          `<button type="button" class="bmb-dl-btn" id="bmb-download-report">⬇ Download Report & Storm Checklist</button>` +
          `</div><br>` +
          `John has received your request for a **100% Free Exact On-Site Quote**. Want faster scheduling?`
        );

        const dlBtn = resMsg.querySelector('#bmb-download-report');
        if (dlBtn) dlBtn.onclick = () => downloadLeadMagnetFile(report);

        addOptions([`💬 Text John Now`, `📞 Call ${PHONE_DISPLAY}`, `🔄 Start Over`], (choice) => {
          if (choice.includes('Text')) window.location.href = `sms:${PHONE_RAW}?body=${smsBody}`;
          else if (choice.includes('Call')) window.location.href = `tel:${PHONE_RAW}`;
          else {
            state.step = 0;
            msgBox.innerHTML = '';
            runFlow();
          }
        });
      };
    }
  }

  textForm.onsubmit = function (e) {
    e.preventDefault();
    const val = textInput.value.trim();
    if (!val) return;
    textInput.value = '';
    addMessage(val, 'user');

    // Check if user is asking a general question mid-flow
    if (val.includes('?') || /^(how|what|do you|are you|can you|why|when|where|is )/i.test(val)) {
      addMessage(answerFaq(val));
      return;
    }

    if (state.step === 0) {
      state.answers.city = val;
      state.step = 1;
      runFlow();
    } else if (state.step === 1) {
      state.answers.service = val;
      state.step = 2;
      runFlow();
    } else if (state.step === 2) {
      state.answers.treeSize = val;
      state.step = 3;
      runFlow();
    } else if (state.step === 3) {
      state.answers.hazard = val;
      state.step = 4;
      runFlow();
    } else if (state.step === 4) {
      state.answers.timeline = val;
      state.step = 5;
      runFlow();
    } else {
      addMessage(answerFaq(val));
    }
  };

  launcher.onclick = () => {
    win.classList.toggle('open');
    if (win.classList.contains('open') && msgBox.children.length === 0) {
      runFlow();
    }
  };
  document.getElementById('bmb-close-chat').onclick = () => win.classList.remove('open');

  setTimeout(() => {
    if (!win.classList.contains('open') && !sessionStorage.getItem('bmb_nudged')) {
      sessionStorage.setItem('bmb_nudged', '1');
      launcher.innerHTML = `🌲 Get Instant Tree Estimate <span class="bmb-badge">30 sec</span>`;
    }
  }, 12000);
})();
