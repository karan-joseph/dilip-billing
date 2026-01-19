// Menu with images from open source (Unsplash/Pexels)
let menu = JSON.parse(localStorage.getItem("menu")) || [
  { id: 1, name: "Chocolate", price: 20, image: "boondi.jpg" },
  { id: 2, name: "Mixture", price: 50, image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop" },
  { id: 3, name: "Boondi", price: 40, image: "" },
  { id: 4, name: "Biscuits", price: 30, image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=200&fit=crop" }
];

// GST Settings
let gstPercentage = parseFloat(localStorage.getItem("gstPercentage")) || 5;
let gstManuallyEdited = false; // Track if GST amount was manually edited

let cart = [];
let currentMenuId = menu.length > 0 ? Math.max(...menu.map(m => m.id)) + 1 : 1;

// Initialize
window.onload = function() {
  // Set default GST percentage
  document.getElementById("gstPercentage").value = gstPercentage;
  renderMenu();
  renderCart();
  renderMenuList();
};

// Render Menu Items
function renderMenu() {
  const menuDiv = document.getElementById("menuItems");
  menuDiv.innerHTML = "";

  if (menu.length === 0) {
    menuDiv.innerHTML = "<p>No items in menu. Add items from Manage Menu.</p>";
    return;
  }

  menu.forEach(item => {
    const div = document.createElement("div");
    div.className = "menu-item";
    div.innerHTML = `
      ${item.image ? `<img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'">` : ''}
      <div class="menu-item-name">${item.name}</div>
      <div class="menu-item-price">₹${item.price}</div>
    `;
    div.onclick = () => addToCart(item);
    menuDiv.appendChild(div);
  });

  localStorage.setItem("menu", JSON.stringify(menu));
}

// Add to Cart
function addToCart(item) {
  const existing = cart.find(c => c.id === item.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  renderCart();
}

// Quick Add Item to Cart (and Menu if new)
function quickAddItem() {
  const name = document.getElementById("quickItemName").value.trim();
  const price = parseFloat(document.getElementById("quickItemPrice").value);

  if (!name || !price || price <= 0) {
    alert("Please enter valid item name and price!");
    return;
  }

  // Check if item already exists in menu
  let existingItem = menu.find(m => m.name.toLowerCase() === name.toLowerCase());
  
  if (!existingItem) {
    // Add to menu if it doesn't exist
    existingItem = {
      id: currentMenuId++,
      name: name,
      price: price,
      image: ""
    };
    menu.push(existingItem);
    localStorage.setItem("menu", JSON.stringify(menu));
    renderMenu();
  }

  // Add to cart
  addToCart(existingItem);

  // Clear input fields
  document.getElementById("quickItemName").value = "";
  document.getElementById("quickItemPrice").value = "";
}

// Remove from Cart
function removeFromCart(itemId) {
  const item = cart.find(c => c.id === itemId);
  if (item && item.qty > 1) {
    item.qty--;
  } else {
    cart = cart.filter(c => c.id !== itemId);
  }
  renderCart();
}

// Update Item Price in Cart
function updateItemPrice(itemId, newPrice) {
  const item = cart.find(c => c.id === itemId);
  if (item) {
    const price = parseFloat(newPrice);
    if (!isNaN(price) && price >= 0) {
      item.price = price;
    }
  }
  renderCart();
}

// Render Cart
function renderCart() {
  const table = document.getElementById("cartTable");
  table.innerHTML = "";

  if (cart.length === 0) {
    table.innerHTML = "<tr><td colspan='4'>Cart is empty</td></tr>";
    document.getElementById("subtotal").innerText = "0.00";
    document.getElementById("gst").innerText = "₹0.00";
    document.getElementById("gstAmount").value = "0.00";
    document.getElementById("total").innerText = "0.00";
    return;
  }

  let subtotal = 0;
  cart.forEach((c, index) => {
    const itemTotal = c.price * c.qty;
    subtotal += itemTotal;
    table.innerHTML += `
      <tr>
        <td>${c.name}</td>
        <td>
          <button class="btn-small" onclick="removeFromCart(${c.id})">-</button>
          ${c.qty}
          <button class="btn-small" onclick="addToCart({id: ${c.id}, name: '${c.name}', price: ${c.price}}); renderCart()">+</button>
        </td>
        <td>
          <input type="number" 
                 value="${c.price}" 
                 min="0" 
                 step="0.01" 
                 style="width: 80px; padding: 4px; text-align: center;"
                 onchange="updateItemPrice(${c.id}, this.value)"
                 onblur="renderCart()">
          <br><small>Total: ₹${itemTotal.toFixed(2)}</small>
        </td>
        <td><button class="btn-small btn-danger" onclick="removeFromCart(${c.id}); renderCart()">Remove</button></td>
      </tr>`;
  });

  document.getElementById("subtotal").innerText = subtotal.toFixed(2);

  // Get GST percentage and calculate GST amount automatically
  const gstPercent = parseFloat(document.getElementById("gstPercentage").value) || gstPercentage;
  const calculatedGST = subtotal * (gstPercent / 100);
  
  // Get current GST amount from input
  let currentGSTAmount = parseFloat(document.getElementById("gstAmount").value);
  
  // If GST was not manually edited, use calculated value
  // Otherwise, preserve the manually entered value
  if (!gstManuallyEdited || isNaN(currentGSTAmount) || currentGSTAmount === 0) {
    currentGSTAmount = calculatedGST;
    document.getElementById("gstAmount").value = currentGSTAmount.toFixed(2);
    gstManuallyEdited = false; // Reset flag if we're recalculating
  }

  document.getElementById("gst").innerText = "₹" + currentGSTAmount.toFixed(2);
  document.getElementById("total").innerText = (subtotal + currentGSTAmount).toFixed(2);
}

// Update GST when percentage changes
function updateGSTPercentage() {
  const gstPercent = parseFloat(document.getElementById("gstPercentage").value) || 5;
  gstPercentage = gstPercent;
  localStorage.setItem("gstPercentage", gstPercentage.toString());
  
  // Recalculate GST amount based on new percentage (reset manual edit flag)
  gstManuallyEdited = false;
  const subtotal = parseFloat(document.getElementById("subtotal").innerText) || 0;
  const gstAmount = subtotal * (gstPercent / 100);
  document.getElementById("gstAmount").value = gstAmount.toFixed(2);
  renderCart();
}

// Update total when GST amount is manually changed
function updateGSTAmount() {
  // Mark GST as manually edited
  gstManuallyEdited = true;
  renderCart();
}

// Clear Cart
function clearCart() {
  cart = [];
  document.getElementById("custName").value = "";
  document.getElementById("custAddress").value = "";
  document.getElementById("custGST").value = "";
  document.getElementById("gstAmount").value = "0.00";
  gstManuallyEdited = false; // Reset manual edit flag
  renderCart();
}

// Show QR Code Modal
function showQRCode() {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  const total = document.getElementById("total").innerText;
  document.getElementById("qrAmount").innerText = total;

  const qrData = `Amount: ₹${total}\nCustomer: ${document.getElementById("custName").value || "Walk-in"}`;

  const qrDiv = document.getElementById("qrcode");
  qrDiv.innerHTML = "";

  QRCode.toCanvas(qrDiv, qrData, {
    width: 256,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF"
    }
  }, function (err) {
    if (err) {
      console.error(err);
      qrDiv.innerHTML = "<p>QR Code generation failed. Please try again.</p>";
    }
  });

  document.getElementById("qrModal").style.display = "block";
}

// Confirm Payment
function confirmPayment() {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  const bill = {
    id: Date.now(),
    customer: {
      name: document.getElementById("custName").value || "Walk-in Customer",
      address: document.getElementById("custAddress").value || "",
      gst: document.getElementById("custGST").value || ""
    },
    items: [...cart],
    subtotal: parseFloat(document.getElementById("subtotal").innerText),
    gstPercentage: parseFloat(document.getElementById("gstPercentage").value),
    gst: parseFloat(document.getElementById("gstAmount").value) || 0,
    total: parseFloat(document.getElementById("total").innerText),
    date: new Date().toISOString(),
    timestamp: Date.now()
  };

  let bills = JSON.parse(localStorage.getItem("bills")) || [];
  bills.push(bill);
  localStorage.setItem("bills", JSON.stringify(bills));

  alert("Payment Successful ✅");
  closeModal("qrModal");
  clearCart();
}

// Print Bill
function printBill() {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  const printContent = `
    <html>
      <head>
        <title>Bill</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h2 { text-align: center; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background: #667eea; color: white; }
          .total { font-size: 20px; font-weight: bold; margin-top: 10px; }
        </style>
      </head>
      <body>
        <h2>SNACK SHOP - BILL</h2>
        <p><b>Customer:</b> ${document.getElementById("custName").value || "Walk-in Customer"}</p>
        <p><b>Address:</b> ${document.getElementById("custAddress").value || "-"}</p>
        ${document.getElementById("custGST").value ? `<p><b>GST No:</b> ${document.getElementById("custGST").value}</p>` : ''}
        <p><b>Date:</b> ${new Date().toLocaleString()}</p>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${cart.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>₹${item.price}</td>
                <td>₹${item.price * item.qty}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p><b>Subtotal:</b> ₹${document.getElementById("subtotal").innerText}</p>
        <p><b>GST (${document.getElementById("gstPercentage").value}%):</b> ₹${document.getElementById("gstAmount").value}</p>
        <p class="total">Total: ₹${document.getElementById("total").innerText}</p>
      </body>
    </html>
  `;

  const printWindow = window.open("", "_blank");
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.print();
}

// Menu Management
function showManageMenu() {
  renderMenuList();
  document.getElementById("menuModal").style.display = "block";
}

function renderMenuList() {
  const menuListDiv = document.getElementById("menuList");
  menuListDiv.innerHTML = "";

  if (menu.length === 0) {
    menuListDiv.innerHTML = "<p>No items in menu</p>";
    return;
  }

  menu.forEach(item => {
    const div = document.createElement("div");
    div.className = "menu-item-admin";
    div.innerHTML = `
      <div class="menu-item-admin-info">
        <strong>${item.name}</strong> - ₹${item.price}
        ${item.image ? `<br><small>Image: ${item.image.substring(0, 50)}...</small>` : ''}
      </div>
      <div class="menu-item-admin-actions">
        <button class="btn-small btn-primary" onclick="editMenuItem(${item.id})">Edit</button>
        <button class="btn-small btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
      </div>
    `;
    menuListDiv.appendChild(div);
  });
}

function addMenuItem() {
  const name = document.getElementById("menuName").value.trim();
  const price = parseFloat(document.getElementById("menuPrice").value);
  const image = document.getElementById("menuImage").value.trim();

  if (!name || !price || price <= 0) {
    alert("Please enter valid name and price!");
    return;
  }

  const newItem = {
    id: currentMenuId++,
    name: name,
    price: price,
    image: image || ""
  };

  menu.push(newItem);
  localStorage.setItem("menu", JSON.stringify(menu));

  document.getElementById("menuName").value = "";
  document.getElementById("menuPrice").value = "";
  document.getElementById("menuImage").value = "";

  renderMenu();
  renderMenuList();
  alert("Item added successfully!");
}

function editMenuItem(id) {
  const item = menu.find(m => m.id === id);
  if (!item) return;

  const newName = prompt("Enter new name:", item.name);
  if (!newName) return;

  const newPrice = parseFloat(prompt("Enter new price:", item.price));
  if (!newPrice || newPrice <= 0) return;

  const newImage = prompt("Enter image URL (optional):", item.image || "");

  item.name = newName;
  item.price = newPrice;
  item.image = newImage || "";

  localStorage.setItem("menu", JSON.stringify(menu));
  renderMenu();
  renderMenuList();
}

function deleteMenuItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  menu = menu.filter(m => m.id !== id);
  localStorage.setItem("menu", JSON.stringify(menu));
  renderMenu();
  renderMenuList();
}

// Reports
function showReports() {
  document.getElementById("reportsModal").style.display = "block";
  showReport("daily");
}

function showReport(type) {
  // Update active tab
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  const buttons = document.querySelectorAll(".tab-btn");
  const tabMap = { daily: 0, weekly: 1, monthly: 2 };
  if (buttons[tabMap[type]]) buttons[tabMap[type]].classList.add("active");

  const bills = JSON.parse(localStorage.getItem("bills")) || [];
  let filteredBills = [];
  const now = new Date();

  if (type === "daily") {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    filteredBills = bills.filter(bill => new Date(bill.date) >= today);
  } else if (type === "weekly") {
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    filteredBills = bills.filter(bill => new Date(bill.date) >= weekAgo);
  } else if (type === "monthly") {
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
    filteredBills = bills.filter(bill => new Date(bill.date) >= monthAgo);
  }

  let totalSales = 0;
  let totalBills = filteredBills.length;

  filteredBills.forEach(bill => {
    totalSales += bill.total;
  });

  const reportContent = document.getElementById("reportContent");
  reportContent.innerHTML = `
    <div class="report-summary">
      <h4>${type.charAt(0).toUpperCase() + type.slice(1)} Report</h4>
      <p><b>Total Bills:</b> ${totalBills}</p>
      <p><b>Total Sales:</b> ₹${totalSales.toFixed(2)}</p>
      <p><b>Average per Bill:</b> ₹${totalBills > 0 ? (totalSales / totalBills).toFixed(2) : "0.00"}</p>
    </div>
    <table class="report-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${filteredBills.length === 0 ? "<tr><td colspan='4'>No bills found</td></tr>" : 
          filteredBills.map(bill => `
            <tr>
              <td>${new Date(bill.date).toLocaleString()}</td>
              <td>${bill.customer.name}</td>
              <td>${bill.items.map(i => `${i.name} (${i.qty})`).join(", ")}</td>
              <td>₹${bill.total.toFixed(2)}</td>
            </tr>
          `).join('')
        }
      </tbody>
    </table>
  `;
}

// Close Modal
function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none";
}

// Close modal on outside click
window.onclick = function(event) {
  const modals = document.querySelectorAll(".modal");
  modals.forEach(modal => {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });
}
