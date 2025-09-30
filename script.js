let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let dashboardChart, pieChart, barChart;

// Restore Dark Mode from saved preference
window.addEventListener("DOMContentLoaded", () => {
  const darkModePref = localStorage.getItem("darkMode");
  const toggle = document.getElementById("darkModeSwitch");
  if (darkModePref === "true") {
    document.body.classList.add("dark");
    if (toggle) toggle.checked = true;
  }
});

// Dark Mode toggle
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("darkModeSwitch");
  if (toggle) {
    toggle.addEventListener("change", function(){
      document.body.classList.toggle("dark", this.checked);
      localStorage.setItem("darkMode", this.checked);
    });
  }
});

// Section switching
function showSection(id) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".nav-link").forEach(nav => nav.classList.remove("active"));
  const activeNav = document.querySelector(`.nav-link[onclick="showSection('${id}')"]`);
  if (activeNav) activeNav.classList.add("active");

  updateUI();
}

// Add Expense
document.getElementById("expense-form").addEventListener("submit", function(e){
  e.preventDefault();
  const name = document.getElementById("expense-name").value.trim();
  const amount = parseFloat(document.getElementById("expense-amount").value);
  const date = document.getElementById("expense-date").value;
  const category = document.getElementById("expense-category").value;

  if(!name || isNaN(amount) || !date || !category){
    alert("Please fill all fields!");
    return;
  }

  expenses.push({id:Date.now(), name, amount, date, category});
  localStorage.setItem("expenses", JSON.stringify(expenses));

  document.getElementById("expense-form").reset();
  showSection('dashboard');
});

// Delete Expense
function deleteExpense(id){
  expenses = expenses.filter(exp => exp.id !== id);
  localStorage.setItem("expenses", JSON.stringify(expenses));
  updateUI();
}

// Update UI
function updateUI(){
  const total = expenses.reduce((sum, e) => sum+e.amount, 0);
  document.getElementById("total-expenses").textContent = "₹" + total.toFixed(2);
  document.getElementById("est-expenses").textContent = "₹" + (total/2).toFixed(2);
  document.getElementById("proj-expenses").textContent = "₹" + (total*1.2).toFixed(2);

  // Recent transactions
  const recentList = document.getElementById("recent-transactions");
  recentList.innerHTML = "";
  expenses.slice(-5).reverse().forEach(exp=>{
    let li = document.createElement("li");
    li.textContent = `${exp.name} - ₹${exp.amount} (${exp.category})`;
    recentList.appendChild(li);
  });

  // Expense Report Table
  const tbody = document.querySelector("#expense-table tbody");
  tbody.innerHTML = "";
  expenses.forEach(exp=>{
    let tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${exp.name}</td>
      <td>₹${exp.amount}</td>
      <td>${exp.date}</td>
      <td>${exp.category}</td>
      <td><button class="delete-btn" onclick="deleteExpense(${exp.id})">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  // Category totals
  const categories = {};
  expenses.forEach(exp=>{
    categories[exp.category]=(categories[exp.category]||0)+exp.amount;
  });

  const catList=document.getElementById("category-list");
  if(catList){
    catList.innerHTML="<h3>Spending by Category</h3>";
    for(let c in categories){
      catList.innerHTML += `<p>${c}: <strong>₹${categories[c]}</strong></p>`;
    }
  }

  // Charts
  const ctxDash = document.getElementById("dashboardChart")?.getContext("2d");
  const pieCtx = document.getElementById("pieChart")?.getContext("2d");
  const barCtx = document.getElementById("barChart")?.getContext("2d");

  let data = {
    labels: Object.keys(categories),
    datasets: [{
      data: Object.values(categories),
      backgroundColor:["#ff6384","#36a2eb","#ffcd56","#4bc0c0","#9966ff","#ff9f40","#7dcea0"],
    }]
  };

  if(ctxDash){
    if(dashboardChart) dashboardChart.destroy();
    dashboardChart = new Chart(ctxDash, { 
      type:"bar", 
      data:data, 
      options:{plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true}}}
    });
  }

  if(pieCtx){
    if(pieChart) pieChart.destroy();
    pieChart = new Chart(pieCtx, { type:"pie", data:data });
  }

  if(barCtx){
    if(barChart) barChart.destroy();
    barChart = new Chart(barCtx, { 
      type:"bar", 
      data:data, 
      options:{plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true}}}
    });
  }
}

// Init
updateUI();