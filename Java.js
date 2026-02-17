let balance = 0;
let transactions = [];
let showTransactions = false;

const balanceElement = document.getElementById('balance');
const amountInput = document.getElementById('amountInput');
const depositBtn = document.getElementById('depositBtn');
const withdrawBtn = document.getElementById('withdrawBtn');
const transactionsBtn = document.getElementById('transactionsBtn');
const logoutBtn = document.getElementById('logoutBtn');
const transactionsPanel = document.getElementById('transactionsPanel');
const transactionsList = document.getElementById('transactionsList');
const dropdownIcon = document.querySelector('.dropdown-icon');

function updateBalance() {
    balanceElement.textContent = `$${balance.toFixed(2)}`;
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function addTransaction(type, amount) {
    const transaction = {
        type: type,
        amount: amount,
        timestamp: new Date()
    };
    transactions.unshift(transaction);
    renderTransactions();
}

function renderTransactions() {
    if (transactions.length === 0) {
        transactionsList.innerHTML = '<p class="no-transactions">No transactions yet</p>';
    } else {
        transactionsList.innerHTML = transactions.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                ${transaction.type === 'deposit' ? 'Deposited' : 'Withdrew'} 
                $${transaction.amount.toFixed(2)} — ${formatTime(transaction.timestamp)}
            </div>
        `).join('');
    }
}

function toggleTransactions() {
    showTransactions = !showTransactions;
    
    if (showTransactions) {
        transactionsPanel.classList.add('open');
        transactionsPanel.classList.remove('closed');
        dropdownIcon.classList.add('open');
    } else {
        transactionsPanel.classList.remove('open');
        transactionsPanel.classList.add('closed');
        dropdownIcon.classList.remove('open');
    }
}

depositBtn.addEventListener('click', () => {
    const amount = parseFloat(amountInput.value);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    balance += amount;
    updateBalance();
    addTransaction('deposit', amount);
    amountInput.value = '';
});

withdrawBtn.addEventListener('click', () => {
    const amount = parseFloat(amountInput.value);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    if (amount > balance) {
        alert('Insufficient funds');
        return;
    }
    
    balance -= amount;
    updateBalance();
    addTransaction('withdraw', amount);
    amountInput.value = '';
});

transactionsBtn.addEventListener('click', toggleTransactions);

logoutBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to logout? This will reset your balance and transactions.')) {
        balance = 0;
        transactions = [];
        showTransactions = false;
        updateBalance();
        renderTransactions();
        transactionsPanel.classList.remove('open');
        transactionsPanel.classList.add('closed');
        dropdownIcon.classList.remove('open');
        amountInput.value = '';
    }
});

amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        depositBtn.click();
    }
});

updateBalance();
renderTransactions();
transactionsPanel.classList.add('closed');

// Slideshow
let slideIndex = 1;
showSlides(slideIndex);

function plusSlides(n) {
  showSlides(slideIndex += n);
}

function currentSlide(n) {
  showSlides(slideIndex = n);
}

function showSlides(n) {
  let i;
  const slides = document.getElementsByClassName("mySlides");
  const dots = document.getElementsByClassName("dot");
  if (n > slides.length) { slideIndex = 1 }
  if (n < 1) { slideIndex = slides.length }
  for (i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
  }
  for (i = 0; i < dots.length; i++) {
    dots[i].classList.remove("active");
  }
  slides[slideIndex - 1].style.display = "block";
  dots[slideIndex - 1].classList.add("active");
}

// add card popup

// Card modal + storage
const addCardBtn = document.getElementById('addCard');

function openCardModal() {
    const overlay = document.getElementById('cardOverlay');
    const modal = document.getElementById('cardModal');
    if (!overlay || !modal) return;
    overlay.style.display = 'block';
    modal.style.display = 'flex';
    // allow paint then animate
    requestAnimationFrame(() => {
        modal.style.transform = 'translate(-50%,-50%) translateY(0)';
    });
}

function closeCardModal() {
    const overlay = document.getElementById('cardOverlay');
    const modal = document.getElementById('cardModal');
    if (!overlay || !modal) return;
    modal.style.transform = 'translate(-50%,-50%) translateY(-20px)';
    overlay.style.display = 'none';
    // hide modal after animation
    setTimeout(() => { modal.style.display = 'none'; }, 220);
    // reset form
    const form = document.getElementById('cardForm');
    if (form) form.reset();
}

function getSavedCards() {
    try {
        const raw = localStorage.getItem('miniatm_cards');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveCards(list) {
    localStorage.setItem('miniatm_cards', JSON.stringify(list));
}

function renderCards() {
    const list = getSavedCards();
    const container = document.getElementById('cardsList');
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = '<div class="card-item empty">No saved cards</div>';
        return;
    }
    container.innerHTML = list.map((c, idx) => `
        <div class="card-item" data-idx="${idx}">
            <div class="card-left">
                <div class="card-line"><strong>${c.brand || 'Card'}</strong></div>
                <div class="card-line">**** **** **** ${String(c.number).slice(-4)}</div>
                <div class="card-line muted">${c.holder || ''} • Expires ${c.expiry || ''}</div>
            </div>
            <button class="card-remove" data-idx="${idx}" aria-label="Remove card">Remove</button>
        </div>
    `).join('\n');
}

function removeCard(index) {
    const cards = getSavedCards();
    if (index < 0 || index >= cards.length) return;
    if (!confirm('Remove this card? This action cannot be undone.')) return;
    cards.splice(index, 1);
    saveCards(cards);
    renderCards();
}

function handleCardFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const brand = form.brand.value.trim();
    const holder = form.holder.value.trim();
    const number = form.number.value.replace(/\s+/g, '');
    const expiry = form.expiry.value.trim();
    const cvv = form.cvv.value.trim();

    if (!number || number.length < 12) { alert('Enter a valid card number'); return; }
    if (!holder) { alert('Enter cardholder name'); return; }

    const cards = getSavedCards();
    cards.unshift({ brand, holder, number, expiry, cvv });
    saveCards(cards);
    renderCards();
    closeCardModal();
}

// attach listeners
if (addCardBtn) addCardBtn.addEventListener('click', openCardModal);

document.addEventListener('DOMContentLoaded', () => {
    renderCards();
    const overlay = document.getElementById('cardOverlay');
    const closeBtn = document.getElementById('cardClose');
    const form = document.getElementById('cardForm');
    if (overlay) overlay.addEventListener('click', closeCardModal);
    if (closeBtn) closeBtn.addEventListener('click', closeCardModal);
    if (form) form.addEventListener('submit', handleCardFormSubmit);
    // delegate remove button clicks
    const cardsContainer = document.getElementById('cardsList');
    if (cardsContainer) {
        cardsContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.card-remove');
            if (!btn) return;
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            removeCard(idx);
        });
    }
});
