// --- DỮ LIỆU MẪU ---
const productsData = [
  { id: 1, name: "Tôm thẻ chân trắng CP P15", price: 150000, code: "TOM01" },
  { id: 2, name: "Men vi sinh Eco-Pro", price: 350000, code: "MEN02" },
  { id: 3, name: "Thuốc tím khử trùng", price: 85000, code: "TIM03" },
];

let customersData = [
  { id: 1, name: "Nguyễn Văn A", phone: "0901234567", address: "Sóc Trăng" },
  { id: 2, name: "Trần Thị B", phone: "0988888888", address: "Bạc Liêu" }
];

const MY_BANK = {
  BANK_ID: "mbbank",
  ACCOUNT_NO: "0901234567",
  ACCOUNT_NAME: "NGUYEN VAN A",
};

let cart = [];
let selectedCustomer = null;

// --- QUẢN LÝ SẢN PHẨM & GIỎ HÀNG ---
document.getElementById("search-product").addEventListener("input", function (e) {
  const keyword = e.target.value.toLowerCase();
  const resultsContainer = document.getElementById("search-results");

  if (keyword.length < 1) {
    resultsContainer.classList.add("d-none");
    return;
  }

  const filtered = productsData.filter(
    (p) => p.name.toLowerCase().includes(keyword) || p.code.toLowerCase().includes(keyword)
  );

  if (filtered.length > 0) {
    resultsContainer.classList.remove("d-none");
    resultsContainer.innerHTML = filtered.map((p) => `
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
    `).join("");
  } else {
    resultsContainer.innerHTML = '<div class="list-group-item small text-muted text-center">Không tìm thấy</div>';
  }
});

function selectProduct(productId) {
  const product = productsData.find((p) => p.id === productId);
  const inCart = cart.find((i) => i.id === productId);

  if (inCart) {
    inCart.qty++;
  } else {
    cart.push({ ...product, qty: 1, originalPrice: product.price });
  }

  document.getElementById("search-product").value = "";
  const resultsContainer = document.getElementById("search-results");
  if (resultsContainer) resultsContainer.classList.add("d-none");

  renderPOS();
}

function updateQty(index, change) {
  if (cart[index].qty + change > 0) {
    cart[index].qty += change;
    renderPOS();
  } else {
    remove(index);
  }
}

function remove(index) {
  cart.splice(index, 1);
  renderPOS();
}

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
      renderPOS();
    }
  });
}

// --- QUẢN LÝ KHÁCH HÀNG ---
document.getElementById('search-customer').addEventListener('input', function(e) {
  const keyword = e.target.value.trim();
  const resultsContainer = document.getElementById('customer-results');
  
  if (keyword.length < 1) {
    resultsContainer.classList.add('d-none');
    return;
  }

  const filtered = customersData.filter(c => 
    c.name.toLowerCase().includes(keyword.toLowerCase()) || c.phone.includes(keyword)
  );

  resultsContainer.classList.remove('d-none');
  
  let html = filtered.map(c => `
    <button class="list-group-item list-group-item-action small p-2" onclick="selectCustomer(${c.id})">
        <div class="fw-bold">${c.name}</div>
        <div class="text-muted" style="font-size: 11px;">${c.phone} - ${c.address}</div>
    </button>
  `).join('');

  if (filtered.length === 0) {
    html = `
      <button class="list-group-item list-group-item-action text-primary small p-2 fw-bold" onclick="showAddCustomerForm('${keyword}')">
          <i class="bi bi-plus-circle-fill me-2"></i>Thêm mới: "${keyword}"
      </button>
    `;
  }
  resultsContainer.innerHTML = html;
});

function selectCustomer(id) {
  selectedCustomer = customersData.find(c => c.id === id);
  renderSelectedCustomer();
  document.getElementById('customer-results').classList.add('d-none');
  document.getElementById('search-customer').value = '';
}

