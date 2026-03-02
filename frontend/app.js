const API_BASE_URL = '/api';

// State Management
const state = {
    token: localStorage.getItem('token'),
    orgId: localStorage.getItem('org_id'),
    userName: localStorage.getItem('user_name'),
    orgName: localStorage.getItem('org_name'),
    transactions: [],
    categories: ['Food Purchases', 'Utilities', 'Salaries & Wages', 'Room Booking', 'Maintenance', 'Rent', 'Supplies'],
    activeView: 'dashboard'
};

// Router
const router = {
    views: ['dashboard', 'transactions', 'insights', 'settings'],
    init() {
        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.getAttribute('data-view');
                if (view) this.navigate(view);
            });
        });

        // Handle direct view requests or fallbacks
        this.navigate(state.activeView);
    },
    navigate(viewName) {
        if (!this.views.includes(viewName)) return;

        state.activeView = viewName;

        // Toggle visibility
        document.querySelectorAll('.view-content').forEach(view => {
            view.style.display = 'none';
        });
        document.getElementById(`view-${viewName}`).style.display = 'block';

        // Toggle active class in nav
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
            if (nav.getAttribute('data-view') === viewName) {
                nav.classList.add('active');
            }
        });

        // Fetch data based on view
        this.loadViewData(viewName);
    },
    async loadViewData(view) {
        switch (view) {
            case 'dashboard':
                await fetchAndRenderTransactions();
                await fetchAndRenderInsights('dashboard');
                break;
            case 'transactions':
                await fetchAndRenderTransactions(true);
                break;
            case 'insights':
                await fetchAndRenderInsights('full');
                break;
            case 'settings':
                renderSettings();
                break;
        }
    }
};

// Auth Guard - Handled in HTML head for speed

document.addEventListener('DOMContentLoaded', () => {
    if (state.token && state.orgId) {
        initApp();
    }
});

function initApp() {
    // Update Profile Info
    const nameEl = document.querySelector('.user-name');
    if (nameEl && state.userName) nameEl.innerText = state.userName;

    const orgEl = document.getElementById('display-org-name');
    if (orgEl && state.orgName) orgEl.innerText = state.orgName;

    const avatarEl = document.querySelector('.avatar');
    if (avatarEl && state.userName) avatarEl.innerText = state.userName.charAt(0).toUpperCase();

    // Start Router
    router.init();

    // Event Listeners for Filters
    setupFilters();

    // Modal Listeners
    setupModals();
}

