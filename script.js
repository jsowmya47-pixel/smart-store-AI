
let products = [
 {name:"Rice Bags",qty:90,capacity:100},
 {name:"Wheat Bags",qty:60,capacity:100},
 {name:"Oil Containers",qty:20,capacity:100},
 {name:"Sugar Bags",qty:15,capacity:100},
 {name:"Electronics",qty:95,capacity:100},
 {name:"Milk Packets",qty:40,capacity:100},
 {name:"Medicine Boxes",qty:75,capacity:100}
];

let stockChart, forecastChart;
let account = {};

function login() {
 const industry = document.getElementById("industry").value.trim();
 const warehouse = document.getElementById("warehouse").value.trim();
 const email = document.getElementById("email").value.trim();
 const password = document.getElementById("password").value;

 if(!industry || !warehouse || !email || !password) {
   alert("Please enter all login details.");
   return;
 }

 account = {industry,warehouse,email};

 document.getElementById("loginPage").hidden = true;
 document.getElementById("app").hidden = false;

 document.getElementById("profileName").innerText = industry;
 document.getElementById("welcomeText").innerText =
   industry + " | " + warehouse;

 document.getElementById("warehouseTitle").innerText = warehouse;
 document.getElementById("industryInfo").innerText = industry;
 document.getElementById("warehouseInfo").innerText = warehouse;
 document.getElementById("warehouseDetails").innerText =
   "Monitoring inventory for " + industry;

 document.getElementById("settingsIndustry").innerText =
   "Industry: " + industry;
 document.getElementById("settingsWarehouse").innerText =
   "Warehouse: " + warehouse;

 refresh();
 showPage("dashboard");
}

function logout() {
 document.getElementById("app").hidden = true;
 document.getElementById("loginPage").hidden = false;
}

function percentage(p) {
 return Math.round((p.qty / p.capacity) * 100);
}

function status(p) {
 let n = percentage(p);
 if(n >= 90) return "High";
 if(n >= 26) return "Medium";
 return "Low";
}

function restockDate(p) {
 const n = percentage(p);

 if(n >= 90) return "Not required";

 // Demonstration estimate, assuming daily consumption
 // equals 5% of warehouse capacity.
 const days = Math.max(0, Math.floor(n / 5));
 const date = new Date();
 date.setDate(date.getDate() + days);

 return date.toLocaleDateString("en-IN");
}

function refresh() {
 let high = 0, medium = 0, low = 0;
 let totalQty = 0, totalCapacity = 0;

 products.forEach(p => {
   const n = percentage(p);
   totalQty += p.qty;
   totalCapacity += p.capacity;

   if(n >= 90) high++;
   else if(n >= 26) medium++;
   else low++;
 });

 const average = products.length
   ? Math.round(products.reduce((s,p) => s+percentage(p),0)/products.length)
   : 0;

 document.getElementById("total").innerText = products.length;
 document.getElementById("healthy").innerText = high;
 document.getElementById("low").innerText = low;

 const utilization = totalCapacity
   ? Math.round(totalQty / totalCapacity * 100)
   : 0;

 document.getElementById("capacity").innerText = utilization + "%";
 document.getElementById("warehouseCapacity").innerText =
   utilization + "%";
 document.getElementById("warehouseBar").style.width =
   utilization + "%";

 renderInventory();
 renderSummary();
 renderAlerts();
 renderForecast();

 document.getElementById("reportText").innerText =
   `${products.length} products | ${high} high stock | ` +
   `${medium} medium stock | ${low} low stock.`;

 document.getElementById("currentInventory").innerText = totalQty;
 document.getElementById("forecastDemand").innerText =
   Math.round(totalQty * 1.12);
 document.getElementById("restockCount").innerText = low + medium;
 document.getElementById("suggestedQty").innerText =
   products.reduce((sum,p) =>
     sum + Math.max(0,p.capacity-p.qty),0);
}

function renderInventory() {
 const tbody = document.getElementById("productRows");
 const search = document.getElementById("globalSearch")
   .value.toLowerCase();

 tbody.innerHTML = "";

 products.forEach((p,i) => {
   if(!p.name.toLowerCase().includes(search)) return;

   const n = percentage(p);
   const s = status(p);
   const color = n >= 90 ? "#16a36a" :
                 n >= 26 ? "#ed9b24" : "#e34c5a";

   tbody.innerHTML += `
    <tr>
      <td>📦 ${p.name}</td>
      <td>${p.qty}</td>
      <td>${p.capacity}</td>
      <td>
        ${n}%
        <div class="stock-track">
          <div class="stock-fill"
            style="width:${Math.min(n,100)}%;background:${color}">
          </div>
        </div>
      </td>
      <td><span class="status ${s.toLowerCase()}">${s}</span></td>
      <td>${restockDate(p)}</td>
    </tr>`;
 });
}

function addProduct() {
 const name = document.getElementById("newName").value.trim();
 const qtyValue = document.getElementById("newQty").value;
 const capacityValue = document.getElementById("newCapacity").value;

 const qty = Number(qtyValue);
 const capacity = Number(capacityValue);

 if(!name || qtyValue === "" || capacityValue === "" ||
    !Number.isInteger(qty) || !Number.isInteger(capacity) ||
    qty < 0 || capacity <= 0 || qty > capacity) {
   alert("Please enter valid product details.");
   return;
 }

 if(products.some(p => p.name.toLowerCase() === name.toLowerCase())) {
   alert("This product already exists.");
   return;
 }

 products.push({name,qty,capacity});

 document.getElementById("newName").value = "";
 document.getElementById("newQty").value = "";
 document.getElementById("newCapacity").value = "";

 refresh();
 alert("Product added successfully!");
}