function showAddCustomerForm(initialValue) {
  const isPhone = !isNaN(initialValue) && initialValue.length >= 8;
  
  Swal.fire({
    title: 'Tạo mới khách hàng',
    html: `
      <div class="text-start">
        <label class="small fw-bold">Họ và tên *</label>
        <input id="swal-name" class="swal2-input m-0 w-100" value="${!isPhone ? initialValue : ''}">
        <label class="small fw-bold mt-3">Số điện thoại *</label>
        <input id="swal-phone" class="swal2-input m-0 w-100" value="${isPhone ? initialValue : ''}">
        <label class="small fw-bold mt-3">Địa chỉ / Khu vực ao</label>
        <input id="swal-address" class="swal2-input m-0 w-100">
      </div>
    `,
    showCancelButton: true,
    preConfirm: () => {
      const name = document.getElementById('swal-name').value;
      const phone = document.getElementById('swal-phone').value;
      const address = document.getElementById('swal-address').value;
      if (!name || !phone) {
        Swal.showValidationMessage(`Vui lòng nhập tên và số điện thoại`);
        return false;
      }
      return { name, phone, address };
    }
  }).then((result) => {
    if (result.isConfirmed) {
      const newCust = { id: Date.now(), ...result.value };
      customersData.push(newCust);
      selectedCustomer = newCust;
      renderSelectedCustomer();
      document.getElementById('customer-results').classList.add('d-none');
      document.getElementById('search-customer').value = '';
    }
  });
}

// --- HIỂN THỊ GIAO DIỆN (RENDER) ---
function renderPOS() {
  const container = document.getElementById("selected-products-list");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="text-center py-5 text-muted small">Chưa có sản phẩm nào</div>';
    calculateTotal();
    return;
  }

  container.innerHTML = cart.map((item, index) => {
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
  }).join("");

  calculateTotal();
}

function renderSelectedCustomer() {
  const container = document.getElementById('selected-customer-area');
  if (!selectedCustomer || !container) return;

  container.innerHTML = `
    <div class="p-3 border rounded bg-white shadow-sm position-relative border-primary" style="border-left: 4px solid #0d6efd !important;">
        <button class="btn btn-sm text-danger position-absolute top-0 end-0 m-1" onclick="unselectCustomer()">
            <i class="bi bi-x-lg"></i>
        </button>
        <div class="d-flex align-items-center">
            <div class="avatar-sm bg-light-primary rounded-circle d-flex align-items-center justify-content-center me-3" style="width:45px; height:45px; background: #e7f1ff;">
                <i class="bi bi-person-fill text-primary" style="font-size: 1.5rem;"></i>
            </div>
            <div class="overflow-hidden">
                <h6 class="mb-0 fw-bold text-dark text-truncate">${selectedCustomer.name}</h6>
                <div class="small text-muted mb-1">${selectedCustomer.phone}</div>
                <div class="small text-muted text-truncate"><i class="bi bi-geo-alt-fill me-1"></i>${selectedCustomer.address}</div>
            </div>
        </div>
    </div>
  `;
}

function unselectCustomer() {
  selectedCustomer = null;
  const area = document.getElementById('selected-customer-area');
  if (area) {
    area.innerHTML = `
      <div class="text-center py-4 text-muted border rounded bg-light border-dashed">
          <i class="bi bi-person-plus display-6"></i>
          <p class="small mt-2 mb-0">Chưa có thông tin khách hàng</p>
      </div>
    `;
  }
}

