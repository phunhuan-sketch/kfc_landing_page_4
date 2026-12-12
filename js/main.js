document.addEventListener('DOMContentLoaded', () => {
  const FALLBACK_MENU_CSV = `id,name,category,price,price_label,description,image,featured,in_stock
ga-ran,Gà rán,Gà rán,45000,45.000 VND,"Gà tươi chiên giòn bên ngoài, mềm mọng bên trong với hương vị truyền thống 11 loại gia vị đặc trưng của KFC.",images/ga-ran.svg,true,true
ga-gion-cay,Gà giòn cay,Gà rán,45000,45.000 VND,"Miếng gà tẩm ướp vị cay nồng đậm đà, lớp vỏ giòn rụm vàng ươm hấp dẫn.",images/ga-gion-cay.svg,true,true
ga-quay-tieu,Gà quay tiêu,Gà rán,49000,49.000 VND,"Đùi gà góc tư quay mềm thơm lừng sốt tiêu đen đậm vị, không chiên dầu.",images/ga-quay-tieu.svg,false,true
canh-ga-hot-wings,3 Cánh gà Hot Wings,Gà rán,54000,54.000 VND,"3 miếng cánh gà giòn cay vừa ăn, lớp da đậm đà thích hợp để nhâm nhi.",images/canh-ga-hot-wings.svg,false,true
ga-vien-popcorn,Gà viên Popcorn (Vừa),Thức ăn nhẹ,39000,39.000 VND,"Những viên thịt ức gà tẩm bột chiên giòn rụm, tiện lợi và thơm ngon.",images/ga-vien-popcorn.svg,false,true
khoai-tay-chien,Khoai tây chiên,Thức ăn nhẹ,25000,25.000 VND,"Khoai tây cắt lát vàng giòn nóng hổi, thơm bùi hấp dẫn, thích hợp dùng kèm gà rán.",images/khoai-tay-chien.svg,true,true
khoai-tay-nghien,Khoai tây nghiền,Thức ăn nhẹ,22000,22.000 VND,"Khoai tây nghiền mịn béo ngậy rưới sốt Gravy đặc trưng của KFC.",images/khoai-tay-nghien.svg,false,true
salad-hat,Salad hạt,Thức ăn nhẹ,35000,35.000 VND,"Rau xanh tươi mát trộn cùng bắp ngọt, cà chua bi và sốt mayonnaise chua ngọt.",images/salad-hat.svg,false,true
burger-zinger,Burger Zinger,Burger - Cơm,55000,55.000 VND,"Bánh mì kẹp phi lê ức gà giòn cay kích thước lớn, rau xà lách tươi và sốt mayonnaise.",images/burger-zinger.svg,true,true
burger-tom,Burger Tôm,Burger - Cơm,46000,46.000 VND,"Bánh burger kẹp nhân tôm chiên giòn rụm hòa quyện cùng sốt béo ngậy.",images/burger-tom.svg,false,true
com-ga-quay-tieu,Cơm gà quay tiêu,Burger - Cơm,48000,48.000 VND,"Cơm trắng dẻo thơm ăn kèm đùi gà quay tiêu đậm đà và rau trộn tươi ngon.",images/com-ga-quay-tieu.svg,false,true
combo-ga-ran-1-nguoi,Combo Gà rán 1 người,Combo,89000,89.000 VND,"Gồm 2 miếng gà rán, 1 phần khoai tây chiên vừa và 1 ly Pepsi mát lạnh.",images/combo-ga-ran-1-nguoi.svg,true,true
combo-nhom-3-nguoi,Combo Nhóm 3 người,Combo,219000,219.000 VND,"Gồm 5 miếng gà rán, 1 phần gà viên Popcorn, 2 khoai tây chiên vừa và 3 ly Pepsi.",images/combo-nhom-3-nguoi.svg,true,true
pepsi,Pepsi,Thức uống & Tráng miệng,10000,10.000 VND/ly,"Nước ngọt có ga mát lạnh sảng khoái, giải nhiệt tức thì cho bữa ăn nhanh trọn vẹn.",images/pepsi.svg,true,true
banh-trung-tart,Bánh trứng nướng,Thức uống & Tráng miệng,18000,18.000 VND,"Vỏ bánh ngàn lớp giòn tan ôm trọn nhân kem trứng nướng thơm béo tan chảy.",images/banh-trung-tart.svg,false,true`;

  const cart = {};
  let menuProducts = [];
  let activeCategory = 'Tất cả';

  const menuGrid = document.getElementById('menuGrid');
  const categoryFilters = document.getElementById('categoryFilters');
  const cartBadge = document.getElementById('cartBadge');
  const cartItemsContainer = document.getElementById('cartItemsContainer');
  const cartTotalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const orderFeedback = document.getElementById('orderFeedback');
  const toastEl = document.getElementById('cartToast');
  const toastBody = document.getElementById('cartToastBody');
  const cartToast = toastEl ? new bootstrap.Toast(toastEl, { delay: 2200 }) : null;

  function formatVND(amount) {
    return amount.toLocaleString('vi-VN') + ' VND';
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // RFC 4180 CSV parser supporting quoted fields with commas
  function parseCSV(csvText) {
    const text = csvText.replace(/^\uFEFF/, '').trim();
    if (!text) return [];

    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (inQuotes) {
        if (char === '"' && nextChar === '"') {
          currentField += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          currentField += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' || char === '\n') {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell !== '')) {
        rows.push(currentRow);
      }
    }

    if (rows.length < 2) return [];

    const headers = rows[0];
    return rows.slice(1).map((values) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = values[idx] !== undefined ? values[idx] : '';
      });
      return {
        id: obj.id,
        name: obj.name,
        category: obj.category,
        price: Number(obj.price) || 0,
        priceLabel: obj.price_label || formatVND(Number(obj.price) || 0),
        description: obj.description,
        image: obj.image,
        featured: obj.featured === 'true',
        inStock: obj.in_stock !== 'false',
      };
    });
  }

  function renderCategoryFilters() {
    if (!categoryFilters) return;
    const categories = ['Tất cả', ...new Set(menuProducts.map((p) => p.category))];

    categoryFilters.innerHTML = categories
      .map((category) => {
        const count =
          category === 'Tất cả'
            ? menuProducts.length
            : menuProducts.filter((p) => p.category === category).length;
        const isActive = category === activeCategory ? 'active' : '';
        return `
          <button type="button" class="btn category-filter-btn ${isActive}" data-category="${escapeHTML(category)}">
            ${escapeHTML(category)} <span class="ms-1 opacity-75">(${count})</span>
          </button>
        `;
      })
      .join('');
  }

  function renderMenuProducts() {
    if (!menuGrid) return;
    const filtered =
      activeCategory === 'Tất cả'
        ? menuProducts
        : menuProducts.filter((p) => p.category === activeCategory);

    if (filtered.length === 0) {
      menuGrid.innerHTML =
        '<div class="col-12 text-center py-4 text-muted">Không có sản phẩm nào trong danh mục này.</div>';
      return;
    }

    menuGrid.innerHTML = filtered
      .map(
        (product) => `
        <div class="col-md-6 col-lg-4">
          <div class="card product-card h-100">
            <div class="product-img-box">
              ${product.featured ? '<span class="product-featured-badge"><i class="bi bi-fire me-1"></i>Nổi bật</span>' : ''}
              <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="img-fluid" loading="lazy">
            </div>
            <div class="card-body d-flex flex-column p-4">
              <div class="mb-2">
                <span class="product-category-tag">${escapeHTML(product.category)}</span>
              </div>
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h3 class="h5 fw-bold mb-0">${escapeHTML(product.name)}</h3>
                <span class="product-price text-nowrap">${escapeHTML(product.priceLabel)}</span>
              </div>
              <p class="text-muted small mb-4">${escapeHTML(product.description)}</p>
              <button type="button" class="btn btn-kfc w-100 mt-auto add-to-cart-btn"
                data-id="${escapeHTML(product.id)}"
                data-name="${escapeHTML(product.name)}"
                data-price="${product.price}"
                data-price-label="${escapeHTML(product.priceLabel)}"
                ${product.inStock ? '' : 'disabled'}>
                <i class="bi bi-cart-plus me-1"></i> ${product.inStock ? 'Chọn món' : 'Tạm hết hàng'}
              </button>
            </div>
          </div>
        </div>
      `
      )
      .join('');
  }

  async function loadMenuFromCSV() {
    try {
      const response = await fetch('data/menu.csv');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const csvText = await response.text();
      menuProducts = parseCSV(csvText);
    } catch (error) {
      // Fallback when opened directly via file:// where fetch is blocked by CORS
      console.warn('Không thể tải trực tiếp data/menu.csv, dùng dữ liệu dự phòng:', error);
      menuProducts = parseCSV(FALLBACK_MENU_CSV);
    }

    renderCategoryFilters();
    renderMenuProducts();
  }

  function updateCartUI() {
    const items = Object.values(cart);
    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartBadge.textContent = totalQty;
    cartTotalEl.textContent = formatVND(totalPrice);
    checkoutBtn.disabled = totalQty === 0;
    clearCartBtn.disabled = totalQty === 0;

    if (items.length === 0) {
      cartItemsContainer.innerHTML =
        '<p class="text-muted text-center my-4">Giỏ hàng của bạn đang trống. Hãy chọn món ngon từ thực đơn!</p>';
      return;
    }

    cartItemsContainer.innerHTML = items
      .map(
        (item) => `
        <div class="d-flex align-items-center justify-content-between border-bottom py-3">
          <div>
            <h6 class="mb-1 fw-bold">${escapeHTML(item.name)}</h6>
            <small class="text-muted">${escapeHTML(item.priceLabel)}</small>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button type="button" class="btn btn-sm btn-outline-secondary qty-btn" data-id="${escapeHTML(item.id)}" data-action="decrease" aria-label="Giảm số lượng">-</button>
            <span class="fw-bold px-1">${item.qty}</span>
            <button type="button" class="btn btn-sm btn-outline-secondary qty-btn" data-id="${escapeHTML(item.id)}" data-action="increase" aria-label="Tăng số lượng">+</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function showToast(message) {
    if (!cartToast || !toastBody) return;
    toastBody.textContent = message;
    cartToast.show();
  }

  if (categoryFilters) {
    categoryFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('.category-filter-btn');
      if (!btn) return;

      activeCategory = btn.dataset.category;
      renderCategoryFilters();
      renderMenuProducts();
    });
  }

  if (menuGrid) {
    menuGrid.addEventListener('click', (event) => {
      const button = event.target.closest('.add-to-cart-btn');
      if (!button || button.disabled) return;

      const id = button.dataset.id;
      const name = button.dataset.name;
      const price = Number(button.dataset.price);
      const priceLabel = button.dataset.priceLabel;

      if (cart[id]) {
        cart[id].qty += 1;
      } else {
        cart[id] = { id, name, price, priceLabel, qty: 1 };
      }

      if (orderFeedback) {
        orderFeedback.classList.add('d-none');
      }

      updateCartUI();
      showToast(`Đã thêm "${name}" vào giỏ hàng!`);
    });
  }

  cartItemsContainer.addEventListener('click', (event) => {
    const btn = event.target.closest('.qty-btn');
    if (!btn) return;

    const { id, action } = btn.dataset;
    if (!cart[id]) return;

    if (action === 'increase') {
      cart[id].qty += 1;
    } else if (action === 'decrease') {
      cart[id].qty -= 1;
      if (cart[id].qty <= 0) {
        delete cart[id];
      }
    }

    updateCartUI();
  });

  clearCartBtn.addEventListener('click', () => {
    Object.keys(cart).forEach((key) => delete cart[key]);
    if (orderFeedback) {
      orderFeedback.classList.add('d-none');
    }
    updateCartUI();
  });

  checkoutBtn.addEventListener('click', () => {
    const totalPrice = Object.values(cart).reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    if (totalPrice <= 0) return;

    Object.keys(cart).forEach((key) => delete cart[key]);
    updateCartUI();

    if (orderFeedback) {
      orderFeedback.textContent = `Đặt hàng thành công! Tổng thanh toán: ${formatVND(totalPrice)}. KFC sẽ liên hệ xác nhận trong ít phút.`;
      orderFeedback.classList.remove('d-none');
    }
  });

  // Highlight active navbar link on click and collapse mobile menu
  const navLinks = document.querySelectorAll('.kfc-nav-link');
  const navbarCollapse = document.getElementById('navbarNav');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
      if (navbarCollapse && navbarCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      }
    });
  });

  updateCartUI();
  loadMenuFromCSV();
});