function renderSummary() {
 let high = 0, medium = 0, low = 0;

 products.forEach(p => {
   const n = percentage(p);
   if(n >= 90) high++;
   else if(n >= 26) medium++;
   else low++;
 });

 document.getElementById("stockSummary").innerHTML = `
   <p>🟢 Healthy Stock: ${high} products</p>
   <p>🟠 Medium Stock: ${medium} products</p>
   <p>🔴 Low Stock: ${low} products</p>
   <p>Total products: ${products.length}</p>
 `;

 if(stockChart) stockChart.destroy();

 stockChart = new Chart(
   document.getElementById("stockChart"), {
     type:"doughnut",
     data:{
       labels:["High Stock","Medium Stock","Low Stock"],
       datasets:[{
         data:[high,medium,low],
         backgroundColor:["#24c783","#ffbd4a","#ef5266"],
         borderWidth:2
       }]
     },
     options:{
       responsive:true,
       plugins:{legend:{position:"bottom"}}
     }
   }
 );
}

function renderAlerts() {
 const alerts = document.getElementById("recentAlerts");

 const lowItems = products.filter(p => percentage(p) <= 25);

 if(lowItems.length === 0) {
   alerts.innerHTML =
     '<div class="safe-item">✓ No critical stock alerts.</div>';
   return;
 }

 alerts.innerHTML = lowItems.map(p => `
   <div class="alert-item">
     ⚠ ${p.name}: Only ${percentage(p)}% available.
     Restocking is recommended.
   </div>
 `).join("");
}

function runAI() {
 const lowItems = products.filter(p => percentage(p) <= 25);
 const mediumItems = products.filter(p =>
   percentage(p) > 25 && percentage(p) < 60);

 let message = "AI inventory analysis complete. ";

 if(lowItems.length) {
   message += lowItems.map(p =>
     `${p.name} is critically low at ${percentage(p)}%.`
   ).join(" ");
 } else {
   message += "No critically low products detected.";
 }

 if(mediumItems.length) {
   message += " Monitor: " +
     mediumItems.map(p => p.name).join(", ");
 }

 document.getElementById("aiMessage").innerText = message;

 alert("AI inventory analysis completed!");
}

function renderForecast() {
 const total = products.reduce((s,p) => s+p.qty,0);
 const demand = Math.round(total * 1.12);

 const recommendations = products.map(p => {
   const n = percentage(p);
   const suggested = Math.max(0,p.capacity-p.qty);

   if(n <= 25) {
     return `<div class="recommendation">
       🔴 <b>${p.name}</b><br>
       Urgent restock suggested: ${suggested} units.<br>
       Current stock: ${n}%.
       </div>`;
   }

   if(n <= 60) {
     return `<div class="recommendation">
       🟠 <b>${p.name}</b><br>
       Plan restocking: ${suggested} units.<br>
       Current stock: ${n}%.
       </div>`;
   }

   return "";
 }).join("");

 document.getElementById("recommendations").innerHTML =
   recommendations || "All products currently have sufficient stock.";

 if(forecastChart) forecastChart.destroy();

 forecastChart = new Chart(
   document.getElementById("forecastChart"), {
     type:"line",
     data:{
       labels:["Current","Week 1","Week 2","Week 3","Week 4"],
       datasets:[
         {
           label:"Available Stock",
           data:[total,total*.9,total*.8,total*.7,total*.6],
           borderColor:"#6436d9",
           tension:.3
         },
         {
           label:"Estimated Demand",
           data:[total,total*.95,total*1.02,total*1.08,demand],
           borderColor:"#ed9c31",
           tension:.3
         }
       ]
     },
     options:{
       responsive:true,
       plugins:{legend:{position:"bottom"}}
     }
   }
 );
}

function showPage(id) {
 document.querySelectorAll(".page").forEach(page => {
   page.hidden = page.id !== id;
 });

 document.querySelectorAll(".menu button").forEach(button => {
   button.classList.remove("active");
 });

 const buttons = [...document.querySelectorAll(".menu button")];
 const index = ["dashboard","inventory","warehouses",
                "forecast","reports","settings"].indexOf(id);

 if(index >= 0) buttons[index].classList.add("active");

 if(id === "forecast") renderForecast();
}

function searchEverywhere() {
 renderInventory();
}

function downloadReport() {
 let csv = "Product,Available,Capacity,Stock Percentage,Status\n";

 products.forEach(p => {
   csv += `"${p.name}",${p.qty},${p.capacity},${percentage(p)}%,${status(p)}\n`;
 });

 const blob = new Blob([csv], {type:"text/csv"});
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");

 a.href = url;
 a.download = "warehouse_report.csv";
 a.click();

 URL.revokeObjectURL(url);
}

function voiceAssistant() {
 if(!("speechSynthesis" in window)) {
   alert("Voice assistant is not supported in this browser.");
   return;
 }

 const low = products.filter(p => percentage(p) <= 25);
 const message = low.length
   ? `Attention! ${low.length} products have low stock. ` +
     low.map(p => p.name).join(", ")
   : "Your warehouse has no critical stock alerts.";

 const speech = new SpeechSynthesisUtterance(message);
 speech.lang = "en-IN";
 speechSynthesis.cancel();
 speechSynthesis.speak(speech);
}

