// --- DỮ LIỆU NHÂN VIÊN ---
let staffsData = [
    { 
        id: "NV000001", 
        name: "Nguyễn Văn A", 
        phone: "0357262868", 
        role: "Trưởng phòng kinh doanh",
        status: "Đang làm việc",
        salaryType: "Cố định",
        baseSalary: 10000000
    }
];

// --- HÀM TẠO GIAO DIỆN TAB (KIOTVIET STYLE) ---
function getKiotStaffForm(staff = null) {
    return `
    <div class="text-start">
        <!-- Tab Navigation -->
        <ul class="nav nav-tabs mb-3" id="staffTab" role="tablist">
            <li class="nav-item">
                <button class="nav-link active small fw-bold" id="info-tab" data-bs-toggle="tab" data-bs-target="#info" type="button">Thông tin</button>
            </li>
            <li class="nav-item">
                <button class="nav-link small fw-bold" id="salary-tab" data-bs-toggle="tab" data-bs-target="#salary" type="button">Thiết lập lương</button>
            </li>
        </ul>

        <div class="tab-content" id="staffTabContent">
            <!-- TAB 1: THÔNG TIN CHUNG -->
            <div class="tab-pane fade show active" id="info">
                <div class="row">
                    <div class="col-4 text-center border-end">
                        <div class="border rounded mb-2 d-flex align-items-center justify-content-center bg-light" style="height: 120px;">
                            <i class="bi bi-camera text-muted fs-2"></i>
                        </div>
                        <button class="btn btn-sm btn-outline-secondary w-100">Chọn ảnh</button>
                    </div>
                    <div class="col-8">
                        <h6 class="small fw-bold text-muted border-bottom pb-1">Thông tin khởi tạo</h6>
                        <div class="mb-2">
                            <label class="small text-muted">Mã nhân viên</label>
                            <input id="s-id" class="form-control form-control-sm" placeholder="Mã tự động" value="${staff?.id || ''}" ${staff ? 'readonly' : ''}>
                        </div>
                        <div class="mb-2">
                            <label class="small text-muted">Tên nhân viên *</label>
                            <input id="s-name" class="form-control form-control-sm" value="${staff?.name || ''}">
                        </div>
                        <div class="mb-2">
                            <label class="small text-muted">Số điện thoại *</label>
                            <input id="s-phone" class="form-control form-control-sm" value="${staff?.phone || ''}">
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 2: THIẾT LẬP LƯƠNG -->
            <div class="tab-pane fade" id="salary">
                <h6 class="small fw-bold text-muted border-bottom pb-1">Lương chính</h6>
                <div class="mb-3">
                    <label class="small text-muted">Loại lương</label>
                    <select id="s-salary-type" class="form-select form-select-sm">
                        <option value="Cố định" ${staff?.salaryType === 'Cố định' ? 'selected' : ''}>Cố định</option>
                        <option value="Theo ca làm việc" ${staff?.salaryType === 'Theo ca làm việc' ? 'selected' : ''}>Theo ca làm việc</option>
                        <option value="Theo giờ làm việc" ${staff?.salaryType === 'Theo giờ làm việc' ? 'selected' : ''}>Theo giờ làm việc</option>
                        <option value="Theo ngày công chuẩn" ${staff?.salaryType === 'Theo ngày công chuẩn' ? 'selected' : ''}>Theo ngày công chuẩn</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="small text-muted">Mức lương (VNĐ)</label>
                    <input id="s-base-salary" type="number" class="form-control form-control-sm" value="${staff?.baseSalary || 0}">
                </div>
                <div class="border rounded p-2 bg-light mb-2">
                    <div class="form-check form-switch d-flex justify-content-between align-items-center p-0">
                        <label class="small fw-bold m-0">Hoa hồng</label>
                        <input class="form-check-input ms-0" type="checkbox">
                    </div>
                    <small class="text-muted" style="font-size: 10px;">Thiết lập mức hoa hồng theo sản phẩm hoặc dịch vụ</small>
                </div>
            </div>
        </div>
    </div>
    `;
}

// --- THÊM NHÂN VIÊN ---
function showAddStaffForm() {
    Swal.fire({
        title: 'Thêm mới nhân viên',
        html: getKiotStaffForm(),
        width: '600px',
        showCancelButton: true,
        confirmButtonText: 'Lưu',
        cancelButtonText: 'Bỏ qua',
        confirmButtonColor: '#28a745',
        didOpen: () => {
            // Kích hoạt lại tab của Bootstrap bên trong SweetAlert
            const triggerEl = document.querySelectorAll('#staffTab button');
            triggerEl.forEach(el => {
                el.addEventListener('click', event => {
                    event.preventDefault();
                    new bootstrap.Tab(el).show();
                });
            });
        },
        preConfirm: () => {
            const name = document.getElementById('s-name').value;
            const phone = document.getElementById('s-phone').value;
            if (!name || !phone) {
                Swal.showValidationMessage('Vui lòng nhập tên và số điện thoại');
                return false;
            }
            return {
                id: document.getElementById('s-id').value || "NV" + Math.floor(Math.random() * 1000000),
                name: name,
                phone: phone,
                role: "Nhân viên",
                status: "Đang làm việc",
                salaryType: document.getElementById('s-salary-type').value,
                baseSalary: document.getElementById('s-base-salary').value
            };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            staffsData.push(result.value);
            renderStaffTable();
            Swal.fire('Đã lưu!', '', 'success');
        }
    });
}

// Hàm renderStaffTable bạn giữ nguyên logic cũ nhưng cập nhật hiển thị thêm cột nếu cần.
function renderStaffTable(data = staffsData) {
    const tbody = document.getElementById('staff-table-body');
    if (!tbody) return;
    tbody.innerHTML = data.map(s => `
        <tr>
            <td class="ps-3 fw-bold text-primary small">${s.id}</td>
            <td class="fw-bold">${s.name}</td>
            <td>${s.phone}</td>
            <td><span class="badge bg-info-subtle text-info border small">${s.role}</span></td>
            <td><span class="text-success small">● ${s.status}</span></td>
            <td class="text-end pe-3">
                <button class="btn btn-sm btn-light border" onclick="editStaff('${s.id}')"><i class="bi bi-pencil"></i></button>
            </td>
        </tr>
    `).join('');
}

renderStaffTable();