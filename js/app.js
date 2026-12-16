(() => {
    const sampleData = [
        { id: 1, desc: 'Salary', amount: 3000, type: 'income', category: 'Freelance', date: '2024-09-01' },
        { id: 2, desc: 'Groceries', amount: 150, type: 'expense', category: 'Food', date: '2024-09-03' },
        { id: 3, desc: 'Netflix', amount: 15, type: 'expense', category: 'Tech', date: '2024-09-05' },
        { id: 4, desc: 'Flight', amount: 420, type: 'expense', category: 'Travel', date: '2024-09-07' },
        { id: 5, desc: 'Electric Bill', amount: 80, type: 'expense', category: 'Bills', date: '2024-09-08' }
    ];

    const STORAGE_KEY = 'ledgerdark_transactions';

    const elements = {
        totalBalance: document.getElementById('totalBalance'),
        totalIncome: document.getElementById('totalIncome'),
        totalExpense: document.getElementById('totalExpense'),
        form: document.getElementById('transactionForm'),
        descInput: document.getElementById('descInput'),
        amountInput: document.getElementById('amountInput'),
        typeInput: document.getElementById('typeInput'),
        categoryInput: document.getElementById('categoryInput'),
        dateInput: document.getElementById('dateInput'),
        list: document.getElementById('transactionList'),
        filterButtons: document.querySelectorAll('.filter__btn'),
        categoryBars: document.getElementById('categoryBars'),
        resetBtn: document.getElementById('resetBtn')
    };

    function loadTransactions() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) return JSON.parse(data);
        // first load - set sample
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
        return sampleData;
    }

    function saveTransactions(transactions) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    }

    let transactions = loadTransactions();
    let currentFilter = 'all';

    function formatAmount(val, type) {
        const sign = type === 'income' ? '+' : '-';
        return `${sign}$${Math.abs(val).toFixed(2)}`;
    }

    function renderSummary() {
        const income = transactions.filter(t => t.type === 'income')
                                   .reduce((s, t) => s + t.amount, 0);
        const expense = transactions.filter(t => t.type === 'expense')
                                    .reduce((s, t) => s + t.amount, 0);
        const balance = income - expense;

        elements.totalBalance.textContent = `$${balance.toFixed(2)}`;
        elements.totalIncome.textContent = `$${income.toFixed(2)}`;
        elements.totalExpense.textContent = `$${expense.toFixed(2)}`;

        elements.totalBalance.className = balance >= 0 ? 'amount positive' : 'amount negative';
    }

    function renderList() {
        elements.list.innerHTML = '';
        const filtered = transactions.filter(t => {
            if (currentFilter === 'all') return true;
            return t.type === currentFilter;
        });

        filtered.sort((a,b)=> new Date(b.date) - new Date(a.date));

        filtered.forEach(t => {
            const li = document.createElement('li');
            li.className = 'list-item';
            li.dataset.id = t.id;

            const infoDiv = document.createElement('div');
            infoDiv.className = 'item__info';

            const badge = document.createElement('span');
            badge.className = 'badge';
            badge.textContent = t.category;

            const desc = document.createElement('span');
            desc.textContent = t.desc;

            const date = document.createElement('span');
            date.textContent = new Date(t.date).toLocaleDateString();

            infoDiv.append(badge, desc, date);

            const amountSpan = document.createElement('span');
            amountSpan.className = `amount ${t.type === 'income' ? 'positive' : 'negative'}`;
            amountSpan.textContent = formatAmount(t.amount, t.type);

            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.setAttribute('aria-label', 'Delete transaction');
            delBtn.innerHTML = `<svg class="delete-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18a2 2 0 002 2h8a2 2 0 002-2V7H6v11zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`;

            delBtn.addEventListener('click', () => deleteTransaction(t.id));

            li.append(infoDiv, amountSpan, delBtn);
            elements.list.appendChild(li);
        });
    }

    function renderCategoryBars() {
        const categories = ['Food','Tech','Travel','Bills','Freelance'];
        const expenseTotal = transactions.filter(t=>t.type==='expense')
                                         .reduce((s,t)=>s+t.amount,0);
        const totals = {};
        categories.forEach(cat => totals[cat]=0);
        transactions.forEach(t=>{
            if(t.type==='expense') totals[t.category] = (totals[t.category]||0)+t.amount;
        });

        elements.categoryBars.innerHTML = '';
        categories.forEach(cat => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            const label = document.createElement('span');
            label.className = 'bar__label';
            label.textContent = cat;
            const track = document.createElement('div');
            track.className = 'bar__track';
            const fill = document.createElement('div');
            fill.className = 'bar__fill';
            const percent = expenseTotal ? (totals[cat]/expenseTotal)*100 : 0;
            fill.style.width = `${percent}%`;
            track.appendChild(fill);
            bar.append(label, track);
            elements.categoryBars.appendChild(bar);
        });
    }

    function addTransaction(e) {
        e.preventDefault();
        const desc = elements.descInput.value.trim();
        const amount = parseFloat(elements.amountInput.value);
        const type = elements.typeInput.value;
        const category = elements.categoryInput.value;
        const date = elements.dateInput.value;

        if (!desc || isNaN(amount) || !date) return;

        const newTx = {
            id: Date.now(),
            desc,
            amount,
            type,
            category,
            date
        };
        transactions.unshift(newTx);
        saveTransactions(transactions);
        renderAll();
        elements.form.reset();
    }

    function deleteTransaction(id) {
        if (!confirm('Delete this transaction?')) return;
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions(transactions);
        renderAll();
    }

    function setFilter(e) {
        elements.filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderList();
    }

    function resetData() {
        if (!confirm('Reset to sample data?')) return;
        transactions = [...sampleData];
        saveTransactions(transactions);
        renderAll();
    }

    function renderAll() {
        renderSummary();
        renderList();
        renderCategoryBars();
    }

    // Event listeners
    elements.form.addEventListener('submit', addTransaction);
    elements.filterButtons.forEach(btn => btn.addEventListener('click', setFilter));
    elements.resetBtn.addEventListener('click', resetData);

    // Initial render
    renderAll();
})();
</script>