// --- TÍNH TOÁN & THANH TOÁN ---
function calculateTotal() {
  let totalCurrent = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let totalOriginal = cart.reduce((sum, item) => sum + item.originalPrice * item.qty, 0);
  let discountFromItems = totalOriginal - totalCurrent;

  const extraFee = parseInt(document.getElementById("extra-fee")?.value) || 0;
  const extraDiscount = parseInt(document.getElementById("discount")?.value) || 0;

  if (document.getElementById("total-price")) {
    document.getElementById("total-price").innerText = totalCurrent.toLocaleString() + "đ";
  }

  const finalPrice = totalCurrent + extraFee - extraDiscount;
  if (document.getElementById("final-price")) {
    document.getElementById("final-price").innerText = finalPrice.toLocaleString() + "đ";
  }
  console.log("Tổng giảm giá đơn này:", discountFromItems + extraDiscount);
}

function handlePay() {
  if (cart.length === 0) return Swal.fire("Opps!", "Chưa có sản phẩm.", "warning");

  const paymentMethod = document.querySelector('input[name="pay-method"]:checked').value;
  const finalPrice = parseInt(document.getElementById("final-price").innerText.replace(/\D/g, ""));
  const orderId = "DH" + Math.floor(Math.random() * 100000);

  if (paymentMethod === "VietQR") {
    showVietQR(orderId, finalPrice);
  } else if (paymentMethod === "VNPay") {
    showVNPayTest(orderId, finalPrice);
  } else {
    Swal.fire({
      title: "Xác nhận thu tiền mặt",
      text: `Số tiền: ${finalPrice.toLocaleString()}đ`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ĐÃ THU TIỀN",
    }).then((result) => {
      if (result.isConfirmed) finishOrder(orderId);
    });
  }
}

function showVietQR(id, amount) {
  const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-compact2.png?amount=${amount}&addInfo=${id}&accountName=${MY_BANK.ACCOUNT_NAME}`;
  Swal.fire({
    title: "VietQR - Chuyển khoản nhanh",
    html: `<img src="${qrUrl}" style="width:250px;"><p class="mt-2">Mã: <b>${id}</b></p>`,
    confirmButtonText: "XÁC NHẬN ĐÃ NHẬN TIỀN",
    showCancelButton: true,
  }).then((res) => {
    if (res.isConfirmed) finishOrder(id);
  });
}

function showVNPayTest(id, amount) {
  Swal.fire({
    title: "Kết nối cổng thanh toán",
    html: `
      <div class="p-3 text-center">
          <img src="https://sandbox.vnpayment.vn/paymentv2/Images/design/logo_vnpay.png" style="width: 150px;" class="mb-3">
          <p>Đang chuyển hướng sang cổng <b>VNPay Sandbox</b>...</p>
          <div class="spinner-border text-primary" role="status"></div>
      </div>
    `,
    timer: 2000,
    showConfirmButton: false,
    willClose: () => {
      window.open("https://sandbox.vnpayment.vn/apis/vnpay-qr/", "_blank");
      finishOrder(id);
    },
  });
}

function finishOrder(id) {
  const orderData = {
    orderId: id,
    customer: selectedCustomer,
    items: cart,
    summary: {
      total: parseInt(document.getElementById('total-price').innerText.replace(/\D/g, '')),
      extraFee: parseInt(document.getElementById('extra-fee').value) || 0,
      discount: parseInt(document.getElementById('discount').value) || 0,
      final: parseInt(document.getElementById('final-price').innerText.replace(/\D/g, ''))
    },
    payment: document.querySelector('input[name="pay-method"]:checked').value,
    seller: document.querySelector('select.form-select').value,
    note: document.querySelector('textarea').value,
    createdAt: new Date().toLocaleString()
  };

  console.log("Dữ liệu đơn hàng:", orderData);
  Swal.fire("Thành công", `Đơn hàng ${id} đã hoàn tất!`, "success");
  resetPOS();
}

function resetPOS() {
  cart = [];
  selectedCustomer = null;
  if (document.getElementById("extra-fee")) document.getElementById("extra-fee").value = 0;
  if (document.getElementById("discount")) document.getElementById("discount").value = 0;
  if (document.querySelector('textarea')) document.querySelector('textarea').value = '';
  unselectCustomer();
  renderPOS();
}