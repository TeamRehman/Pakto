// ====================== RED PACKET LOGIC ======================
// only the administrator (you) can increment counts; define a simple password
const ADMIN_PASSWORD = 'nevertouchforfun'; // set your own secret here

let claimed = [12, 0, 0, 0];
const totals = [20, 100, 300, 700];
let unlocked = [true, false, false, false];

async function loadData() {
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    claimed = data.claimed;
    updateUnlocked();
    for (let i = 1; i <= 4; i++) {
      updateStage(i);
    }
    updateTotal();
  } catch (error) {
    console.error('Failed to load data:', error);
  }
}

function updateUnlocked() {
  unlocked = [
    true,
    claimed[0] >= 20,
    claimed[1] >= 100,
    claimed[2] >= 300
  ];
}

function updateStage(n) {
  const i = n - 1;
  const countEl = document.getElementById(`count${n}`);
  const barEl = document.getElementById(`bar${n}`);
  const card = document.getElementById(`card${n}`);

  countEl.textContent = `${claimed[i]} / ${totals[i]} claimed`;
  const percent = Math.min((claimed[i] / totals[i]) * 100, 100);
  barEl.style.width = percent + '%';

  // Completed
  if (claimed[i] >= totals[i]) {
    card.classList.add('completed');
    card.querySelector('button').textContent = 'Completed ✅';
    card.querySelector('button').disabled = true;
    card.querySelector('button').classList.add('completed-btn');
  }

  // Update unlocked status
  if (unlocked[i]) {
    card.classList.remove('locked');
    const codeBox = card.querySelector('.code-box');
    if (codeBox) codeBox.classList.remove('hidden');
    card.querySelector('button').disabled = false;
    card.querySelector('button').textContent = 'Claim (Simulate +1 user)';
  } else {
    card.classList.add('locked');
    const codeBox = card.querySelector('.code-box');
    if (codeBox) codeBox.classList.add('hidden');
    card.querySelector('button').disabled = true;
    card.querySelector('button').textContent = 'Locked';
  }

  // Active highlight
  if (unlocked[i] && !unlocked[i+1] && i < 3) {
    card.classList.add('active');
  } else {
    card.classList.remove('active');
  }
}

function updateTotal() {
  const totalClaimed = claimed.reduce((a, b) => a + b, 0);
  const totalUsers = totals.reduce((a, b) => a + b, 0);
  document.getElementById('total').textContent = `${totalClaimed} / ${totalUsers}`;
}

async function claim(n) {
  // verify admin access before making any changes
  const pass = prompt('Enter admin password to increment users');
  if (pass !== ADMIN_PASSWORD) {
    alert('Incorrect password – action cancelled');
    return;
  }

  const i = n - 1;
  if (!unlocked[i] || claimed[i] >= totals[i]) return;

  try {
    const response = await fetch(`/api/claim/${n}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: pass })
    });

    if (response.ok) {
      const data = await response.json();
      claimed = data.claimed;
      updateUnlocked();
      updateStage(n);
      updateTotal();
      // Update all stages in case unlocking happened
      for (let j = 1; j <= 4; j++) {
        updateStage(j);
      }
    } else {
      const error = await response.json();
      alert(error.error);
    }
  } catch (error) {
    console.error('Failed to claim:', error);
    alert('Failed to claim. Please try again.');
  }
}

// Copy function
function copyCode(id) {
  const text = document.getElementById(id).innerText;
  navigator.clipboard.writeText(text).then(() => {
    const btns = document.querySelectorAll('.code-box button');
    btns.forEach(b => {
      if (b.getAttribute('onclick').includes(id)) {
        const original = b.textContent;
        b.textContent = 'Copied!';
        setTimeout(() => b.textContent = original, 2000);
      }
    });
  });
}

// Initial load
loadData();

// Poll for updates every 5 seconds
setInterval(loadData, 5000);
