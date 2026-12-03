"use strict";

const categories = {
    expense: ["Ăn uống", "Di chuyển", "Nhà ở", "Mua sắm", "Học tập", "Giải trí", "Sức khỏe", "Chi tiêu khác"],
    income: ["Lương", "Học bổng", "Trợ cấp", "Thu nhập khác"],
};
const typeLabels = { expense: "Chi tiêu", income: "Thu nhập" };
const storageKey = "personal-finance-v1";
const formatCurrency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const formatDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short" });

const transactionForm = document.querySelector("#transaction-form");
const { name: nameField, type: typeField, category: categoryField, date: dateField } = transactionForm.elements;
const budgetForm = document.querySelector("#budget-form");
const rows = document.querySelector("#transaction-rows");
const transactionFeedback = document.querySelector("#transaction-feedback");
const tableFeedback = document.querySelector("#table-feedback");
const cancelEdit = document.querySelector("#cancel-edit");
const entryTitle = document.querySelector("#entry-title");
const submitTransaction = transactionForm.querySelector('button[type="submit"]');
const navigationLinks = document.querySelectorAll(".navigation a");

let state = { budget: null, transactions: [] };
let canPersist = true;
let editingId = null;

function showStorageWarning() {
    canPersist = false;
    const warning = document.querySelector("#storage-notice");
    warning.textContent = "Không thể lưu dữ liệu trên trình duyệt. Các thay đổi hiện tại chỉ có trong phiên này.";
    warning.hidden = false;
    document.querySelector("#storage-description").textContent = "Dữ liệu hiện tại chỉ có trong phiên này.";
}

function readStorage() {
    if (!canPersist) return;

    try {
        const saved = localStorage.getItem(storageKey);
        const data = saved === null ? { budget: null, transactions: [] } : JSON.parse(saved);
        if (!Array.isArray(data?.transactions)) throw new Error("Invalid transaction data");
        state = data;
    } catch {
        showStorageWarning();
    }
}

function saveState(nextState) {
    state = nextState;
    if (canPersist) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
            showStorageWarning();
        }
    }
    render();
}

function amountIsValid(amount) {
    return Number.isSafeInteger(amount) && amount > 0;
}

function setCategories(selected = "") {
    categoryField.replaceChildren(new Option("Chọn danh mục", ""));
    for (const category of categories[typeField.value]) {
        categoryField.add(new Option(category, category));
    }
    categoryField.value = selected;
}

function resetTransactionForm() {
    editingId = null;
    transactionForm.reset();
    nameField.setCustomValidity("");
    setCategories();

    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    dateField.value = localDate.toISOString().slice(0, 10);

    entryTitle.textContent = "Thêm giao dịch";
    submitTransaction.textContent = "Lưu giao dịch";
    cancelEdit.hidden = true;
    transactionFeedback.textContent = "";
}

function addCell(row, value, className = "") {
    const cell = row.insertCell();
    cell.textContent = value;
    if (className) cell.className = className;
    return cell;
}

function addAction(cell, action, label, transaction) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "table-action";
    button.dataset.action = action;
    button.dataset.id = transaction.id;
    button.textContent = label;
    button.setAttribute("aria-label", `${label} giao dịch ${transaction.name}`);
    cell.append(button);
}

function render() {
    const budgetValue = document.querySelector("#budget-value");
    budgetValue.textContent = state.budget === null
        ? "Chưa đặt ngân sách."
        : formatCurrency.format(state.budget);

    rows.replaceChildren();
    const transactions = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
    for (const transaction of transactions) {
        const row = rows.insertRow();
        addCell(row, transaction.name);

        const type = document.createElement("span");
        type.className = `transaction-type ${transaction.type}`;
        type.textContent = typeLabels[transaction.type];
        row.insertCell().append(type);

        addCell(row, transaction.category);
        addCell(row, formatDate.format(new Date(`${transaction.date}T00:00:00`)));
        addCell(row, formatCurrency.format(transaction.amount), "amount-cell");

        const actions = addCell(row, "", "actions-cell");
        addAction(actions, "edit", "Sửa", transaction);
        addAction(actions, "delete", "Xóa", transaction);
    }
    document.querySelector("#table-empty").hidden = transactions.length > 0;
}

