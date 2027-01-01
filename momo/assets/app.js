/* MOMO MARKET — نموذج تجريبي: كود واحد وتلات مداخل (عميل / تاجر / أدمن). الداتا في localStorage. */
(function(){
var DK='momo_db_v1',CK='momo_cart_v1',SK='momo_sess_v1';
var HOLD=72*3600e3, DEL=20, FREE=500, MINW=100;
var RET=14*24*3600e3, EXCH=3*24*3600e3;
var SEC=[['grocery','بقالة','🛒'],['produce','خضار وفاكهة','🥬'],['dairy','ألبان وأجبان','🥛'],['bakery','مخبوزات','🥖'],['drinks','مشروبات','🥤'],['mobile','موبايلات وإكسسوار','📱'],['home','أدوات منزلية','🏠'],['care','عناية شخصية','🧴']];
function uid(p){return (p||'id')+'-'+Math.random().toString(36).slice(2,8)}
function money(n){return (Math.round(n*100)/100).toLocaleString('en-US')+' ج.م'}
function secName(id){for(var i=0;i<SEC.length;i++)if(SEC[i][0]===id)return SEC[i][1];return 'قسم'}
function secIcon(id){for(var i=0;i<SEC.length;i++)if(SEC[i][0]===id)return SEC[i][2];return '📦'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function ago(t){var m=Math.floor((Date.now()-t)/60000);if(m<1)return 'دلوقتي';if(m<60)return 'من '+m+' دقيقة';var h=Math.floor(m/60);if(h<24)return 'من '+h+' ساعة';return 'من '+Math.floor(h/24)+' يوم'}
function dt(t){var d=new Date(t);return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}
function toast(m){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},2600)}

function seed(){
 var t=Date.now(),H=36e5,D=24*H;
 var m=[{id:'m1',store:'سوبر ماركت النور',owner:'أحمد سمير',phone:'01001234567',commission:10,wallet:'01001234567'},
        {id:'m2',store:'بيت الكيك',owner:'منى حسن',phone:'01112345678',commission:12,wallet:'01112345678'},
        {id:'m3',store:'موبايلات مصر',owner:'كريم فؤاد',phone:'01223456789',commission:8,wallet:'01223456789'}];
 var p=[['p1','m1','زيت عافية ١ لتر','grocery',75,85,40,'🫒'],['p2','m1','أرز مصري ٥ كيلو','grocery',120,0,25,'🍚'],['p3','m1','سكر ١ كيلو','grocery',38,0,60,'🍬'],
        ['p4','m1','طماطم بلدي ١ كيلو','produce',18,0,30,'🍅'],['p5','m1','موز مستورد ١ كيلو','produce',32,0,20,'🍌'],['p6','m1','لبن جهينة ١ لتر','dairy',42,0,50,'🥛'],
        ['p7','m2','تورتة شوكولاتة ٨ أفراد','bakery',280,320,6,'🎂'],['p8','m2','كرواسون بالجبنة ٤ قطع','bakery',65,0,15,'🥐'],['p9','m2','كيك عسل بيتي','bakery',95,0,8,'🍰'],
        ['p10','m3','سماعة بلوتوث','mobile',450,600,12,'🎧'],['p11','m3','كابل شحن تايب سي','mobile',110,0,35,'🔌'],['p12','m3','شاحن سريع ٢٠ وات','mobile',220,0,18,'🔋'],
        ['p13','m1','مياه معدنية ١.٥ لتر','drinks',12,0,100,'💧'],['p14','m1','منظف أرضيات ١ لتر','home',55,0,22,'🧽'],['p15','m1','شامبو ٤٠٠ مل','care',95,0,14,'🧴']];
 var prods=p.map(function(x){return {id:x[0],merchantId:x[1],name:x[2],section:x[3],price:x[4],oldPrice:x[5]||0,stock:x[6],emoji:x[7],desc:x[2]+' — منتج تجريبي من تاجر مسجل في مومو.'}});
 function ord(code,mid,items,st,created,delivered){
  var mer=m.filter(function(x){return x.id===mid})[0],sub=0;
  var its=items.map(function(it){var pr=prods.filter(function(q){return q.id===it[0]})[0];sub+=pr.price*it[1];return{productId:pr.id,name:pr.name,emoji:pr.emoji,price:pr.price,qty:it[1]}});
  var dl=sub>=FREE?0:DEL;
  var o={id:uid('o'),code:code,merchantId:mid,status:st,items:its,subtotal:sub,delivery:dl,total:sub+dl,commission:Math.round(sub*mer.commission/100),
    customer:{name:'محمد عبد الله',phone:'01000000001',gov:'القاهرة',area:'العبور - الحي الثالث',details:'عمارة ١٢ - الدور التاني - شقة ٥',notes:''},
    createdAt:created,confirmedAt:st==='new'?null:created+15*6e4,deliveredAt:delivered||null,returnReason:null,refundMethod:null};
  return o;
 }
 var orders=[ord('MM-1041','m1',[['p1',2],['p3',1],['p13',3]],'new',t-18*6e4),
             ord('MM-1040','m2',[['p7',1],['p8',2]],'confirmed',t-3*H),
             ord('MM-1038','m1',[['p2',1],['p6',2],['p15',1]],'delivered',t-5*D,t-5*D+4*H),
             ord('MM-1039','m3',[['p10',1],['p11',1]],'delivered',t-10*H,t-9*H)];
 return {merchants:m,products:prods,orders:orders};
}
var DB;try{DB=JSON.parse(localStorage.getItem(DK))}catch(e){DB=null}
if(!DB||!DB.merchants){DB=seed();save()}
function save(){try{localStorage.setItem(DK,JSON.stringify(DB))}catch(e){}}
function resetAll(){localStorage.removeItem(DK);localStorage.removeItem(CK);localStorage.removeItem(SK);location.reload()}
function mer(id){return DB.merchants.filter(function(m){return m.id===id})[0]||null}
function prod(id){return DB.products.filter(function(p){return p.id===id})[0]||null}
function cart(){try{return JSON.parse(localStorage.getItem(CK))||[]}catch(e){return[]}}
function setCart(c){localStorage.setItem(CK,JSON.stringify(c))}
function ccount(){return cart().reduce(function(a,i){return a+i.qty},0)}
function addCart(pid,q){var c=cart(),f=0;c.forEach(function(i){if(i.productId===pid){i.qty+=q||1;f=1}});if(!f)c.push({productId:pid,qty:q||1});setCart(c);return c}
function setQty(pid,q){var c=cart();c.forEach(function(i){if(i.productId===pid)i.qty=q});setCart(c.filter(function(i){return i.qty>0}))}
function cartDet(){return cart().map(function(i){var p=prod(i.productId);return p?{p:p,qty:i.qty,line:p.price*i.qty}:null}).filter(Boolean)}
function sess(){try{return JSON.parse(localStorage.getItem(SK))||{}}catch(e){return{}}}
function setSess(s){localStorage.setItem(SK,JSON.stringify(s))}
function wallet(mid){var pend=0,avail=0,sales=0,com=0,run=0,list=DB.orders.filter(function(o){return o.merchantId===mid});
 list.forEach(function(o){if(o.status==='new'||o.status==='confirmed')run+=o.subtotal;if(o.status!=='delivered')return;var net=o.subtotal-o.commission;sales+=o.subtotal;com+=o.commission;if(Date.now()-o.deliveredAt<HOLD)pend+=net;else avail+=net});
 return {pending:pend,available:avail,sales:sales,commission:com,running:run,orders:list}}

/* ================= مدخل العميل ================= */
var CLI=(function(){
var st={view:'home',section:null,product:null,q:'',sort:'new',order:null,done:[],retOpen:null,pq:1},root;
function nav(a){var n=ccount(),it=[['home','🏠','الرئيسية'],['sections','🗂️','الأقسام'],['cart','🧺','السلّة'],['orders','🧾','طلباتي'],['account','👤','حسابي']];
 return '<div class="nav">'+it.map(function(x){return '<button data-act="go" data-id="'+x[0]+'" class="'+(a===x[0]?'on':'')+'"><span class="ni">'+x[1]+'</span>'+x[2]+((x[0]==='cart'&&n)?'<span class="badge">'+n+'</span>':'')+'</button>'}).join('')+'</div>'}
function head(){return '<div class="topbar"><div class="brand"><span class="dot">🛍️</span> MOMO <small>ماركت</small></div><div class="loc">📍 العبور، الحي الثالث</div></div>'}
function sb(v){return '<div class="searchbar"><span class="ico">🔍</span><input id="q" placeholder="دوّر على منتج أو تاجر" value="'+esc(v||'')+'"></div>'}
function pcard(p){var m=mer(p.merchantId)||{store:'مومو'};
 return '<div class="card"><div class="thumb" data-act="product" data-id="'+p.id+'">'+(p.oldPrice?'<span class="tag-off">خصم '+Math.round((1-p.price/p.oldPrice)*100)+'%</span>':'')+p.emoji+'</div><div class="body">'+
 '<div class="name" data-act="product" data-id="'+p.id+'">'+esc(p.name)+'</div><div class="store">'+esc(m.store)+'</div>'+
 '<div class="row"><div class="price">'+money(p.price)+(p.oldPrice?'<s>'+money(p.oldPrice)+'</s>':'')+'</div><button class="add" data-act="add" data-id="'+p.id+'">+</button></div></div></div>'}
function home(){return head()+sb('')+'<div class="banner">🚚 توصيل في نفس اليوم <b>·</b> الدفع كاش عند الاستلام <b>·</b> افتح واتفرج قبل ما تدفع</div>'+
 '<div class="chips">'+SEC.map(function(s){return '<button class="chip" data-act="section" data-id="'+s[0]+'">'+s[2]+' '+s[1]+'</button>'}).join('')+'</div>'+
 '<div class="sec-head"><h3>الأكثر مبيعًا</h3><a data-act="go" data-id="sections">كل الأقسام</a></div><div class="grid">'+DB.products.slice(0,8).map(pcard).join('')+'</div>'+nav('home')}
function sections(){return head()+sb('')+'<div class="sec-head"><h3>كل الأقسام</h3><span class="hint">'+SEC.length+' قسم</span></div><div class="list">'+
 SEC.map(function(s){var n=DB.products.filter(function(p){return p.section===s[0]}).length;
 return '<div class="item" data-act="section" data-id="'+s[0]+'"><div class="top"><div><div class="t">'+s[2]+' '+s[1]+'</div><div class="s">'+n+' منتج</div></div><div class="s">‹</div></div></div>'}).join('')+'</div>'+nav('sections')}
function sectionPage(){var s=SEC.filter(function(x){return x[0]===st.section})[0],l=DB.products.filter(function(p){return p.section===st.section});
 if(st.sort==='cheap')l.sort(function(a,b){return a.price-b.price});if(st.sort==='exp')l.sort(function(a,b){return b.price-a.price});
 return '<button class="back" data-act="go" data-id="sections">› رجوع للأقسام</button><div class="sec-head"><h3>'+(s?s[2]+' '+s[1]:'')+'</h3><span class="hint">'+l.length+' منتج</span></div>'+
 '<div class="tabs">'+[['new','الأحدث'],['cheap','الأرخص'],['exp','الأغلى']].map(function(o){return '<button data-act="sort" data-id="'+o[0]+'" class="'+(st.sort===o[0]?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div>'+
 (l.length?'<div class="grid">'+l.map(pcard).join('')+'</div>':'<div class="empty">مفيش منتجات هنا لسه</div>')+nav('sections')}
function searchPage(){var q=st.q.trim(),r=DB.products.filter(function(p){var m=mer(p.merchantId)||{store:''};return (p.name+' '+m.store+' '+secName(p.section)).indexOf(q)>-1});
 return head()+sb(st.q)+'<div class="sec-head"><h3>'+(q?'نتائج البحث':'اكتب اسم منتج أو تاجر')+'</h3><span class="hint">'+(q?r.length+' نتيجة':'')+'</span></div>'+
 (r.length?'<div class="grid">'+r.map(pcard).join('')+'</div>':(q?'<div class="empty">مفيش نتيجة لـ «'+esc(q)+'»</div>':''))+nav('home')}
function productPage(){var p=prod(st.product);if(!p)return home();var m=mer(p.merchantId)||{store:'مومو'};
 return '<button class="back" data-act="back">› رجوع</button><div class="hero">'+p.emoji+'</div><div class="p-title">'+esc(p.name)+'</div>'+
 '<div class="p-price">'+money(p.price)+(p.oldPrice?'<s>'+money(p.oldPrice)+'</s>':'')+'</div>'+
 '<div class="p-meta">🏪 '+esc(m.store)+' · متاح '+p.stock+' قطعة · '+secIcon(p.section)+' '+secName(p.section)+'</div>'+
 '<div class="p-desc">'+esc(p.desc)+'</div>'+
 '<div class="note"><b>افتح واتفرج قبل ما تدفع:</b> من حقك تفحص المنتج قبل الدفع للمندوب.</div>'+
 '<div class="sheet"><h4>الإرجاع والاسترداد</h4>'+
 '<div class="kv"><span>عيب أو مخالف للوصف أو منتج غلط</span><b>استرداد ١٤ يوم</b></div>'+
 '<div class="kv"><span>تغيير الرأي</span><b>مفيش استرداد</b></div>'+
 '<div class="kv"><span>استبدال مقاس (موضة)</span><b>٣ أيام</b></div>'+
 '<div class="kv"><span>الاسترداد</span><b>كاش ٧ أيام عمل أو رصيد +٥٪</b></div>'+
 '<div class="kv"><span>المدة من</span><b>التسليم المسجل</b></div></div>'+
 '<div class="sheet"><h4>التوصيل</h4><div class="kv"><span>التوصيل</span><b>'+(p.price>=FREE?'مجاني':money(DEL))+'</b></div><div class="kv"><span>الدفع</span><b>كاش عند الاستلام</b></div></div>'+
 '<div class="sticky-buy"><div class="qty"><button data-act="pminus">−</button><span id="pq">'+st.pq+'</span><button data-act="pplus">+</button></div>'+
 '<button class="btn orange" data-act="padd" data-id="'+p.id+'">أضف للسلة · '+money(p.price*st.pq)+'</button></div>'}
function cartPage(){var it=cartDet();if(!it.length)return head()+'<div class="empty">🧺<br><br>السلّة فاضية<br><br><button class="btn ghost" style="width:auto;display:inline-block;padding:10px 22px" data-act="go" data-id="home">ابدأ التسوق</button></div>'+nav('cart');
 var sub=it.reduce(function(a,i){return a+i.line},0),dl=sub>=FREE?0:DEL;
 return head()+'<div class="sec-head"><h3>السلّة</h3><span class="hint">'+it.length+' صنف</span></div><div class="list">'+
 it.map(function(i){return '<div class="item"><div class="top"><div style="display:flex;gap:10px;align-items:center"><div style="font-size:28px">'+i.p.emoji+'</div><div><div class="t">'+esc(i.p.name)+'</div><div class="s">'+money(i.p.price)+' × '+i.qty+'</div></div></div>'+
 '<div class="qty"><button data-act="cminus" data-id="'+i.p.id+'">−</button><span>'+i.qty+'</span><button data-act="cplus" data-id="'+i.p.id+'">+</button></div></div>'+
 '<div class="divider"></div><div class="kv"><span>الإجمالي</span><b>'+money(i.line)+'</b></div></div>'}).join('')+'</div>'+
 '<div class="sheet"><div class="kv"><span>البضاعة</span><b>'+money(sub)+'</b></div><div class="kv"><span>التوصيل</span><b>'+(dl?money(dl):'مجاني')+'</b></div>'+
 '<div class="total"><span>الإجمالي</span><span>'+money(sub+dl)+'</span></div><div style="height:12px"></div><button class="btn" data-act="go" data-id="checkout">إتمام الأوردر</button></div>'+nav('cart')}
function checkoutPage(){var it=cartDet();if(!it.length)return cartPage();
 var sub=it.reduce(function(a,i){return a+i.line},0),dl=sub>=FREE?0:DEL,c=st.cust||{name:'محمد عبد الله',phone:'01000000001',gov:'القاهرة',area:'العبور - الحي الثالث',details:'عمارة ١٢ - الدور التاني - شقة ٥'};
 var govs=['القاهرة','الجيزة','القليوبية','الإسكندرية','الشرقية','الدقهلية'];
 return '<button class="back" data-act="go" data-id="cart">› رجوع للسلّة</button><div class="sec-head"><h3>إتمام الأوردر</h3></div>'+
 '<div class="sheet"><h4>بيانات التوصيل</h4><label>الاسم</label><input id="f-name" value="'+esc(c.name)+'"><label>الموبايل</label><input id="f-phone" value="'+esc(c.phone)+'" inputmode="tel">'+
 '<label>المحافظة</label><select id="f-gov">'+govs.map(function(g){return '<option'+(g===c.gov?' selected':'')+'>'+g+'</option>'}).join('')+'</select>'+
 '<label>المنطقة</label><input id="f-area" value="'+esc(c.area)+'"><label>تفاصيل العنوان</label><input id="f-details" value="'+esc(c.details)+'">'+
 '<label>وقت التسليم</label><select id="f-time"><option>أقرب وقت ممكن</option><option>من ٤ لـ ٦ مساءً</option><option>من ٨ لـ ١٠ مساءً</option></select>'+
 '<label>ملاحظات (اختياري)</label><input id="f-notes" placeholder="اتصل قبل الوصول"></div>'+
 '<div class="sheet"><h4>طريقة الدفع</h4><div class="item" style="box-shadow:none;border-color:var(--teal);background:#F1FBF9"><div class="top"><div><div class="t">💵 كاش عند الاستلام</div><div class="s">ادفع للمندوب بعد ما تفتح وتتفرج</div></div><span class="pill confirmed">متاح</span></div></div>'+
 '<div class="note" style="margin:10px 0 0"><b>افتح واتفرج قبل ما تدفع:</b> راجع المنتج قدام المندوب قبل الدفع.</div>'+
 '<div class="hint" style="margin-top:8px">النموذج ده مافيهوش دفع إلكتروني ولا كارت.</div></div>'+
 '<div class="sheet"><div class="kv"><span>البضاعة ('+it.length+' صنف)</span><b>'+money(sub)+'</b></div><div class="kv"><span>التوصيل</span><b>'+(dl?money(dl):'مجاني')+'</b></div>'+
 '<div class="total"><span>الإجمالي</span><span>'+money(sub+dl)+'</span></div><div style="height:12px"></div><button class="btn orange" data-act="place">تأكيد الأوردر</button>'+
 '<div class="hint" style="text-align:center;margin-top:8px">الأوردر بيتقسم على التجار تلقائيًا</div></div>'+nav('cart')}
function place(){var it=cartDet();if(!it.length)return;
 var v=function(id){var e=document.getElementById(id);return e?e.value:''};
 var name=v('f-name'),phone=v('f-phone'),gov=v('f-gov'),area=v('f-area'),det=v('f-details'),notes=v('f-notes');
 if(!name||!phone||!area){toast('كمّل الاسم والموبايل والمنطقة');return}
 st.cust={name:name,phone:phone,gov:gov,area:area,details:det};
 var g={};it.forEach(function(i){(g[i.p.merchantId]=g[i.p.merchantId]||[]).push(i)});
 var made=[];Object.keys(g).forEach(function(mid){var l=g[mid],m=mer(mid),sub=l.reduce(function(a,i){return a+i.line},0),dl=sub>=FREE?0:DEL;
  var o={id:uid('o'),code:'MM-'+(1042+DB.orders.length),merchantId:mid,status:'new',items:l.map(function(i){return{productId:i.p.id,name:i.p.name,emoji:i.p.emoji,price:i.p.price,qty:i.qty}}),
   subtotal:sub,delivery:dl,total:sub+dl,commission:Math.round(sub*(m?m.commission:10)/100),customer:{name:name,phone:phone,gov:gov,area:area,details:det,notes:notes},
   createdAt:Date.now(),confirmedAt:null,deliveredAt:null,returnReason:null,refundMethod:null};
  DB.orders.unshift(o);l.forEach(function(i){i.p.stock=Math.max(0,i.p.stock-i.qty)});made.push(o.code)});
 save();setCart([]);st.done=made;st.view='done';render();window.scrollTo(0,0)}
function donePage(){return '<div style="padding:46px 20px 20px;text-align:center"><div style="font-size:60px">✅</div><h2 style="margin:10px 0 4px">تم إرسال أوردرك</h2>'+
 '<p class="hint">'+(st.done.length>1?'الأوردر اتقسم على '+st.done.length+' تجار':'الأوردر وصل للتاجر')+' — الدفع كاش عند الاستلام.</p>'+
 '<div class="sheet" style="text-align:right;margin:16px 0">'+st.done.map(function(c){return '<div class="kv"><span>رقم الأوردر</span><b>'+c+'</b></div>'}).join('')+'</div>'+
 '<button class="btn" data-act="go" data-id="orders">تابع طلباتي</button><div style="height:10px"></div><button class="btn ghost" data-act="go" data-id="home">رجوع للرئيسية</button></div>'+nav('orders')}
function pill(s){var m={new:['جديد','new'],confirmed:['مؤكد','confirmed'],delivered:['اتسلّم','delivered'],rejected:['مرفوض','rejected'],ret:['مرتجع','ret']},x=m[s]||['جديد','new'];return '<span class="pill '+x[1]+'">'+x[0]+'</span>'}
function ordersPage(){var l=DB.orders.slice().sort(function(a,b){return b.createdAt-a.createdAt});
 if(!l.length)return head()+'<div class="empty">مفيش طلبات لسه</div>'+nav('orders');
 return head()+'<div class="sec-head"><h3>طلباتي</h3><span class="hint">'+l.length+' أوردر</span></div><div class="list">'+
 l.map(function(o){var m=mer(o.merchantId)||{store:''};return '<div class="item" data-act="order" data-id="'+o.id+'"><div class="top"><div><div class="t">'+o.code+' · '+money(o.total)+'</div>'+
 '<div class="s">'+esc(m.store)+' · '+o.items.length+' صنف · '+ago(o.createdAt)+'</div></div>'+pill(o.status)+'</div></div>'}).join('')+'</div>'+nav('orders')}
var REASONS=['عيب في المنتج','مخالف للوصف','منتج غلط','استبدال مقاس (موضة)','غيرت رأيي'];
function orderPage(){var o=DB.orders.filter(function(x){return x.id===st.order})[0];if(!o)return ordersPage();
 var m=mer(o.merchantId)||{store:''},step=o.status==='delivered'||o.status==='ret'?3:(o.status==='confirmed'?2:1);
 var left=o.deliveredAt?RET-(Date.now()-o.deliveredAt):0;
 var ret='';
 if(o.status==='delivered'){
  ret='<div class="sheet"><h4>الإرجاع والاسترداد</h4>'+
   '<div class="kv"><span>عيب / مخالف للوصف / منتج غلط</span><b>١٤ يوم من التسليم</b></div>'+
   '<div class="kv"><span>تغيير الرأي</span><b>مفيش استرداد</b></div>'+
   '<div class="kv"><span>استبدال مقاس (موضة)</span><b>٣ أيام</b></div>'+
   '<div class="hint" style="margin:6px 0">فاضل من ميعاد الاسترداد: '+Math.max(0,Math.ceil(left/864e5))+' يوم</div>';
  if(st.retOpen===o.id){
   ret+='<label>سبب الإرجاع</label><select id="r-reason">'+REASONS.map(function(r){return '<option>'+r+'</option>'}).join('')+'</select>'+
    '<label>طريقة الاسترداد</label><select id="r-refund"><option value="wallet">رصيد في المحفظة +٥٪ (الأسرع)</option><option value="cash">كاش خلال ٧ أيام عمل</option></select>'+
    '<div style="height:10px"></div><button class="btn" data-act="sendret" data-id="'+o.id+'">إرسال طلب الإرجاع</button>'+
    '<div style="height:8px"></div><button class="btn ghost sm" data-act="closeret">إلغاء</button>';
  } else {
   ret+='<div style="height:8px"></div><button class="btn ghost" data-act="openret" data-id="'+o.id+'">طلب إرجاع</button>';
  }
  ret+='</div>';
 }
 if(o.status==='ret'){
  ret='<div class="sheet"><h4>الإرجاع والاسترداد</h4><div class="kv"><span>السبب</span><b>'+esc(o.returnReason)+'</b></div>'+
   '<div class="kv"><span>الاسترداد</span><b>'+(o.refundMethod==='wallet'?'رصيد +٥٪ في المحفظة':'كاش خلال ٧ أيام عمل')+'</b></div>'+
   '<div class="hint">الطلب وصل الأدمن وهيتراجع قبل تنفيذ الاسترداد.</div></div>';
 }
 return '<button class="back" data-act="go" data-id="orders">› طلباتي</button><div class="sec-head"><h3>'+o.code+'</h3>'+pill(o.status)+'</div>'+
 '<div class="sheet"><h4>حالة الأوردر</h4><div class="step on"><span class="b"></span>تم الإرسال · '+dt(o.createdAt)+'</div>'+
 '<div class="step '+(step>=2?'on':'')+'"><span class="b"></span>'+(o.status==='rejected'?'التاجر رفض الأوردر':'التاجر أكد الأوردر')+'</div>'+
 '<div class="step '+(step>=3?'on':'')+'"><span class="b"></span>'+(o.deliveredAt?'اتسلّم · '+dt(o.deliveredAt):'في الطريق إليك')+'</div></div>'+
 '<div class="sheet"><h4>المنتجات</h4>'+o.items.map(function(i){return '<div class="kv"><span>'+i.emoji+' '+esc(i.name)+' × '+i.qty+'</span><b>'+money(i.price*i.qty)+'</b></div>'}).join('')+
 '<div class="divider"></div><div class="kv"><span>التوصيل</span><b>'+(o.delivery?money(o.delivery):'مجاني')+'</b></div>'+
 '<div class="total"><span>الإجمالي (كاش)</span><span>'+money(o.total)+'</span></div></div>'+
 '<div class="sheet"><h4>التوصيل</h4><div class="kv"><span>الاسم</span><b>'+esc(o.customer.name)+'</b></div><div class="kv"><span>الموبايل</span><b>'+esc(o.customer.phone)+'</b></div>'+
 '<div class="kv"><span>العنوان</span><b style="max-width:60%;text-align:left">'+esc(o.customer.gov+' - '+o.customer.area)+'</b></div><div class="kv"><span>التاجر</span><b>'+esc(m.store)+'</b></div></div>'+ret+nav('orders')}
function accountPage(){var c=st.cust||{name:'محمد عبد الله',phone:'01000000001'};
 return head()+'<div class="sec-head"><h3>حسابي</h3></div><div class="sheet"><div style="display:flex;gap:12px;align-items:center">'+
 '<div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--teal),#2FD3C0);color:#fff;display:grid;place-items:center;font-size:22px">👤</div>'+
 '<div><div class="t" style="font-weight:800">'+esc(c.name)+'</div><div class="s">'+esc(c.phone)+'</div></div></div><div class="divider"></div>'+
 '<div class="kv"><span>العنوان الافتراضي</span><b style="max-width:60%;text-align:left">العبور - الحي الثالث</b></div></div>'+
 '<div class="sheet"><h4>الشروط — الإرجاع والاسترداد</h4><div class="hint" style="line-height:1.9">'+
 '• استرداد في حالة واحدة: عيب في المنتج أو مخالف للوصف أو منتج غلط، خلال ١٤ يوم من التسليم المسجل.<br>'+
 '• تغيير الرأي: مفيش استرداد.<br>• استبدال مقاس في الموضة: ٣ أيام (اختياري للتاجر).<br>'+
 '• الفحص: من حق العميل يفتح ويتفرج قبل ما يدفع.<br>• الاسترداد: كاش خلال ٧ أيام عمل، أو رصيد في المحفظة بزيادة ٥٪.</div></div>'+
 '<div class="sheet"><h4>مداخل تانية على نفس الكود</h4><div class="hint" style="margin-bottom:8px">نفس الموقع، نفس الداتا، وكل مدخل ليه أيقونته ولونه.</div>'+
 '<div class="btn-row"><button class="btn ghost sm" data-act="link" data-id="../merchant/">مدخل التاجر</button><button class="btn dark sm" data-act="link" data-id="../admin/">مدخل الأدمن</button></div></div>'+
 '<div class="pad"><button class="btn ghost sm" data-act="reset">مسح بيانات النموذج</button><div class="hint" style="text-align:center;margin-top:8px">كل الداتا محفوظة على الجهاز (localStorage)</div></div>'+nav('account')}
function render(){var h;switch(st.view){
 case 'sections':h=sections();break;case 'section':h=sectionPage();break;case 'search':h=searchPage();break;case 'product':h=productPage();break;
 case 'cart':h=cartPage();break;case 'checkout':h=checkoutPage();break;case 'done':h=donePage();break;case 'orders':h=ordersPage();break;
 case 'order':h=orderPage();break;case 'account':h=accountPage();break;default:h=home()}
 root.innerHTML=h;var q=document.getElementById('q');
 if(q)q.addEventListener('input',function(){st.q=q.value;st.view='search';render();var n=document.getElementById('q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}})}
function handle(a,id){
 if(a==='go'){st.view=id;if(id==='home')st.q='';st.retOpen=null;render();window.scrollTo(0,0);return 1}
 if(a==='link'){location.href=id;return 1}
 if(a==='reset'){if(confirm('هتمسح بيانات النموذج على الجهاز وترجع للأصل. تمام؟'))resetAll();return 1}
 if(a==='section'){st.section=id;st.sort='new';st.view='section';render();window.scrollTo(0,0);return 1}
 if(a==='sort'){st.sort=id;render();return 1}
 if(a==='product'){st.product=id;st.view='product';st.pq=1;render();window.scrollTo(0,0);return 1}
 if(a==='back'){st.view='home';render();return 1}
 if(a==='add'){addCart(id,1);toast('اتضاف للسلّة');render();return 1}
 if(a==='pminus'){st.pq=Math.max(1,st.pq-1);render();return 1}
 if(a==='pplus'){st.pq++;render();return 1}
 if(a==='padd'){addCart(id,st.pq);st.view='cart';render();window.scrollTo(0,0);return 1}
 if(a==='cplus'||a==='cminus'){var cur=0;cart().forEach(function(i){if(i.productId===id)cur=i.qty});setQty(id,cur+(a==='cplus'?1:-1));render();return 1}
 if(a==='place'){place();return 1}
 if(a==='order'){st.order=id;st.view='order';st.retOpen=null;render();window.scrollTo(0,0);return 1}
 if(a==='openret'){st.retOpen=id;render();return 1}
 if(a==='closeret'){st.retOpen=null;render();return 1}
 if(a==='sendret'){sendRet(id);return 1}
 return 0}
function sendRet(id){var o=DB.orders.filter(function(x){return x.id===id})[0];if(!o)return;
 var rs=document.getElementById('r-reason'),rf=document.getElementById('r-refund');
 var reason=rs?rs.value:'',method=rf?rf.value:'wallet';
 var since=Date.now()-o.deliveredAt;
 if(reason==='غيرت رأيي'){toast('تغيير الرأي: مفيش استرداد حسب الشروط');return}
 if(reason==='استبدال مقاس (موضة)'){
  if(since<=EXCH){o.returnReason='استبدال مقاس (موضة)';save();st.retOpen=null;render();toast('الاستبدال اتسجل — ٣ أيام من التسليم')}
  else toast('ميعاد الاستبدال خلص (٣ أيام من التسليم)');
  return}
 if(since>RET){toast('ميعاد الاسترداد خلص (١٤ يوم من التسليم)');return}
 o.status='ret';o.returnReason=reason;o.refundMethod=method;save();st.retOpen=null;render();
 toast('طلب الإرجاع اتسجل — '+(method==='wallet'?'رصيد +٥٪ في المحفظة':'كاش خلال ٧ أيام عمل'))}
function start(){root=document.getElementById('app');var h=(location.hash||'').replace('#','');
 if(h.indexOf('product/')===0){st.product=h.split('/')[1];st.view='product'}
 else if(['home','sections','cart','checkout','orders','account'].indexOf(h)>-1)st.view=h;
 render()}
return {start:start,handle:handle}})();

/* ================= مدخل التاجر ================= */
var MER=(function(){
var st={tab:'orders',adding:false},root;
function me(){var s=sess();return s.merchantId?mer(s.merchantId):null}
function pill(s){var m={new:['جديد','new'],confirmed:['مؤكد','confirmed'],delivered:['اتسلّم','delivered'],rejected:['مرفوض','rejected'],ret:['مرتجع','ret']},x=m[s]||['جديد','new'];return '<span class="pill '+x[1]+'">'+x[0]+'</span>'}
function login(err){return '<div class="login"><div class="logo">MOMO <span>·</span> تاجر</div><p>مدخل التجار — نفس الموقع ونفس الداتا</p>'+
 '<div class="sheet" style="margin:0"><label>الموبايل المسجل عند الإدارة</label><input id="m-phone" inputmode="tel" placeholder="01xxxxxxxxx">'+
 '<label>الباسورد</label><input id="m-pass" type="password" placeholder="••••••">'+(err?'<div class="err">'+err+'</div>':'')+
 '<div style="height:12px"></div><button class="btn" data-act="login">دخول</button><div class="hint" style="text-align:center;margin-top:10px">حسابك مش متسجل؟ كلم إدارة مومو.</div></div>'+
 '<div class="demo"><b>أرقام تجريبية:</b><br>01001234567 — سوبر ماركت النور<br>01112345678 — بيت الكيك<br>01223456789 — موبايلات مصر<br>الباسورد: أي حاجة</div>'+
 '<div class="pad" style="margin-top:14px"><button class="btn ghost sm" data-act="link" data-id="../">‹ مدخل العميل</button></div></div>'}
function head(m){return '<div class="shell-head"><div class="row"><div><div class="sub">مدخل التاجر</div><h2>'+esc(m.store)+'</h2></div><button class="ghostbtn" data-act="logout">خروج</button></div>'+
 '<div class="sub" style="margin-top:6px">عمولة مومو '+m.commission+'% · '+esc(m.phone)+'</div></div>'}
function tabs(a){return '<div class="tabs">'+[['orders','الأوردرات'],['products','منتجاتي'],['wallet','المحفظة']].map(function(t){return '<button data-act="tab" data-id="'+t[0]+'" class="'+(a===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>'}
function ocard(o){var acts='';
 if(o.status==='new')acts='<div class="rowbtns btn-row"><button class="btn sm" data-act="confirm" data-id="'+o.id+'">تأكيد الأوردر</button><button class="btn sm ghost" data-act="reject" data-id="'+o.id+'">رفض</button></div>';
 if(o.status==='confirmed')acts='<div class="btn-row" style="margin-top:10px"><button class="btn sm dark" data-act="deliver" data-id="'+o.id+'">تم التسليم</button></div>';
 return '<div class="item"><div class="top"><div><div class="t">'+o.code+' · '+money(o.total)+'</div><div class="s">'+ago(o.createdAt)+' · '+o.items.length+' صنف</div></div>'+pill(o.status)+'</div><div class="divider"></div>'+
 o.items.map(function(i){return '<div class="kv"><span>'+i.emoji+' '+esc(i.name)+' × '+i.qty+'</span><b>'+money(i.price*i.qty)+'</b></div>'}).join('')+'<div class="divider"></div>'+
 '<div class="kv"><span>العميل</span><b>'+esc(o.customer.name)+' · '+esc(o.customer.phone)+'</b></div>'+
 '<div class="kv"><span>العنوان</span><b style="max-width:58%;text-align:left">'+esc(o.customer.area)+'</b></div>'+
 '<div class="kv"><span>عمولة مومو</span><b style="color:var(--orange)">'+money(o.commission)+'</b></div><div class="kv"><span>صافي ليك</span><b>'+money(o.subtotal-o.commission)+'</b></div>'+acts+'</div>'}
function ordersTab(m){var l=DB.orders.filter(function(o){return o.merchantId===m.id}).sort(function(a,b){return b.createdAt-a.createdAt});
 var nw=l.filter(function(o){return o.status==='new'}).length;
 return '<div class="stats"><div class="stat acc"><div class="n">'+nw+'</div><div class="l">أوردر جديد مستني ردك</div></div><div class="stat"><div class="n">'+l.length+'</div><div class="l">إجمالي الأوردرات</div></div></div>'+
 '<div class="sec-head"><h3>الأوردرات</h3><span class="hint">أحدث أولًا</span></div>'+(l.length?'<div class="list">'+l.map(ocard).join('')+'</div>':'<div class="empty">مفيش أوردرات لسه</div>')}
function productsTab(m){var l=DB.products.filter(function(p){return p.merchantId===m.id});
 var form='<div class="sheet"><h4>منتج جديد</h4><label>اسم المنتج</label><input id="np-name" placeholder="مثال: جبنة رومي ٥٠٠ جم">'+
 '<label>القسم</label><select id="np-sec">'+SEC.map(function(s){return '<option value="'+s[0]+'">'+s[1]+'</option>'}).join('')+'</select>'+
 '<label>السعر (جنيه)</label><input id="np-price" inputmode="numeric" placeholder="100"><label>المتاح</label><input id="np-stock" inputmode="numeric" value="10">'+
 '<label>الوصف</label><input id="np-desc" placeholder="تفاصيل قصيرة عن المنتج"><div style="height:12px"></div><button class="btn" data-act="saveprod">حفظ المنتج</button>'+
 '<div style="height:8px"></div><button class="btn ghost sm" data-act="cancelprod">إلغاء</button></div>';
 return '<div class="stats"><div class="stat"><div class="n">'+l.length+'</div><div class="l">منتج في متجرك</div></div><div class="stat"><div class="n">'+l.filter(function(p){return p.stock>0}).length+'</div><div class="l">متاح للبيع</div></div></div>'+
 (st.adding?form:'<div class="pad"><button class="btn orange" data-act="addprod">+ إضافة منتج جديد</button></div>')+
 '<div class="sec-head"><h3>منتجاتي</h3></div><div class="list">'+l.map(function(p){return '<div class="item"><div class="top"><div style="display:flex;gap:10px;align-items:center"><div style="font-size:26px">'+p.emoji+'</div>'+
 '<div><div class="t">'+esc(p.name)+'</div><div class="s">'+secName(p.section)+' · متاح '+p.stock+'</div></div></div><div class="price">'+money(p.price)+'</div></div></div>'}).join('')+'</div>'}
function walletTab(m){var w=wallet(m.id);
 return '<div class="stats"><div class="stat"><div class="n">'+money(w.available)+'</div><div class="l">رصيد متاح للسحب</div></div><div class="stat acc"><div class="n">'+money(w.pending)+'</div><div class="l">معلق (٧٢ ساعة)</div></div>'+
 '<div class="stat"><div class="n">'+money(w.sales)+'</div><div class="l">مبيعات مسلّمة</div></div><div class="stat"><div class="n">'+money(w.commission)+'</div><div class="l">عمولة مومو</div></div></div>'+
 '<div class="sheet"><h4>سحب الرصيد</h4><div class="hint">أقل مبلغ '+money(MINW)+' على المحفظة المسجلة: '+esc(m.wallet||m.phone)+'</div><div style="height:10px"></div>'+
 '<button class="btn" '+(w.available<MINW?'disabled':'')+' data-act="withdraw">اطلب سحب '+money(w.available)+'</button>'+
 '<div class="hint" style="margin-top:8px">الأوردر بيدخل «معلق» ٧٢ ساعة من التسليم، وبعدها «متاح».</div></div>'+
 '<div class="sec-head"><h3>حركة المحفظة</h3></div><div class="list">'+
 (w.orders.filter(function(o){return o.status==='delivered'}).sort(function(a,b){return b.deliveredAt-a.deliveredAt}).map(function(o){
  var held=Date.now()-o.deliveredAt<HOLD;
  return '<div class="item"><div class="top"><div><div class="t">'+o.code+'</div><div class="s">اتسلّم '+ago(o.deliveredAt)+'</div></div>'+
  '<div style="text-align:left"><div class="price">'+money(o.subtotal-o.commission)+'</div><div class="s">'+(held?'معلق':'متاح')+'</div></div></div></div>'}).join('')||'<div class="empty">مفيش مبيعات مسلّمة لسه</div>')+'</div>'}
function render(){var m=me();if(!m){root.innerHTML=login();return}
 root.innerHTML=head(m)+tabs(st.tab)+(st.tab==='products'?productsTab(m):(st.tab==='wallet'?walletTab(m):ordersTab(m)))}
function handle(a,id){
 if(a==='link'){location.href=id;return 1}
 if(a==='login'){var ph=(document.getElementById('m-phone')||{}).value||'',f=null;
  DB.merchants.forEach(function(x){if(x.phone===ph.trim())f=x});
  if(!f){root.innerHTML=login('الرقم ده مش مسجل عند الإدارة');return 1}
  setSess({merchantId:f.id});st.tab='orders';render();return 1}
 if(a==='logout'){setSess({});render();return 1}
 if(a==='tab'){st.tab=id;render();return 1}
 if(a==='confirm'){DB.orders.forEach(function(o){if(o.id===id){o.status='confirmed';o.confirmedAt=Date.now()}});save();toast('اتأكد — العميل هيتصل بيه');render();return 1}
 if(a==='reject'){DB.orders.forEach(function(o){if(o.id===id)o.status='rejected'});save();toast('الأوردر اترفض');render();return 1}
 if(a==='deliver'){DB.orders.forEach(function(o){if(o.id===id){o.status='delivered';o.deliveredAt=Date.now()}});save();toast('تم التسليم — المبلغ معلق ٧٢ ساعة');render();return 1}
 if(a==='addprod'){st.adding=true;render();return 1}
 if(a==='cancelprod'){st.adding=false;render();return 1}
 if(a==='saveprod'){var m=me();if(!m)return 1;var v=function(i){var e=document.getElementById(i);return e?e.value:''};
  var nm=v('np-name'),sc=v('np-sec'),pr=parseFloat(v('np-price')),sk=parseInt(v('np-stock'),10),ds=v('np-desc');
  if(!nm||!pr){toast('اكتب اسم المنتج والسعر');return 1}
  DB.products.unshift({id:uid('p'),merchantId:m.id,name:nm,section:sc,price:pr,oldPrice:0,stock:sk||0,emoji:secIcon(sc),desc:ds||nm});
  save();st.adding=false;toast('المنتج اتنشر وظهر للعميل');render();return 1}
 if(a==='withdraw'){toast('طلب السحب اتبعت (نموذج)');return 1}
 return 0}
function start(){root=document.getElementById('app');var h=(location.hash||'').replace('#','');
 if(['orders','products','wallet'].indexOf(h)>-1)st.tab=h;render()}
return {start:start,handle:handle}})();

/* ================= مدخل الأدمن ================= */
var ADM=(function(){
var st={tab:'dash',adding:false,filter:'all'},root;
function pill(s){var m={new:['جديد','new'],confirmed:['مؤكد','confirmed'],delivered:['اتسلّم','delivered'],rejected:['مرفوض','rejected'],ret:['مرتجع','ret']},x=m[s]||['جديد','new'];return '<span class="pill '+x[1]+'">'+x[0]+'</span>'}
function login(err){return '<div class="login"><div class="logo" style="color:var(--ink)">MOMO <span>·</span> أدمن</div><p>لوحة إدارة المنصة</p>'+
 '<div class="sheet" style="margin:0"><label>كود الدخول</label><input id="a-pass" type="password" placeholder="••••">'+(err?'<div class="err">'+err+'</div>':'')+
 '<div style="height:12px"></div><button class="btn dark" data-act="login">دخول اللوحة</button></div><div class="demo"><b>كود النموذج:</b> 1234</div>'+
 '<div class="pad" style="margin-top:14px"><button class="btn ghost sm" data-act="link" data-id="../">‹ مدخل العميل</button></div></div>'}
function head(){return '<div class="shell-head dark"><div class="row"><div><div class="sub">مدخل الأدمن</div><h2>لوحة مومو</h2></div><button class="ghostbtn" data-act="logout">خروج</button></div>'+
 '<div class="sub" style="margin-top:6px">كل الأوردرات والعمولات في مكان واحد</div></div>'}
function tabs(a){return '<div class="tabs">'+[['dash','لوحة الأرقام'],['merchants','التجار'],['orders','الأوردرات'],['commissions','العمولات']].map(function(t){return '<button data-act="tab" data-id="'+t[0]+'" class="'+(a===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>'}
function dash(){var gmv=0,com=0,nw=0,rets=0;
 DB.orders.forEach(function(o){if(o.status==='rejected')return;if(o.status==='ret')rets++;gmv+=o.total;com+=o.commission;if(o.status==='new')nw++});
 var latest=DB.orders.slice().sort(function(a,b){return b.createdAt-a.createdAt}).slice(0,4);
 return '<div class="stats"><div class="stat"><div class="n">'+DB.orders.length+'</div><div class="l">إجمالي الأوردرات</div></div><div class="stat acc"><div class="n">'+nw+'</div><div class="l">أوردر جديد مستني تأكيد</div></div>'+
 '<div class="stat"><div class="n">'+money(gmv)+'</div><div class="l">قيمة المبيعات</div></div><div class="stat"><div class="n" style="color:var(--orange)">'+money(com)+'</div><div class="l">عمولة مومو</div></div>'+
 '<div class="stat"><div class="n">'+DB.merchants.length+'</div><div class="l">تجار مسجلين</div></div><div class="stat"><div class="n">'+DB.products.length+'</div><div class="l">منتجات معروضة</div></div></div>'+
 '<div class="sec-head"><h3>آخر الأوردرات</h3><a data-act="tab" data-id="orders">الكل</a></div><div class="list">'+
 latest.map(function(o){var m=mer(o.merchantId)||{store:''};return '<div class="item"><div class="top"><div><div class="t">'+o.code+' · '+money(o.total)+'</div><div class="s">'+esc(m.store)+' · '+ago(o.createdAt)+'</div></div>'+pill(o.status)+'</div>'+
 '<div class="kv"><span>عمولة مومو</span><b>'+money(o.commission)+'</b></div></div>'}).join('')+'</div>'+
 (rets?'<div class="note">فيه '+rets+' أوردر مرتجع مستني مراجعة الاسترداد.</div>':'')}
function merchantsTab(){var form='<div class="sheet"><h4>إضافة تاجر جديد</h4><label>اسم المحل *</label><input id="nm-store" placeholder="مثال: صيدلية النور">'+
 '<label>اسم المسؤول *</label><input id="nm-owner" placeholder="اسم صاحب المحل"><label>الموبايل *</label><input id="nm-phone" inputmode="tel" placeholder="01xxxxxxxxx">'+
 '<label>الإيميل</label><input id="nm-email" placeholder="name@mail.com"><label>نسبة العمولة %</label><input id="nm-comm" inputmode="numeric" value="10">'+
 '<label>أقل مبلغ سحب</label><input id="nm-min" inputmode="numeric" value="100"><div style="height:12px"></div><button class="btn dark" data-act="savemerchant">حفظ وإرسال الدعوة</button>'+
 '<div style="height:8px"></div><button class="btn ghost sm" data-act="cancelmerchant">إلغاء</button></div>';
 return '<div class="pad">'+(st.adding?'':'<button class="btn dark" data-act="addmerchant">+ إضافة تاجر</button>')+'</div>'+(st.adding?form:'')+
 '<div class="sec-head"><h3>التجار</h3><span class="hint">'+DB.merchants.length+' تاجر</span></div><div class="list">'+
 DB.merchants.map(function(m){var w=wallet(m.id);return '<div class="item"><div class="top"><div><div class="t">'+esc(m.store)+'</div><div class="s">'+esc(m.owner)+' · '+esc(m.phone)+'</div></div>'+
 '<span class="pill confirmed">'+m.commission+'%</span></div><div class="divider"></div><div class="kv"><span>مبيعات مسلّمة</span><b>'+money(w.sales)+'</b></div>'+
 '<div class="kv"><span>رصيد متاح</span><b>'+money(w.available)+'</b></div><div class="kv"><span>معلق</span><b>'+money(w.pending)+'</b></div></div>'}).join('')+'</div>'}
function ordersTab(){var l=DB.orders.filter(function(o){return st.filter==='all'||o.status===st.filter}).sort(function(a,b){return b.createdAt-a.createdAt});
 return '<div class="tabs">'+[['all','الكل'],['new','جديد'],['confirmed','مؤكد'],['delivered','اتسلّم'],['ret','مرتجع']].map(function(f){return '<button data-act="filter" data-id="'+f[0]+'" class="'+(st.filter===f[0]?'on':'')+'">'+f[1]+'</button>'}).join('')+'</div><div class="list">'+
 (l.length?l.map(function(o){var m=mer(o.merchantId)||{store:''};return '<div class="item"><div class="top"><div><div class="t">'+o.code+' · '+money(o.total)+'</div>'+
 '<div class="s">'+esc(m.store)+' · '+esc(o.customer.name)+' · '+ago(o.createdAt)+'</div></div>'+pill(o.status)+'</div><div class="divider"></div>'+
 '<div class="kv"><span>البضاعة</span><b>'+money(o.subtotal)+'</b></div><div class="kv"><span>التوصيل</span><b>'+(o.delivery?money(o.delivery):'مجاني')+'</b></div>'+
 '<div class="kv"><span>عمولة مومو</span><b style="color:var(--orange)">'+money(o.commission)+'</b></div>'+
 (o.returnReason?'<div class="kv"><span>إرجاع</span><b>'+esc(o.returnReason)+' · '+(o.refundMethod==='wallet'?'رصيد +٥٪':'كاش ٧ أيام')+'</b></div>':'')+'</div>'}).join(''):'<div class="empty">مفيش أوردرات بالحالة دي</div>')+'</div>'}
function commissionsTab(){var rows=DB.merchants.map(function(m){var all=DB.orders.filter(function(o){return o.merchantId===m.id&&o.status!=='rejected'});
 var com=all.reduce(function(a,o){return a+o.commission},0),gmv=all.reduce(function(a,o){return a+o.total},0);return {m:m,com:com,gmv:gmv,w:wallet(m.id)}});
 var tot=rows.reduce(function(a,r){return a+r.com},0);
 return '<div class="stats"><div class="stat"><div class="n" style="color:var(--orange)">'+money(tot)+'</div><div class="l">إجمالي العمولات</div></div><div class="stat"><div class="n">'+money(rows.reduce(function(a,r){return a+r.gmv},0))+'</div><div class="l">إجمالي المبيعات</div></div></div>'+
 '<div class="sec-head"><h3>عمولة كل تاجر</h3></div><div class="list">'+rows.map(function(r){return '<div class="item"><div class="top"><div><div class="t">'+esc(r.m.store)+'</div>'+
 '<div class="s">نسبة '+r.m.commission+'% · '+money(r.gmv)+' مبيعات</div></div><div style="text-align:left"><div class="price" style="color:var(--orange)">'+money(r.com)+'</div><div class="s">عمولة</div></div></div>'+
 '<div class="divider"></div><div class="kv"><span>مستحق للتاجر</span><b>'+money(r.w.available)+'</b></div><div class="kv"><span>معلق ٧٢ ساعة</span><b>'+money(r.w.pending)+'</b></div></div>'}).join('')+'</div>'}
function render(){if(!sess().admin){root.innerHTML=login();return}
 root.innerHTML=head()+tabs(st.tab)+(st.tab==='merchants'?merchantsTab():(st.tab==='orders'?ordersTab():(st.tab==='commissions'?commissionsTab():dash())))}
function handle(a,id){
 if(a==='link'){location.href=id;return 1}
 if(a==='login'){var p=(document.getElementById('a-pass')||{}).value||'';if(p.trim()!=='1234'){root.innerHTML=login('كود غلط، جرّب 1234');return 1}
  setSess({admin:true});st.tab='dash';render();return 1}
 if(a==='logout'){setSess({});render();return 1}
 if(a==='tab'){st.tab=id;render();return 1}
 if(a==='filter'){st.filter=id;render();return 1}
 if(a==='addmerchant'){st.adding=true;render();return 1}
 if(a==='cancelmerchant'){st.adding=false;render();return 1}
 if(a==='savemerchant'){var v=function(i){var e=document.getElementById(i);return e?e.value:''};
  var store=v('nm-store'),owner=v('nm-owner'),phone=v('nm-phone'),email=v('nm-email'),comm=parseInt(v('nm-comm'),10);
  if(!store||!owner||!phone){toast('كمّل اسم المحل والمسؤول والموبايل');return 1}
  DB.merchants.push({id:uid('m'),store:store,owner:owner,phone:phone.trim(),commission:comm||10,wallet:phone.trim(),email:email});
  save();st.adding=false;toast('التاجر اتضاف وأرسلنا له الدعوة');render();return 1}
 return 0}
function start(){root=document.getElementById('app');var h=(location.hash||'').replace('#','');
 if(['dash','merchants','orders','commissions'].indexOf(h)>-1)st.tab=h;render()}
return {start:start,handle:handle}})();

/* ================= التشغيل ================= */
function boot(){var app=document.body.getAttribute('data-app');
 document.addEventListener('click',function(e){var el=e.target.closest?e.target.closest('[data-act]'):null;if(!el)return;
  var a=el.getAttribute('data-act'),id=el.getAttribute('data-id');
  if(app==='client')CLI.handle(a,id);else if(app==='merchant')MER.handle(a,id);else if(app==='admin')ADM.handle(a,id)});
 if(app==='client')CLI.start();else if(app==='merchant')MER.start();else if(app==='admin')ADM.start()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
