"use strict";

const $ = id => document.getElementById(id);

/* ========= データ ========= */
let data = JSON.parse(localStorage.getItem("assetOS")) || {
assets:{
cash:0,bank:0,stock:0,nisa:0,
land:0,building:0,carAsset:0
},
liabilities:{
loan:0,credit:0,other:0,
mloan:0,mbond:0,ybond:0
},
incomeRecords:[],
expenseRecords:[],
history:{}
};

/* ========= タブ ========= */
function tab(i){
document.querySelectorAll(".page").forEach((p,n)=>{
p.classList.toggle("active", n===i);
});
}

/* ========= 計算 ========= */
function assetsTotal(){
return Object.values(data.assets).reduce((a,b)=>a+b,0);
}

function debtTotal(){
return Object.values(data.liabilities).reduce((a,b)=>a+b,0);
}

function net(){
return assetsTotal()-debtTotal();
}

/* ========= 保存 ========= */
function saveAll(){

Object.keys(data.assets).forEach(k=>{
data.assets[k] = +$(k)?.value || 0;
});

Object.keys(data.liabilities).forEach(k=>{
data.liabilities[k] = +$(k)?.value || 0;
});

push("income","salary","income_date_salary","income_salary");
push("income","extra","income_date_extra","income_extra");
push("income","invest","income_date_invest","income_invest");

push("expense","education","exp_date_education","exp_education");
push("expense","daily","exp_date_daily","exp_daily");
push("expense","car","exp_date_car","exp_car");
push("expense","furniture","exp_date_furniture","exp_furniture");

push("expense","food","exp_date_food","exp_food");
push("expense","house","exp_date_house","exp_house");
push("expense","utility","exp_date_util","exp_util");
push("expense","communication","exp_date_comm","exp_comm");

push("expense","transport","exp_date_transport","exp_transport");
push("expense","medical","exp_date_med","exp_med");
push("expense","entertainment","exp_date_ent","exp_ent");
push("expense","other","exp_date_other","exp_other");

save();
}

/* ========= push ========= */
function push(type,cat,d,v){
if(!$(d)?.value || !$(v)?.value) return;
data[type+"Records"].push({
date:$(d).value,
cat,
amount:+$(v).value
});
}

/* ========= save ========= */
function save(){
localStorage.setItem("assetOS",JSON.stringify(data));
snapshot();
update();
}

/* ========= snapshot ========= */
function snapshot(){
let m = new Date().toISOString().slice(0,7);
data.history[m] = net();
}

/* ========= update ========= */
function update(){

$("net").textContent = "¥"+net().toLocaleString();

renderBS();
renderHistory();
renderAnalysis();
renderCalendar();
renderChart();
}

/* ========= BS ========= */
function renderBS(){

$("bs").innerHTML =
Object.entries(data.assets).map(([k,v])=>
`<div class="row"><span>${k}</span><span>${v}</span></div>`
).join("")
+
Object.entries(data.liabilities).map(([k,v])=>
`<div class="row"><span>${k}</span><span>${v}</span></div>`
).join("")
+
`<div class="row"><b>NET</b><b>${net()}</b></div>`;
}

/* ========= 履歴 ========= */
function renderHistory(){

let list = [
...data.incomeRecords.map(r=>({...r,t:"収入"})),
...data.expenseRecords.map(r=>({...r,t:"支出"}))
];

list.sort((a,b)=>b.date.localeCompare(a.date));

$("history").innerHTML = list.map(r=>
`<div class="row"><span>${r.date} ${r.cat}</span><span>${r.t==="収入"?"+":"-"}${r.amount}</span></div>`
).join("");
}

/* ========= 分析 ========= */
function renderAnalysis(){

let m = new Date().toISOString().slice(0,7);

let inSum = data.incomeRecords
.filter(r=>r.date.startsWith(m))
.reduce((a,b)=>a+b.amount,0);

let exSum = data.expenseRecords
.filter(r=>r.date.startsWith(m))
.reduce((a,b)=>a+b.amount,0);

$("analysis").innerHTML =
`収入:${inSum}<br>支出:${exSum}<br>差額:${inSum-exSum}`;
}

/* ========= カレンダー ========= */
function renderCalendar(){

let el = $("calendar");

let y = new Date().getFullYear();
let m = new Date().getMonth()+1;
let days = new Date(y,m,0).getDate();

let html = `<div class="calendar">`;

for(let d=1; d<=days; d++){

let date = `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

let inc = data.incomeRecords.filter(r=>r.date===date).reduce((a,b)=>a+b.amount,0);
let exp = data.expenseRecords.filter(r=>r.date===date).reduce((a,b)=>a+b.amount,0);

html += `<div class="day">${d}<br><span style="color:green">${inc||""}</span><br><span style="color:red">${exp||""}</span></div>`;
}

html += "</div>";
el.innerHTML = html;
}

/* ========= グラフ ========= */
let chart;

function renderChart(){

if(!window.Chart) return;

if(chart) chart.destroy();

chart = new Chart($("chart"),{
type:"line",
data:{
labels:Object.keys(data.history),
datasets:[{
data:Object.values(data.history),
borderColor:"#0a84ff"
}]
}
});
}

/* ========= CSV ========= */
function exportCSV(){

let rows = [["date","type","cat","amount"]];

data.incomeRecords.forEach(r=>rows.push([r.date,"income",r.cat,r.amount]));
data.expenseRecords.forEach(r=>rows.push([r.date,"expense",r.cat,r.amount]));

let csv = rows.map(r=>r.join(",")).join("\n");

let a = document.createElement("a");
a.href = URL.createObjectURL(new Blob([csv]));
a.download = "asset.csv";
a.click();
}

/* ========= backup ========= */
function backupJSON(){
let a = document.createElement("a");
a.href = URL.createObjectURL(new Blob([JSON.stringify(data)]));
a.download = "backup.json";
a.click();
}

/* ========= init ========= */
update();