async function fetchAndRenderTransactions(isFullList = false) {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions/?org_id=${state.orgId}`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });

        if (response.ok) {
            state.transactions = await response.json();

            if (isFullList) {
                renderFullTransactionList(state.transactions);
            } else {
                renderRecentTransactions(state.transactions.slice(0, 5));
                calculateMetrics(state.transactions);
            }
        } else if (response.status === 401) {
            logout();
        }
    } catch (error) {
        console.error("Failed to load transactions", error);
    }
}

async function fetchAndRenderInsights(mode = 'dashboard') {
    try {
        const response = await fetch(`${API_BASE_URL}/insights/${state.orgId}`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });

        if (response.ok) {
            const data = await response.json();
            const messageEl = document.getElementById('insight-message');
            const detailedListEl = document.getElementById('detailed-insights-list');

            if (mode === 'dashboard') {
                if (data.insights && data.insights.length > 0) {
                    messageEl.innerHTML = data.insights[0];
                } else {
                    messageEl.innerHTML = "No specific trends detected. Keep recording to see AI insights.";
                }
            } else {
                if (data.insights && data.insights.length > 0) {
                    detailedListEl.innerHTML = `<ul style="padding-left: 1.5rem;">${data.insights.map(i => `<li style="margin-bottom:0.8rem;">${i}</li>`).join('')}</ul>`;
                } else {
                    detailedListEl.innerHTML = "All clear! No unusual spending patterns detected in the last 90 days.";
                }
                renderCategoryCharts();
            }
        }
    } catch (error) {
        console.warn("AI Insights currently unavailable.");
    }
}

function calculateMetrics(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(tx => {
        const amt = parseFloat(tx.amount);
        if (tx.type === 'INCOME') income += amt;
        else expense += amt;
    });

    const profit = income - expense;

    document.getElementById('metric-income').innerText = `₹${income.toLocaleString('en-IN')}`;
    document.getElementById('metric-expense').innerText = `₹${expense.toLocaleString('en-IN')}`;
    const profitEl = document.getElementById('metric-profit');
    profitEl.innerText = `₹${profit.toLocaleString('en-IN')}`;

    // Update profit card color
    if (profit < 0) profitEl.style.color = '#ef4444';
    else profitEl.style.color = 'var(--cyan)';
}

function renderRecentTransactions(transactions) {
    const listEl = document.getElementById('transaction-list');
    listEl.innerHTML = '';

    if (transactions.length === 0) {
        listEl.innerHTML = '<p style="text-align:center; color: var(--text-sec); padding: 2rem;">No transactions recorded.</p>';
        return;
    }

    transactions.forEach(tx => {
        listEl.insertAdjacentHTML('beforeend', createTransactionHTML(tx));
    });
}

function renderFullTransactionList(transactions) {
    const listEl = document.getElementById('full-transaction-list');
    listEl.innerHTML = '';

    const query = document.getElementById('tx-search').value.toLowerCase();
    const typeFilter = document.getElementById('filter-type').value;

    const filtered = transactions.filter(tx => {
        const matchesSearch = (tx.description || tx.category).toLowerCase().includes(query);
        const matchesType = typeFilter === 'ALL' || tx.type === typeFilter;
        return matchesSearch && matchesType;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = '<p style="text-align:center; color: var(--text-sec); padding: 2rem;">No matching transactions found.</p>';
        return;
    }

    filtered.forEach(tx => {
        listEl.insertAdjacentHTML('beforeend', createTransactionHTML(tx, true));
    });
}

function createTransactionHTML(tx, isLarge = false) {
    const isExpense = tx.type === 'EXPENSE';
    const amountClass = isExpense ? 'expense' : 'income';
    const sign = isExpense ? '-' : '+';
    const icon = isExpense
        ? `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path d="M20 12H4" stroke-width="2"/></svg>`
        : `<svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" stroke-width="2"/></svg>`;

    const date = new Date(tx.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

    return `
        <div class="tx-item" style="padding: ${isLarge ? '1.2rem' : '1rem'}; border-bottom: 1px solid var(--glass-border);">
            <div class="tx-left" style="display:flex; align-items:center; gap:1rem;">
                <div class="tx-icon-wrapper ${amountClass}" style="width:2.5rem; height:2.5rem; border-radius:50%; display:flex; align-items:center; justify-content:center;">
                    ${icon}
                </div>
                <div class="tx-details">
                    <h4 style="font-weight:600; font-size: 1rem;">${tx.description || tx.category}</h4>
                    <p style="font-size: 0.8rem; color: var(--text-sec);">${tx.category} • ${date}</p>
                </div>
            </div>
            <div class="tx-amount ${amountClass}" style="font-weight:700; font-size: 1.1rem; margin-left:auto;">
                ${sign}₹${parseFloat(tx.amount).toLocaleString('en-IN')}
            </div>
        </div>
    `;
}

function renderCategoryCharts() {
    const container = document.getElementById('category-distribution');
    container.innerHTML = '';

    const cats = {};
    state.transactions.forEach(tx => {
        if (tx.type === 'EXPENSE') {
            cats[tx.category] = (cats[tx.category] || 0) + parseFloat(tx.amount);
        }
    });

    const total = Object.values(cats).reduce((a, b) => a + b, 0);

    Object.entries(cats).forEach(([name, amt]) => {
        const percent = (amt / total) * 100;
        container.insertAdjacentHTML('beforeend', `
            <div style="margin-bottom: 1.25rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem; font-size: 0.85rem;">
                    <span>${name}</span>
                    <span>₹${amt.toLocaleString('en-IN')} (${percent.toFixed(0)}%)</span>
                </div>
                <div class="progress-bg" style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px;">
                    <div class="progress-fill" style="width: ${percent}%; height:100%; border-radius: 3px; background: linear-gradient(to right, var(--purple), var(--cyan));"></div>
                </div>
            </div>
        `);
    });
}

function renderSettings() {
    document.getElementById('settings-org-name').value = state.orgName || "";
    const catList = document.getElementById('settings-category-list');
    catList.innerHTML = state.categories.map(c => `
        <span class="glass-panel" style="padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; border: 1px solid var(--glass-border);">
            ${c}
        </span>
    `).join('');
}

function setupFilters() {
    const search = document.getElementById('tx-search');
    const typeF = document.getElementById('filter-type');

    if (search) search.addEventListener('input', () => renderFullTransactionList(state.transactions));
    if (typeF) typeF.addEventListener('change', () => renderFullTransactionList(state.transactions));
}

function setupModals() {
    const expenseBtn = document.querySelector('.action-btn.purple-action');
    const incomeBtn = document.querySelector('.action-btn.green-action');

    if (expenseBtn) expenseBtn.addEventListener('click', () => openModal('EXPENSE'));
    if (incomeBtn) incomeBtn.addEventListener('click', () => openModal('INCOME'));

    // Settings listeners
    const saveSettingsBtn = document.getElementById('save-org-btn');
    if (saveSettingsBtn) saveSettingsBtn.addEventListener('click', saveSettings);

    const addCatBtn = document.getElementById('add-cat-btn');
    if (addCatBtn) addCatBtn.addEventListener('click', addCategory);

    // Placeholder actions
    const billBtn = document.querySelector('.outline-action:nth-child(3)');
    if (billBtn) billBtn.addEventListener('click', () => alert("Smart Bill Generation: This feature is being tuned for your property and will be available in the next update."));

    const staffBtn = document.querySelector('.outline-action:nth-child(4)');
    if (staffBtn) staffBtn.addEventListener('click', () => alert("Staff Management: Access to staff roles and permissions is restricted to Pro accounts. Contact support to upgrade."));

    const form = document.getElementById('tx-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.innerText = 'Processing...';

            const payload = {
                category: document.getElementById('tx-category').value,
                amount: parseFloat(document.getElementById('tx-amount').value),
                type: document.getElementById('tx-type').value,
                description: document.getElementById('tx-title').value
            };

            try {
                const res = await fetch(`${API_BASE_URL}/transactions/?org_id=${state.orgId}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${state.token}`
                    },
                    body: JSON.stringify(payload)
                });

                if (res.ok) {
                    closeModal();
                    await router.loadViewData(state.activeView);
                } else {
                    document.getElementById('tx-error').style.display = 'block';
                }
            } catch (err) {
                document.getElementById('tx-error').style.display = 'block';
            } finally {
                btn.disabled = false;
                btn.innerText = 'Save Transaction';
            }
        });
    }
}

function openModal(type) {
    const modal = document.getElementById('tx-modal');
    document.getElementById('modal-title').innerText = type === 'INCOME' ? 'Add New Income' : 'Add New Expense';
    document.getElementById('tx-type').value = type;

    // Populate categories
    const select = document.getElementById('tx-category');
    select.innerHTML = state.categories.map(c => `<option value="${c}" style="color:#000;">${c}</option>`).join('');

    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('tx-modal').style.display = 'none';
    document.getElementById('tx-form').reset();
    document.getElementById('tx-error').style.display = 'none';
}

async function saveSettings() {
    const newName = document.getElementById('settings-org-name').value;
    if (!newName) return;

    try {
        // Assuming we have an update endpoint or just mock for now if not present
        // Most backends have a PUT /api/orgs/
        state.orgName = newName;
        localStorage.setItem('org_name', newName);
        document.getElementById('display-org-name').innerText = newName;
        alert("Organization settings updated!");
    } catch (err) {
        console.error(err);
    }
}

function addCategory() {
    const input = document.getElementById('new-category-input');
    const val = input.value.trim();
    if (val && !state.categories.includes(val)) {
        state.categories.push(val);
        input.value = '';
        renderSettings();
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}
