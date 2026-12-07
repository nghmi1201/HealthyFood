/* Dữ liệu cấu hình gọn nhẹ, dễ mở rộng */
const DATA = {
    bases: [
        { id: "oat", emoji: "🌾", name: "Yến mạch cán dẹt Úc", desc: "Hạt nguyên cán dày, giàu chất xơ", kcal: 120, type: "granola" },
        { id: "almond", emoji: "🌰", name: "Hạnh nhân rang mộc", desc: "Rang mộc không muối, béo bùi tự nhiên", kcal: 160, type: "nuts" },
        { id: "cashew", emoji: "🥜", name: "Điều Bình Phước & Óc chó", desc: "Giàu Omega-3, giòn tan đậm vị", kcal: 170, type: "nuts" },
        { id: "pumpkin", emoji: "🌻", name: "Hạt bí xanh loại 1", desc: "Hạt mẩy đều, giàu kẽm & khoáng chất", kcal: 110, type: "nuts" }
    ],
    toppings: [
        { id: "mango", emoji: "🥭", name: "Xoài cát sấy dẻo mộc", desc: "Sấy lạnh giữ màu vàng ươm tự nhiên", kcal: 65, type: "fruit" },
        { id: "berry", emoji: "🍓", name: "Dâu tây & Nho khô", desc: "Chua thanh cân bằng vị béo của hạt", kcal: 55, type: "fruit" },
        { id: "honey", emoji: "🍯", name: "Áo mật ong hoa rừng", desc: "Thay đường tinh luyện, tạo độ giòn cụm", kcal: 60, type: "granola" },
        { id: "coconut", emoji: "🥥", name: "Dừa non sấy giòn", desc: "Sấy giòn không dầu, dậy mùi thơm", kcal: 70, type: "fruit" }
    ],
    packages: [
        { id: "glass", emoji: "🫙", name: "Hũ thủy tinh nắp thiếc", desc: "Giữ giòn tuyệt đối, tái sử dụng trọn đời", impact: "Giảm 100% nhựa dùng 1 lần • Tái dùng lâu dài", eco: 100 },
        { id: "kraft", emoji: "🛍️", name: "Túi giấy Kraft khóa zip", desc: "Giấy mộc không tẩy trắng, phân hủy sinh học", impact: "Giấy tái chế thân thiện thiên nhiên", eco: 85 },
        { id: "bagasse", emoji: "🌿", name: "Hộp bã mía sinh học", desc: "Ép từ sợi bã mía tự nhiên, không hóa chất", impact: "Phân hủy hoàn toàn sau 45 ngày", eco: 95 },
        { id: "refill", emoji: "♻️", name: "Gói Refill chiết đầy", desc: "Dành cho khách tái sử dụng hũ cũ tại nhà", impact: "Tiết kiệm 80% tài nguyên sản xuất bao bì", eco: 100 }
    ]
};

const state = {
    bases: [],
    toppings: [],
    pack: null,
    roastPerfect: false,
    siftCount: 0,
    rafId: null,
    needlePos: 0,
    dir: 1
};

/* Render thẻ chọn tự động */
function renderCards(containerId, items, groupName) {
    const container = document.getElementById(containerId);
    container.innerHTML = items.map(item => `
        <div class="option-card" data-group="${groupName}" data-id="${item.id}" role="button" tabindex="0">
            <span class="opt-emoji">${item.emoji}</span>
            <div class="opt-body">
                <h4>${item.name}</h4>
                <span>${item.desc}${item.eco ? ` • <strong>+${item.eco}% Eco</strong>` : ""}</span>
            </div>
            <span class="opt-check" aria-hidden="true">✓</span>
        </div>
    `).join("");
}

renderCards("gridBase", DATA.bases, "base");
renderCards("gridTopping", DATA.toppings, "topping");
renderCards("gridPack", DATA.packages, "pack");

/* Event Delegation xử lý click mượt mà */
document.getElementById("workspace").addEventListener("click", (e) => {
    const card = e.target.closest(".option-card");
    if (!card) return;
    handleCardSelect(card);
});

