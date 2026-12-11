
// ----------------------------------
// FARMDirect DEMO DATA
// ----------------------------------

const demoAccounts = {
    farmer: {
        email: "farmer@farmdirect.com",
        password: "farmer123",
        name: "Demo Farmer"
    },
    consumer: {
        email: "consumer@farmdirect.com",
        password: "consumer123",
        name: "Demo Consumer"
    }
};

const starterProducts = [
    {
        id: 1,
        name: "Tomatoes",
        category: "Vegetables",
        price: 30,
        stock: 40,
        freshness: "Fresh",
        farmer: "Demo Farmer",
        icon: "🍅"
    },
    {
        id: 2,
        name: "Potatoes",
        category: "Vegetables",
        price: 25,
        stock: 50,
        freshness: "Fresh",
        farmer: "Demo Farmer",
        icon: "🥔"
    },
    {
        id: 3,
        name: "Bananas",
        category: "Fruits",
        price: 40,
        stock: 30,
        freshness: "Near Spoilage",
        farmer: "Demo Farmer",
        icon: "🍌"
    },
    {
        id: 4,
        name: "Mangoes",
        category: "Fruits",
        price: 60,
        stock: 25,
        freshness: "Fresh",
        farmer: "Demo Farmer",
        icon: "🥭"
    }
];

let products = JSON.parse(localStorage.getItem("farmdirectProducts")) || starterProducts;
let orders = JSON.parse(localStorage.getItem("farmdirectOrders")) || [];
let currentUser = null;
let currentSearch = "";

function saveData() {
    localStorage.setItem("farmdirectProducts", JSON.stringify(products));
    localStorage.setItem("farmdirectOrders", JSON.stringify(orders));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getProductIcon(name) {
    const value = name.toLowerCase();

    if (value.includes("tomato")) return "🍅";
    if (value.includes("potato")) return "🥔";
    if (value.includes("banana")) return "🍌";
    if (value.includes("mango")) return "🥭";
    if (value.includes("onion")) return "🧅";
    if (value.includes("chilli") || value.includes("chili")) return "🌶️";
    if (value.includes("carrot")) return "🥕";
    if (value.includes("apple")) return "🍎";
    if (value.includes("pineapple")) return "🍍";
    if (value.includes("orange")) return "🍊";

    return "🌱";
}


// ----------------------------------
// LOGIN AND LOGOUT
// ----------------------------------

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const role = document.getElementById("role").value;
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const account = demoAccounts[role];

    if (email === account.email && password === account.password) {
        currentUser = {
            role: role,
            name: account.name,
            email: account.email
        };

        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("appPage").classList.remove("hidden");
        document.getElementById("welcomeText").textContent =
            "Hello, " + currentUser.name;

        document.getElementById("farmerNav").classList.toggle(
            "hidden",
            role !== "farmer"
        );

        showView(role === "farmer" ? "farmerView" : "marketView");
        renderAll();
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid email, password or account type.";
    }
});

document.getElementById("logoutButton").addEventListener("click", function() {
    currentUser = null;

    document.getElementById("appPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("loginForm").reset();
    document.getElementById("loginMessage").textContent = "";
});


// ----------------------------------
// NAVIGATION
// ----------------------------------

function showView(viewId) {
    document.querySelectorAll(".view").forEach(view => {
        view.classList.add("hidden");
    });

    document.getElementById(viewId).classList.remove("hidden");

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewId
        );
    });

    renderAll();
}

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", function() {
        showView(button.dataset.view);
    });
});


// ----------------------------------
// MARKETPLACE
// ----------------------------------