function editTransaction(transaction) {
    editingId = transaction.id;
    nameField.setCustomValidity("");
    nameField.value = transaction.name;
    typeField.value = transaction.type;
    setCategories(transaction.category);
    transactionForm.elements.amount.value = transaction.amount;
    dateField.value = transaction.date;

    entryTitle.textContent = "Sửa giao dịch";
    submitTransaction.textContent = "Lưu thay đổi";
    cancelEdit.hidden = false;
    transactionFeedback.textContent = "";
    document.querySelector("#nhap-giao-dich").scrollIntoView({ block: "start" });
    nameField.focus({ preventScroll: true });
}

transactionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(transactionForm);
    const name = formData.get("name").trim();
    const amount = Number(formData.get("amount"));
    const type = formData.get("type");
    const category = formData.get("category");

    if (!name) {
        nameField.setCustomValidity("Nhập tên giao dịch.");
        nameField.reportValidity();
        return;
    }
    if (!amountIsValid(amount)) {
        transactionFeedback.textContent = "Nhập số tiền nguyên dương hợp lệ.";
        return;
    }
    if (!categories[type]?.includes(category)) {
        transactionFeedback.textContent = "Chọn danh mục phù hợp với loại giao dịch.";
        return;
    }

    readStorage();
    if (editingId && !state.transactions.some(({ id }) => id === editingId)) {
        resetTransactionForm();
        render();
        transactionFeedback.textContent = "Giao dịch này đã bị xóa.";
        return;
    }

    const transaction = {
        id: editingId ?? crypto.getRandomValues(new Uint32Array(4)).join("-"),
        name,
        type,
        category,
        amount,
        date: formData.get("date"),
    };
    const transactions = editingId
        ? state.transactions.map((item) => item.id === editingId ? transaction : item)
        : [transaction, ...state.transactions];
    const message = editingId ? "Đã cập nhật giao dịch." : "Đã thêm giao dịch.";
    saveState({ ...state, transactions });
    resetTransactionForm();
    transactionFeedback.textContent = message;
});

budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const budget = budgetForm.elements.budget.valueAsNumber;
    const feedback = document.querySelector("#budget-feedback");
    if (!amountIsValid(budget)) {
        feedback.textContent = "Nhập ngân sách là số nguyên dương hợp lệ.";
        return;
    }
    readStorage();
    saveState({ ...state, budget });
    budgetForm.reset();
    feedback.textContent = "Đã cập nhật ngân sách.";
});

rows.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    readStorage();
    const transaction = state.transactions.find(({ id }) => id === button.dataset.id);
    if (!transaction) {
        render();
        tableFeedback.textContent = "Giao dịch này đã bị xóa.";
        return;
    }
    if (button.dataset.action === "edit") {
        editTransaction(transaction);
        return;
    }
    if (!window.confirm(`Xóa giao dịch “${transaction.name}”?`)) return;

    readStorage();
    const transactions = state.transactions.filter(({ id }) => id !== transaction.id);
    if (editingId === transaction.id) resetTransactionForm();
    saveState({ ...state, transactions });
    tableFeedback.textContent = "Đã xóa giao dịch.";
    document.querySelector(".table-scroll").focus({ preventScroll: true });
});

document.querySelector("#new-transaction-link").addEventListener("click", () => {
    if (editingId) resetTransactionForm();
    nameField.focus({ preventScroll: true });
});

cancelEdit.addEventListener("click", () => {
    resetTransactionForm();
    nameField.focus({ preventScroll: true });
});

typeField.addEventListener("change", () => setCategories());
nameField.addEventListener("input", () => nameField.setCustomValidity(""));

// Bài tập 2 sẽ kết nối nút này với API Node-RED trên /api/.
document.querySelector("#analyze-button").addEventListener("click", () => {
    document.querySelector("#analysis-feedback").textContent = "Dịch vụ phân tích sẽ được kết nối trong bài tập 2.";
});

function updateNavigation() {
    const section = location.hash || "#tong-quan";
    for (const link of navigationLinks) {
        if (link.hash === section) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
}

window.addEventListener("hashchange", updateNavigation);
window.addEventListener("storage", (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    readStorage();
    render();
});

readStorage();
resetTransactionForm();
updateNavigation();
render();
