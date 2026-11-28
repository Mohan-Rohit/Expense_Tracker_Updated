// Get Current User
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (currentUser == null) {
    window.location.href = "login.html";
}

// Welcome Message
document.getElementById("welcome").innerHTML =
    currentUser.username;

// Variables
let totalIncome = 0;
let totalExpense = 0;
let balance = 0;
let transactions = JSON.parse(localStorage.getItem(currentUser.username + "_transactions")) || [];
let editIndex = -1;
let isSubmitting = false;

// Event Listeners
document.getElementById("addBtn").addEventListener("click", addTransaction);

document.getElementById("logoutBtn").addEventListener("click", function () 
{

    localStorage.removeItem("currentUser");

    window.location.href = "login.html";

});

document.getElementById("filter").addEventListener("change", displayTransactions);

document.getElementById("dateFilter").addEventListener("change", displayTransactions);

document.getElementById("searchInput").addEventListener("input", displayTransactions);

document.getElementById("categoryFilter").addEventListener("change", displayTransactions);

document.getElementById("sortBy").addEventListener("change", displayTransactions);

document.getElementById("reportMonth").addEventListener("change", updateMonthlyReport);

// Add / Update Transaction

function addTransaction() {

    const addBtn = document.getElementById("addBtn");

    // Prevent clicking while processing
    if (addBtn.disabled) {
        return;
    }

    // 1. Get form values
    let description = document.getElementById("description").value.trim();
    let amount = Number(document.getElementById("amount").value);
    let type = document.getElementById("type").value;
    let category = document.getElementById("category").value;
    let paymentMethod = document.getElementById("paymentMethod").value;
    let date = document.getElementById("date").value;

    // 2. Validate description
    if (description === "") {
        alert("Please enter a description.");
        return;
    }

    // 3. Validate amount
    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount greater than zero.");
        return;
    }

    // 4. Validate date
    if (date === "") {
        alert("Please select a date.");
        return;
    }

    // 5. Prevent future dates
    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDate > today) {
        alert("Future dates are not allowed.");
        return;
    }

    // 6. Validate transaction type
    if (!["income", "expense"].includes(type.toLowerCase())) {
        alert("Please select a valid transaction type.");
        return;
    }

    // 7. Disable button during processing
    addBtn.disabled = true;

    try {

        // 8. Create transaction object
        let transaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            type: type,
            category: category,
            paymentMethod: paymentMethod,
            date: date
        };

        // 9. Add or update transaction
        if (editIndex === -1) {

            transactions.push(transaction);

        } else {

            transaction.id = transactions[editIndex].id;
            transactions[editIndex] = transaction;

            editIndex = -1;
        }

        // 10. Save to Local Storage
        localStorage.setItem(
            currentUser.username + "_transactions",
            JSON.stringify(transactions)
        );

        // 11. Update dashboard
        displayTransactions();
        updateMonthlyReport();
        updateSummary();
        updateCharts();

        // 12. Clear form
        document.getElementById("description").value = "";
        document.getElementById("amount").value = "";
        document.getElementById("type").value = "Income";
        document.getElementById("category").value = "Food";
        document.getElementById("paymentMethod").value = "UPI";
        document.getElementById("date").value = "";

        // 13. Reset button text
        addBtn.textContent = "Add Transaction";

        alert("Transaction saved successfully!");

    } catch (error) {

        console.error("Transaction error:", error);
        alert("Unable to save transaction. Please try again.");

    } finally {

        // Always enable button again
        addBtn.disabled = false;
    }
}


// Display Transactions

