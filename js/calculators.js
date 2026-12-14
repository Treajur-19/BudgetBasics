/* Interactive tools: 50-30-20, savings goals, expense planner, quizzes. */

const Calculators = (() => {

  function formatNaira(n) {
    return '₦' + Number(n).toLocaleString('en-NG', { maximumFractionDigits: 0 });
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function countUp(el, value, formatter) {
    const fmt = formatter || formatNaira;
    if (prefersReducedMotion()) { el.textContent = fmt(value); return; }
    const start = performance.now();
    const duration = 650;
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(value * eased);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = fmt(value);
    }
    requestAnimationFrame(frame);
  }

  function showError(inputEl, errorEl, show) {
    const field = inputEl.closest('.field');
    if (field) field.classList.toggle('has-error', show);
    if (errorEl) errorEl.style.display = show ? 'block' : 'none';
  }

  /* ---------------- 50-30-20 Budget Module ---------------- */
  function initSplitCalculator() {
    const btn = document.getElementById('calc-split-btn');
    const incomeInput = document.getElementById('income-input');
    const errorEl = document.getElementById('income-error');
    const resultBox = document.getElementById('split-result');
    const bar = document.getElementById('split-bar');
    if (!btn) return;

    function calculate() {
      const raw = incomeInput.value.trim();
      const income = parseFloat(raw);
      const valid = raw !== '' && !isNaN(income) && income >= 0;
      showError(incomeInput, errorEl, !valid);
      if (!valid) { resultBox.style.display = 'none'; incomeInput.focus(); return; }

      const needs = income * 0.5;
      const wants = income * 0.3;
      const savings = income * 0.2;

      resultBox.style.display = 'block';
      resultBox.classList.remove('pop-in');
      void resultBox.offsetWidth;
      resultBox.classList.add('pop-in');

      bar.innerHTML =
        '<div class="split-needs" style="width:50%"><span>50%</span></div>' +
        '<div class="split-wants" style="width:30%"><span>30%</span></div>' +
        '<div class="split-savings" style="width:20%"><span>20%</span></div>';

      countUp(document.getElementById('needs-amount'), needs);
      countUp(document.getElementById('wants-amount'), wants);
      countUp(document.getElementById('savings-amount'), savings);
    }

    btn.addEventListener('click', calculate);
    incomeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') calculate(); });
    incomeInput.addEventListener('input', () => showError(incomeInput, errorEl, false));
  }

  /* ---------------- Savings Goals Module ---------------- */
  function initSavingsGoal() {
    const btn = document.getElementById('calc-goal-btn');
    if (!btn) return;
    const nameInput = document.getElementById('goal-name');
    const targetInput = document.getElementById('goal-target');
    const currentInput = document.getElementById('goal-current');
    const monthlyInput = document.getElementById('goal-monthly');

    const targetErr = document.getElementById('goal-target-error');
    const currentErr = document.getElementById('goal-current-error');
    const monthlyErr = document.getElementById('goal-monthly-error');

    const resultBox = document.getElementById('goal-result');

    [targetInput, currentInput, monthlyInput].forEach((input) => {
      input.addEventListener('input', () => showError(input, input.parentElement.querySelector('.field-error'), false));
    });

    btn.addEventListener('click', async () => {
      const target = parseFloat(targetInput.value);
      const current = parseFloat(currentInput.value);
      const monthly = parseFloat(monthlyInput.value);

      const targetValid = !isNaN(target) && target > 0;
      const currentValid = !isNaN(current) && current >= 0;
      const monthlyValid = !isNaN(monthly) && monthly > 0;

      showError(targetInput, targetErr, !targetValid);
      showError(currentInput, currentErr, !currentValid);
      showError(monthlyInput, monthlyErr, !monthlyValid);

      if (!targetValid || !currentValid || !monthlyValid) {
        resultBox.style.display = 'none';
        return;
      }

      const remaining = Math.max(target - current, 0);
      const months = remaining === 0 ? 0 : Math.ceil(remaining / monthly);
      const progressPct = target === 0 ? 0 : Math.min((current / target) * 100, 100);

      const title = nameInput.value.trim() || 'Your goal';
      document.getElementById('goal-result-title').textContent = title;

      const monthsEl = document.getElementById('goal-months');
      monthsEl.textContent = months === 0 ? 'Goal already reached!' : months + ' month' + (months === 1 ? '' : 's');

      resultBox.style.display = 'block';
      resultBox.classList.remove('pop-in');
      void resultBox.offsetWidth;
      resultBox.classList.add('pop-in');

      const fill = document.getElementById('goal-progress');
      if (prefersReducedMotion()) {
        fill.style.width = progressPct + '%';
      } else {
        fill.style.width = '0%';
        requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = progressPct + '%'; }));
      }

      countUp(document.getElementById('goal-remaining'), remaining);

      const data = await DataStore.loadContent();
      const tips = data.savingsTips || [];
      const tip = tips.length ? tips[Math.floor(Math.random() * tips.length)] : '';
      document.getElementById('goal-tip').textContent = tip;
    });
  }

  /* ---------------- Expense Planner Demonstration ---------------- */
  function initExpensePlanner() {
    const addBtn = document.getElementById('add-expense-btn');
    if (!addBtn) return;
    const dateInput = document.getElementById('exp-date');
    const categoryInput = document.getElementById('exp-category');
    const amountInput = document.getElementById('exp-amount');
    const descInput = document.getElementById('exp-desc');
    const budgetInput = document.getElementById('exp-budget');
    const errorEl = document.getElementById('exp-error');
    const rowsBody = document.getElementById('expense-rows');
    const totalEl = document.getElementById('expense-total');
    const remainingEl = document.getElementById('expense-remaining');
    const barEl = document.getElementById('expense-bar');

    const categoryOptions = Array.from(categoryInput.options).map((o) => o.value);

    let expenses = [];
    let nextId = 1;
    let editingId = null;

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function catClass(category) {
      return 'cat-' + String(category).toLowerCase().replace(/[^a-z]+/g, '');
    }

    function updateTotals() {
      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      totalEl.textContent = formatNaira(total);

      const budget = parseFloat(budgetInput.value);
      if (!isNaN(budget) && budget >= 0 && budget > 0) {
        const remaining = budget - total;
        remainingEl.textContent = formatNaira(remaining);
        remainingEl.style.color = remaining < 0 ? 'var(--danger-text)' : 'var(--ink)';
        if (barEl) barEl.style.width = Math.min((total / budget) * 100, 100) + '%';
      } else if (!isNaN(budget) && budget === 0 && total === 0) {
        remainingEl.textContent = formatNaira(0);
        remainingEl.style.color = 'var(--ink)';
        if (barEl) barEl.style.width = '0%';
      } else {
        remainingEl.textContent = 'Set a sample budget above';
        remainingEl.style.color = '';
        if (barEl) barEl.style.width = '0%';
      }
    }

    function render(flashId) {
      rowsBody.innerHTML = '';
      if (!expenses.length) {
        const tr = document.createElement('tr');
        tr.className = 'empty-row';
        tr.innerHTML = '<td colspan="5">No expenses yet. Add your first sample expense above.</td>';
        rowsBody.appendChild(tr);
      }
      expenses.forEach((exp) => {
        const tr = document.createElement('tr');
        if (flashId === exp.id) tr.classList.add('row-flash');
        if (editingId === exp.id) {
          tr.innerHTML =
            '<td><input type="date" class="edit-date" value="' + (exp.date || '') + '" aria-label="Expense date"></td>' +
            '<td><select class="edit-category" aria-label="Expense category">' +
              categoryOptions.map((c) => '<option' + (c === exp.category ? ' selected' : '') + '>' + escapeHtml(c) + '</option>').join('') +
            '</select></td>' +
            '<td><input type="text" class="edit-desc" value="' + escapeHtml(exp.description) + '" aria-label="Expense description"></td>' +
            '<td><input type="number" class="edit-amount" min="0" value="' + exp.amount + '" style="width:100px;" aria-label="Expense amount"></td>' +
            '<td><span class="row-actions">' +
              '<button type="button" class="edit-row" data-id="' + exp.id + '" data-action="save">Save</button>' +
              '<button type="button" class="remove-row" data-id="' + exp.id + '" data-action="cancel">Cancel</button>' +
            '</span></td>';
        } else {
          tr.innerHTML =
            '<td>' + (exp.date || '·') + '</td>' +
            '<td><span class="cat-badge ' + catClass(exp.category) + '">' + escapeHtml(exp.category) + '</span></td>' +
            '<td>' + escapeHtml(exp.description) + '</td>' +
            '<td><strong>' + formatNaira(exp.amount) + '</strong></td>' +
            '<td><span class="row-actions">' +
              '<button type="button" class="edit-row" data-id="' + exp.id + '" data-action="edit" aria-label="Edit expense">Edit</button>' +
              '<button type="button" class="remove-row" data-id="' + exp.id + '" data-action="remove" aria-label="Remove expense">✕</button>' +
            '</span></td>';
        }
        rowsBody.appendChild(tr);
      });
      updateTotals();
    }

    addBtn.addEventListener('click', () => {
      const amount = parseFloat(amountInput.value);
      const description = descInput.value.trim();
      const valid = !isNaN(amount) && amount > 0 && description !== '';
      errorEl.style.display = valid ? 'none' : 'block';
      if (!valid) return;

      const id = nextId++;
      expenses.push({
        id: id,
        date: dateInput.value,
        category: categoryInput.value,
        amount: amount,
        description: description
      });
      render(id);

      amountInput.value = '';
      descInput.value = '';
      descInput.focus();
    });

    [amountInput, descInput].forEach((input) => {
      input.addEventListener('input', () => { errorEl.style.display = 'none'; });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addBtn.click(); });
    });

    budgetInput.addEventListener('input', updateTotals);

    rowsBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;

      if (action === 'remove') {
        expenses = expenses.filter((exp) => exp.id !== id);
        render();
      } else if (action === 'edit') {
        editingId = id;
        render();
        const firstInput = rowsBody.querySelector('.edit-date');
        if (firstInput) firstInput.focus();
      } else if (action === 'cancel') {
        editingId = null;
        render();
      } else if (action === 'save') {
        const row = btn.closest('tr');
        const newAmount = parseFloat(row.querySelector('.edit-amount').value);
        const newDesc = row.querySelector('.edit-desc').value.trim();
        if (isNaN(newAmount) || newAmount <= 0 || newDesc === '') {
          return;
        }
        const exp = expenses.find((x) => x.id === id);
        exp.date = row.querySelector('.edit-date').value;
        exp.category = row.querySelector('.edit-category').value;
        exp.amount = newAmount;
        exp.description = newDesc;
        editingId = null;
        render();
      }
    });

    render();
  }

  /* ---------------- Needs vs Wants Module ---------------- */
  async function initClassifier() {
    const list = document.getElementById('classify-list');
    const scoreEl = document.getElementById('classify-score');
    if (!list) return;
    const progressEl = document.getElementById('classify-progress');
    const data = await DataStore.loadContent();
    const items = data.needsVsWants || [];
    const total = items.length || 10;
    let answered = 0;
    let correct = 0;

    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'classify-item';
      row.innerHTML =
        '<span class="classify-icon" aria-hidden="true"><svg class="ic"><use href="#i-scale"/></svg></span>' +
        '<div class="classify-main"><strong>' + item.item + '</strong>' +
        '<p class="classify-feedback" id="fb-' + item.id + '"></p></div>' +
        '<div class="classify-buttons">' +
          '<button type="button" data-choice="need" data-id="' + item.id + '">Need</button>' +
          '<button type="button" data-choice="want" data-id="' + item.id + '">Want</button>' +
        '</div>';
      list.appendChild(row);
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-choice]');
      if (!btn || btn.disabled) return;
      const id = btn.dataset.id;
      const choice = btn.dataset.choice;
      const item = items.find((i) => i.id === id);
      const fb = document.getElementById('fb-' + id);

      if (!item || fb.dataset.answered === 'true') return;
      fb.dataset.answered = 'true';
      answered++;

      const isCorrect = choice === item.answer;
      if (isCorrect) correct++;

      fb.textContent = (isCorrect ? '✓ Correct. ' : '✗ Actually a ' + item.answer + '. ') + item.explanation;
      fb.className = 'classify-feedback ' + (isCorrect ? 'correct' : 'incorrect');

      const buttons = btn.closest('.classify-buttons').querySelectorAll('button');
      buttons.forEach((b) => {
        b.disabled = true;
        if (b === btn) b.classList.add(isCorrect ? 'picked-correct' : 'picked-wrong');
      });

      scoreEl.textContent = 'Score: ' + correct + ' / ' + answered + ' answered';
      if (progressEl) progressEl.style.width = Math.round((answered / total) * 100) + '%';
    });
  }

  /* ---------------- Budgeting Basics knowledge check ---------------- */
  function initKnowledgeCheck() {
    const question = 'If your monthly income is ₦40,000 and you follow the 50-30-20 rule, how much should go to savings?';
    const options = [
      { text: '₦4,000', correct: false },
      { text: '₦8,000', correct: true },
      { text: '₦20,000', correct: false }
    ];
    const qEl = document.getElementById('kc-question');
    if (!qEl) return;
    qEl.textContent = question;
    const optionsBox = document.getElementById('kc-options');
    const feedback = document.getElementById('kc-feedback');

    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = opt.text;
      btn.className = 'btn btn-secondary kc-opt';
      btn.addEventListener('click', () => {
        optionsBox.querySelectorAll('button').forEach((b) => b.classList.remove('kc-picked'));
        btn.classList.add('kc-picked');
        feedback.textContent = opt.correct
          ? '✓ Correct. 20% of ₦40,000 is ₦8,000.'
          : '✗ Not quite. 20% of ₦40,000 is ₦8,000.';
        feedback.className = 'classify-feedback ' + (opt.correct ? 'correct' : 'incorrect');
      });
      optionsBox.appendChild(btn);
    });
  }

  function init() {
    initSplitCalculator();
    initSavingsGoal();
    initExpensePlanner();
    initClassifier();
    initKnowledgeCheck();
  }

  return { init, formatNaira };
})();
