
const products = [
    {
        id: 1,
        name: "كرواسون",
        category: "croissant",
        price: 8,
        image: "croissant.jpg",
        description: "كرواسون طازج وهش ولذيذ."
    },
    {
        id: 2,
        name: "فطائر",
        category: "pies",
        price: 7,
        image: "pies.jpg",
        description: "فطائر شهية محشوة بالجبنة."
    },
    {
        id: 3,
        name: "مناقيش",
        category: "manakish",
        price: 6,
        image: "manakish.jpg",
        description: "مناقيش طازجة بالزعتر."
    },
    {
        id: 4,
        name: "بيتزا صغيرة",
        category: "pizza",
        price: 9,
        image: "pizza.jpg",
        description: "بيتزا صغيرة بمكونات لذيذة."
    },
    {
        id: 5,
        name: "كرواسون بالشوكولاتة",
        category: "croissant",
        price: 10,
        image: "croissan.jpg",
        description: "كرواسون محشو بالشوكولاتة."
    }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let discountApplied = localStorage.getItem("couponCode") === "SAVE10";


const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

menuToggle.addEventListener("click", function () {
    mainNav.classList.toggle("active");

    const isOpen = mainNav.classList.contains("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "إغلاق القائمة" : "فتح القائمة"
    );
});

mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", function () {
        mainNav.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "فتح القائمة");
    });
});


function displayProducts(list) {
    const container = document.getElementById("products-container");
    const noResults = document.getElementById("no-results");

    noResults.style.display = list.length === 0 ? "block" : "none";

    container.innerHTML = list.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.price} شيكل</p>

            <button class="btn" onclick="showDetails(${product.id})">
                التفاصيل
            </button>

            <button class="btn" onclick="addToCart(${product.id})">
                أضيفي للسلة
            </button>

            <button class="btn" onclick="addToWishlist(${product.id})">
                 أضيفي للمفضلة
            </button>
        </div>
    `).join("");
}


function filterProducts() {
    const searchValue = document.getElementById("search").value.trim().toLowerCase();
    const categoryValue = document.getElementById("category").value;
    const sortValue = document.getElementById("sort").value;

    let result = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchValue);

        const matchesCategory =
            categoryValue === "all" || product.category === categoryValue;

        return matchesSearch && matchesCategory;
    });

    if (sortValue === "low") {
        result.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high") {
        result.sort((a, b) => b.price - a.price);
    }

    displayProducts(result);
}


function showDetails(id) {
    const product = products.find(p => p.id === id);

    document.getElementById("product-details").innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p>${product.price} شيكل</p>

        <button class="btn" onclick="addToCart(${product.id})">
            أضيفي للسلة
        </button>
    `;

    document.getElementById("details").scrollIntoView();
}


function addToCart(id) {
    const item = cart.find(p => p.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert("تمت إضافة المنتج إلى السلة");
}


function displayCart() {
    const container = document.getElementById("cart-container");

    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = "<p>سلة التسوق فارغة 🛒</p>";

        discountApplied = false;
        localStorage.removeItem("couponCode");
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        container.innerHTML += `
            <div class="cart-item">
                <h3>${product.name}</h3>
                <p>${product.price} شيكل</p>

                <button class="btn" onclick="changeQuantity(${item.id}, -1)">-</button>

                <span>${item.quantity}</span>

                <button class="btn" onclick="changeQuantity(${item.id}, 1)">+</button>

                <button class="btn" onclick="removeItem(${item.id})">حذف</button>
            </div>
        `;
    });

    const subtotal = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);

        return product ? sum + (product.price * item.quantity) : sum;
    }, 0);

    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    const shipping = subtotal > 0 ? 5 : 0;

    const discount = discountApplied && subtotal > 0
        ? subtotal * 0.10
        : 0;

    const total = subtotal + shipping - discount;

    document.getElementById("subtotal").textContent = subtotal;
    document.getElementById("shipping").textContent = shipping;
    document.getElementById("discount").textContent = discount.toFixed(2);
    document.getElementById("total").textContent = total.toFixed(2);
    document.getElementById("cart-count").textContent = count;
}