function displayTransactions() {

    let transactionList = document.getElementById("transactionList");

    let search = document.getElementById("searchInput").value.toLowerCase().trim();
    let typeFilter = document.getElementById("filter").value;
    let categoryFilter = document.getElementById("categoryFilter").value;
    let selectedDate = document.getElementById("dateFilter").value;
    let sortBy = document.getElementById("sortBy").value;

    // Category icons
    const categoryIcons = {
        Food: "🍔",
        Travel: "🚕",
        Shopping: "🛍️",
        Education: "📚",
        Bills: "💡",
        Entertainment: "🎬",
        Salary: "💰",
        Freelancing: "💻",
        Business: "🏢",
        Other: "📌"
    };

    // Keep original indexes
    let filteredTransactions = transactions.map((transaction, index) => ({
        ...transaction,
        originalIndex: index
    }));

    // Search
    filteredTransactions = filteredTransactions.filter(t =>
        (t.description || "").toLowerCase().includes(search)
    );

    // Type filter
    if (typeFilter !== "All") {
        filteredTransactions = filteredTransactions.filter(t =>
            t.type.toLowerCase() === typeFilter.toLowerCase()
        );
    }

    // Category filter
    if (categoryFilter !== "All") {
        filteredTransactions = filteredTransactions.filter(t =>
            (t.category || "Other") === categoryFilter
        );
    }

    // Date filter
    if (selectedDate !== "") {
        filteredTransactions = filteredTransactions.filter(t =>
            t.date === selectedDate
        );
    }

    // Sorting
    filteredTransactions.sort((a, b) => {

        if (sortBy === "newest") return b.date.localeCompare(a.date);
        if (sortBy === "oldest") return a.date.localeCompare(b.date);
        if (sortBy === "high") return b.amount - a.amount;
        if (sortBy === "low") return a.amount - b.amount;

        return 0;
    });

    // Clear list
    transactionList.innerHTML = "";

    // Empty message
    if (filteredTransactions.length === 0) {

        let li = document.createElement("li");
        li.className = "empty-transaction";
        li.textContent = "No transactions found.";

        transactionList.appendChild(li);
        return;
    }

    // Display transactions
    filteredTransactions.forEach(t => {

        let li = document.createElement("li");
        li.className = "transaction-item";

        // Category icon
        let icon = document.createElement("div");
        icon.className = "transaction-icon";
        icon.textContent = categoryIcons[t.category] || "📌";

        // Transaction details
        let details = document.createElement("div");
        details.className = "transaction-details";

        let title = document.createElement("h4");
        title.textContent = t.description;

        let info = document.createElement("p");
        info.textContent =
            `${t.category || "Other"} • ${t.paymentMethod || "Not specified"} • ${t.date}`;

        details.appendChild(title);
        details.appendChild(info);

        // Amount and type
        let amountSection = document.createElement("div");
        amountSection.className = "transaction-amount";

        let amount = document.createElement("span");

        const isIncome = t.type.toLowerCase() === "income";

        amount.textContent =
            `${isIncome ? "+" : "-"}₹${Number(t.amount).toLocaleString("en-IN")}`;

        amount.className = isIncome ? "income-amount" : "expense-amount";

        amountSection.appendChild(amount);

        // Action buttons
        let actions = document.createElement("div");
        actions.className = "transaction-actions";

        let editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            editTransaction(t.originalIndex);
        });

        let deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteTransaction(t.originalIndex);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        // Add everything to list
        li.appendChild(icon);
        li.appendChild(details);
        li.appendChild(amountSection);
        li.appendChild(actions);

        transactionList.appendChild(li);

    });
}

// Delete Transactions
function deleteTransaction(index) {

    let confirmDelete = confirm("Are you sure you want to delete this transaction?");

    if (!confirmDelete) {
        return;
    }

    transactions.splice(index, 1);

    localStorage.setItem(
        currentUser.username + "_transactions",
        JSON.stringify(transactions)
    );

    displayTransactions();
    updateMonthlyReport();
    updateSummary();
    updateCharts();

    alert("Transaction deleted successfully!");
}


// Edit Transaction
function editTransaction(index) {

    let transaction = transactions[index];

    document.getElementById("description").value =
        transaction.description;

    document.getElementById("amount").value =
        transaction.amount;

    document.getElementById("type").value =
        transaction.type;

    document.getElementById("category").value =
        transaction.category || "Other";

    document.getElementById("paymentMethod").value =
        transaction.paymentMethod || "UPI";

    document.getElementById("date").value =
        transaction.date;

    editIndex = index;

    document.getElementById("addBtn").textContent = "Update Transaction";
}


// Update Summary
function updateSummary() {

    totalIncome = 0;
    totalExpense = 0;

    for (let i = 0; i < transactions.length; i++) {

        if (transactions[i].type === "Income") 
        {

            totalIncome += transactions[i].amount;

        }
        else 
        {

            totalExpense += transactions[i].amount;

        }

    }

    balance = totalIncome - totalExpense;

    document.getElementById("income").innerHTML = "₹" + totalIncome;

    document.getElementById("expense").innerHTML = "₹" + totalExpense;

    document.getElementById("balance").innerHTML = "₹" + balance;

}


function updateMonthlyReport() {

    let selectedMonth =
        document.getElementById("reportMonth").value;

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    let categoryTotals = {};

    // Check every transaction
    transactions.forEach(function(t) {

        // Get year and month
        let transactionMonth = t.date.substring(0, 7);

        // Consider only selected month
        if (transactionMonth === selectedMonth) {

            if (t.type === "Income") {

                monthlyIncome += t.amount;

            } else {

                monthlyExpense += t.amount;

                let category = t.category || "Other";

                if (categoryTotals[category] === undefined) {
                    categoryTotals[category] = 0;
                }

                categoryTotals[category] += t.amount;
            }
        }
    });

    // Calculate savings
    let savings = monthlyIncome - monthlyExpense;

    // Calculate savings percentage
    let percentage = monthlyIncome > 0
        ? (savings / monthlyIncome) * 100
        : 0;

    // Find highest spending category
    let highestCategory = "None";
    let highestAmount = 0;

    for (let category in categoryTotals) {

        if (categoryTotals[category] > highestAmount) {

            highestAmount = categoryTotals[category];

            highestCategory = category;
        }
    }

    // Display monthly report
    document.getElementById("monthlyIncome").textContent =
        "₹" + monthlyIncome.toFixed(2);

    document.getElementById("monthlyExpense").textContent =
        "₹" + monthlyExpense.toFixed(2);

    document.getElementById("monthlySavings").textContent =
        "₹" + savings.toFixed(2);

    document.getElementById("savingsPercentage").textContent =
        percentage.toFixed(2) + "%";

    document.getElementById("topCategory").textContent =
        "Highest Spending Category: " +
        highestCategory +
        " (₹" + highestAmount.toFixed(2) + ")";
}

