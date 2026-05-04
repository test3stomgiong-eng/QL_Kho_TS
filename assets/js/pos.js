// Dữ liệu mẫu
const productsData = [
  { id: 1, name: "Tôm thẻ chân trắng CP P15", price: 150000, code: "TOM01" },
  { id: 2, name: "Men vi sinh Eco-Pro", price: 350000, code: "MEN02" },
  { id: 3, name: "Thuốc tím khử trùng", price: 85000, code: "TIM03" },
];

let cart = [];

// --- HÀM TÌM KIẾM SẢN PHẨM ---
document
  .getElementById("search-product")
  .addEventListener("input", function (e) {
    const keyword = e.target.value.toLowerCase();
    const resultsContainer = document.getElementById("search-results");

    if (keyword.length < 1) {
      resultsContainer.classList.add("d-none");
      return;
    }

    const filtered = productsData.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.code.toLowerCase().includes(keyword),
    );

    if (filtered.length > 0) {
      resultsContainer.classList.remove("d-none");
      resultsContainer.innerHTML = filtered
        .map(
          (p) => `
            <div class="list-group-item d-flex justify-content-between align-items-center p-2">
                <div style="flex: 1; cursor: pointer;" onclick="selectProduct(${p.id})">
                    <div class="fw-bold small mb-0">${p.name}</div>
                    <small class="text-muted">Mã: ${p.code}</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="fw-bold text-primary small">${p.price.toLocaleString()}đ</span>
                    <button type="button" class="btn btn-sm btn-primary rounded-circle p-0" 
                            style="width: 24px; height: 24px;" onclick="selectProduct(${p.id})">
                        <i class="bi bi-plus"></i>
                    </button>
                </div>
            </div>
        `,
        )
        .join("");
    } else {
      resultsContainer.innerHTML =
        '<div class="list-group-item small text-muted text-center">Không tìm thấy</div>';
    }
  });

// Thêm originalPrice để lưu lại giá gốc ban đầu
function selectProduct(productId) {
  const product = productsData.find((p) => p.id === productId);
  const inCart = cart.find((i) => i.id === productId);

  if (inCart) {
    inCart.qty++;
  } else {
    // Lưu originalPrice để biết giá gốc ban đầu
    cart.push({ ...product, qty: 1, originalPrice: product.price });
  }

  // XÓA CHỮ TRONG Ô TÌM KIẾM
  document.getElementById("search-product").value = "";

  // ẨN KHUNG KẾT QUẢ TÌM KIẾM NGAY LẬP TỨC
  const resultsContainer = document.getElementById("search-results");
  if (resultsContainer) {
    resultsContainer.classList.add("d-none");
  }

  renderPOS();
}

