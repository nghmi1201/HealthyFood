/* =========================================
   MEAL-AUDIT.JS - KIỂM TOÁN BỮA ĂN 24H
   - Phần 1 (rule-based, 0 lượt API): nhận diện món, tính protein / đường /
     khẩu phần rau-quả-ngũ cốc, vẽ so sánh với Tháp Dinh Dưỡng Mỹ.
   - Phần 2 (tùy chọn): nút "Phân tích sâu bằng AI" gọi /api/meal-audit
     (server.js -> Dify -> Gemini). Có cache để không tốn thêm hạn mức.
========================================= */
(function () {
    "use strict";

    // Mở web bằng http://localhost:3000 thì dùng đường dẫn tương đối.
    // Mở bằng Live Server (cổng khác) thì gọi thẳng tới server.js.
    const API_BASE = (typeof location !== "undefined" && location.port === "3000") ? "" : "http://127.0.0.1:3000";
    const DIARY_KEY = "hf_meal_diary_v1";
    const AI_CACHE_KEY = "hf_audit_ai_cache_v1";

    /* ---------- 1. NHÓM THỰC PHẨM ---------- */
    const GROUPS = {
        refined:     { label: "Tinh bột tinh chế & Đồ ngọt", color: "#B54A4A" },
        protein:     { label: "Đạm, sữa & chất béo tốt",     color: "#D98B5F" },
        veg:         { label: "Rau củ",                      color: "#5E9C6E" },
        fruit:       { label: "Trái cây",                    color: "#8DB86B" },
        whole_grain: { label: "Ngũ cốc nguyên hạt & Hạt tốt", color: "#D6B04C" }
    };
    // Ước lượng khi người dùng tự chọn nhóm cho món lạ: [protein g, đường thêm g]
    const GROUP_DEFAULT = {
        refined: [2, 8], protein: [15, 0], veg: [2, 0], fruit: [1, 0], whole_grain: [4, 0]
    };

    /* ---------- 2. TỪ ĐIỂN MÓN ĂN (tra cứu 0 lượt API) ----------
       [từ khóa (không dấu, cách nhau bằng |), nhóm, protein g / phần, đường thêm g / phần, siêu chế biến?]
       Số liệu là ước lượng cho 1 khẩu phần thông thường, chỉ để tham khảo. */
    const FOOD_DB = [
        // Tinh bột tinh chế & đồ ngọt
        ["tra sua|tran chau",              "refined", 1, 35, 1],
        ["nuoc ngot|coca|pepsi|nuoc co gas","refined", 0, 35, 1],
        ["banh quy|cookie|bisco",          "refined", 2, 10, 1],
        ["snack|banh gao|khoai tay chien lay", "refined", 2, 2, 1],
        ["mi goi|mi tom|mi an lien",       "refined", 5, 2, 1],
        ["banh ngot|banh kem|donut|banh su kem", "refined", 3, 25, 1],
        ["kem|che|che ngot",               "refined", 2, 25, 0],
        ["keo|socola|chocolate",           "refined", 1, 15, 1],
        ["com tam",                        "refined", 22, 5, 0],
        ["com trang|com",                  "refined", 4, 0, 0],
        ["com chien|com rang",             "refined", 10, 1, 0],
        ["pho bo|pho",                     "refined", 20, 2, 0],
        ["pho ga",                         "refined", 18, 2, 0],
        ["bun bo|bun bo hue",              "refined", 22, 3, 0],
        ["bun cha",                        "refined", 22, 8, 0],
        ["bun rieu|bun",                   "refined", 16, 2, 0],
        ["hu tieu|mien ga|mien",           "refined", 15, 2, 0],
        ["banh mi",                        "refined", 10, 3, 0],
        ["banh cuon|banh bao|banh chung",  "refined", 8, 1, 0],
        ["xoi",                            "refined", 5, 0, 0],
        ["khoai tay chien|burger|pizza",   "refined", 8, 3, 0],
        ["ca phe sua|ca phe den sua|bac xiu", "refined", 2, 15, 0],
        // Đạm, sữa & chất béo tốt
        ["trung luoc|trung chien|trung op la|trung", "protein", 6, 0, 0],
        ["uc ga",                          "protein", 30, 0, 0],
        ["ga luoc|ga nuong|ga ran|ga",     "protein", 25, 0, 0],
        ["thit heo|thit lon|thit nac|thit ba chi|suon|thit kho", "protein", 22, 1, 0],
        ["thit bo|bo ap chao|bo xao|bit tet", "protein", 25, 0, 0],
        ["ca hoi",                         "protein", 22, 0, 0],
        ["ca thu|ca basa|ca ro|ca kho|ca chien|ca nuong|ca", "protein", 22, 0, 0],
        ["tom|muc|ngheu|hai san|cua",      "protein", 20, 0, 0],
        ["dau phu|dau hu|dau nanh",        "protein", 10, 0, 0],
        ["sua chua khong duong|sua chua hy lap", "protein", 8, 0, 0],
        ["sua chua",                       "protein", 5, 12, 0],
        ["sua tuoi|sua nguyen kem|sua",    "protein", 8, 0, 0],
        ["pho mai",                        "protein", 6, 0, 0],
        ["qua bo|bo sap|bo",               "protein", 3, 0, 0],
        ["xuc xich|lap xuong|cha lua|thit hop", "protein", 10, 1, 1],
        ["giam bong|thit nguoi|jambon",    "protein", 10, 0, 1],
        // Rau củ
        ["rau muong|rau cai|rau ngot|bong cai|bap cai|cai xoan|cai bo xoi|rau xao|rau luoc|canh rau|rau cu|salad|dua leo|ca chua|ca rot|bi do|bi xanh|ca tim|ot chuong|mong toi|nam|dau bap|su su|rau", "veg", 2, 0, 0],
        // Trái cây
        ["oi|buoi|cam|quyt|tao|chuoi|xoai|dua hau|thanh long|nho|dau tay|du du|kiwi|man|le|vai|nhan|trai cay|hoa qua|dua hau", "fruit", 1, 0, 0],
        // Ngũ cốc nguyên hạt & hạt tốt
        ["gao lut|yen mach|diem mach|ngu coc nguyen|banh mi nguyen cam|khoai lang|ngo luoc|bap luoc|khoai", "whole_grain", 4, 0, 0],
        ["granola",                        "whole_grain", 5, 6, 0],
        ["hat dieu|hat oc cho|oc cho|hanh nhan|hat chia|hat dinh duong|hat|dau phong|lac", "whole_grain", 5, 0, 0]
    ];

    /* ---------- 3. HÀM TIỆN ÍCH ---------- */
    function norm(s) {
        return String(s || "").toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
            .replace(/[^a-z0-9]+/g, " ").trim();
    }
    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
    // Tìm món trong từ điển: khớp theo TỪ nguyên (tránh "ca" khớp "ca phe"), ưu tiên cụm dài nhất
    function lookup(name) {
        const text = " " + norm(name) + " ";
        let best = null, bestLen = 0;
        FOOD_DB.forEach(row => {
            row[0].split("|").forEach(kw => {
                if (text.includes(" " + kw + " ") && kw.length > bestLen) {
                    best = row; bestLen = kw.length;
                }
            });
        });
        return best ? { group: best[1], p: best[2], s: best[3], upf: !!best[4] } : null;
    }
    // "2 quả trứng luộc" -> qty 2
    function parseEntry(rawName, rawQty) {
        let name = String(rawName || "").trim();
        let qty = Number(String(rawQty).replace(",", ".")) || 1;
        const m = name.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
        if (m) { qty = Number(m[1].replace(",", ".")); name = m[2].trim(); }
        qty = Math.min(Math.max(qty, 0.5), 20);
        return { name: name.slice(0, 80), qty };
    }
    function buildItem(name, qty, choice) {
        const found = lookup(name);
        const item = { id: Date.now() + Math.random(), name, qty, group: null, p: 0, s: 0, upf: false, unknown: false };
        if (choice && choice !== "auto") {
            const d = GROUP_DEFAULT[choice];
            item.group = choice;
            item.p = found ? found.p : d[0];
            item.s = found ? found.s : d[1];
            item.upf = found ? found.upf : false;
        } else if (found) {
            Object.assign(item, { group: found.group, p: found.p, s: found.s, upf: found.upf });
        } else {
            item.unknown = true;
        }
        return item;
    }

    /* ---------- 4. KIỂM TOÁN (rule-based) ---------- */
    const IDEAL_ORDER = ["protein", "veg_fruit", "whole_grain"];
    function audit(items, weightKg) {
        const w = Number(weightKg) > 0 ? Number(weightKg) : 60;
        const sv = { refined: 0, protein: 0, veg: 0, fruit: 0, whole_grain: 0 };
        let protein = 0, sugar = 0;
        const risky = [], unknown = [];
        items.forEach(it => {
            if (it.unknown || !it.group) { unknown.push(it.name); return; }
            sv[it.group] += it.qty;
            protein += it.p * it.qty;
            sugar += it.s * it.qty;
            if (it.upf || it.s >= 10) risky.push(it.name);
        });
        const target = Math.round(w * 1.2);          // 1,2–1,6 g/kg/ngày
        const targetMax = Math.round(w * 1.6);
        const ideal = {                                // khẩu phần tham chiếu (1 phần đạm ≈ 25g protein)
            protein: Math.max(3, Math.round(target / 25)),
            veg: 3, fruit: 2, whole_grain: 3, refined: 0
        };
        return {
            weight: w, sv, ideal,
            protein: Math.round(protein), target, targetMax,
            sugar: Math.round(sugar), risky, unknown
        };
    }
    function localMessages(a) {
        const out = [];
        if (a.protein >= a.target) {
            out.push({ tone: "ok", title: "Protein", text: `Bạn đã nạp ${a.protein}g/${a.target}g protein mục tiêu – đạt mức tối thiểu 1,2 g/kg.` });
        } else {
            out.push({ tone: "bad", title: "Protein", text: `Bạn mới nạp ${a.protein}g/${a.target}g protein mục tiêu (thiếu ${a.target - a.protein}g đạm – dễ mất cơ và nhanh đói).` });
        }
        if (a.risky.length) {
            out.push({ tone: "bad", title: "Đường & Siêu chế biến", text: `Phát hiện ${a.risky.map(esc).join(", ")} – đi ngược khuyến nghị tiến tới 0g đường tinh luyện và 0% thực phẩm siêu chế biến của USDA.` });
        } else {
            out.push({ tone: "ok", title: "Đường & Siêu chế biến", text: "Không phát hiện món đường cao hay siêu chế biến trong nhật ký." });
        }
        const veg = a.sv.veg, fruit = a.sv.fruit;
        out.push({
            tone: veg >= 3 && fruit >= 2 ? "ok" : "warn",
            title: "Rau củ & Trái cây",
            text: `Mới đạt ${veg}/3 khẩu phần rau và ${fruit}/2 khẩu phần trái cây trong ngày.`
        });
        const wg = a.sv.whole_grain;
        out.push({
            tone: wg >= 2 ? "ok" : "warn",
            title: "Ngũ cốc nguyên hạt",
            text: `Hiện có ${wg} khẩu phần ngũ cốc nguyên hạt/hạt tốt (khuyến nghị 2–4 phần).`
        });
        return out;
    }

    /* ---------- 5. GỢI Ý MÓN THẬT TỪ products.json ---------- */
    const PICKS = {
        protein:     [1, 20, 26, 6],
        veg:         [22, 17, 29, 30],
        fruit:       [45, 59, 37],
        whole_grain: [5, 34, 33, 75]
    };
    function deficits(a) {
        const list = [];
        if (a.protein < a.target) list.push({ key: "protein", text: `Bổ sung đạm nạc (thiếu khoảng ${a.target - a.protein}g protein)` });
        if (a.sv.veg < 3) list.push({ key: "veg", text: `Thêm ${3 - a.sv.veg} khẩu phần rau củ` });
        if (a.sv.fruit < 2) list.push({ key: "fruit", text: `Thêm ${2 - a.sv.fruit} khẩu phần trái cây` });
        if (a.sv.whole_grain < 2) list.push({ key: "whole_grain", text: "Thay tinh bột trắng bằng ngũ cốc nguyên hạt" });
        return list;
    }

    /* ---------- 6. CACHE KẾT QUẢ AI ---------- */
    function cacheGet(key) {
        try { return (JSON.parse(localStorage.getItem(AI_CACHE_KEY) || "{}"))[key] || null; } catch (e) { return null; }
    }
    function cacheSet(key, data) {
        try {
            const all = JSON.parse(localStorage.getItem(AI_CACHE_KEY) || "{}");
            const keys = Object.keys(all);
            if (keys.length >= 20) delete all[keys[0]];
            all[key] = data;
            localStorage.setItem(AI_CACHE_KEY, JSON.stringify(all));
        } catch (e) { /* bỏ qua */ }
    }

    const Core = { norm, lookup, parseEntry, buildItem, audit, localMessages, deficits, GROUPS, FOOD_DB };
    if (typeof module !== "undefined" && module.exports) module.exports = Core;
    if (typeof document === "undefined" || !document.getElementById("auForm")) return;

    /* ---------- 7. GIAO DIỆN ---------- */
    const $ = id => document.getElementById(id);
    let items = [];
    let products = [];
    let lastAudit = null;

    function loadDiary() {
        try { items = JSON.parse(localStorage.getItem(DIARY_KEY) || "[]"); } catch (e) { items = []; }
        if (!Array.isArray(items)) items = [];
    }
    function saveDiary() {
        try { localStorage.setItem(DIARY_KEY, JSON.stringify(items)); } catch (e) { /* bỏ qua */ }
    }
    function loadWeightFromCalculator() {
        try {
            const c = JSON.parse(localStorage.getItem("healthyfood_calculator") || "null");
            if (c && Number(c.weight) > 0) {
                $("auWeight").value = c.weight;
                $("auWeightNote").textContent = "Lấy từ trang Tính BMI của bạn.";
            }
        } catch (e) { /* bỏ qua */ }
    }

    function renderList() {
        const box = $("auList");
        if (!items.length) {
            box.innerHTML = '<p class="au-empty">Chưa có món nào. Hãy thêm các món bạn đã ăn trong 24h qua.</p>';
            $("auAuditBtn").disabled = true;
            return;
        }
        $("auAuditBtn").disabled = false;
        box.innerHTML = items.map(it => {
            const g = it.group ? GROUPS[it.group] : null;
            const tag = g
                ? `<span class="au-tag" style="--c:${g.color}">${esc(g.label)}</span>`
                : '<span class="au-tag au-tag--unk">Chưa nhận diện</span>';
            return `<div class="au-item">
                <div><strong>${esc(it.qty)} × ${esc(it.name)}</strong>${tag}
                <small>${it.group ? `≈ ${Math.round(it.p * it.qty)}g protein` : "AI có thể giúp phân loại món này"}</small></div>
                <button type="button" class="au-del" data-id="${it.id}" aria-label="Xóa ${esc(it.name)}">×</button>
            </div>`;
        }).join("");
    }

    function barRow(label, pct, color, note) {
        return `<div class="au-bar"><div class="au-bar-head"><span>${esc(label)}</span><span>${note}</span></div>
            <div class="au-bar-track"><div class="au-bar-fill" style="width:${Math.max(pct, 2)}%;background:${color}"></div></div></div>`;
    }

    function renderPyramids(a) {
        const total = Object.values(a.sv).reduce((s, v) => s + v, 0);
        const share = v => total ? Math.round((v / total) * 100) : 0;
        const left = ["refined", "protein", "veg", "fruit", "whole_grain"].map(k =>
            barRow(GROUPS[k].label, share(a.sv[k]), GROUPS[k].color, `${a.sv[k]} phần · ${share(a.sv[k])}%`)
        ).join("");
        $("auLeft").innerHTML = left || '<p class="au-empty">Chưa có dữ liệu.</p>';

        const rows = [
            ["Đạm, sữa nguyên bản & chất béo tốt", a.ideal.protein, "100%", "#D98B5F", `≈ ${a.target}–${a.targetMax}g protein`],
            ["Rau củ & trái cây tươi", a.ideal.veg + a.ideal.fruit, "80%", "#5E9C6E", "3 phần rau + 2 phần quả"],
            ["Ngũ cốc nguyên hạt", a.ideal.whole_grain, "58%", "#D6B04C", "2–4 phần"]
        ].map(r => `<div class="au-tier" style="width:${r[2]};background:${r[3]}"><strong>${r[0]}</strong><span>${r[4]}</span></div>`).join("");
        $("auRight").innerHTML = rows +
            '<div class="au-out">Ngoài tháp: siêu chế biến, nitrit, đường tinh luyện → 0</div>';
    }

    function renderMessages(a) {
        $("auMessages").innerHTML = localMessages(a).map(m =>
            `<div class="au-msg au-msg--${m.tone}"><h4>${esc(m.title)}</h4><p>${m.text}</p></div>`
        ).join("");
    }

    function productCard(p) {
        return `<div class="au-prod"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
            <div><strong>${esc(p.name)}</strong><span>${Number(p.price).toLocaleString("vi-VN")} ₫</span></div>
            <button type="button" class="au-add" data-pid="${esc(p.id)}">+ Giỏ hàng</button></div>`;
    }
    function renderSuggestions(a) {
        const list = deficits(a);
        if (!list.length) {
            $("auSuggest").innerHTML = '<p class="au-empty">Thực đơn hôm nay khá cân đối so với tháp mới. Hãy duy trì nhé!</p>';
            return;
        }
        $("auSuggest").innerHTML = list.slice(0, 4).map(d => {
            const picks = PICKS[d.key].map(id => products.find(p => Number(p.id) === id))
                .filter(p => p && p.inStock !== 0).slice(0, 2);
            return `<div class="au-sug"><h4>${esc(d.text)}</h4>
                <div class="au-prods">${picks.map(productCard).join("") || '<small>Đang tải món gợi ý…</small>'}</div></div>`;
        }).join("");
    }

    function runAudit() {
        const a = audit(items, $("auWeight").value);
        lastAudit = a;
        $("auResult").hidden = false;
        renderPyramids(a);
        renderMessages(a);
        renderSuggestions(a);
        $("auAiBox").innerHTML = "";
        $("auAiBtn").disabled = false;
        $("auAiBtn").textContent = "✨ Phân tích sâu bằng AI";
        $("auResult").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    /* ---------- 8. GỌI AI (1 lượt, có cache) ---------- */
    function applyAiGroups(unknownList) {
        if (!Array.isArray(unknownList)) return;
        unknownList.forEach(u => {
            const g = u.group === "veg_fruit" ? "veg" : u.group;
            if (!GROUPS[g]) return;
            items.forEach(it => {
                if (it.unknown && norm(it.name) === norm(u.name)) {
                    const d = GROUP_DEFAULT[g];
                    Object.assign(it, { unknown: false, group: g, p: d[0], s: d[1] });
                }
            });
        });
        saveDiary();
        renderList();
    }
    function renderAi(data) {
        const w = (data.warnings || []).map(t => `<li>${esc(t)}</li>`).join("");
        const s = (data.suggestions || []).map(x =>
            `<li><strong>${esc(x.group || "")}:</strong> ${(x.dishes || []).map(esc).join(", ")}</li>`).join("");
        $("auAiBox").innerHTML = `<div class="au-ai"><h4>Nhận xét từ AI</h4>
            ${w ? `<ul>${w}</ul>` : ""}${s ? `<h5>Món gợi ý thêm</h5><ul>${s}</ul>` : ""}
            <small>Thông tin tham khảo giáo dục sức khỏe, không thay thế chẩn đoán hay điều trị y khoa.</small></div>`;
    }
    async function runAI() {
        if (!lastAudit) return;
        const btn = $("auAiBtn");
        const payload = {
            protein: lastAudit.protein, target: lastAudit.target, sugar: lastAudit.sugar,
            upf: lastAudit.risky.slice(0, 8), unknown: lastAudit.unknown.slice(0, 8)
        };
        const key = norm(JSON.stringify(payload));
        btn.disabled = true;
        btn.textContent = "Đang phân tích…";
        try {
            let data = cacheGet(key);
            if (!data) {
                const res = await fetch(API_BASE + "/api/meal-audit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (res.status === 429) throw new Error("Bạn đã dùng hết lượt phân tích AI. Kết quả cơ bản ở trên vẫn đầy đủ.");
                if (!res.ok) throw new Error("AI đang bận, vui lòng thử lại sau ít phút.");
                data = await res.json();
                cacheSet(key, data);
            }
            applyAiGroups(data.unknown);
            runAuditQuiet();
            renderAi(data);
            btn.textContent = "✓ Đã phân tích";
        } catch (err) {
            $("auAiBox").innerHTML = `<p class="au-msg au-msg--warn">${esc(err.message || "Không gọi được AI")}</p>`;
            btn.disabled = false;
            btn.textContent = "✨ Thử lại phân tích AI";
        }
    }
    function runAuditQuiet() {            // cập nhật số liệu sau khi AI phân loại món lạ, không cuộn trang
        const a = audit(items, $("auWeight").value);
        lastAudit = a;
        renderPyramids(a);
        renderMessages(a);
        renderSuggestions(a);
    }

    /* ---------- 9. SỰ KIỆN ---------- */
    async function loadProducts() {
        try {
            const res = await fetch("../assets/data/products.json");
            products = await res.json();
            if (lastAudit) renderSuggestions(lastAudit);
        } catch (e) { products = []; }
    }

    $("auForm").addEventListener("submit", e => {
        e.preventDefault();
        const entry = parseEntry($("auName").value, $("auQty").value);
        if (!entry.name) return;
        items.push(buildItem(entry.name, entry.qty, $("auGroup").value));
        saveDiary(); renderList();
        $("auName").value = ""; $("auQty").value = "1"; $("auGroup").value = "auto";
        $("auName").focus();
    });
    $("auList").addEventListener("click", e => {
        const b = e.target.closest(".au-del");
        if (!b) return;
        items = items.filter(it => String(it.id) !== b.dataset.id);
        saveDiary(); renderList();
    });
    $("auSample").addEventListener("click", () => {
        ["1 tô phở bò", "1 ly trà sữa trân châu", "1 gói bánh quy", "2 quả trứng luộc", "1 đĩa rau muống xào"]
            .forEach(t => { const en = parseEntry(t, 1); items.push(buildItem(en.name, en.qty, "auto")); });
        saveDiary(); renderList();
    });
    $("auClear").addEventListener("click", () => { items = []; saveDiary(); renderList(); $("auResult").hidden = true; });
    $("auAuditBtn").addEventListener("click", runAudit);
    $("auAiBtn").addEventListener("click", runAI);
    $("auSuggest").addEventListener("click", e => {
        const b = e.target.closest(".au-add");
        if (!b || !window.HFCart) return;
        const p = products.find(x => String(x.id) === b.dataset.pid);
        if (!p) return;
        HFCart.add(p, 1);
        HFCart.toast(`Đã thêm <strong>${esc(p.name)}</strong> vào giỏ <a href="${HFCart.url}">Xem giỏ</a>`);
    });

    loadDiary();
    loadWeightFromCalculator();
    renderList();
    loadProducts();
})();
