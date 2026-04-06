
  const MESSAGES = {
    danger: [
      (name, days) => `Hey — it's you, ${days} ${days === 1 ? 'day' : 'days'} from now. You forgot the ${name}. Had to borrow money to cover it. Don't let that happen.`,
      (name, days) => `Future you here. The ${name} deadline was today. You waited too long again. It cost you more than money.`,
      (name, days) => `Writing this ${days} days later. The ${name} slipped your mind. Late fee hit. Budget ruined. Please, just pay it now.`,
      (name, days) => `This is urgent. The ${name} is almost due and past-you is not taking it seriously. I know this because I was you.`,
    ],
    warn: [
      (name, days) => `Hey, ${days} days later here. You delayed the ${name}. Paid extra. Not catastrophic — but annoying and avoidable.`,
      (name, days) => `It's me. You. From ${days} days ahead. You kept pushing the ${name} off. Eventually paid it but stressed the whole time. Not worth it.`,
      (name, days) => `Future you wanted to check in. The ${name} is coming. I remember thinking "I'll do it later." I didn't. Pay it now.`,
      (name, days) => `Just a heads-up from ${days} days out — the ${name} almost slipped. Got lucky. You might not next time.`,
    ],
    ok: [
      (name) => `Hey — future you here. You paid the ${name} on time. Felt genuinely good. Budget intact. Keep doing that.`,
      (name) => `It's you, from later. The ${name} was handled early. No stress, no late fee. That was the right call.`,
      (name) => `Just writing to say — you sorted the ${name} before it became a problem. Proud of you honestly.`,
      (name) => `Future you checking in. The ${name} is done. You didn't procrastinate this time. That's a win.`,
    ],
  };
 
  let bills = [
    { id: 1, name: "Credit card", amount: 4200, days: 5 },
    { id: 2, name: "School fees", amount: 1500, days: 3 },
    { id: 3, name: "Insurance", amount: 3800, days: 10 },
  ];
  let nextId = 4;
 
  function getTone(days) {
    if (days <= 3) return 'danger';
    if (days <= 7) return 'warn';
    return 'ok';
  }
 
  function getPill(days, tone) {
    const labels = {
      danger: `Due in ${days}d — urgent`,
      warn: `Due in ${days}d — soon`,
      ok: `Due in ${days}d — on track`,
    };
    return `<span class="pill pill-${tone}">${labels[tone]}</span>`;
  }
 
  function getMessage(name, days, tone) {
    const pool = MESSAGES[tone];
    return pool[Math.floor(Math.random() * pool.length)](name, days);
  }
 
  function getFromLine(tone, days) {
    if (tone === 'ok') return `From: you (${days} days from now)`;
    if (tone === 'warn') return alert( `From: you (${days} days from now) — a warning`);
    return alert( `From: you (${days} days from now) — urgent`);
  }
 
  function render() {
    const inbox = document.getElementById('inbox');
    const label = document.getElementById('inboxLabel');
 
    if (bills.length === 0) {
      label.textContent = '';
      inbox.innerHTML = `<div class="empty"><span>📭</span>No upcoming bills. Add one above to hear from your future self.</div>`;
      return;
    }
 
    const sorted = [...bills].sort((a, b) => a.days - b.days);
    label.textContent = `${sorted.length} upcoming bill${sorted.length !== 1 ? 's' : ''}`;
 
    inbox.innerHTML = sorted.map(b => {
      const tone = getTone(b.days);
      const msg = getMessage(b.name, b.days, tone);
      const pill = getPill(b.days, tone);
      const from = getFromLine(tone, b.days);
      const amt = '₹' + b.amount.toLocaleString('en-IN');
      return `
        <div class="msg-card ${tone}" id="card-${b.id}">
          <div class="from-line">${from}</div>
          <p class="msg-text">"${msg}"</p>
          <div class="card-footer">
            ${pill}
            <span class="amount">${amt}</span>
            <button class="btn-paid" onclick="markPaid(${b.id}, '${b.name}')">Mark paid ✓</button>
          </div>
        </div>`;
    }).join('');
  }
 
  function addBill() {
    const name = document.getElementById('billName').value.trim();
    const amt  = parseInt(document.getElementById('billAmt').value);
    const days = parseInt(document.getElementById('billDays').value);
 
    if (!name) return showToast('Enter a bill name');
    if (isNaN(amt) || amt < 1) return showToast('Enter a valid amount');
    if (isNaN(days) || days < 1) return showToast('Enter days until due');
 
    bills.push({ id: nextId++, name, amount: amt, days });
    document.getElementById('billName').value = '';
    document.getElementById('billAmt').value = '';
    document.getElementById('billDays').value = '';
    document.getElementById('billName').focus();
    render();
    showToast('Bill added — your future self has a message for you');
  }
 
  function markPaid(id, name) {
    bills = bills.filter(b => b.id !== id);
    render();
    showToast(`${name} marked as paid`);
  }
 
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }
 
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') addBill();
  });
 
  render();

  if (Notification.permission !== "granted") {
  Notification.requestPermission();
}

function sendNotification(text) {
  if (Notification.permission === "granted") {
    new Notification("📩 Future You", {
      body: text
    });
  }
}

let lastNotified = {};

function checkReminders() {
  bills.forEach(b => {
    if (b.days <= 3) {

      let now = Date.now();

      // avoid spam (30 min once)
      if (!lastNotified[b.id] || now - lastNotified[b.id] > 1800000) {

        sendNotification(`⚠️ ${b.name} due in ${b.days} day(s)!`);

        lastNotified[b.id] = now;
      }
    }
  });
}
