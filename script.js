let subscriptions = [
    {
        id: 1,
        name: 'Netflix',
        category: 'Streaming',
        cost: 199,
        cycle: 'Monthly',
        renewalDate: getFutureDate(2),
        status: 'active',
        history: [
            { date: getPastDate(30), desc: '₹199 deducted' },
            { date: getPastDate(60), desc: '₹199 deducted' },
            { date: getPastDate(90), desc: '₹199 deducted' }
        ]
    },
    {
        id: 2,
        name: 'Amazon Prime',
        category: 'Streaming',
        cost: 1499,
        cycle: 'Yearly',
        renewalDate: getFutureDate(45),
        status: 'active',
        history: [
            { date: getPastDate(320), desc: '₹1499 deducted' }
        ]
    },
    {
        id: 3,
        name: 'Spotify',
        category: 'Streaming',
        cost: 119,
        cycle: 'Monthly',
        renewalDate: getFutureDate(12),
        status: 'active',
        history: [
            { date: getPastDate(18), desc: '₹119 deducted' },
            { date: getPastDate(48), desc: '₹119 deducted' }
        ]
    },
    {
        id: 4,
        name: 'Duolingo',
        category: 'Learning',
        cost: 599,
        cycle: 'Monthly',
        renewalDate: getFutureDate(5),
        status: 'unused',
        history: [
            { date: getPastDate(25), desc: '₹599 deducted' }
        ]
    }
];

let activeFilter = 'All';

function getFutureDate(daysToAdd) {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date.toISOString().split('T')[0];
}

function getPastDate(daysToSubtract) {
    const date = new Date();
    date.setDate(date.getDate() - daysToSubtract);
    return date.toISOString().split('T')[0];
}

function formatDate(dateString) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function calculateDaysUntil(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(dateString);
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

const landingPage = document.getElementById('landing-page');
const dashboardPage = document.getElementById('dashboard-page');
const openDashboardBtn = document.getElementById('open-dashboard-btn');
const navDashboard = document.getElementById('nav-dashboard');
const statMonthlyCost = document.getElementById('stat-monthly-cost');
const statActiveSubs = document.getElementById('stat-active-subs');
const statAlerts = document.getElementById('stat-alerts');
const statTotalSpent = document.getElementById('stat-total-spent');
const subsGrid = document.getElementById('subs-grid');
const remindersSection = document.getElementById('reminders-section');
const addSubForm = document.getElementById('add-sub-form');
const filterBtns = document.querySelectorAll('.filter-btn');
const chartContainer = document.getElementById('spending-chart');
const historyModal = document.getElementById('history-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalTitle = document.getElementById('modal-title');
const historyList = document.getElementById('history-list');

openDashboardBtn.addEventListener('click', showDashboard);
navDashboard.addEventListener('click', (e) => {
    e.preventDefault();
    showDashboard();
});

addSubForm.addEventListener('submit', handleAddFormSubmit);

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        activeFilter = e.target.dataset.category;
        renderDashboard();
    });
});

closeModalBtn.addEventListener('click', () => {
    historyModal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
    if (e.target === historyModal) {
        historyModal.classList.add('hidden');
    }
});

function showDashboard() {
    landingPage.classList.add('hidden');
    dashboardPage.classList.remove('hidden');
    navDashboard.classList.remove('hidden');
    document.getElementById('sub-date').value = new Date().toISOString().split('T')[0];
    renderDashboard();
}

function renderDashboard() {
    renderSubscriptions();
    updateStats();
    renderReminders();
    renderChart();
}

function renderSubscriptions() {
    subsGrid.innerHTML = '';

    const filteredSubs = activeFilter === 'All'
        ? subscriptions
        : subscriptions.filter(sub => sub.category === activeFilter);

    if (filteredSubs.length === 0) {
        subsGrid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">No subscriptions found in this category.</p>`;
        return;
    }

    filteredSubs.forEach(sub => {
        const card = document.createElement('div');
        card.className = 'sub-card';

        const daysUntilRenewal = calculateDaysUntil(sub.renewalDate);
        const warningStyle = daysUntilRenewal <= 7 && daysUntilRenewal >= 0 ? 'color: var(--orange); font-weight: 600;' : '';

        card.innerHTML = `
            <div class="sub-header">
                <div class="sub-title">
                    <h4>${sub.name}</h4>
                    <span class="sub-category">${sub.category}</span>
                </div>
                <div class="sub-cost">₹${sub.cost}</div>
            </div>
            <div class="sub-details">
                <div class="detail-row">
                    <span>Billing Cycle</span>
                    <span>${sub.cycle}</span>
                </div>
                <div class="detail-row">
                    <span>Renewal Date</span>
                    <span style="${warningStyle}">${formatDate(sub.renewalDate)}</span>
                </div>
                <div class="detail-row">
                    <span>Status</span>
                    <span class="status-badge ${sub.status === 'unused' ? 'unused' : 'active'}">${sub.status === 'unused' ? 'Unused' : 'Active'}</span>
                </div>
            </div>
            <button class="btn btn-outline btn-small w-100" onclick="showHistory(${sub.id})">View History</button>
        `;
        subsGrid.appendChild(card);
    });
}