document.getElementById("btnStart").addEventListener("click", () => {
    document.getElementById("screen0").classList.remove("active");
    document.getElementById("workspace").hidden = false;
    goToStep(1);
});

document.getElementById("labelInput").addEventListener("input", updateStickerPreview);

function handleCardSelect(card) {
    const { group, id } = card.dataset;

    if (group === "base") {
        const item = DATA.bases.find(x => x.id === id);
        const idx = state.bases.findIndex(x => x.id === id);
        if (idx > -1) {
            state.bases.splice(idx, 1);
            card.classList.remove("selected");
        } else if (state.bases.length < 3) {
            state.bases.push(item);
            card.classList.add("selected");
        }
        document.getElementById("btnStep1").disabled = state.bases.length < 2;
    }

    if (group === "topping") {
        const item = DATA.toppings.find(x => x.id === id);
        const idx = state.toppings.findIndex(x => x.id === id);
        if (idx > -1) {
            state.toppings.splice(idx, 1);
            card.classList.remove("selected");
        } else if (state.toppings.length < 2) {
            state.toppings.push(item);
            card.classList.add("selected");
        }
        document.getElementById("btnStep2").disabled = state.toppings.length < 1;
    }

    if (group === "pack") {
        document.querySelectorAll('#gridPack .option-card').forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        state.pack = DATA.packages.find(x => x.id === id);

        document.getElementById("ecoBanner").textContent = `🌱 Tác động môi trường: ${state.pack.impact}`;
        const teleEco = document.getElementById("teleEco");
        teleEco.textContent = `Eco: ${state.pack.eco}%`;
        teleEco.classList.add("active");
        document.getElementById("btnStep5").disabled = false;
    }

    updateMonitor();
}

function updateMonitor() {
    const all = [...state.bases, ...state.toppings];
    const totalKcal = all.reduce((sum, item) => sum + item.kcal, 0);
    document.getElementById("teleKcal").textContent = `${totalKcal} kcal`;

    const visual = document.getElementById("trayVisual");
    const caption = document.getElementById("trayCaption");

    if (all.length === 0) {
        visual.textContent = "🧺";
        caption.textContent = "Khay đang trống — Chọn nguyên liệu bên dưới để bắt đầu";
        return;
    }

    visual.textContent = `🧺 ${all.map(i => i.emoji).join(" ")}${state.pack ? " ➔ " + state.pack.emoji : ""}`;
    caption.textContent = all.map(i => i.name).join(" • ") + (state.pack ? ` (${state.pack.name})` : "");
}

function goToStep(step) {
    document.querySelectorAll("#workspace .screen").forEach(s => s.classList.remove("active"));
    document.getElementById("screen" + step).classList.add("active");

    const percent = step <= 6 ? Math.round((step / 6) * 100) : 100;
    document.getElementById("stepLabel").textContent = step <= 6 ? `BƯỚC ${step} / 6` : "HOÀN THÀNH";
    document.getElementById("stepPercent").textContent = `${percent}%`;
    document.getElementById("progressFill").style.width = `${percent}%`;

    if (step === 3) startRoasting();
    if (step === 6) updateStickerPreview();
}

/* Dùng requestAnimationFrame cho chuyển động 60fps siêu mượt */
function startRoasting() {
    state.needlePos = 0;
    state.dir = 1;
    const needle = document.getElementById("gaugeNeedle");

    // Reset giao diện về trạng thái đang sấy
    document.getElementById("roasterPanel").classList.remove("panel-error");
    document.getElementById("roastFailBox").hidden = true;
    document.getElementById("roastActionGroup").hidden = false;
    document.getElementById("roastRetryGroup").hidden = true;

    cancelAnimationFrame(state.rafId);

    function tick() {
        state.needlePos += 1.45 * state.dir;
        if (state.needlePos >= 98) state.dir = -1;
        if (state.needlePos <= 0) state.dir = 1;
        needle.style.left = state.needlePos + "%";
        state.rafId = requestAnimationFrame(tick);
    }
    state.rafId = requestAnimationFrame(tick);
}

