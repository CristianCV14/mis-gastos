const CATEGORIES=[["🍔","Comida"],["🚗","Transporte"],["🛒","Compras"],["🏠","Hogar"],["💊","Salud"],["🎮","Ocio"],["💳","Servicios"],["📦","Otros"]];
const PAYMENTS=["💵 Efectivo","💳 Débito","💳 Crédito","🏦 Transferencia","❓ Otro"];
const KEY="mis_gastos_v3";const SETTINGS_KEY="mis_gastos_settings_v3";
let expenses=JSON.parse(localStorage.getItem(KEY)||"[]"),settings=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{"budget":0}');
let quickCategory="";
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat("es-CL",{style:"currency",currency:"CLP",maximumFractionDigits:0}).format(Number(n)||0),today=()=>new Date().toISOString().slice(0,10),monthKey=d=>String(d).slice(0,7),currentMonth=()=>today().slice(0,7),catIcon=n=>(CATEGORIES.find(x=>x[1]===n)||["📦"])[0],save=()=>localStorage.setItem(KEY,JSON.stringify(expenses)),saveSettings=()=>localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
function populate(){
 $("categoryGrid").innerHTML=CATEGORIES.map(([i,n])=>`<button type="button" class="category-choice" data-cat="${n}"><span>${i}</span><small>${n}</small></button>`).join("");
 $("quickCategories").innerHTML=CATEGORIES.map(([i,n])=>`<button type="button" class="quick-cat" data-qcat="${n}"><span>${i}</span><small>${n}</small></button>`).join("");
 $("paymentGrid").innerHTML=PAYMENTS.map(x=>`<button type="button" class="payment-choice" data-pay="${x}">${x}</button>`).join("");
 $("categoryFilter").innerHTML='<option value="">Todas las categorías</option>'+CATEGORIES.map(([i,n])=>`<option value="${n}">${i} ${n}</option>`).join("");
}
function selectCategory(v){$("categoryInput").value=v;document.querySelectorAll(".category-choice").forEach(b=>b.classList.toggle("selected",b.dataset.cat===v))}
function selectPayment(v){$("paymentInput").value=v;document.querySelectorAll(".payment-choice").forEach(b=>b.classList.toggle("selected",b.dataset.pay===v))}
document.addEventListener("click",e=>{
 const c=e.target.closest("[data-cat]");if(c)selectCategory(c.dataset.cat);
 const p=e.target.closest("[data-pay]");if(p)selectPayment(p.dataset.pay);
 const qc=e.target.closest("[data-qcat]");if(qc){quickCategory=qc.dataset.qcat;document.querySelectorAll(".quick-cat").forEach(b=>b.classList.toggle("selected",b.dataset.qcat===quickCategory));updateQuickHint()}
});
function updateQuickHint(){
 const amount=Number($("quickAmount").value)||0;
 $("quickHint").textContent=amount&&quickCategory?`Listo: ${money(amount)} en ${quickCategory}. Toca Guardar.`:"Ingresa un monto y selecciona una categoría.";
 $("quickHint").classList.toggle("ok",!!(amount&&quickCategory));
}
$("quickAmount").addEventListener("input",updateQuickHint);
$("quickSaveBtn").onclick=()=>{
 const amount=Number($("quickAmount").value);
 if(!amount){$("quickAmount").focus();toast("Ingresa un monto");return}
 if(!quickCategory){toast("Selecciona una categoría");return}
 expenses.push({id:crypto.randomUUID(),amount,category:quickCategory,payment:"💵 Efectivo",description:"",date:today(),createdAt:Date.now()});
 save();$("quickAmount").value="";quickCategory="";document.querySelectorAll(".quick-cat").forEach(b=>b.classList.remove("selected"));updateQuickHint();render();toast("✓ Gasto registrado");
};
function totals(){const m=expenses.filter(e=>monthKey(e.date)===currentMonth()),mt=m.reduce((s,e)=>s+e.amount,0),tt=m.filter(e=>e.date===today()).reduce((s,e)=>s+e.amount,0),r=Math.max(0,(settings.budget||0)-mt);$("monthTotal").textContent=money(mt);$("todayTotal").textContent=money(tt);$("budgetTotal").textContent=money(settings.budget);$("remainingTotal").textContent=money(r);$("monthLabel").textContent=new Date().toLocaleDateString("es-CL",{month:"long",year:"numeric"});$("budgetInput").value=settings.budget||""}
function esc(s){return String(s||"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function item(e){return `<article class="expense-item"><div class="expense-icon">${catIcon(e.category)}</div><div class="expense-info"><strong>${esc(e.description||e.category)}</strong><small>${e.category} · ${e.payment.replace(/^[^ ]+ /,"")} · ${e.date}</small></div><div class="expense-amount">${money(e.amount)}</div><div class="item-actions"><button onclick="editExpense('${e.id}')">✏️</button><button onclick="deleteExpense('${e.id}')">🗑️</button></div></article>`}
function catData(list){const m={};list.forEach(e=>m[e.category]=(m[e.category]||0)+e.amount);const rows=Object.entries(m).sort((a,b)=>b[1]-a[1]),max=rows[0]?.[1]||1;return rows.map(([c,t])=>`<div class="cat-row"><div class="cat-top"><span>${catIcon(c)} ${c}</span><strong>${money(t)}</strong></div><div class="bar"><i style="width:${t/max*100}%"></i></div></div>`).join("")}
function render(){totals();const m=expenses.filter(e=>monthKey(e.date)===currentMonth()).sort((a,b)=>b.createdAt-a.createdAt);$("recentList").innerHTML=m.length?m.slice(0,6).map(item).join(""):'<div class="empty">Todavía no tienes gastos registrados este mes.</div>';$("categorySummary").innerHTML=catData(m)||'<div class="empty">Aquí verás en qué categorías gastas más.</div>';renderHistory();const total=m.reduce((s,e)=>s+e.amount,0);$("statCount").textContent=m.length;$("statAverage").textContent=money(m.length?total/m.length:0);$("statMax").textContent=money(Math.max(0,...m.map(e=>e.amount)));$("statDays").textContent=new Set(m.map(e=>e.date)).size;$("statsCategories").innerHTML=catData(m)||'<div class="empty">Registra gastos para ver estadísticas.</div>'}
function renderHistory(){const q=$("searchInput").value.toLowerCase().trim(),c=$("categoryFilter").value,d=$("dateFilter").value,l=expenses.filter(e=>(!q||`${e.description} ${e.category} ${e.payment}`.toLowerCase().includes(q))&&(!c||e.category===c)&&(!d||e.date===d)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);$("historyList").innerHTML=l.length?l.map(item).join(""):'<div class="empty">No hay gastos que coincidan con los filtros.</div>'}
function openModal(id=null,preset=null){$("expenseForm").reset();$("expenseId").value=id||"";$("modalTitle").textContent=id?"Editar gasto":"Registrar gasto";selectCategory("");selectPayment("");$("dateInput").value=today();if(id){const e=expenses.find(x=>x.id===id);if(e){$("amountInput").value=e.amount;selectCategory(e.category);selectPayment(e.payment);$("descriptionInput").value=e.description||"";$("dateInput").value=e.date}}else if(preset)$("amountInput").value=preset;$("expenseModal").classList.remove("hidden");setTimeout(()=>$("amountInput").focus(),80)}
function closeModal(){$("expenseModal").classList.add("hidden")}
window.editExpense=id=>openModal(id);window.deleteExpense=id=>{if(confirm("¿Eliminar este gasto?")){expenses=expenses.filter(e=>e.id!==id);save();render();toast("Gasto eliminado")}};
$("expenseForm").onsubmit=e=>{e.preventDefault();if(!$("categoryInput").value||!$("paymentInput").value){toast("Selecciona categoría y medio de pago");return}const id=$("expenseId").value,d={amount:Number($("amountInput").value),category:$("categoryInput").value,payment:$("paymentInput").value,description:$("descriptionInput").value.trim(),date:$("dateInput").value};if(id){const i=expenses.findIndex(x=>x.id===id);expenses[i]={...expenses[i],...d}}else expenses.push({id:crypto.randomUUID(),...d,createdAt:Date.now()});save();closeModal();render();toast("✓ Gasto guardado")};
document.querySelectorAll("[data-amount]").forEach(b=>b.onclick=()=>{$("amountInput").value=b.dataset.amount});
document.querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>{showView("dashboard");$("quickAmount").value=b.dataset.quick;updateQuickHint();$("quickAmount").focus()});
$("quickAddBtn").onclick=()=>openModal();$("closeModal").onclick=closeModal;$("expenseModal").onclick=e=>{if(e.target===$("expenseModal"))closeModal()};
function showView(n){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(`${n}View`).classList.add("active");document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===n));window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>showView(b.dataset.view));$("settingsBtn").onclick=()=>showView("settings");["searchInput","categoryFilter","dateFilter"].forEach(id=>$(id).addEventListener("input",renderHistory));$("clearFilters").onclick=()=>{$("searchInput").value="";$("categoryFilter").value="";$("dateFilter").value="";renderHistory()};
$("saveBudgetBtn").onclick=()=>{settings.budget=Number($("budgetInput").value)||0;saveSettings();render();toast("✓ Presupuesto guardado")};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify({expenses,settings,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`mis-gastos-${today()}.json`;a.click();URL.revokeObjectURL(a.href)};
$("importInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.expenses))throw 0;if(confirm("Esto reemplazará los gastos actuales. ¿Continuar?")){expenses=d.expenses;settings=d.settings||settings;save();saveSettings();render();toast("✓ Datos importados")}}catch{toast("Archivo no válido")}e.target.value=""};
$("deleteAllBtn").onclick=()=>{if(expenses.length&&confirm("¿Eliminar TODOS los gastos?")){expenses=[];save();render();toast("Gastos eliminados")}};
populate();render();if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});