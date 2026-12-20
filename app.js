const KEY="sam_business_v1";
const $=id=>document.getElementById(id);
const blank={products:[],customers:[],docs:[],expenses:[],settings:{bizName:"椰酒哥Sam 椰花露",bizPhone:"0127961389",bizAddress:"",paperWidth:"58"}};
let db=load(),cart=[],profitUnlocked=false;
function load(){try{let x={...structuredClone(blank),...JSON.parse(localStorage.getItem(KEY)||"{}")};x.expenses=Array.isArray(x.expenses)?x.expenses:[];x.products=x.products.map(p=>({...p,costPrice:Number(p.costPrice||0)}));return x}catch(e){return structuredClone(blank)}}
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render(); }
function money(n){return "RM "+Number(n||0).toFixed(2)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){$("toast").textContent=s;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2400)}
function tab(name){if(name!=="settings"){profitUnlocked=false;renderPinUI()}document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===name));document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.tab===name));if(name==="settings")renderPinUI()}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>tab(b.dataset.go));
function render(){renderOptions();renderProducts();renderCustomers();renderRecords();renderHome();renderExpenses();renderPinUI();$("bizName").value=db.settings.bizName;$("bizPhone").value=db.settings.bizPhone;$("bizAddress").value=db.settings.bizAddress;$("paperWidth").value=db.settings.paperWidth;}
function renderOptions(){
 $("invoiceCustomer").innerHTML='<option value="">散客 / Walk-in</option>'+db.customers.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("");
 $("itemProduct").innerHTML=db.products.map(p=>`<option value="${p.id}">${esc(p.name)} · ${money(p.price)}</option>`).join("");
}
function renderProducts(){$("productList").innerHTML=db.products.map(p=>`<div class="entry"><div><strong>${esc(p.name)}</strong><small>${esc(p.sku)} · 库存 ${p.stock}</small><br>${money(p.price)}</div><div class="actions"><button onclick="editStock('${p.id}')">库存</button><button onclick="delProduct('${p.id}')">删除</button></div></div>`).join("")||'<p class="hint">还没有产品。</p>'}
function renderCustomers(){$("customerList").innerHTML=db.customers.map(c=>`<div class="entry"><div><strong>${esc(c.name)}</strong><small>${esc(c.phone)}<br>${esc(c.address)}</small></div><button onclick="delCustomer('${c.id}')">删除</button></div>`).join("")||'<p class="hint">还没有客户。</p>'}
function renderRecords(){$("recordList").innerHTML=[...db.docs].reverse().map(d=>`<div class="entry"><div><strong>${esc(d.no)} · ${esc(d.type)}</strong><small>${esc(d.date)} · ${esc(d.customerName||"散客")}<br>${money(d.total)} · ${esc(d.status)}</small></div><div class="actions"><button onclick="viewDoc('${d.id}')">查看</button><button onclick="printDoc('${d.id}')">打印/PDF</button><button onclick="deleteDoc('${d.id}')">删除</button></div></div>`).join("")||'<p class="hint">暂无单据。</p>'}
function renderHome(){let now=new Date(),month=now.toISOString().slice(0,7),docs=db.docs.filter(d=>d.type!=="Quotation");let sales=docs.filter(d=>d.date.startsWith(month)).reduce((s,d)=>s+d.total,0);let due=docs.reduce((s,d)=>s+Math.max(0,d.total-(d.paid||0)),0);$("salesTotal").textContent=money(sales);$("dueTotal").textContent=money(due);$("docCount").textContent=db.docs.length;$("customerCount").textContent=db.customers.length;$("recent").innerHTML=[...db.docs].slice(-5).reverse().map(d=>`<div class="lineitem"><span>${esc(d.no)}<br><small>${esc(d.customerName||"散客")}</small></span><b>${money(d.total)}</b></div>`).join("")||'<p class="hint">还没有交易记录。</p>'}
$("saveProduct").onclick=()=>{let name=$("pName").value.trim(),price=Number($("pPrice").value),stock=Number($("pStock").value);if(!name||!Number.isFinite(price)||price<0||stock<0)return toast("请填写正确的产品名称、售价和库存");db.products.push({id:crypto.randomUUID(),name,sku:$("pSku").value.trim(),price,costPrice:Number($("pCost").value||0),stock});$("pCost").value="";["pName","pSku","pPrice"].forEach(id=>$(id).value="");$("pStock").value=0;persist();toast("产品已添加")};
window.delProduct=id=>{if(confirm("确定删除这个产品？")){db.products=db.products.filter(p=>p.id!==id);persist()}};
window.editStock=id=>{let p=db.products.find(x=>x.id===id),v=prompt("输入新的库存数量",p.stock);if(v!==null&&Number(v)>=0&&Number.isInteger(Number(v))){p.stock=Number(v);persist()}};
$("saveCustomer").onclick=()=>{let name=$("cName").value.trim();if(!name)return toast("请填写客户名称");db.customers.push({id:crypto.randomUUID(),name,phone:$("cPhone").value.trim(),address:$("cAddress").value.trim()});["cName","cPhone","cAddress"].forEach(id=>$(id).value="");persist();toast("客户已添加")};
window.delCustomer=id=>{if(confirm("确定删除客户？")){db.customers=db.customers.filter(c=>c.id!==id);persist()}};
$("addItem").onclick=()=>{let p=db.products.find(x=>x.id===$("itemProduct").value),qty=Number($("itemQty").value);if(!p)return toast("请先添加产品");if(!Number.isInteger(qty)||qty<1)return toast("数量必须至少为 1");cart.push({productId:p.id,name:p.name,qty,price:p.price,costPrice:Number(p.costPrice||0)});$("itemQty").value=1;renderCart()};
function renderCart(){$("cart").innerHTML=cart.map((x,i)=>`<div class="lineitem"><span>${esc(x.name)} × ${x.qty}<br><small>${money(x.price)} / 件</small></span><b>${money(x.qty*x.price)} <button onclick="removeCart(${i})">×</button></b></div>`).join("");$("cartTotal").textContent=money(cart.reduce((s,x)=>s+x.qty*x.price,0))}
window.removeCart=i=>{cart.splice(i,1);renderCart()};
$("invoiceDate").value=new Date().toISOString().slice(0,10);
$("saveInvoice").onclick=()=>{if(!cart.length)return toast("请先加入至少一个商品");let cust=db.customers.find(c=>c.id===$("invoiceCustomer").value),type=$("docType").value,total=cart.reduce((s,x)=>s+x.qty*x.price,0),paid=Number($("invoicePaid").value||0);if(!Number.isFinite(paid)||paid<0||paid>total)return toast("已收款金额必须介于 RM 0 和总额之间");let d={id:crypto.randomUUID(),no:"SAM-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+String(db.docs.length+1).padStart(3,"0"),type,date:$("invoiceDate").value,customerId:cust?.id||"",customerName:cust?.name||"散客",items:cart.map(x=>({...x})),total,paid,status:paid>=total?"已付款":paid>0?"部分付款":"未付款",notes:$("invoiceNotes").value};db.docs.push(d);cart=[];$("invoiceNotes").value="";$("invoicePaid").value="0";renderCart();persist();tab("records");toast("单据保存成功")};
window.deleteDoc=id=>{if(confirm("确定删除此单据？")){db.docs=db.docs.filter(d=>d.id!==id);persist()}};
function receiptHTML(d){let s=db.settings,w=s.paperWidth==="58"?"52mm":s.paperWidth==="80"?"72mm":"190mm";return `<div class="receipt" style="--paper-width:${w}"><h2>${esc(s.bizName)}</h2><div class="center">${esc(s.bizPhone)}<br>${esc(s.bizAddress)}<hr><b>${esc(d.type)}</b><br>${esc(d.no)}<br>${esc(d.date)}<br>客户：${esc(d.customerName)}</div><hr><table>${d.items.map(x=>`<tr><td>${esc(x.name)} × ${x.qty}<br>${money(x.price)} / 件</td><td class="right">${money(x.qty*x.price)}</td></tr>`).join("")}</table><p class="right total">合计：${money(d.total)}</p><p>备注：${esc(d.notes||"-")}</p><hr><div class="center">谢谢惠顾！ Thank you</div></div>`}
window.viewDoc=id=>{
toast("查看按钮已启动");
let d=db.docs.find(x=>x.id===id);
if(!d)return;

let area=$("printArea");
area.innerHTML=`
<div style="background:white;color:black;padding:15px;max-width:420px;margin:auto">
${receiptHTML(d)}
<div style="text-align:center;margin-top:15px">
<button onclick="window.printDoc('${d.id}')">打印 / PDF</button>
<button onclick="document.getElementById('printArea').innerHTML=''">关闭单据</button>
</div>
</div>`;
toast("单据内容已写入");
area.scrollIntoView({behavior:"smooth"});
};
window.printDoc=id=>{
let d=db.docs.find(x=>x.id===id);
if(!d)return;
$("printArea").innerHTML=receiptHTML(d);

if(window.AndroidBridge && window.AndroidBridge.printPage){
    window.AndroidBridge.printPage();
}else{
    window.print();
}
};
$("saveSettings").onclick=()=>{db.settings={bizName:$("bizName").value.trim()||"椰酒哥Sam 椰花露",bizPhone:$("bizPhone").value.trim(),bizAddress:$("bizAddress").value.trim(),paperWidth:$("paperWidth").value};persist();toast("设置已保存")};
$("exportData").onclick=()=>{
    const json = JSON.stringify(db, null, 2);

    if (window.AndroidBridge && typeof window.AndroidBridge.saveBackup === "function") {
        window.AndroidBridge.saveBackup(json);
        return;
    }

    const blob = new Blob([json], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "SAM-BUSINESS-backup-" + new Date().toISOString().slice(0,10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("importData").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.products)||!Array.isArray(x.customers)||!Array.isArray(x.docs))throw Error();db=x;persist();toast("备份恢复成功")}catch(err){toast("备份文件无效")}};
$("langBtn").onclick=()=>toast("第一版界面采用中文 + English 字段标注");
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

// SAM BUSINESS V2.0 enhancements. Existing localStorage key is intentionally unchanged.
window.addEventListener("load",()=>{const d=$("eDate");if(d&&!d.value)d.value=new Date().toISOString().slice(0,10)});
function renderExpenses(){const el=$("expenseList");if(!el)return;el.innerHTML=[...db.expenses].reverse().map(e=>`<div class="entry"><div><strong>${esc(e.name)}</strong><small>${esc(e.date)}</small></div><b>${money(e.amount)}</b></div>`).join("")||'<p class="hint">暂无支出记录。</p>'}
if($("saveExpense"))$("saveExpense").onclick=()=>{let name=$("eName").value.trim(),amount=Number($("eAmount").value),date=$("eDate").value;if(!name||!Number.isFinite(amount)||amount<=0||!date)return toast("请填写支出项目、正确金额和日期");db.expenses.push({id:crypto.randomUUID(),name,amount,date});$("eName").value="";$("eAmount").value="";persist();toast("支出已记录")};
// Replace invoice save handler: stock validation + automatic deduction only for sales documents.
$("saveInvoice").onclick=()=>{alert("保存按钮已启动");if(!cart.length)return toast("请先加入至少一个商品");let cust=db.customers.find(c=>c.id===$("invoiceCustomer").value),type=$("docType").value,total=cart.reduce((s,x)=>s+x.qty*x.price,0),paid=Number($("invoicePaid").value||0);if(!Number.isFinite(paid)||paid<0||paid>total)return toast("已收款金额必须介于 RM 0 和总额之间");if(type!=="Quotation"){for(const x of cart){let p=db.products.find(p=>p.id===x.productId);if(p&&Number(p.stock)<x.qty)return toast(`${p.name} 库存不足，目前只有 ${p.stock}`)}}let d={id:crypto.randomUUID(),no:"SAM-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+String(db.docs.length+1).padStart(3,"0"),type,date:$("invoiceDate").value,customerId:cust?.id||"",customerName:cust?.name||"散客",items:cart.map(x=>({...x})),total,paid,status:paid>=total?"已付款":paid>0?"部分付款":"未付款",notes:$("invoiceNotes").value};db.docs.push(d);if(type!=="Quotation"){for(const x of cart){let p=db.products.find(p=>p.id===x.productId);if(p)p.stock-=x.qty}}cart=[];$("invoiceNotes").value="";$("invoicePaid").value="0";renderCart();persist();tab("records");toast("单据保存成功，库存已更新")};
// Add a safe payment collection action to each existing document row.
const oldRenderRecords=renderRecords;
renderRecords=function(){oldRenderRecords();document.querySelectorAll('#recordList .entry').forEach((el,i)=>{const d=[...db.docs].reverse()[i];if(!d||d.type==="Quotation")return;const b=document.createElement('button');b.textContent="收款";b.onclick=()=>{let remain=Math.max(0,d.total-(d.paid||0));if(!remain)return toast("此单据已结清");let v=prompt(`尚欠 ${money(remain)}。输入本次收款金额：`,remain.toFixed(2));if(v===null)return;let n=Number(v);if(!Number.isFinite(n)||n<=0||n>remain)return toast("收款金额无效");d.paid=Number(d.paid||0)+n;d.status=d.paid>=d.total?"已付款":"部分付款";persist();toast("收款记录已更新")};const actions=el.querySelector('.actions');if(actions)actions.insertBefore(b,actions.firstChild);});};


// SAM BUSINESS V2.1: PIN-protected profit report. The existing data key stays unchanged.
async function pinDigest(pin,salt){
 if(!window.crypto?.subtle)throw new Error("此浏览器不支持安全PIN验证，请使用HTTPS版Chrome");
 const bytes=new TextEncoder().encode(salt+":"+pin);
 const hash=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
function renderPinUI(){
 const first=$("pinFirstSetup"),unlock=$("pinUnlock"),report=$("profitReport");
 if(!first||!unlock||!report)return;
 const hasPin=!!db.settings.profitPinHash;
 first.hidden=hasPin;unlock.hidden=!hasPin||profitUnlocked;report.hidden=!hasPin||!profitUnlocked;
 if(profitUnlocked)renderProfitReport();
}
function renderProfitReport(){
 const docs=db.docs.filter(d=>d.type!=="Quotation");
 const revenue=docs.reduce((s,d)=>s+Number(d.total||0),0);
 const cost=docs.reduce((s,d)=>s+(d.items||[]).reduce((a,x)=>a+Number(x.costPrice||0)*Number(x.qty||0),0),0);
 const expenses=db.expenses.reduce((s,e)=>s+Number(e.amount||0),0);
 const gross=revenue-cost,net=gross-expenses;
 $("reportGross").textContent=money(gross);
 $("reportExpenses").textContent=money(expenses);
 $("reportNet").textContent=money(net);
}
function validPin(v){return /^\d{6}$/.test(v)}
function renderClearPinUI(){
 const setup=$("clearPinSetup");
 const unlock=$("clearPinUnlock");
 const clearBtn=$("clearData");
 if(!setup||!unlock||!clearBtn)return;
 const hasPin=!!db.settings.clearPinHash;
 setup.hidden=hasPin;
 unlock.hidden=!hasPin;
 clearBtn.disabled=!hasPin;
 $("clearPinFinalConfirm").hidden=true;
}

$("clearData").onclick=()=>{
 $("clearPinUnlock").hidden=false;
 $("clearPinFinalConfirm").hidden=true;
 $("clearPinEntry").value="";
};

$("saveClearPin").onclick=async()=>{
 const a=$("clearPin1").value;
 const b=$("clearPin2").value;
 if(!validPin(a)||!validPin(b))return toast("密码必须是6位数字");
 if(a!==b)return toast("两次输入的密码不一致");
 try{
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,"0")).join("");
  db.settings.clearPinSalt=salt;
  db.settings.clearPinHash=await pinDigest(a,salt);
  $("clearPin1").value="";
  $("clearPin2").value="";
  persist();
  renderClearPinUI();
  toast("清除资料密码设置成功");
 }catch(e){toast(e.message||"设置密码失败")}
};

$("verifyClearPin").onclick=async()=>{
 const pin=$("clearPinEntry").value;
 if(!validPin(pin))return toast("请输入6位数字密码");
 try{
  const digest=await pinDigest(pin,db.settings.clearPinSalt||"");
  if(digest!==db.settings.clearPinHash)return toast("密码错误，请重试");
  $("clearPinEntry").value="";
  $("clearPinUnlock").hidden=true;
  $("clearPinFinalConfirm").hidden=false;
  toast("密码正确，请再次确认");
 }catch(e){toast(e.message||"验证失败")}
};

$("cancelClearData").onclick=()=>{
 $("clearPinFinalConfirm").hidden=true;
 $("clearPinUnlock").hidden=true;
 $("clearPinEntry").value="";
};

$("confirmClearData").onclick=()=>{
 db.products=[];
 db.customers=[];
 db.docs=[];
 db.expenses=[];
 cart=[];
 persist();
 renderCart();
 $("clearPinFinalConfirm").hidden=true;
 toast("本机业务资料已清除，公司设置及密码已保留");
};
$("savePinSetup").onclick=async()=>{
 const a=$("pinNew1").value,b=$("pinNew2").value;
 if(!validPin(a)||!validPin(b))return toast("PIN必须是6位数字");
 if(a!==b)return toast("两次输入的PIN不一致");
 try{const salt=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,"0")).join("");db.settings.profitPinSalt=salt;db.settings.profitPinHash=await pinDigest(a,salt);profitUnlocked=true;$("pinNew1").value=$("pinNew2").value="";persist();toast("PIN设置成功，利润报表已解锁")}catch(e){toast(e.message||"PIN设置失败")}
};
$("unlockProfit").onclick=async()=>{
 const pin=$("pinEntry").value;if(!validPin(pin))return toast("请输入6位数字PIN");
 try{const digest=await pinDigest(pin,db.settings.profitPinSalt||"");if(digest!==db.settings.profitPinHash)return toast("PIN错误，请重试");profitUnlocked=true;$("pinEntry").value="";renderPinUI();toast("验证成功") }catch(e){toast(e.message||"验证失败")}
};
$("lockProfit").onclick=()=>{profitUnlocked=false;$("pinChangeArea").hidden=true;renderPinUI();toast("利润报表已锁定")};
$("showPinChange").onclick=()=>{$("pinChangeArea").hidden=!$("pinChangeArea").hidden};
$("savePinChange").onclick=async()=>{
 const current=$("pinCurrent").value,a=$("pinChange1").value,b=$("pinChange2").value;
 if(!validPin(current)||!validPin(a)||!validPin(b))return toast("所有PIN都必须是6位数字");
 try{const old=await pinDigest(current,db.settings.profitPinSalt||"");if(old!==db.settings.profitPinHash)return toast("当前PIN不正确");if(a!==b)return toast("两次输入的新PIN不一致");const salt=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,"0")).join("");db.settings.profitPinSalt=salt;db.settings.profitPinHash=await pinDigest(a,salt);$("pinCurrent").value=$("pinChange1").value=$("pinChange2").value="";persist();$("pinChangeArea").hidden=true;toast("PIN已修改成功")}catch(e){toast(e.message||"修改PIN失败")}
};

renderClearPinUI();
render();renderCart();