function applyCoupon() {
    const couponInput = document.getElementById("coupon-code");
    const couponMessage = document.getElementById("coupon-message");

    const code = couponInput.value.trim().toUpperCase();

    if (cart.length === 0) {
        couponMessage.textContent = "أضيفي منتجات إلى السلة أولاً.";
        return;
    }

    if (code === "SAVE10") {
        if (discountApplied) {
            couponMessage.textContent = "تم تطبيق كود الخصم مسبقاً.";
            return;
        }

        discountApplied = true;
        localStorage.setItem("couponCode", "SAVE10");

        couponMessage.textContent = "تم تطبيق الخصم بنجاح! 🎉";

        displayCart();
    } else {
        discountApplied = false;
        localStorage.removeItem("couponCode");

        couponMessage.textContent = "كود الخصم غير صحيح.";

        displayCart();
    }
}

document.getElementById("apply-coupon").addEventListener("click", applyCoupon);


function changeQuantity(id, amount) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeItem(id);
    } else {
        saveCart();
        displayCart();
    }
}


function removeItem(id) {
    cart = cart.filter(p => p.id !== id);

    saveCart();
    displayCart();
}


function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}


function addToWishlist(id) {
    const item = wishlist.find(p => p.id === id);

    if (item) {
        alert("المنتج موجود بالفعل في المفضلة 🤎");
        return;
    }

    wishlist.push({ id: id });

    saveWishlist();
    displayWishlist();

    alert("تمت إضافة المنتج إلى المفضلة 🤎");
}


function displayWishlist() {
    const container = document.getElementById("wishlist-container");
    const emptyMessage = document.getElementById("empty-wishlist");

    container.innerHTML = "";

    emptyMessage.style.display = wishlist.length === 0 ? "block" : "none";

    wishlist.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        container.innerHTML += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.price} شيكل</p>

                <button class="btn" onclick="addToCart(${product.id})">
                    أضيفي للسلة
                </button>

                <button class="btn" onclick="removeFromWishlist(${product.id})">
                    إزالة من المفضلة
                </button>
            </div>
        `;
    });
}


function removeFromWishlist(id) {
    wishlist = wishlist.filter(p => p.id !== id);

    saveWishlist();
    displayWishlist();
}


function saveWishlist() {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
}


document.getElementById("search").addEventListener("input", filterProducts);
document.getElementById("category").addEventListener("change", filterProducts);
document.getElementById("sort").addEventListener("change", filterProducts);


document.getElementById("contact-form").addEventListener("submit", function(e) {
    e.preventDefault();

    alert("تم إرسال رسالتك بنجاح");

    this.reset();
});


const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (currentUser) {
    document.getElementById("user-name").textContent =
        "مرحباً " + currentUser.name;

    document.getElementById("login-link").style.display = "none";
    document.getElementById("register-link").style.display = "none";
    document.getElementById("logout-btn").style.display = "inline-block";
}


document.getElementById("logout-btn").addEventListener("click", function() {

    localStorage.removeItem("currentUser");
    localStorage.removeItem("loggedIn");

    alert("تم تسجيل الخروج بنجاح");

    window.location.reload();
});


async function loadApiProducts() {
    const container = document.getElementById("api-products-container");
    const loadingMessage = document.getElementById("api-loading");
    const errorMessage = document.getElementById("api-error");

    try {
        loadingMessage.style.display = "block";
        errorMessage.textContent = "";
        container.innerHTML = "";

        const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/search.php?s=chocolate"
        );

        if (!response.ok) {
            throw new Error("فشل تحميل الحلويات");
        }

        const data = await response.json();

        if (!data.meals || data.meals.length === 0) {
            throw new Error("لا توجد حلويات حالياً");
        }

        const selectedProducts = data.meals.slice(0, 3);

        container.innerHTML = selectedProducts.map(product => `
            <div class="product-card">
                <img src="${product.strMealThumb}" alt="${product.strMeal}">
                <h3>${product.strMeal}</h3>
                <p>حلوى مقترحة 🍫</p>
            </div>
        `).join("");

    } catch (error) {
        console.error("API Error:", error);

        errorMessage.textContent =
            "تعذر تحميل الحلويات حالياً، يرجى المحاولة لاحقاً.";

    } finally {
        loadingMessage.style.display = "none";
    }
}


// تشغيل المتجر
displayProducts(products);
displayCart();
displayWishlist();
loadApiProducts();
