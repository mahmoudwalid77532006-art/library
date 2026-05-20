// ================= 1. الداتا التكنولوجية المتاحة بالسيستم =================
const products = [
    { id: 1, title: "سماعة رأس لاسلكية Pro", price: 1250, icon: "🎧" },
    { id: 2, title: "ساعة ذكية Smart Watch v2", price: 2400, icon: "⌚" },
    { id: 3, title: "ماوس جيمنج RGB احترافي", price: 450, icon: "🖱️" },
    { id: 4, title: "لوحة مفاتيح ميكانيكية مذهلة", price: 1100, icon: "⌨️" },
    { id: 5, title: "باور بانك سريع 20,000 mAh", price: 750, icon: "🔋" },
    { id: 6, title: "قاعدة شحن لاسلكي 3 في 1", price: 600, icon: "🔌" }
];

let cart = [];
let books = [];
let users = [];

// ================= 2. الـ Routing والتبديل المرن بين الشاشات =================
function switchPage(pageId, element) {
    // 1. إخفاء كل الـ Pages
    const allPages = document.querySelectorAll('.page');
    allPages.forEach(page => page.classList.remove('active'));

    // 2. إيقاف الأزرار القديمة في المنيو
    const allNavItems = document.querySelectorAll('.nav-item');
    allNavItems.forEach(item => item.classList.remove('active'));

    // 3. تفعيل الصفحة المطلوبة وإطلاق الأنميشن المرن
    const targetPage = document.getElementById(pageId);
    if(targetPage) targetPage.classList.add('active');

    // 4. إضاءة الزر الفعلي بالمنيو
    if(element) {
        element.classList.add('active');
    } else {
        const dynamicLink = document.querySelector(`[onclick*='${pageId}']`);
        if(dynamicLink) dynamicLink.classList.add('active');
    }
    
    if(pageId === 'cart-page') renderCart();
    updateDashboardStats();
}

function triggerPageSwitch(pageId) {
    switchPage(pageId, null);
}

// ================= 3. رسائل نيون منبثقة ذكية =================
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 2500);
}

// ================= 4. تحديث وحساب إحصائيات الدش بورد تلقائياً =================
function updateDashboardStats() {
    document.getElementById('stats-books-count').innerText = `${books.length} كتب`;
    document.getElementById('stats-users-count').innerText = `${users.length} أعضاء`;
    document.getElementById('stats-products-count').innerText = `${products.length} أجهزة`;
}

// ================= 5. بناء وعرض كروت المتجر الإلكتروني =================
function renderProducts() {
    const container = document.getElementById('products-container');
    container.innerHTML = '';
    
    // رندر مع تتابع زمني خفيف في الأنميشن
    products.forEach((prod, index) => {
        container.innerHTML += `
            <div class="product-card" style="animation: elasticEntrance 0.6s var(--transition-bounce) ${index * 0.1}s forwards;">
                <div class="prod-img-box">${prod.icon}</div>
                <h3>${prod.title}</h3>
                <div class="price">${prod.price} ج.م</div>
                <button class="btn-add-cart" onclick="addToCart(${prod.id})">
                    <i class="bi bi-cart-plus"></i> إضافة للعربة
                </button>
            </div>
        `;
    });
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) { cartItem.quantity++; } else { cart.push({ ...product, quantity: 1 }); }
    updateCartBadge();
    showToast(`تمت إضافة "${product.title}" بنجاح! 🚀`);
}

function updateCartBadge() {
    const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
    document.getElementById('cart-count').innerText = totalQty;
}

function renderCart() {
    const listContainer = document.getElementById('cart-items-list');
    const emptyMsg = document.getElementById('cart-empty-msg');
    listContainer.innerHTML = '';

    if (cart.length === 0) {
        emptyMsg.style.display = 'block';
        calculateInvoice(0);
        return;
    }

    emptyMsg.style.display = 'none';
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        listContainer.innerHTML += `
            <div class="cart-item">
                <div>
                    <h4>${item.icon} ${item.title}</h4>
                    <p style="color: var(--neon-secondary); font-weight:700;">${item.price} ج.م</p>
                </div>
                <div class="quantity-controls">
                    <button onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="btn-delete" onclick="removeFromCart(${item.id})"><i class="bi bi-trash"></i></button>
            </div>
        `;
    });
    calculateInvoice(subtotal);
}

function changeQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
    updateCartBadge();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCartBadge();
    renderCart();
    showToast("تم إزالة المنتج من السلة 🗑️");
}

function calculateInvoice(subtotal) {
    const shipping = subtotal > 0 ? 50 : 0;
    document.getElementById('subtotal-val').innerText = `${subtotal} ج.م`;
    document.getElementById('shipping-val').innerText = `${shipping} ج.م`;
    document.getElementById('total-val').innerText = `${subtotal + shipping} ج.م`;
}

// ================= 6. لوجيك إدارة قسم الكتب =================
document.getElementById('bookForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;

    books.push({ id: Date.now(), title, author });
    this.reset();
    renderBooksTable();
    showToast("تم تسجيل الكتاب بنجاح ونشره! 📚");
});

function renderBooksTable() {
    const tbody = document.getElementById('booksTableBody');
    tbody.innerHTML = '';
    books.forEach(book => {
        tbody.innerHTML += `
            <tr style="animation: elasticEntrance 0.4s ease forwards;">
                <td><strong>${book.title}</strong></td>
                <td>${book.author}</td>
                <td><button class="btn-delete" onclick="deleteBook(${book.id})"><i class="bi bi-x-circle-fill"></i></button></td>
            </tr>
        `;
    });
    updateDashboardStats();
}

function deleteBook(id) {
    books = books.filter(b => b.id !== id);
    renderBooksTable();
    showToast("تم حذف الكتاب نهائياً.");
}

// ================= 7. لوجيك إدارة أقسام المستخدمين =================
document.getElementById('userForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;

    users.push({ id: Date.now(), name, email });
    this.reset();
    renderUsersTable();
    showToast("تم تفعيل العضوية الجديدة بنجاح! 👥");
});

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    users.forEach(user => {
        tbody.innerHTML += `
            <tr style="animation: elasticEntrance 0.4s ease forwards;">
                <td><strong>${user.name}</strong></td>
                <td>${user.email}</td>
                <td><button class="btn-delete" onclick="deleteUser(${user.id})"><i class="bi bi-person-x-fill"></i></button></td>
            </tr>
        `;
    });
    updateDashboardStats();
}

function deleteUser(id) {
    users = users.filter(u => u.id !== id);
    renderUsersTable();
    showToast("تم طرد العضو وإلغاء العضوية.");
}

// ================= 💳 نظام كاشير تأكيد الفواتير والشراء =================
document.getElementById('checkoutForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if(cart.length === 0) {
        alert("خطأ: عربة التسوق فارغة تماماً! تصفح المتجر أولاً.");
        return;
    }
    alert("🎉 عملية ناجحة! تم تأكيد الطلب وحجز المنتجات، وجاري الشحن الفوري.");
    cart = [];
    updateCartBadge();
    this.reset();
    triggerPageSwitch('home-page');
});

// التشغيل السريع المباشر فور تحميل الصفحة
window.onload = function() {
    renderProducts();
    updateDashboardStats();
};