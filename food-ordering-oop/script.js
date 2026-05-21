class MenuItem {
    constructor(name, price, category) {
        this.name = name;
        this.price = price;
        this.category = category;
    }

    getDescription() {
        return `${this.name} is a ${this.category} item priced at ₹${this.price}.`;
    }
}

class SpecialItem extends MenuItem {
    constructor(name, price, category, chefName) {
        super(name, price, category);
        this.chefName = chefName;
    }

    getDescription() {
        return `Chef's Special by ${this.chefName}: ${this.name}, a ${this.category} favorite priced at ₹${this.price}.`;
    }
}

class Order {
    static nextOrderNumber = 1001;

    constructor(menuItems) {
        this.menuItems = menuItems;
        this.orderId = Order.generateOrderId();
        this.createdAt = new Date();
        this.isPaid = false;
    }

    static generateOrderId() {
        return `ORD-${Order.nextOrderNumber++}`;
    }

    calculateTotalPrice() {
        const deliveryFee = 35;
        const platformFee = 10;
        const itemTotal = this.menuItems.reduce((total, item) => total + item.price, 0);
        return itemTotal + deliveryFee + platformFee;
    }

    calculateItemTotal() {
        return this.menuItems.reduce((total, item) => total + item.price, 0);
    }
}

class PaymentService {
    pay(order) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (!order) {
                    reject(new Error("Place an order before payment."));
                    return;
                }

                order.isPaid = true;
                resolve({
                    transactionId: `PAY-${Date.now()}`,
                    amount: order.calculateTotalPrice()
                });
            }, 1300);
        });
    }
}

class DeliveryTracker {
    constructor(statusUpdateCallback) {
        this.statusUpdateCallback = statusUpdateCallback;
        this.statuses = [
            "Order Placed",
            "Payment Confirmed",
            "Preparing Food",
            "Out for Delivery",
            "Delivered"
        ];
    }

    wait(milliseconds) {
        return new Promise((resolve) => {
            setTimeout(resolve, milliseconds);
        });
    }

    async track() {
        for (const status of this.statuses) {
            this.statusUpdateCallback(status);
            await this.wait(900);
        }
    }
}

class FoodOrderingApp {
    constructor() {
        this.menuItems = [
            new MenuItem("Paneer Tikka Wrap", 180, "Wrap"),
            new MenuItem("Masala Dosa", 120, "South Indian"),
            new MenuItem("Veg Biryani", 220, "Rice Bowl"),
            new MenuItem("Chocolate Brownie", 95, "Dessert"),
            new SpecialItem("Truffle Butter Pizza", 390, "Pizza", "Chef Arjun"),
            new SpecialItem("Royal Saffron Thali", 460, "Thali", "Chef Meera")
        ];

        this.cartItems = [];
        this.currentOrder = null;
        this.paymentService = new PaymentService();
        this.deliveryTracker = new DeliveryTracker((status) => this.updateDeliveryStatus(status));
        this.hasPaid = false;
        this.isTracking = false;

        this.foodSelect = document.getElementById("foodSelect");
        this.itemDescription = document.getElementById("itemDescription");
        this.addToCartBtn = document.getElementById("addToCartBtn");
        this.cartItemsElement = document.getElementById("cartItems");
        this.cartTotal = document.getElementById("cartTotal");
        this.placeOrderBtn = document.getElementById("placeOrderBtn");
        this.payNowBtn = document.getElementById("payNowBtn");
        this.resetBtn = document.getElementById("resetBtn");
        this.messageBox = document.getElementById("messageBox");
        this.message = document.getElementById("message");
        this.orderDetails = document.getElementById("orderDetails");
        this.statusList = document.getElementById("statusList");

        this.initialize();
    }

    initialize() {
        this.renderMenu();
        this.renderCart();
        this.renderStatusList();
        this.bindEvents();
    }

    renderMenu() {
        const menuOptions = this.menuItems.map((item, index) => {
            const label = `${item.name} - ₹${item.price}`;
            return `<option value="${index}">${label}</option>`;
        });

        this.foodSelect.innerHTML = `<option value="">Select a menu item</option>${menuOptions.join("")}`;
    }

    renderStatusList(activeStatus = "") {
        const activeIndex = this.deliveryTracker.statuses.indexOf(activeStatus);

        this.statusList.innerHTML = this.deliveryTracker.statuses.map((status, index) => {
            let className = "";

            if (activeIndex > index || activeStatus === "Delivered") {
                className = "done";
            } else if (activeIndex === index) {
                className = "active";
            }

            return `
                <li class="${className}">
                    <span class="dot">${index + 1}</span>
                    <strong>${status}</strong>
                </li>
            `;
        }).join("");
    }

    bindEvents() {
        this.foodSelect.addEventListener("change", () => this.previewSelectedItem());
        this.addToCartBtn.addEventListener("click", () => this.addToCart());
        this.placeOrderBtn.addEventListener("click", () => this.placeOrder());
        this.payNowBtn.addEventListener("click", () => this.handlePayment());
        this.resetBtn.addEventListener("click", () => this.resetOrder());
        this.cartItemsElement.addEventListener("click", (event) => this.removeFromCart(event));
    }

    getSelectedItem() {
        const selectedIndex = this.foodSelect.value;

        if (selectedIndex === "") {
            return null;
        }

        return this.menuItems[Number(selectedIndex)];
    }

    previewSelectedItem() {
        const item = this.getSelectedItem();
        this.itemDescription.textContent = item ? item.getDescription() : "Pick a dish to see its details.";
    }