function updateStats() {
    const monthlyCost = subscriptions.reduce((total, sub) => {
        if (sub.cycle === 'Monthly') return total + sub.cost;
        if (sub.cycle === 'Yearly') return total + (sub.cost / 12);
        return total;
    }, 0);

    statMonthlyCost.textContent = `₹${Math.round(monthlyCost)}`;
    statActiveSubs.textContent = subscriptions.length;

    let totalSpent = 0;
    subscriptions.forEach(sub => {
        sub.history.forEach(hist => {
            const amountMatch = hist.desc.match(/₹(\d+)/);
            if (amountMatch) {
                totalSpent += parseInt(amountMatch[1]);
            }
        });
    });

    if (totalSpent === 0) {
        totalSpent = subscriptions.reduce((total, sub) => total + sub.cost, 0);
    }

    statTotalSpent.textContent = `₹${totalSpent}`;

    const alerts = subscriptions.filter(sub => {
        const days = calculateDaysUntil(sub.renewalDate);
        return days >= 0 && days <= 7;
    }).length;

    statAlerts.textContent = alerts;
}

function renderReminders() {
    remindersSection.innerHTML = '';

    const upcoming = subscriptions.filter(sub => {
        const days = calculateDaysUntil(sub.renewalDate);
        return days >= 0 && days <= 7;
    });

    if (upcoming.length > 0) {
        upcoming.forEach(sub => {
            const days = calculateDaysUntil(sub.renewalDate);
            const timeText = days === 0 ? 'today' : (days === 1 ? 'tomorrow' : `in ${days} days`);

            const alert = document.createElement('div');
            alert.className = 'reminder-alert';
            alert.innerHTML = `
                <div class="alert-icon">⚠️</div>
                <div class="alert-text">
                    <strong>Reminder:</strong> Your <strong>${sub.name}</strong> subscription renews <strong>${timeText}</strong>. (₹${sub.cost})
                </div>
            `;
            remindersSection.appendChild(alert);
        });
    }
}

function handleAddFormSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('sub-name').value;
    const category = document.getElementById('sub-category').value;
    const cost = parseInt(document.getElementById('sub-cost').value);
    const cycle = document.getElementById('sub-cycle').value;
    const renewalDate = document.getElementById('sub-date').value;

    const newSub = {
        id: Date.now(),
        name,
        category,
        cost,
        cycle,
        renewalDate,
        status: 'active',
        history: [{
            date: new Date().toISOString().split('T')[0],
            desc: `₹${cost} initial charge logged`
        }]
    };

    subscriptions.push(newSub);
    renderDashboard();
    addSubForm.reset();
    document.getElementById('sub-date').value = new Date().toISOString().split('T')[0];
    showToast(`Successfully added ${name}!`);
}

function showHistory(id) {
    const sub = subscriptions.find(s => s.id === id);
    if (!sub) return;

    modalTitle.textContent = `${sub.name} History`;
    historyList.innerHTML = '';

    if (sub.history.length === 0) {
        historyList.innerHTML = '<p style="color: var(--text-muted)">No history available.</p>';
    } else {
        const sortedHistory = [...sub.history].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedHistory.forEach(item => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.innerHTML = `
                <div class="history-date">${formatDate(item.date)}</div>
                <div class="history-desc">${item.desc}</div>
            `;
            historyList.appendChild(li);
        });
    }

    historyModal.classList.remove('hidden');
}

function renderChart() {
    chartContainer.innerHTML = '';

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTotals = {};

    subscriptions.forEach(sub => {
        if (sub.history) {
            sub.history.forEach(hist => {
                const date = new Date(hist.date);
                const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
                const amountMatch = hist.desc.match(/₹(\d+)/);
                const amount = amountMatch ? parseInt(amountMatch[1]) : 0;

                monthlyTotals[key] = (monthlyTotals[key] || 0) + amount;
            });
        }
    });

    const last6MonthsKeys = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        last6MonthsKeys.push(`${monthNames[d.getMonth()]} ${d.getFullYear()}`);
    }

    const chartData = last6MonthsKeys.map(key => ({
        label: key.split(' ')[0],
        value: monthlyTotals[key] || 0
    }));

    const maxVal = Math.max(...chartData.map(d => d.value), 100);

    chartData.forEach(data => {
        const percentage = (data.value / maxVal) * 100;
        const barWrap = document.createElement('div');
        barWrap.className = 'chart-bar-wrap';

        barWrap.innerHTML = `
            <div class="chart-bar" style="height: ${percentage}%" title="₹${data.value}"></div>
            <div class="chart-label">${data.label}</div>
        `;

        chartContainer.appendChild(barWrap);
    });
}

function showToast(message) {
    let toast = document.getElementById('toast-msg');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-msg';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
