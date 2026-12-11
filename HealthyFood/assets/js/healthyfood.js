// HealthyFood — Tháp dinh dưỡng mới & liên kết sức khỏe (rule-based, không gọi AI ngoài)
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("vi-VN")+"đ";
const C={
 glu:{n:"Kiểm soát đường huyết",s:"Buồn ngủ sau ăn, lưu ý đường huyết",pri:[3,2],pg:1.2,carb:40,fib:30,
  why:"Ưu tiên tinh bột nguyên hạt (chỉ số đường huyết thấp) đi kèm nhiều rau và đủ đạm để đường huyết lên chậm; hạn chế nước ngọt, bánh kẹo, cơm trắng nhiều."},
 lip:{n:"Mỡ máu & Cân nặng",s:"Ngồi nhiều, đồ chiên/ngọt",pri:[1,2],pg:1.2,carb:40,fib:30,
  why:"Giảm nhẹ năng lượng, chuyển sang đạm nạc, cá béo (omega-3) và dầu thực vật tốt; tăng rau củ, chất xơ hòa tan; tránh đồ chiên, mỡ động vật và đồ ngọt."},
 sto:{n:"Dạ dày & Tiêu hóa",s:"Thức khuya, ăn trễ, dễ đầy bụng",pri:[2,3],pg:1.0,carb:50,fib:25,
  why:"Ăn đúng giờ, chia nhỏ bữa, ưu tiên món mềm, hấp/luộc/canh, ngũ cốc dễ tiêu; hạn chế cay, chua, nhiều dầu mỡ và ăn sát giờ ngủ."},
 fit:{n:"Giữ dáng & Tập luyện",s:"Tăng cơ giảm mỡ, năng lượng bền bỉ",pri:[1,3],pg:1.6,carb:45,fib:28,
  why:"Đạm cao hơn để nuôi cơ, tinh bột nguyên hạt cho năng lượng bền, chất béo tốt vừa đủ; chia đạm đều các bữa, bổ sung sau tập."}};
const T={1:["Đạm, sữa nguyên bản & chất béo tốt","Thịt nạc, ức gà, cá (đặc biệt cá hồi), trứng, sữa/sữa chua không đường, đậu, hạt, bơ. Là nền xây cơ và no lâu; chọn chất béo không bão hòa, hạn chế mỡ và đồ chiên."],
 2:["Rau củ & trái cây","Nhiều màu sắc, ít nhất 400–500 g/ngày. Cung cấp chất xơ, vitamin, khoáng, giúp no lâu, ổn định đường huyết và hỗ trợ tiêu hóa."],
 3:["Ngũ cốc nguyên hạt","Gạo lứt, yến mạch, mì/bún gạo lứt, bánh mì nguyên cám. Giữ nguyên cám, nhiều chất xơ và vitamin B, năng lượng giải phóng chậm hơn tinh bột tinh luyện."]};