function renderPOS() {
  const container = document.getElementById("selected-products-list");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="text-center py-5 text-muted small">Chưa có sản phẩm nào</div>';
    calculateTotal();
    return;
  }

  container.innerHTML = cart
    .map((item, index) => {
      const itemTotal = item.price * item.qty;
      const hasDiscount = item.price < item.originalPrice;

      return `
            <div class="item-row border-bottom py-2 mb-2 bg-white rounded px-2 shadow-sm">
                <div class="d-flex justify-content-between align-items-center text-dark">
                    <div style="flex: 1;">
                        <div class="fw-bold small mb-1">${item.name}</div>
                        <div class="d-flex align-items-center gap-2">
                            <div class="d-flex flex-column">
                                ${hasDiscount ? `<del class="text-muted" style="font-size: 10px;">${item.originalPrice.toLocaleString()}đ</del>` : ""}
                                <span class="fw-bold text-primary small">${item.price.toLocaleString()}đ</span>
                            </div>
                            
                            <button class="btn btn-sm p-0 text-secondary border-0" onclick="editItemPrice(${index})">
                                <i class="bi bi-gear-fill" style="font-size: 12px;"></i>
                            </button>

                            <!-- BỘ NÚT TĂNG GIẢM SỐ LƯỢNG -->
                            <div class="input-group input-group-sm ms-3" style="width: 90px; height: 26px;">
                                <button class="btn btn-light border-0 py-0 px-2" type="button" onclick="updateQty(${index}, -1)">-</button>
                                <input type="text" class="form-control text-center border-0 bg-light p-0 fw-bold small" value="${item.qty}" readonly>
                                <button class="btn btn-light border-0 py-0 px-2" type="button" onclick="updateQty(${index}, 1)">+</button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-end">
                        <div class="fw-bold text-danger small">${itemTotal.toLocaleString()}đ</div>
                        <button class="btn btn-sm text-muted p-0" onclick="remove(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    })
    .join("");

  calculateTotal();
}

function updateQty(index, change) {
  if (cart[index].qty + change > 0) {
    cart[index].qty += change;
    renderPOS();
  } else {
    remove(index);
  }
}

function calculateTotal() {
  // 1. Tính tổng theo giá hiện tại
  let totalCurrent = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  // 2. Tính tổng theo giá gốc ban đầu
  let totalOriginal = cart.reduce(
    (sum, item) => sum + item.originalPrice * item.qty,
    0,
  );

  // Tiền giảm do sửa giá trên từng món
  let discountFromItems = totalOriginal - totalCurrent;

  const extraFee = parseInt(document.getElementById("extra-fee")?.value) || 0;
  const extraDiscount =
    parseInt(document.getElementById("discount")?.value) || 0;

  // Hiển thị Tổng tiền hàng (theo giá đã sửa)
  if (document.getElementById("total-price")) {
    document.getElementById("total-price").innerText =
      totalCurrent.toLocaleString() + "đ";
  }

  // Tính thực thu
  const finalPrice = totalCurrent + extraFee - extraDiscount;
  if (document.getElementById("final-price")) {
    document.getElementById("final-price").innerText =
      finalPrice.toLocaleString() + "đ";
  }

  // Bạn có thể console.log hoặc tạo 1 thẻ để hiện: "Tổng giảm: (discountFromItems + extraDiscount)"
  console.log("Tổng giảm giá đơn này:", discountFromItems + extraDiscount);
}
// --- HÀM SỬA GIÁ SẢN PHẨM ---
function editItemPrice(index) {
  Swal.fire({
    title: "Thay đổi giá",
    input: "number",
    inputLabel: `Giá mới cho: ${cart[index].name}`,
    inputValue: cart[index].price,
    showCancelButton: true,
    confirmButtonText: "Cập nhật",
    cancelButtonText: "Hủy",
  }).then((result) => {
    if (result.isConfirmed && result.value) {
      cart[index].price = parseInt(result.value);
      renderPOS(); // Vẽ lại để cập nhật tiền ngay lập tức
    }
  });
}

function remove(index) {
  cart.splice(index, 1);
  renderPOS();
}

// Thanh toán chuyểnkhoản
// Cấu hình ngân hàng (Thay bằng thông tin thật của bạn)
const MY_BANK = {
    BANK_ID: "mbbank", // Tên ngân hàng viết liền không dấu
    ACCOUNT_NO: "0901234567", // Số tài khoản
    ACCOUNT_NAME: "NGUYEN VAN A" // Tên chủ tài khoản
};

function handlePay() {
    // 1. Kiểm tra giỏ hàng
    if (cart.length === 0) {
        return Swal.fire('Opps!', 'Chưa chọn sản phẩm nào để thanh toán.', 'warning');
    }

    // 2. Lấy hình thức thanh toán
    const paymentMethod = document.getElementById('payment-method').value;
    
    // 3. Lấy số tiền thực thu (loại bỏ chữ 'đ' và dấu chấm để lấy số nguyên)
    const finalPriceText = document.getElementById('final-price').innerText;
    const finalPrice = parseInt(finalPriceText.replace(/\D/g, ''));
    
    // 4. Tạo mã đơn hàng ngẫu nhiên
    const orderId = "DH" + Math.floor(Math.random() * 100000);

    if (paymentMethod === "Chuyển khoản") {
        // Tạo link VietQR động
        const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-compact2.png?amount=${finalPrice}&addInfo=${orderId}&accountName=${MY_BANK.ACCOUNT_NAME}`;

        Swal.fire({
            title: 'Quét mã thanh toán',
            html: `
                <div class="text-center">
                    <p class="mb-2">Mã đơn: <b>${orderId}</b></p>
                    <img src="${qrUrl}" style="width: 250px; height: 250px; border: 1px solid #eee; padding: 10px; border-radius: 10px;">
                    <p class="mt-3 mb-1 small">Số tiền: <b class="text-danger h5">${finalPrice.toLocaleString()}đ</b></p>
                    <p class="small text-muted">Nội dung: <b>${orderId}</b></p>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'XÁC NHẬN ĐÃ NHẬN TIỀN',
            cancelButtonText: 'HỦY BỎ',
            confirmButtonColor: '#198754'
        }).then((result) => {
            if (result.isConfirmed) {
                finishOrder(orderId);
            }
        });
    } else {
        // Thu tiền mặt
        Swal.fire({
            title: 'Thu tiền mặt',
            text: `Xác nhận đã thu đủ ${finalPrice.toLocaleString()}đ từ khách hàng?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'XÁC NHẬN',
            cancelButtonText: 'ĐÓNG'
        }).then((result) => {
            if (result.isConfirmed) {
                finishOrder(orderId);
            }
        });
    }
}

function finishOrder(id) {
    Swal.fire('Thành công', `Đơn hàng ${id} đã được lưu hệ thống!`, 'success');
    cart = []; // Xóa giỏ hàng
    
    // Reset các ô nhập về 0
    if(document.getElementById('extra-fee')) document.getElementById('extra-fee').value = 0;
    if(document.getElementById('discount')) document.getElementById('discount').value = 0;
    
    renderPOS(); // Vẽ lại giao diện trống
}