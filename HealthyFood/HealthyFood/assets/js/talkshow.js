/* ===== JS 1: CẤU HÌNH, chỉ cần sửa khối này ===== */
const CONFIG = {
  dateText: "19:00, Chủ nhật 20/12/2026",
  place:    "Cửa hàng HealthyFood, phòng D1, Số 12 Chùa Bộc, Đống Đa, Hà Nội",
  minOrder: "500k",
  cartUrl:  "product.html",
  zaloUrl:  "https://zalo.me/0916844093",
  hotline:  "0916844093",
  speaker: {
    name:  "[Nguyễn Hà My]",
    title: "Chuyên gia dinh dưỡng",
    bio:   "[Kinh nghiệm 10 năm trong lĩnh vực dinh dưỡng, đã tư vấn cho hàng nghìn khách hàng về chế độ ăn uống lành mạnh và lối sống cân bằng.]"
  }
};

/* ===== JS 2: Đổ cấu hình vào trang ===== */
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const all = sel => document.querySelectorAll(sel);

  if ($("dateText")) $("dateText").textContent = CONFIG.dateText;
  if ($("placeText")) $("placeText").textContent = CONFIG.place;
  
  all(".minOrder").forEach(el => el.textContent = CONFIG.minOrder);
  all(".cartLink").forEach(a => a.href = CONFIG.cartUrl);
  all(".zaloLink").forEach(a => a.href = CONFIG.zaloUrl);
  all(".hotline").forEach(a => {
    a.textContent = CONFIG.hotline;
    a.href = "tel:" + CONFIG.hotline.replace(/\s/g, "");
  });

  if ($("spName")) $("spName").textContent = CONFIG.speaker.name;
  if ($("spTitle")) $("spTitle").textContent = CONFIG.speaker.title;
  if ($("spBio")) $("spBio").textContent = CONFIG.speaker.bio;
  if ($("avatar")) {
    $("avatar").textContent = CONFIG.speaker.name
      .replace(/[\[\]]/g, "")
      .split(" ")
      .slice(-2)
      .map(w => w[0])
      .join("")
      .toUpperCase() || "CG";
  }

  /* ===== JS 3: Lưu nguồn truy cập khi bấm mua hàng ===== */
  all(".cartLink").forEach(a => a.addEventListener("click", () => {
    try {
      sessionStorage.setItem("from", "talkshow");
    } catch (e) {}
  }));
});