// k=Kcal, p=đạm(g), t=tầng chính, c=tình trạng phù hợp
const P=[
[1,"Cơm Cá Hồi Bò Lò",69000,"Hộp","400g","Eat Clean",620,34,1,["lip","fit"]],
[2,"Cơm gà xào xá xíu",51000,"Hộp","400g","Ít calo",520,28,1,["fit"]],
[4,"Mỳ gạo lứt ức gà",59000,"Phần","396g","Healthy",480,32,3,["fit","glu"]],
[5,"Cơm gạo lứt thịt hấp",45000,"Tô","400g","Ít calo",540,26,3,["glu","sto"]],
[6,"Cơm cuộn gạo lứt cá hồi",64000,"Hộp","400g","Eat Clean",500,24,3,["lip","fit"]],
[12,"Bún gạo lứt ức gà mật ong",53000,"Hộp","399g","Ít calo",470,30,3,["fit","sto"]],
[13,"Cơm gạo lứt ức gà sốt teryyaki",45000,"Tô","399g","Eat Clean",520,34,3,["fit","glu"]],
[20,"Salad cá ngừ đại dương",59000,"Tô","400g","Ít calo",320,30,2,["lip","glu"]],
[22,"Rau củ hấp",25000,"Hộp","400g","Healthy",110,5,2,["glu","lip","sto"]],
[23,"Canh mọc rau củ",50000,"Phần","500g","Ít calo",230,18,2,["sto","lip"]],
[26,"Cải bó xôi xào bò",45000,"Phần","400g","Eat Clean",340,28,2,["lip","fit"]],
[29,"Bí đỏ xào",25000,"Hộp","434g","Ít calo",160,4,2,["sto","glu"]],
[33,"Granola Cổ Điển Yến Mạch + Hạt",50000,"Tô","367g","Ít calo",420,11,3,["fit"]],
[34,"Cháo yến mạch mix táo",45000,"Hộp","433g","Ít calo",280,9,3,["sto","glu","lip"]],
[79,"Smoothie Bơ Chuối Healthy",45000,"Ly","350ml","Eat Clean",260,5,2,["fit","sto"]]
].map(a=>({id:a[0],name:a[1],price:a[2],unit:a[3],w:a[4],diet:a[5],k:a[6],p:a[7],t:a[8],c:a[9]}));
let cur="glu",flt=1,tier=0;
let catalog={};
fetch("../assets/data/products.json").then(r=>r.json()).then(d=>{
 d.filter(x=>String(x.visible||"Có").toLowerCase()==="có").forEach(x=>catalog[String(x.id)]=x);
 // kiểm tra id của mảng P có khớp products.json không (xem ở Console)
 P.forEach(p=>{const x=catalog[String(p.id)];
  if(!x)console.warn("Không có id",p.id,p.name,"trong products.json");
  else if(x.name!==p.name||Number(x.price)!==p.price)console.warn("Lệch dữ liệu id",p.id,":",p.name,p.price,"≠",x.name,x.price)});
}).catch(e=>console.error("Lỗi tải products.json:",e));