    addToCart() {
        if (this.currentOrder) {
            this.showMessage("Start a new order before changing the cart.", "error");
            return;
        }

        const selectedItem = this.getSelectedItem();

        if (!selectedItem) {
            this.showMessage("Select a food item before adding to cart.", "error");
            return;
        }

        this.cartItems.push(selectedItem);
        this.renderCart();
        this.showMessage(`${selectedItem.name} added to cart.`, "success");
    }

    removeFromCart(event) {
        const removeButton = event.target.closest("[data-remove-index]");

        if (!removeButton) {
            return;
        }

        if (this.currentOrder) {
            this.showMessage("Cart cannot be changed after placing the order.", "error");
            return;
        }

        const removeIndex = Number(removeButton.dataset.removeIndex);
        const removedItem = this.cartItems.splice(removeIndex, 1)[0];
        this.renderCart();
        this.showMessage(`${removedItem.name} removed from cart.`);
    }

    renderCart() {
        if (!this.cartItems.length) {
            this.cartItemsElement.innerHTML = "<p>Your cart is empty.</p>";
            this.cartTotal.textContent = "₹0";
            return;
        }

        const itemTotal = this.cartItems.reduce((total, item) => total + item.price, 0);

        this.cartItemsElement.innerHTML = this.cartItems.map((item, index) => `
            <div class="cart-row">
                <div>
                    <strong>${item.name}</strong>
                    <span>${item.category}</span>
                </div>
                <strong>₹${item.price}</strong>
                <button type="button" data-remove-index="${index}">Remove</button>
            </div>
        `).join("");

        this.cartTotal.textContent = `₹${itemTotal}`;
    }

    placeOrder() {
        if (this.currentOrder) {
            this.showMessage("An order is already active. Complete payment or start a new order.", "error");
            return;
        }

        if (!this.cartItems.length) {
            this.showMessage("Add at least one food item to the cart before placing an order.", "error");
            return;
        }

        this.currentOrder = new Order([...this.cartItems]);
        this.hasPaid = false;
        this.payNowBtn.disabled = false;
        this.renderOrderDetails();
        this.renderStatusList("Order Placed");
        this.showMessage(`Order ${this.currentOrder.orderId} placed successfully. You can pay now.`, "success");
    }

    async handlePayment() {
        if (!this.currentOrder) {
            this.showMessage("Place an order before payment.", "error");
            return;
        }

        if (this.hasPaid) {
            this.showMessage("Payment is already completed for this order.", "error");
            return;
        }

        if (this.isTracking) {
            this.showMessage("Delivery tracking is already running.", "error");
            return;
        }

        try {
            this.payNowBtn.disabled = true;
            this.showMessage("Processing payment. Please wait...", "");
            const payment = await this.paymentService.pay(this.currentOrder);
            this.hasPaid = true;
            this.renderOrderDetails(payment.transactionId);
            this.showMessage(`Payment confirmed: ${payment.transactionId}. Tracking started.`, "success");
            this.isTracking = true;
            await this.deliveryTracker.track();
            this.showMessage("Delivered. Enjoy your meal!", "success");
            this.isTracking = false;
        } catch (error) {
            this.payNowBtn.disabled = false;
            this.showMessage(error.message, "error");
        }
    }

    renderOrderDetails(transactionId = "Pending") {
        if (!this.currentOrder) {
            this.orderDetails.innerHTML = "<p>No order placed yet.</p>";
            return;
        }

        const deliveryFee = 35;
        const platformFee = 10;
        const itemRows = this.currentOrder.menuItems.map((item) => `
            <div class="receipt-row">
                <span>${item.category}</span>
                <strong>${item.name} · ₹${item.price}</strong>
            </div>
        `).join("");

        this.orderDetails.innerHTML = `
            <div class="receipt-grid">
                <div class="receipt-row">
                    <span>Order ID</span>
                    <strong>${this.currentOrder.orderId}</strong>
                </div>
                ${itemRows}
                <div class="receipt-row">
                    <span>Items Total</span>
                    <strong>₹${this.currentOrder.calculateItemTotal()}</strong>
                </div>
                <div class="receipt-row">
                    <span>Delivery Fee</span>
                    <strong>₹${deliveryFee}</strong>
                </div>
                <div class="receipt-row">
                    <span>Platform Fee</span>
                    <strong>₹${platformFee}</strong>
                </div>
                <div class="receipt-row">
                    <span>Payment</span>
                    <strong>${this.currentOrder.isPaid ? "Paid" : "Pending"}</strong>
                </div>
                <div class="receipt-row">
                    <span>Transaction</span>
                    <strong>${transactionId}</strong>
                </div>
                <div class="receipt-row total-row">
                    <span>Total</span>
                    <strong>₹${this.currentOrder.calculateTotalPrice()}</strong>
                </div>
            </div>
        `;
    }

    updateDeliveryStatus(status) {
        this.renderStatusList(status);
    }

    resetOrder() {
        this.currentOrder = null;
        this.cartItems = [];
        this.hasPaid = false;
        this.isTracking = false;
        this.foodSelect.value = "";
        this.payNowBtn.disabled = true;
        this.itemDescription.textContent = "Pick a dish to see its details.";
        this.renderCart();
        this.renderOrderDetails();
        this.renderStatusList();
        this.showMessage("Ready for a new order. Select a food item to begin.");
    }

    showMessage(text, type = "") {
        this.message.textContent = text;
        this.messageBox.className = `message-box ${type}`.trim();
    }
}

new FoodOrderingApp();
