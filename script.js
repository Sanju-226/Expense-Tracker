const monthPicker = document.getElementById('calendar-month');
const baseIncomeInput = document.getElementById('base-income');
const balanceEl = document.getElementById('balance');
const totalIncomeEl = document.getElementById('total-income');
const totalSpentEl = document.getElementById('total-spent');
const listEl = document.getElementById('transaction-list');
const formEl = document.getElementById('expense-form');
const progressBar = document.getElementById('progress-bar-fill');
const statusText = document.getElementById('budget-status');

let allTransactions = JSON.parse(localStorage.getItem('ledger_data')) || [];
let savedBaseIncome = localStorage.getItem('base_income') || 0;

const today = new Date();
const currentYM = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
monthPicker.value = currentYM;
baseIncomeInput.value = savedBaseIncome;

const formatRupee = (amt) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
}).format(amt);

function removeEntry(id) {
    allTransactions = allTransactions.filter(t => t.id !== id);
    syncData();
}

function refreshUI() {
    const selectedMonth = monthPicker.value;
    listEl.innerHTML = '';
    const monthlyData = allTransactions.filter(t => t.month === selectedMonth);
    monthlyData.forEach(t => {
        const isExpense = t.amount < 0;
        const li = document.createElement('li');
        li.className = isExpense ? 'minus' : 'plus';
        li.innerHTML = `
            <span>${t.text}</span>
            <div>
                <span style="margin-right:10px">${isExpense ? '' : '+'}${formatRupee(t.amount)}</span>
                <button class="del-btn" onclick="removeEntry(${t.id})">Delete</button>
            </div>
        `;
        listEl.appendChild(li);
    });
    const extraIncome = monthlyData.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
    const spent = monthlyData.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0);
    const totalMonthlyBudget = parseFloat(savedBaseIncome) + extraIncome;
    const currentBalance = totalMonthlyBudget + spent;

    balanceEl.innerText = formatRupee(currentBalance);
    totalIncomeEl.innerText = formatRupee(totalMonthlyBudget);
    totalSpentEl.innerText = formatRupee(Math.abs(spent));

    if(totalMonthlyBudget > 0) {
        const usagePercent = Math.min((Math.abs(spent) / totalMonthlyBudget) * 100, 100);
        progressBar.style.width = `${usagePercent}%`;
        progressBar.style.background = usagePercent > 85 ? '#ef4444' : '#22c55e';
        statusText.innerText = `${usagePercent.toFixed(1)}% of this month's budget used`;
    } else {
        progressBar.style.width = '0%';
        statusText.innerText = 'Set monthly income to track budget';
    }
}

function syncData() {
    localStorage.setItem('ledger_data', JSON.stringify(allTransactions));
    localStorage.setItem('base_income', savedBaseIncome);
    refreshUI();
}

formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = document.getElementById('desc').value;
    const amt = document.getElementById('amt').value;

    const newTxn = {
        id: Date.now(),
        text: desc,
        amount: parseFloat(amt),
        month: monthPicker.value 
    };

    allTransactions.push(newTxn);
    syncData();

    document.getElementById('desc').value = '';
    document.getElementById('amt').value = '';
});

baseIncomeInput.addEventListener('input', (e) => {
    savedBaseIncome = e.target.value;
    syncData();
});
monthPicker.addEventListener('change', refreshUI);
refreshUI();