function finishRoasting() {
    cancelAnimationFrame(state.rafId);
    const teleCrisp = document.getElementById("teleCrisp");

    // Kiểm tra điều kiện: vùng chuẩn nằm từ 42% đến 74%
    if (state.needlePos < 42 || state.needlePos > 74) {
        state.roastPerfect = false;
        const isUnderCooked = state.needlePos < 42;

        // Cập nhật bảng thông số phía trên
        teleCrisp.textContent = isUnderCooked ? "Độ giòn: Ẩm ỉu (Fail)" : "Độ giòn: Cháy khét (Fail)";
        teleCrisp.classList.remove("active");
        teleCrisp.classList.add("fail");

        // Hiển thị hộp cảnh báo lỗi chi tiết
        document.getElementById("roasterPanel").classList.add("panel-error");
        document.getElementById("roastFailTitle").textContent = isUnderCooked
            ? "⚠️ Mẻ đồ khô chưa đủ nhiệt (Còn ẩm)!"
            : "🔥 Mẻ đồ khô đã bị quá nhiệt (Cháy xém)!";
        document.getElementById("roastFailDesc").textContent = isUnderCooked
            ? "Hạt chưa thoát hết hơi ẩm nên bị ỉu, không đạt độ giòn chuẩn xưởng. Bấm sấy lại để canh đúng vùng xanh nhé!"
            : "Nhiệt độ vượt ngưỡng khiến hạt bị cháy đắng và mất dưỡng chất. Bấm sấy lại để làm mẻ mới chuẩn vị!";

        // Đổi cụm nút bấm sang chế độ Sấy lại
        document.getElementById("roastActionGroup").hidden = true;
        document.getElementById("roastRetryGroup").hidden = false;
        return; // Chặn không cho qua Bước 4
    }

    // Nếu đạt chuẩn vùng xanh
    state.roastPerfect = true;
    teleCrisp.textContent = "Độ giòn: Chuẩn 98%";
    teleCrisp.classList.remove("fail");
    teleCrisp.classList.add("active");
    goToStep(4);
}

function retryRoasting() {
    const teleCrisp = document.getElementById("teleCrisp");
    teleCrisp.textContent = "Độ giòn: Đang sấy lại...";
    teleCrisp.classList.remove("fail", "active");
    startRoasting();
}

function shakeSifter() {
    if (state.siftCount >= 3) return;
    state.siftCount++;

    const icon = document.getElementById("siftIcon");
    const fill = document.getElementById("siftFill");
    const note = document.getElementById("siftNote");
    const btn = document.getElementById("btnShake");

    // Chạy hiệu ứng rung trực tiếp trên GPU, không dùng offsetWidth gây lag
    if (icon && icon.animate) {
        icon.animate([
            { transform: "translate3d(0, 0, 0) rotate(0deg)" },
            { transform: "translate3d(-10px, 0, 0) rotate(-8deg)" },
            { transform: "translate3d(10px, 0, 0) rotate(8deg)" },
            { transform: "translate3d(-6px, 0, 0) rotate(-4deg)" },
            { transform: "translate3d(0, 0, 0) rotate(0deg)" }
        ], {
            duration: 280,
            easing: "ease-out"
        });
    }

    const percent = Math.round((state.siftCount / 3) * 100);
    fill.style.width = `${percent}%`;
    note.textContent = `Tiến độ sàng lọc: ${state.siftCount} / 3 nhịp`;

    if (state.siftCount < 3) {
        btn.textContent = `👋 Lắc sàng lọc hạt (${state.siftCount}/3)`;
    } else {
        btn.textContent = "✓ Hạt đã sàng sạch, đều đẹp!";
        btn.disabled = true;
        document.getElementById("btnStep4").disabled = false;
    }
}

function updateStickerPreview() {
    const val = document.getElementById("labelInput").value.trim();
    document.getElementById("stickerTitle").textContent = val || "Mẻ Đồ Khô Thủ Công";
    const packName = state.pack ? state.pack.name : "Bao bì sống xanh";
    document.getElementById("stickerMeta").textContent = `${packName} • ${state.roastPerfect ? "Vàng giòn chuẩn nhiệt" : "Rang mộc tự nhiên"}`;
}