function renderMarketplace() {
    const grid = document.getElementById("productGrid");
    const empty = document.getElementById("emptyProducts");

    const filteredProducts = products.filter(product => {
        return product.name.toLowerCase().includes(currentSearch) &&
               product.stock > 0;
    });

    grid.innerHTML = "";

    empty.classList.toggle("hidden", filteredProducts.length > 0);

    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <div class="product-icon">${product.icon}</div>
            <h3>${escapeHTML(product.name)}</h3>
            <p>Category: ${escapeHTML(product.category)}</p>
            <p>Farmer: ${escapeHTML(product.farmer)}</p>
            <p>Available: ${product.stock} kg</p>
            <p class="price">₹${Number(product.price).toFixed(2)} / kg</p>
            <p>Condition: ${escapeHTML(product.freshness)}</p>
            <label for="qty-${product.id}">Quantity (kg)</label>
            <input id="qty-${product.id}" type="number"
                   min="0.1" max="${product.stock}" step="0.1"
                   value="1">
            <button data-order="${product.id}">Add to Order</button>
        `;

        grid.appendChild(card);
    });
}

function placeOrder(productId) {
    const product = products.find(item => item.id === productId);

    if (!product || product.stock <= 0) {
        alert("This product is currently unavailable.");
        return;
    }

    const quantityInput = document.getElementById("qty-" + productId);
    const quantity = Number(quantityInput.value);

    if (!Number.isFinite(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity.");
        return;
    }

    if (quantity > product.stock) {
        alert("Only " + product.stock + " kg is available.");
        return;
    }

    const newOrder = {
        id: Date.now(),
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        total: quantity * product.price,
        farmer: product.farmer,
        consumer: currentUser.name,
        consumerEmail: currentUser.email,
        status: "Order Received",
        date: new Date().toLocaleString()
    };

    product.stock = Number((product.stock - quantity).toFixed(2));
    orders.unshift(newOrder);

    saveData();
    renderAll();

    alert("Your order has been placed successfully!");
}

document.getElementById("productGrid").addEventListener("click", function(event) {
    const button = event.target.closest("[data-order]");

    if (!button) return;

    if (currentUser.role !== "consumer") {
        alert("Only consumers can place orders.");
        return;
    }

    placeOrder(Number(button.dataset.order));
});

document.getElementById("searchButton").addEventListener("click", function() {
    currentSearch = document.getElementById("searchInput").value
        .trim().toLowerCase();

    renderMarketplace();
});

document.getElementById("searchInput").addEventListener("input", function() {
    currentSearch = this.value.trim().toLowerCase();
    renderMarketplace();
});


// ----------------------------------
// FARMER: ADD PRODUCTS
// ----------------------------------

document.getElementById("productForm").addEventListener("submit", function(event) {
    event.preventDefault();

    if (currentUser.role !== "farmer") return;

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value;
    const price = Number(document.getElementById("productPrice").value);
    const stock = Number(document.getElementById("productStock").value);
    const freshness = document.getElementById("freshness").value;

    if (!name || !Number.isFinite(price) || !Number.isFinite(stock) ||
        price <= 0 || stock <= 0) {
        document.getElementById("productMessage").textContent =
            "Enter a valid product name, price and quantity.";
        return;
    }

    products.push({
        id: Date.now(),
        name: name,
        category: category,
        price: price,
        stock: stock,
        freshness: freshness,
        farmer: currentUser.name,
        icon: getProductIcon(name)
    });

    saveData();
    this.reset();

    document.getElementById("productMessage").textContent =
        "Product added successfully!";

    renderAll();
});


// ----------------------------------
// FARMER: LISTED PRODUCTS
// ----------------------------------

function renderFarmerProducts() {
    const container = document.getElementById("farmerProducts");

    const farmerProducts = products.filter(product =>
        product.farmer === currentUser.name
    );

    if (farmerProducts.length === 0) {
        container.innerHTML = "<p>No products listed yet.</p>";
        return;
    }

    container.innerHTML = farmerProducts.map(product => `
        <div class="product-row">
            <strong>${product.icon} ${escapeHTML(product.name)}</strong>
            <p>Price: ₹${Number(product.price).toFixed(2)} per kg</p>
            <p>Stock: ${product.stock} kg</p>
            <p>Condition: ${escapeHTML(product.freshness)}</p>
            <button class="small-btn" data-delete-product="${product.id}">
                Remove Product
            </button>
        </div>
    `).join("");
}

document.getElementById("farmerProducts").addEventListener("click", function(event) {
    const button = event.target.closest("[data-delete-product]");

    if (!button) return;

    const productId = Number(button.dataset.deleteProduct);

    products = products.filter(product => product.id !== productId);

    saveData();
    renderAll();
});


// ----------------------------------
// FARMER: CUSTOMER ORDERS
// ----------------------------------

function renderFarmerOrders() {
    const container = document.getElementById("farmerOrders");

    const farmerOrders = orders.filter(order =>
        order.farmer === currentUser.name
    );

    if (farmerOrders.length === 0) {
        container.innerHTML = "<p>No customer orders received yet.</p>";
        return;
    }

    container.innerHTML = farmerOrders.map(order => `
        <div class="order-row">
            <strong>Order #${order.id}</strong>
            <p>Consumer: ${escapeHTML(order.consumer)}</p>
            <p>Product: ${escapeHTML(order.productName)}</p>
            <p>Quantity: ${order.quantity} kg</p>
            <p>Total: ₹${Number(order.total).toFixed(2)}</p>
            <p>Order date: ${escapeHTML(order.date)}</p>
            <p>Status: <span class="status">${escapeHTML(order.status)}</span></p>

            <label for="status-${order.id}">Update order status</label>
            <select id="status-${order.id}" data-status="${order.id}">
                <option ${order.status === "Order Received" ? "selected" : ""}>
                    Order Received
                </option>
                <option ${order.status === "Preparing" ? "selected" : ""}>
                    Preparing
                </option>
                <option ${order.status === "Ready for Delivery" ? "selected" : ""}>
                    Ready for Delivery
                </option>
                <option ${order.status === "Delivered" ? "selected" : ""}>
                    Delivered
                </option>
            </select>
        </div>
    `).join("");
}

document.getElementById("farmerOrders").addEventListener("change", function(event) {
    const orderId = Number(event.target.dataset.status);

    if (!orderId) return;

    const order = orders.find(item => item.id === orderId);

    if (order) {
        order.status = event.target.value;
        saveData();
        renderOrders();
        renderFarmerOrders();
    }
});


// ----------------------------------
// CONSUMER AND FARMER ORDER VIEW
// ----------------------------------

function renderOrders() {
    const container = document.getElementById("ordersList");

    if (currentUser.role === "farmer") {
        document.getElementById("ordersHeading").textContent =
            "Orders Received";
    } else {
        document.getElementById("ordersHeading").textContent =
            "My Orders";
    }

    const userOrders = orders.filter(order => {
        if (currentUser.role === "farmer") {
            return order.farmer === currentUser.name;
        }

        return order.consumerEmail === currentUser.email;
    });

    if (userOrders.length === 0) {
        container.innerHTML = "<p>No orders available.</p>";
        return;
    }

    container.innerHTML = userOrders.map(order => `
        <div class="order-row">
            <strong>Order #${order.id}</strong>
            <p>Product: ${escapeHTML(order.productName)}</p>
            <p>Quantity: ${order.quantity} kg</p>
            <p>Total: ₹${Number(order.total).toFixed(2)}</p>
            <p>${currentUser.role === "farmer" ? "Consumer" : "Farmer"}:
                ${escapeHTML(currentUser.role === "farmer" ? order.consumer : order.farmer)}
            </p>
            <p>Status: <span class="status">${escapeHTML(order.status)}</span></p>
            <p>Order date: ${escapeHTML(order.date)}</p>
        </div>
    `).join("");
}


// ----------------------------------
// FOOD WASTE PREVENTION
// ----------------------------------

const valueAddedIdeas = {
    tomato: [
        "Prepare tomato sauce or ketchup.",
        "Make tomato puree for cooking.",
        "Prepare tomato chutney or soup."
    ],
    banana: [
        "Prepare banana chips.",
        "Make banana bread or banana cake.",
        "Prepare banana jam or pulp."
    ],
    mango: [
        "Prepare mango pulp.",
        "Make mango pickle or jam.",
        "Prepare mango juice."
    ],
    chilli: [
        "Dry the chillies and prepare chilli powder.",
        "Prepare chilli paste or chilli sauce."
    ],
    chili: [
        "Dry the chillies and prepare chilli powder.",
        "Prepare chilli paste or chilli sauce."
    ],
    onion: [
        "Prepare dried onion flakes.",
        "Make onion powder.",
        "Prepare onion paste for cooking."
    ],
    potato: [
        "Prepare potato chips if the potatoes are still safe to use.",
        "Make ready-to-cook potato products."
    ],
    pineapple: [
        "Prepare pineapple jam.",
        "Make pineapple juice or pulp.",
        "Prepare dried pineapple."
    ],
    carrot: [
        "Prepare carrot pickle.",
        "Make carrot juice or soup.",
        "Prepare dried carrot pieces."
    ],
    orange: [
        "Prepare orange marmalade.",
        "Make orange juice.",
        "Use the zest in suitable food products."
    ]
};

function getSuggestions(productName) {
    const name = productName.toLowerCase();

    for (const key in valueAddedIdeas) {
        if (name.includes(key)) {
            return valueAddedIdeas[key];
        }
    }

    return [
        "Check the quality and food safety of the produce.",
        "If it is still safe, consider making a suitable pickle, puree, juice or dried product.",
        "If it is not safe for consumption, do not sell or process it as food."
    ];
}

function renderSuggestions() {
    const container = document.getElementById("suggestions");

    const atRiskProducts = products.filter(product =>
        product.farmer === currentUser.name &&
        product.freshness !== "Fresh"
    );

    if (atRiskProducts.length === 0) {
        container.innerHTML =
            "<p>No products are currently marked as nearing spoilage.</p>";
        return;
    }

    container.innerHTML = atRiskProducts.map(product => {
        const ideas = getSuggestions(product.name);

        return `
            <div class="suggestion-row">
                <strong>${product.icon} ${escapeHTML(product.name)}</strong>
                <p class="status warning">
                    ${escapeHTML(product.freshness)}
                </p>
                <p><strong>Suggested value-added products:</strong></p>
                <ul>
                    ${ideas.map(idea => `<li>${escapeHTML(idea)}</li>`).join("")}
                </ul>
            </div>
        `;
    }).join("");
}


// ----------------------------------
// REFRESH ALL SECTIONS
// ----------------------------------

function renderAll() {
    if (!currentUser) return;

    renderMarketplace();
    renderOrders();

    if (currentUser.role === "farmer") {
        renderFarmerProducts();
        renderFarmerOrders();
        renderSuggestions();
    }
}

saveData();