function go(v){["home","tower"].forEach(x=>$(x).classList.toggle("hide",x!=v));scrollTo(0,0);if(v=="tower"&&!$("res").dataset.done)calc()}
function pop(s){$("ov").classList.toggle("show",!!s)}
function pick(k){cur=k;tier=0;draw();calc()}
function draw(){
 $("conds").innerHTML=Object.keys(C).map((k,i)=>`<button class="cond ${k==cur?"on":""}" onclick="pick('${k}')"><b>${i+1}) ${C[k].n}</b><small>${C[k].s}</small></button>`).join("");
 paint();grid();
}
function paint(){
 [1,2,3].forEach(i=>{const e=$("t"+i);e.classList.toggle("pri",C[cur].pri.includes(i)&&!tier);e.classList.toggle("sel",tier==i)});
 const t=tier||C[cur].pri[0];
 $("tt").textContent="Tầng "+t+": "+T[t][0];$("td").textContent=T[t][1];
 $("tpri").textContent=tier?"Bạn đang xem tầng này. Chọn lại tình trạng để quay về vùng ưu tiên.":"Ưu tiên cho \""+C[cur].n+"\": tầng "+C[cur].pri.join(" và ")+".";
}
function pickTier(i){tier=i;paint();grid()}
function calc(){
 const h=+$("h").value,w=+$("w").value,a=+$("act").value,c=C[cur];
 if(!(h>=100&&w>=20)){alert("Vui lòng nhập chiều cao và cân nặng hợp lệ.");return}
 const bmi=w/((h/100)**2);
 const cls=bmi<18.5?"Thiếu cân":bmi<23?"Bình thường":bmi<25?"Thừa cân":bmi<30?"Tiền béo phì":"Béo phì";
 // Mifflin–St Jeor, giả định người trưởng thành 30 tuổi, trung bình nam/nữ (hằng số -78)
 const bmr=10*w+6.25*h-5*30-78,tdee=bmr*a;
 let adj=1,over=bmi>=23;
 if(cur=="glu")adj=over?.9:1;
 if(cur=="lip")adj=over?.85:.95;
 if(cur=="fit")adj=bmi>=25?.88:bmi<18.5?1.1:1.03;
 if(bmi<18.5)adj=Math.max(adj,1.05);
 const kcal=Math.round(tdee*adj/10)*10;
 const bw=Math.min(w,22.5*(h/100)**2*1.2);
 const pg=Math.round(bw*c.pg);
 const pp=Math.round(pg*4/kcal*100);
 const cp=c.carb,fp=Math.max(20,100-cp-pp);
 const carbp=100-pp-fp;
 const carbg=Math.round(kcal*carbp/100/4),fatg=Math.round(kcal*fp/100/9);
 const fib=Math.max(c.fib,Math.round(kcal/1000*14));
 $("stats").innerHTML=[[bmi.toFixed(1),"BMI · "+cls],[kcal,"Kcal mục tiêu/ngày"],[pg+" g","Đạm/ngày"],[carbg+" g","Tinh bột/ngày"],[fatg+" g","Chất béo/ngày"],[fib+" g","Chất xơ/ngày"]].map(x=>`<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
 $("mbar").innerHTML=`<div style="width:${pp}%;background:#5B0015">Đạm ${pp}%</div><div style="width:${carbp}%;background:#80AEE8;color:#5B0015">Tinh bột ${carbp}%</div><div style="width:${fp}%;background:#a35b4d">Béo ${fp}%</div>`;
 const per=Math.round(kcal/3/10)*10;
 $("mtxt").textContent=`Gợi ý chia 3 bữa chính: khoảng ${per} Kcal và ${Math.round(pg/3)} g đạm mỗi bữa (có thể thêm 1 bữa phụ). Chất xơ lấy từ rau củ, trái cây, ngũ cốc nguyên hạt.`;
 $("why").innerHTML="<b>Vì sao?</b> "+c.why+(bmi<18.5?" Bạn đang thiếu cân nên mục tiêu năng lượng được nâng nhẹ.":"")+" <i>(Ước tính giả định người trưởng thành ~30 tuổi.)</i>";
 $("res").classList.remove("hide");$("res").dataset.done=1;
}
function filt(f){flt=f;$("f1").className="hf-btn"+(f?"":" off");$("f0").className="hf-btn"+(f?" off":"");grid()}
function grid(){
 const L=P.filter(p=>!flt||p.c.includes(cur));
 $("grid").innerHTML=L.map(p=>`<div class="dish" ${tier&&p.t==tier?'style="border:2px solid #80AEE8"':""}>
  <h3>${p.name}</h3><div><span class="tag">${p.diet}</span><span class="tag">Tầng ${p.t}</span>${p.c.map(k=>`<span class="tag">${C[k].n}</span>`).join("")}</div>
  <div class="muted">${p.w} · ${p.unit}</div><div class="muted">≈ ${p.k} Kcal · ${p.p} g đạm</div>
  <div class="price">${fmt(p.price)}<span class="muted"> / ${p.unit.toLowerCase()}</span></div>
  <button class="hf-btn sm" onclick="add(${p.id})">Thêm vào giỏ</button></div>`).join("")||"<p>Chưa có món phù hợp.</p>";
}
function add(id){
 const product=catalog[String(id)];
 if(!product){HFCart.toast("Chưa tải được dữ liệu sản phẩm, vui lòng thử lại.");return}
 if(Number(product.inStock||0)<=0){HFCart.toast("Sản phẩm tạm hết hàng.");return}
 const result=HFCart.add(product,1);
 const link='<a href="'+HFCart.url+'">Xem giỏ hàng</a>';
 HFCart.toast(result.limited
  ?'Giỏ đã có tối đa '+result.qty+' sản phẩm (hết hàng trong kho). '+link
  :'Đã thêm vào giỏ hàng. '+link);
}
draw();
if(location.hash=="#thap")go("tower");else setTimeout(()=>pop(1),500);