// Charts

let expenseChart = null;
let incomeExpenseChart = null;


function updateCharts() {

    // 1. Prepare expense category data
    const categoryTotals = {};

    transactions.forEach(transaction => {

        const type = String(transaction.type).toLowerCase().trim();

        if (type === "expense") {

            const category = transaction.category || "Other";
            const amount = Number(transaction.amount) || 0;

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    const categories = Object.keys(categoryTotals);
    const categoryAmounts = Object.values(categoryTotals);

    // 2. Expense Doughnut Chart
    const expenseCanvas = document.getElementById("expenseChart");

    if (expenseCanvas) {

        if (expenseChart) {
            expenseChart.destroy();
        }

        expenseChart = new Chart(expenseCanvas, {

            type: "doughnut",

            data: {
                labels: categories,

                datasets: [{
                    data: categoryAmounts,

                    backgroundColor: [
                        "#FF6384",
                        "#36A2EB",
                        "#FFCE56",
                        "#4BC0C0",
                        "#9966FF",
                        "#FF9F40",
                        "#8BC34A"
                    ]
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: true,

                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {

                                const total = context.dataset.data.reduce(
                                    (sum, value) => sum + value, 0
                                );

                                const percentage = total > 0
                                    ? (context.parsed / total) * 100
                                    : 0;

                                return context.label + ": ₹" +
                                    context.parsed.toLocaleString("en-IN") +
                                    " (" + percentage.toFixed(1) + "%)";
                            }
                        }
                    }
                }
            }
        });
    }

    // 3. Prepare last 6 months data
    const labels = [];
    const incomeData = [];
    const expenseData = [];

    const today = new Date();

    for (let i = 5; i >= 0; i--) {

        const monthDate = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const year = monthDate.getFullYear();

        const month = String(
            monthDate.getMonth() + 1
        ).padStart(2, "0");

        const monthKey = `${year}-${month}`;

        labels.push(
            monthDate.toLocaleString("en-US", {
                month: "short",
                year: "numeric"
            })
        );

        let monthlyIncome = 0;
        let monthlyExpense = 0;

        transactions.forEach(transaction => {

            if (transaction.date.substring(0, 7) === monthKey) {

                const type = String(transaction.type).toLowerCase().trim();
                const amount = Number(transaction.amount) || 0;

                if (type === "income") {
                    monthlyIncome += amount;
                }

                if (type === "expense") {
                    monthlyExpense += amount;
                }
            }
        });

        incomeData.push(monthlyIncome);
        expenseData.push(monthlyExpense);
    }

    // 4. Monthly Income vs Expense Bar Chart
    const incomeExpenseCanvas =
        document.getElementById("incomeExpenseChart");

    if (incomeExpenseCanvas) {

        if (incomeExpenseChart) {
            incomeExpenseChart.destroy();
        }

        incomeExpenseChart = new Chart(incomeExpenseCanvas, {

            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Income",
                        data: incomeData,
                        backgroundColor: "#36A2EB"
                    },
                    {
                        label: "Expense",
                        data: expenseData,
                        backgroundColor: "#FF6384"
                    }
                ]
            },

            options: {
                responsive: true,

                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {

                                const income = incomeData[context.dataIndex];
                                const expense = expenseData[context.dataIndex];

                                const total = income + expense;

                                const percentage = total > 0
                                    ? (context.parsed.y / total) * 100
                                    : 0;

                                return context.dataset.label + ": ₹" +
                                    context.parsed.y.toLocaleString("en-IN") +
                                    " (" + percentage.toFixed(1) + "%)";
                            }
                        }
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}



function exportCSV() {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    // CSV column headings
    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Payment Method",
        "Date"
    ];

    // Convert transaction objects into CSV rows
    const rows = transactions.map(transaction => [
        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category || "Other",
        transaction.paymentMethod || "Not specified",
        transaction.date
    ]);

    // Escape commas, quotes and new lines
    const escapeCSV = value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");

    // Create downloadable CSV file
    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense_tracker_transactions.csv";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert("Transactions exported successfully!");
}


// Initial Function Calls
displayTransactions();
updateSummary();
// Set current month as default
document.getElementById("reportMonth").value = new Date().toISOString().slice(0, 7);
// Display monthly report
updateMonthlyReport();
updateCharts();