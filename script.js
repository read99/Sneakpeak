/* ================= LOAD ORDERS ON PAGE LOAD ================= */
window.onload = function () {
    loadOrders();
    updateCartCount();
    startBannerRotator();
};

function loadOrders() {
    fetch('http://localhost:3000/')
        .then(function (res) { return res.json(); })
        .then(function (ordersArray) { showOrders(ordersArray); });
}

/* ================= CART (localStorage) ================= */
function getCart() {
    return JSON.parse(localStorage.getItem('sneakCart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('sneakCart', JSON.stringify(cart));
}

function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    const el = document.getElementById('cartCount');
    if (el) el.textContent = total;
}

function addToCart(name, price) {
    const cart = getCart();
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    saveCart(cart);
    updateCartCount();
    showToast(`${name} added to cart!`);
}

function showToast(msg) {
    const toast = document.getElementById('cartToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ================= SHOW ORDERS LIST ================= */
function showOrders(ordersArray) {
    const container = document.getElementById('orderDisplay');
    if (!container) return;
    container.innerHTML = '<h3>Recent Purchases</h3>';
    for (let i = 0; i < ordersArray.length; i++) {
        const p = document.createElement('p');
        p.innerText = '👟 ' + ordersArray[i].shoeName + ' — $' + ordersArray[i].price;
        container.appendChild(p);
    }
}

$(document).ready(function () {

    /* ================= SHOP ================= */
    $("#purchaseModal").hide();
    $("#messageModal").hide();

    $(".product-card").hover(
        function () { $(this).css("border", "2px solid #ff3c00"); },
        function () { $(this).css("border", "none"); }
    );

    $("#closeModal").click(function () {
        $("#purchaseModal").fadeOut();
    });

    /* ================= ABOUT (NEWSLETTER) ================= */
    $("#newsletterForm").submit(function (e) {
        e.preventDefault();
        const email = $("#newsletterEmail").val();
        if (email === "") { alert("Please enter an email"); return; }
        if (!isValidEmail(email)) { alert("Please enter a valid email address"); return; }

        fetch('http://localhost:3000/subscribe/' + email)
            .then(function (res) { return res.json(); })
            .then(function (subsArray) {
                console.log('Subscribers:', subsArray);
                alert("Subscribed successfully!");
            });

        this.reset();
    });

    /* ================= CONTACT FORM ================= */
    $("#contactForm").submit(function (e) {
        e.preventDefault();
        let name = $("#name").val();
        let email = $("#email").val();
        let subject = $("#subject").val();
        let message = $("#message").val();

        if (name === "" || email === "" || message === "") {
            alert("Please fill all required fields");
            return;
        }
        if (!isValidEmail(email)) {
            alert("Please enter a valid email address");
            return;
        }

        fetch('http://localhost:3000/contact/' + name + '/' + email + '/' + subject + '/' + message)
            .then(function (res) { return res.json(); })
            .then(function (messagesArray) {
                console.log('Messages:', messagesArray);
                $("#messageModal").fadeIn();
            });

        this.reset();
        clearCanvas();
    });

    $("#closeMessageModal").click(function () {
        $("#messageModal").fadeOut();
    });

});

/* ================= Back to Top ================= */
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('scroll', () => { //WINDOW OBJECT
    const btn = document.getElementById('backToTopBtn');
    if (!btn) return;
    if (window.scrollY > 300) {
        btn.style.display = 'block';
    } else {
        btn.style.display = 'none';
    }
});

/* ================= Hero Banner Rotator ================= */
const bannerMessages = [ 
    'Step Into Style 👟',
    'Free Shipping on Orders Over $100 🚚',
    'New Arrivals Every Week 🔥',
    'Limited Edition Drops Available Now ⚡'
];

let bannerIndex = 0;

function startBannerRotator() {
    const bannerEl = document.getElementById('heroBannerText');
    if (!bannerEl) return;

    setInterval(() => { //SET INTERVAL + ARROW FUNCTION
        bannerIndex = (bannerIndex + 1) % bannerMessages.length;
        bannerEl.style.opacity = '0';
        setTimeout(() => {
            bannerEl.textContent = bannerMessages[bannerIndex];
            bannerEl.style.opacity = '1';
        }, 400);
    }, 3000);
}

/* ================= Email Validation ================= */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; //REGULAR EXPRESSION
    return emailRegex.test(email);
}

/* ================= CANVAS SIGNATURE ================= */
const canvas = document.getElementById("signatureCanvas");

if (canvas) {
    const ctx = canvas.getContext("2d");
    let drawing = false;

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const scale = window.devicePixelRatio || 1;
        canvas.width = rect.width * scale;
        canvas.height = rect.height * scale;
        ctx.scale(scale, scale);
    }

    resizeCanvas();

    canvas.addEventListener("mousedown", () => drawing = true);
    canvas.addEventListener("mouseup", () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener("mouseleave", () => drawing = false);
    canvas.addEventListener("mousemove", draw);

    function draw(e) {
        if (!drawing) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#000";
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    }

    function clearCanvas() { ctx.clearRect(0, 0, canvas.width, canvas.height); }
    window.clearCanvas = clearCanvas;
}

/* ================= CATALOG CLASSES ================= */

/* --- Parent Class --- */
class Sneaker {
    constructor(name, price, color, size, brand) {
        this.name = name;
        this.price = price;
        this.color = color;
        this.size = size;
        this.brand = brand;
    }

    getInfo() {
        return `${this.name} by ${this.brand} — $${this.price}`;
    }

    applyDiscount(percent) {
        return (this.price * (1 - percent / 100)).toFixed(2);
    }
}

/* --- RunningSneaker --- */
class RunningSneaker extends Sneaker {
    constructor(name, price, color, size, brand, cushionLevel, weight) {
        super(name, price, color, size, brand);
        this.cushionLevel = cushionLevel;
        this.weight = weight;
    }

    getRunStats() {
        return `Cushion: ${this.cushionLevel} | Weight: ${this.weight}g`;
    }

    isLightweight() {
        return this.weight < 280 ? 'Yes' : 'No';
    }
}

/* --- CasualSneaker --- */
class CasualSneaker extends Sneaker {
    constructor(name, price, color, size, brand, material, style) {
        super(name, price, color, size, brand);
        this.material = material;
        this.style = style;
    }

    getOutfitTip() {
        return `Pair with jeans for a ${this.style} look`;
    }

    isVegan() {
        return this.material.toLowerCase() === 'canvas' ? 'Yes' : 'No';
    }
}

/* --- LimitedEdition --- */
class LimitedEdition extends Sneaker {
    constructor(name, price, color, size, brand, releaseYear, rarity) {
        super(name, price, color, size, brand);
        this.releaseYear = releaseYear;
        this.rarity = rarity;
    }

    getRarityLabel() {
        return `${this.rarity} (${this.releaseYear})`;
    }

    isCollectible() {
        return this.rarity === 'Ultra Rare' || this.rarity === 'Rare' ? 'Yes' : 'No';
    }
}

/* ================= CATALOG TABLE RENDER ================= */
function renderCatalogTable() {
    const tbody = document.getElementById('catalogTableBody');
    if (!tbody) return;

    const runner1  = new RunningSneaker('Air Runner',    129, 'White', 42, 'SneakPeak', 'High', 280);
    const runner2  = new RunningSneaker('Sprint Elite',  159, 'Black', 41, 'SneakPeak', 'Max',  260);
    const casual1  = new CasualSneaker('Street Pro',     149, 'Grey',  43, 'SneakPeak', 'Leather', 'Low-top');
    const casual2  = new CasualSneaker('Urban Flex',     139, 'Blue',  40, 'SneakPeak', 'Canvas',  'High-top');
    const limited1 = new LimitedEdition('Night Boost X', 299, 'Black', 42, 'SneakPeak', 2024, 'Rare');
    const limited2 = new LimitedEdition('Shadow Drop',   349, 'Red',   44, 'SneakPeak', 2025, 'Ultra Rare');

    const DISCOUNT = 10;

    const groups = [
        {
            label: 'RunningSneaker',
            pillClass: 'pill-running',
            objects: [runner1, runner2],
            extraFn:   obj => obj.getRunStats(),
            specialFn: obj => `Lightweight: ${obj.isLightweight()}`
        },
        {
            label: 'CasualSneaker',
            pillClass: 'pill-casual',
            objects: [casual1, casual2],
            extraFn:   obj => obj.getOutfitTip(),
            specialFn: obj => `Vegan: ${obj.isVegan()}`
        },
        {
            label: 'LimitedEdition',
            pillClass: 'pill-limited',
            objects: [limited1, limited2],
            extraFn:   obj => obj.getRarityLabel(),
            specialFn: obj => `Collectible: ${obj.isCollectible()}`
        }
    ];

    groups.forEach(group => {
        const groupRow = document.createElement('tr');
        groupRow.className = 'group-row';
        groupRow.innerHTML = `<td colspan="9">${group.label}</td>`;
        tbody.appendChild(groupRow);

        group.objects.forEach(obj => {
            console.log(obj.getInfo());
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${obj.name}</td>
                <td><span class="type-pill ${group.pillClass}">${group.label}</span></td>
                <td>${obj.brand}</td>
                <td>$${obj.price}</td>
                <td>${obj.color}</td>
                <td>${obj.size}</td>
                <td>${group.extraFn(obj)}</td>
                <td>${group.specialFn(obj)}</td>
                <td>$${obj.applyDiscount(DISCOUNT)}</td>
            `;
            tbody.appendChild(row);
        });
    });
}