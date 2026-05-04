/**
 * AQUA GEN - Quản lý hệ thống
 * Bản nâng cấp: Soạn thảo văn bản đầy đủ tính năng (Màu sắc, Size chữ, Hình ảnh)
 */

let globalQuill;

window.addEventListener("load", function () {
  // --- 1. XỬ LÝ SIDEBAR ---
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const openBtn = document.getElementById("sidebarCollapse");
  const closeBtn = document.getElementById("close-sidebar");

  const hideMenu = () => {
    if (sidebar) sidebar.classList.remove("active");
    if (overlay) overlay.style.display = "none";
  };
  if (openBtn)
    openBtn.onclick = () => {
      sidebar.classList.add("active");
      overlay.style.display = "block";
    };
  if (closeBtn) closeBtn.onclick = hideMenu;
  if (overlay) overlay.onclick = hideMenu;

  // --- 2. CẤU HÌNH QUILL EDITOR (FULL OPTIONS) ---
  const editorDiv = document.getElementById("editor");
  if (editorDiv) {
    // Định nghĩa các mức độ lớn nhỏ của chữ và màu sắc
    globalQuill = new Quill("#editor", {
      theme: "snow",
      placeholder:
        "Nhập mô tả chi tiết: thành phần, công dụng, màu sắc, hình ảnh minh họa...",
      modules: {
        imageResize: {
          displaySize: true, // Hiển thị kích thước thực (ví dụ: 500x300) khi đang chỉnh
        },
        toolbar: [
          [{ header: [1, 2, 3, false] }], // Tiêu đề lớn nhỏ (H1, H2, H3)
          ["bold", "italic", "underline", "strike"], // Định dạng chữ
          [{ color: [] }, { background: [] }], // Màu chữ và màu nền chữ
          [{ list: "ordered" }, { list: "bullet" }], // Danh sách
          [{ align: [] }], // Căn lề trái, giữa, phải
          ["image", "link"], // Chèn HÌNH ẢNH và Link
          ["clean"], // Xóa nhanh định dạng
        ],
      },
    });

    // Xử lý khi gửi form (Submit)
    const form = document.querySelector("form");
    if (form) {
      form.addEventListener("submit", function () {
        const descriptionInput = document.getElementById("description-input");
        if (descriptionInput && globalQuill) {
          descriptionInput.value = globalQuill.root.innerHTML;
        }
      });
    }
  }

  // --- 3. XỬ LÝ XEM TRƯỚC HÌNH ẢNH SẢN PHẨM ---
  const imgInput = document.getElementById("product-image-input");
  const imgPreview = document.getElementById("image-preview");
  const placeholderIcon = document.getElementById("placeholder-icon");
  const removeBtn = document.getElementById("remove-img-btn");

  if (imgInput && imgPreview) {
    imgInput.addEventListener("change", function () {
      const file = this.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          imgPreview.src = e.target.result;
          imgPreview.classList.remove("d-none");
          if (placeholderIcon) placeholderIcon.classList.add("d-none");
          if (removeBtn) removeBtn.classList.remove("d-none");
        };
        reader.readAsDataURL(file);
      }
    });

    if (removeBtn) {
      removeBtn.onclick = function () {
        imgInput.value = "";
        imgPreview.src = "#";
        imgPreview.classList.add("d-none");
        if (placeholderIcon) placeholderIcon.classList.remove("d-none");
        this.classList.add("d-none");
      };
    }
  }

  /// 4. XỬ LÝ NÚT XÓA NHẬP LẠI (Dùng SweetAlert2)
  const resetBtn = document.querySelector('button[type="reset"]');
  if (resetBtn) {
    resetBtn.addEventListener("click", function (e) {
      e.preventDefault(); // Chặn hành động reset mặc định để hiện thông báo trước

      Swal.fire({
        title: "Bạn có chắc chắn?",
        text: "Toàn bộ dữ liệu bạn đã nhập sẽ bị xóa sạch!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0d6efd", // Màu xanh Primary của bạn
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Đúng, xóa hết đi!",
        cancelButtonText: "Hủy bỏ",
        reverseButtons: true,
      }).then((result) => {
        if (result.isConfirmed) {
          // Nếu bấm xác nhận thì mới thực hiện dọn dẹp

          // 1. Reset form (các ô input bình thường)
          const form = document.querySelector("form");
          if (form) form.reset();

          // 2. Xóa nội dung trong Quill
          if (globalQuill) {
            globalQuill.setContents([]);
          }

          // 3. Xóa ảnh Preview
          const imgPreview = document.getElementById("image-preview");
          const placeholderIcon = document.getElementById("placeholder-icon");
          const removeBtn = document.getElementById("remove-img-btn");

          if (imgPreview) {
            imgPreview.src = "#";
            imgPreview.classList.add("d-none");
          }
          if (placeholderIcon) placeholderIcon.classList.remove("d-none");
          if (removeBtn) removeBtn.classList.add("d-none");

          // Hiện thông báo thành công sau khi xóa
          Swal.fire({
            title: "Đã xóa!",
            text: "Dữ liệu đã được làm mới.",
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
          });
        }
      });
    });
  }

  
});

function showTransactionDetail(id) {
    // Giả lập dữ liệu, sau này bạn sẽ lấy từ Database bằng PHP
    const detail = {
        id: id,
        user: "Nguyễn Văn Anh",
        note: "Nhập lô tôm giống mới từ CP Việt Nam, kiểm tra sức khỏe tốt.",
        location: "Khu vực bồn chứa A1"
    };

    Swal.fire({
        title: `Chi tiết phiếu: ${detail.id}`,
        html: `
            <div class="text-start small">
                <p><strong>Người thực hiện:</strong> ${detail.user}</p>
                <p><strong>Vị trí kho:</strong> ${detail.location}</p>
                <hr>
                <p><strong>Ghi chú:</strong> ${detail.note}</p>
            </div>
        `,
        icon: 'info',
        confirmButtonText: 'Đóng',
        confirmButtonColor: '#0d6efd'
    });
}

function confirmStockOut() {
    const select = document.getElementById('product-select');
    const qtyInput = document.getElementById('out-quantity');
    
    if (!select.value || !qtyInput.value) {
        Swal.fire('Lỗi', 'Vui lòng chọn sản phẩm và nhập số lượng!', 'error');
        return;
    }

    // Giả sử lấy số lượng tồn từ thuộc tính data-stock của option đã chọn
    const selectedOption = select.options[select.selectedIndex];
    const stock = parseInt(selectedOption.getAttribute('data-stock'));
    const outQty = parseInt(qtyInput.value);

    if (outQty > stock) {
        Swal.fire('Cảnh báo', `Số lượng xuất (${outQty}) vượt quá tồn kho (${stock})!`, 'warning');
    } else {
        Swal.fire({
            title: 'Xác nhận xuất kho?',
            text: `Hệ thống sẽ trừ ${outQty} sản phẩm khỏi kho hàng.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#dc3545', // Màu đỏ cho nút xuất
            confirmButtonText: 'Đồng ý xuất',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire('Thành công', 'Hàng đã được xuất kho thành công!', 'success');
                // Chuyển hướng hoặc xử lý tiếp ở đây
            }
        });
    }
}
