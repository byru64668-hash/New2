'use strict';
const $=id=>document.getElementById(id);
const KEYS={items:'st_items',logs:'st_history',reports:'st_reports',theme:'st_theme',sound:'st_sound'};
let items=read(KEYS.items,[]),logs=read(KEYS.logs,[]),reports=read(KEYS.reports,[]),mode='Guest',editingId=null,detectedChairCount=null,model=null,scanImage=null,detectedItemName=null,detectedCategory=null;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}}
function write(){localStorage.setItem(KEYS.items,JSON.stringify(items));localStorage.setItem(KEYS.logs,JSON.stringify(logs));localStorage.setItem(KEYS.reports,JSON.stringify(reports));render()}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function isAdmin(){return mode==='Admin'}
function adminOnly(){if(!isAdmin()){alert('This feature is available in Admin Mode.');return false}return true}
function log(message){logs.unshift({date:new Date().toLocaleString(),mode,message});logs=logs.slice(0,500)}
function startMode(next){mode=next;$('modeGate').classList.add('hidden');$('appMain').classList.remove('hidden');$('bottomNav').classList.remove('hidden');$('modeLabel').textContent=mode+' Mode';document.querySelectorAll('.adminOnly').forEach(el=>el.classList.toggle('hidden',!isAdmin()));$('modeSwitch').textContent='Switch Mode';nav('dashboard');render()}
$('guestMode').onclick=()=>startMode('Guest');$('adminMode').onclick=()=>{alert('Admin Mode has no password. Anyone with access to this app can select it.');startMode('Admin')};$('modeSwitch').onclick=()=>{$('appMain').classList.add('hidden');$('bottomNav').classList.add('hidden');$('modeGate').classList.remove('hidden')};
function nav(id){if(!isAdmin()&&!['dashboard','inventory'].includes(id)){alert('Guest Mode is view-only.');return}document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$(id)?.classList.add('active');window.scrollTo(0,0);render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)nav(b.dataset.go)});
$('themeBtn').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem(KEYS.theme,document.body.classList.contains('dark')?'dark':'light');$('themeBtn').textContent=document.body.classList.contains('dark')?'☀️':'🌙'};
if(localStorage.getItem(KEYS.theme)==='dark'){document.body.classList.add('dark');$('themeBtn').textContent='☀️'}
let sound=localStorage.getItem(KEYS.sound)!=='off';$('soundBtn').textContent=sound?'🔊':'🔇';$('soundBtn').onclick=()=>{sound=!sound;localStorage.setItem(KEYS.sound,sound?'on':'off');$('soundBtn').textContent=sound?'🔊':'🔇'};document.addEventListener('pointerdown',e=>{if(sound&&e.target.closest('button')){const a=$('clickAudio');if(a){a.currentTime=0;a.play().catch(()=>{})}}});
function fillSelect(el,values,placeholder){el.innerHTML=`<option value="">${placeholder}</option>`+values.map(v=>`<option>${safe(v)}</option>`).join('')}
const itemCatalog={
 'ICT Equipment':['Desktop Computer','Laptop','Monitor','Keyboard','Mouse','Printer','Scanner','Router','Network Switch','Projector','Webcam','Headset','Speakers','Microphone','UPS','External Hard Drive','USB Flash Drive'],
 'Furniture':['Monoblock Chair','Wooden Chair','Student Desk','Teacher Table','Office Table','Office Chair','Filing Cabinet','Bookshelf','Storage Cabinet','Computer Table','Long Bench'],
 'Electrical Equipment':['Electric Fan','Wall Fan','Stand Fan','LED Bulb','Fluorescent Lamp','Extension Cord','Power Strip','Automatic Voltage Regulator (AVR)','Circuit Breaker','Emergency Light'],
 'Classroom Supplies':['Whiteboard','Blackboard','Whiteboard Marker','Board Eraser','Chalk','Stapler','Staple Wire','Bond Paper','Manila Paper','Folder','Ballpen','Pencil','Ruler','Scissors','Glue'],
 'Sports Equipment':['Basketball','Volleyball','Football','Badminton Racket','Shuttlecock','Volleyball Net','Badminton Net','Whistle','Sports Cone','Scoreboard'],
 'Cleaning Equipment':['Broom','Dustpan','Mop','Mop Bucket','Floor Brush','Toilet Brush','Trash Bin','Garbage Bag','Cleaning Cart','Water Pail','Squeegee'],
 'Maintenance Tools':['Hammer','Flat Screwdriver','Phillips Screwdriver','Screwdriver Set','Combination Pliers','Long Nose Pliers','Adjustable Wrench','Measuring Tape','Hacksaw','Hand Saw','Paintbrush','Paint Roller','Ladder','Toolbox','Utility Knife'],
 'Laboratory Equipment':['Microscope','Beaker','Test Tube','Test Tube Rack','Graduated Cylinder','Alcohol Lamp','Laboratory Goggles','Digital Weighing Scale','Thermometer'],
 'Library Resources':['Textbook','Reference Book','Dictionary','Encyclopedia','Story Book','Reading Module'],
 'Safety and First Aid':['First Aid Kit','Fire Extinguisher','Fire Blanket','Safety Goggles','Protective Gloves','Warning Sign','Emergency Whistle']
};
const category=$('category');
fillSelect(category,Object.keys(itemCatalog),'Choose equipment category');
$('category').onchange=()=>{const list=itemCatalog[$('category').value]||[];fillSelect($('specific'),list,list.length?'Choose specific item':'Choose a category first');$('specific').disabled=!list.length;$('itemName').value='';};
$('specific').onchange=()=>{$('itemName').value=$('specific').value};
$('itemForm').onsubmit=e=>{e.preventDefault();if(!adminOnly())return;const qty=Math.max(1,Number($('quantity').value)||1);const data={id:$('itemId').value.trim(),macro:$('category').value,micro:$('category').value,category:$('category').value,specific:$('specific').value,name:$('itemName').value.trim(),qty,available:qty,borrowed:0,repair:0,missing:0,condition:$('condition').value,location:$('location').value,responsible:$('responsible').value,remarks:$('remarks').value.trim(),updated:new Date().toISOString()};if(!data.id||!data.name)return;if(items.some(x=>x.id.toLowerCase()===data.id.toLowerCase()&&x.id!==editingId)){alert('That Item ID already exists.');return}if(editingId){const old=items.find(x=>x.id===editingId);if(old){Object.assign(old,data,{available:Math.max(0,qty-old.borrowed-old.repair-old.missing)});log('Edited '+data.name)}}else{items.push(data);log('Added '+data.name+' (quantity '+qty+')')}editingId=null;e.target.reset();$('quantity').value=1;$('category').value='';fillSelect($('specific'),[],'Choose a category first');$('specific').disabled=true;$('formTitle').textContent='Add Inventory Item';write();nav('inventory')};
function render(){const sum=k=>items.reduce((n,x)=>n+(Number(x[k])||0),0);$('total').textContent=sum('qty');$('available').textContent=sum('available');$('borrowed').textContent=sum('borrowed');$('repair').textContent=sum('repair');$('missing').textContent=sum('missing');$('stockText').textContent=items.length?`${items.length} inventory record(s) saved`:'No inventory records yet';renderInventory();renderReports();renderHistory();fillReportItems()}
function renderInventory(){const q=($('search').value||'').toLowerCase();const visible=items.filter(x=>[x.id,x.name,x.macro,x.micro,x.specific,x.category,x.location].join(' ').toLowerCase().includes(q));$('inventoryList').innerHTML=visible.length?visible.map(x=>`<article class="item"><div class="itemTop"><div><div class="itemName">${safe(x.name)}</div><div class="meta">${safe(x.id)} · ${safe(x.category||x.macro||'School Equipment')} → ${safe(x.specific||x.name)}<br>${safe(x.location)} · ${safe(x.condition)}</div></div><span class="tag">Qty ${x.qty}</span></div><div class="meta">Available: <b>${x.available}</b> · Borrowed: <b>${x.borrowed}</b> · Repair: <b>${x.repair}</b> · Missing: <b>${x.missing}</b></div>${isAdmin()?`<div class="actions"><button data-act="borrow" data-id="${safe(x.id)}">Borrow 1</button><button data-act="return" data-id="${safe(x.id)}">Return 1</button><button data-act="repair" data-id="${safe(x.id)}">Send to Repair</button><button data-act="missing" data-id="${safe(x.id)}">Mark Missing</button><button data-act="found" data-id="${safe(x.id)}">Mark Found</button><button data-act="edit" data-id="${safe(x.id)}">Edit</button><button data-act="delete" data-id="${safe(x.id)}">Delete</button></div>`:''}</article>`).join(''):'<div class="empty">No matching inventory items.</div>'}
$('search').oninput=renderInventory;
$('inventoryList').onclick=e=>{const b=e.target.closest('[data-act]');if(!b||!adminOnly())return;const x=items.find(i=>i.id===b.dataset.id);if(!x)return;const act=b.dataset.act;if(act==='borrow'){if(x.available<1){alert('No available stock.');return}x.available--;x.borrowed++;log('Borrowed 1 '+x.name)}else if(act==='return'){if(x.borrowed<1){alert('No borrowed stock to return.');return}x.borrowed--;x.available++;log('Returned 1 '+x.name)}else if(act==='repair'){if(x.available<1){alert('No available item to send for repair.');return}x.available--;x.repair++;log('Sent 1 '+x.name+' for repair')}else if(act==='missing'){if(x.available<1){alert('No available item to mark missing.');return}x.available--;x.missing++;log('Marked 1 '+x.name+' missing')}else if(act==='found'){if(x.missing<1){alert('No missing item to mark found.');return}x.missing--;x.available++;log('Marked 1 '+x.name+' found')}else if(act==='delete'){if(!confirm('Delete this inventory record?'))return;items=items.filter(i=>i!==x);log('Deleted '+x.name)}else if(act==='edit'){editingId=x.id;$('formTitle').textContent='Edit Inventory Item';$('itemId').value=x.id;const savedName=x.specific||x.name||'';const inferredCategory=x.category||Object.keys(itemCatalog).find(k=>itemCatalog[k].includes(savedName))|| (itemCatalog[x.macro]?x.macro:'ICT Equipment');$('category').value=inferredCategory;$('category').dispatchEvent(new Event('change'));$('specific').value=savedName;$('itemName').value=x.name;$('quantity').value=x.qty;$('condition').value=x.condition;$('location').value=x.location;$('responsible').value=x.responsible;$('remarks').value=x.remarks||'';nav('add');return}write()};
function fillReportItems(){$('reportItem').innerHTML='<option value="">Choose item</option>'+items.map(x=>`<option value="${safe(x.id)}">${safe(x.name)} (${safe(x.id)})</option>`).join('')}
$('reportForm').onsubmit=e=>{e.preventDefault();if(!adminOnly())return;reports.unshift({item:$('reportItem').value,text:$('reportText').value.trim(),date:new Date().toLocaleString()});log('Created an inventory report');$('reportText').value='';write()};
function renderReports(){$('reportsList').innerHTML=reports.length?reports.map(r=>`<div class="report"><b>${safe(items.find(x=>x.id===r.item)?.name||r.item||'General report')}</b><div class="meta">${safe(r.date)}</div>${safe(r.text)}</div>`).join(''):'<div class="empty">No reports yet.</div>'}
function renderHistory(){$('historyList').innerHTML=logs.length?logs.slice(0,100).map(l=>`<div class="history"><b>${safe(l.date||'')}</b><div>${safe(l.message||l)}</div><small>${safe(l.mode||'')}</small></div>`).join(''):'<div class="empty">No transactions recorded yet.</div>'}
$('backupBtn').onclick=()=>{if(!adminOnly())return;download('SchoolTrack-EAPIHS-Backup.json',JSON.stringify({items,reports,logs,version:2},null,2),'application/json')};
function download(name,content,type){const a=document.createElement('a');const u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('restoreFile').onchange=e=>{if(!adminOnly()){e.target.value='';return}const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(!Array.isArray(d.items)||!Array.isArray(d.logs)||!Array.isArray(d.reports))throw Error('bad');if(!confirm('Replace current inventory, reports, and history with this backup?'))return;items=d.items;logs=d.logs;reports=d.reports;write();alert('Backup restored.')}catch{alert('This backup file is invalid. No data was changed.')}finally{e.target.value=''}};reader.readAsText(f)};
$('csvBtn').onclick=()=>{if(!adminOnly())return;const rows=[['Item ID','Item Name','Category','Specific','Quantity','Available','Borrowed','Repair','Missing','Condition','Location','Responsible'],...items.map(x=>[x.id,x.name,x.category||x.macro,x.specific,x.qty,x.available,x.borrowed,x.repair,x.missing,x.condition,x.location,x.responsible])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download('SchoolTrack-Inventory.csv',csv,'text/csv')};
$('clearBtn').onclick=()=>{if(!adminOnly())return;if(confirm('Delete ALL inventory, reports, and history from this device?')){items=[];reports=[];logs=[];write()}};
// Multi-item photo scanner. COCO-SSD can detect only its supported everyday object classes;
// item names are mapped to those classes and are never presented as universal recognition.
const scanMap={
 'Furniture':{'Monoblock Chair':'chair','Wooden Chair':'chair','Office Chair':'chair'},
 'ICT Equipment':{'Laptop':'laptop','Keyboard':'keyboard','Mouse':'mouse','Monitor / TV Screen':'tv','Remote Control':'remote'},
 'Sports Equipment':{'Basketball':'sports ball','Volleyball':'sports ball','Football':'sports ball','Badminton Racket':'tennis racket','Baseball Bat':'baseball bat'},
 'Classroom Supplies':{'Textbook':'book','Reference Book':'book','Dictionary':'book','Scissors':'scissors','Wall Clock':'clock','Drinking Cup':'cup','Bowl':'bowl','School Backpack':'backpack','Water Bottle':'bottle'},
 'Library Resources':{'Textbook':'book','Reference Book':'book','Dictionary':'book','Story Book':'book'},
 'Safety and First Aid':{}
};
fillSelect($('scanCategory'),Object.keys(scanMap),'Choose category');
$('scanCategory').onchange=()=>{const opts=scanMap[$('scanCategory').value]||{};fillSelect($('scanItem'),Object.keys(opts),'Choose supported item');$('scanItem').disabled=!Object.keys(opts).length;resetScan('Choose a specific item, then take or upload a photo.')};
$('scanItem').onchange=()=>resetScan('Ready to scan '+$('scanItem').value+'. Take or upload a clear photo.');
function resetScan(message){detectedChairCount=null;detectedItemName=null;detectedCategory=null;$('confirmScan').disabled=true;$('detectedCount').textContent='—';$('scanStatus').textContent=message;$('scanPreview').classList.add('hidden');$('scanPhoto').value=''}
$('scanPhoto').onchange=async e=>{
 if(!adminOnly())return;
 const file=e.target.files[0];if(!file)return;
 const categoryName=$('scanCategory').value,itemName=$('scanItem').value,targetClass=(scanMap[categoryName]||{})[itemName];
 if(!targetClass){$('scanStatus').textContent='Choose a supported category and item first.';return}
 const img=new Image();img.src=URL.createObjectURL(file);$('scanPreview').classList.remove('hidden');$('confirmScan').disabled=true;detectedChairCount=null;$('detectedCount').textContent='…';$('scanStatus').textContent='Loading image-recognition model and scanning. First use requires internet.';
 try{
  await img.decode();scanImage=img;const canvas=$('scanPreview'),ctx=canvas.getContext('2d');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;ctx.drawImage(img,0,0);
  if(!window.cocoSsd||!window.tf)throw Error('Scanner libraries are unavailable. Check internet and reload the app.');
  if(!model){await tf.ready();model=await cocoSsd.load({base:'lite_mobilenet_v2'})}
  const predictions=await model.detect(img);
  const hits=predictions.filter(p=>p.class===targetClass&&p.score>=0.40);
  hits.forEach((p,i)=>{const [x,y,w,h]=p.bbox;ctx.lineWidth=Math.max(3,canvas.width/250);ctx.strokeStyle='#00a65a';ctx.strokeRect(x,y,w,h);ctx.fillStyle='#00a65a';ctx.font=`bold ${Math.max(16,canvas.width/45)}px Arial`;ctx.fillText(`${itemName} ${Math.round(p.score*100)}%`,x,Math.max(22,y-5))});
  detectedChairCount=hits.length;detectedItemName=itemName;detectedCategory=categoryName;$('detectedCount').textContent=String(hits.length);
  $('scanStatus').textContent=hits.length?`Detected ${hits.length} possible ${itemName}(s). Green boxes show model detections. Please inspect the photo; the model recognizes the general class “${targetClass}” and cannot verify the exact school-item subtype.`:`No ${itemName} objects were confidently detected. Try a clearer, brighter photo with less overlap.`;
  $('confirmScan').disabled=hits.length===0;
 }catch(err){$('scanStatus').textContent=err.message||'Could not scan this photo. Try again with a clearer image and internet connection.';$('detectedCount').textContent='—'}finally{URL.revokeObjectURL(img.src)}
};
$('confirmScan').onclick=()=>{
 if(!adminOnly()||!detectedChairCount||!detectedItemName)return;
 const name=detectedItemName,categoryName=detectedCategory,location=$('scanLocation').value,count=detectedChairCount;
 const existing=items.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.location===location);
 if(existing){existing.qty+=count;existing.available+=count;existing.updated=new Date().toISOString();log(`Scanner confirmed: added ${count} ${name}(s) to ${location}; new quantity ${existing.qty}`)}
 else{const id='SCAN-'+Date.now().toString().slice(-7);items.push({id,name,macro:categoryName,micro:categoryName,category:categoryName,specific:name,qty:count,available:count,borrowed:0,repair:0,missing:0,condition:'Working',location,responsible:'Property Custodian',remarks:'Added from photo scanner; general object class detection confirmed by administrator.',updated:new Date().toISOString()});log(`Scanner confirmed: created ${name} inventory record with quantity ${count}`)}
 write();$('scanStatus').textContent=`Saved ${count} ${name}(s) to inventory. Review the updated total on the Inventory page.`;$('confirmScan').disabled=true;detectedChairCount=null;$('detectedCount').textContent='Saved';
};
// Keep app usable if TensorFlow scripts are blocked; scanning will display a clear error rather than pretend to count.
render();
window.addEventListener('load',()=>setTimeout(()=>$('loadingScreen')?.classList.add('loaded'),850));