function completeWorkshop() {
    const all = [...state.bases, ...state.toppings];
    const recipeStr = all.map(i => i.name).join(" + ");
    const customLabel = document.getElementById("labelInput").value.trim() || "Mẻ Đồ Khô Của Bạn";

    const hasOats = all.some(i => i.type === "granola");
    const fruitCount = all.filter(i => i.type === "fruit").length;

    let product = {
        id: "granola-mix",
        name: "Granola Siêu Hạt & Trái Cây Sấy (500g)",
        desc: "Kết hợp yến mạch giòn, hạt dinh dưỡng và trái cây sấy tự nhiên.",
        price: "165.000đ",
        priceNum: 165000
    };

    if (!hasOats && fruitCount <= 1) {
        product = {
            id: "mixed-nuts",
            name: "Hũ Hạt Dinh Dưỡng Mix Rang Mộc (500g)",
            desc: "Tổng hợp hạnh nhân, hạt điều, óc chó, hạt bí sấy giòn không dầu.",
            price: "195.000đ",
            priceNum: 195000
        };
    } else if (fruitCount >= 2) {
        product = {
            id: "dried-fruit-mix",
            name: "Combo Trái Cây Sấy Dẻo & Hạt Giòn (400g)",
            desc: "Xoài sấy dẻo, dâu tây, dừa nướng giòn kết hợp cùng các loại hạt.",
            price: "145.000đ",
            priceNum: 145000
        };
    }

    const voucherCode = state.roastPerfect ? "XUONGXANH25" : "DOKHOXANH20";

    document.getElementById("finalIcons").textContent = `🧺 ${state.pack.emoji} ✨`;
    document.getElementById("finalLabelChip").textContent = `Nhãn hũ: "${customLabel}"`;
    document.getElementById("resultHeading").textContent = state.roastPerfect
        ? "Mẻ Đồ Khô Vàng Giòn & Sống Xanh Hoàn Hảo!"
        : "Hoàn Thành Mẻ Đồ Khô Thủ Công Sống Xanh!";

    document.getElementById("resultRecipe").textContent = `Công thức: ${recipeStr}`;
    document.getElementById("resultEco").textContent = `Bao bì: ${state.pack.name} (${state.pack.impact})`;
    document.getElementById("rewardVoucher").textContent = voucherCode;
    document.getElementById("matchedName").textContent = product.name;
    document.getElementById("matchedDesc").textContent = `${product.desc} • Đóng gói: ${state.pack.name}.`;
    document.getElementById("matchedPrice").textContent = product.price;

    localStorage.setItem("workshop_reward", JSON.stringify({
        productId: product.id,
        productName: product.name,
        price: product.priceNum,
        voucher: voucherCode,
        customRecipe: recipeStr,
        packaging: state.pack.name,
        customLabel
    }));

    document.getElementById("goToCartBtn").href = `pages/cart.html?add=${product.id}&voucher=${voucherCode}`;
    goToStep(7);
}

function resetGame() {
    state.bases = [];
    state.toppings = [];
    state.pack = null;
    state.roastPerfect = false;
    state.siftCount = 0;

    document.querySelectorAll(".option-card").forEach(c => c.classList.remove("selected"));
    ["btnStep1", "btnStep2", "btnStep4", "btnStep5"].forEach(id => {
        document.getElementById(id).disabled = true;
    });

    const btnShake = document.getElementById("btnShake");
    btnShake.disabled = false;
    btnShake.textContent = "👋 Lắc sàng lọc hạt (0/3)";
    document.getElementById("siftFill").style.width = "0%";
    document.getElementById("siftNote").textContent = "Tiến độ sàng lọc: 0 / 3 nhịp";
    document.getElementById("labelInput").value = "";
    document.getElementById("ecoBanner").textContent = "🌱 Chọn một loại bao bì xanh để xem tác động môi trường";

    const teleCrisp = document.getElementById("teleCrisp");
    teleCrisp.textContent = "Độ giòn: Chờ sấy";
    teleCrisp.classList.remove("active", "fail");

    const teleEco = document.getElementById("teleEco");
    teleEco.textContent = "Eco: 0%";
    teleEco.classList.remove("active");

    updateMonitor();
    goToStep(1);
}