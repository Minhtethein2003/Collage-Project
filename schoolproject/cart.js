///// Basic element refs with safe fallbacks
const cartPanel = document.querySelector(".cart");
const cartItemsContainer = document.querySelector(".cart-items");
const totalElement = document.querySelector(".total");
const cartButton =
  document.getElementById("cart") || document.getElementById("cartbtn");
const closeCartButton = document.querySelector(".close-cart");
const checkoutButton = document.querySelector(".checkout");
const badgeEl = document.getElementById("badge");

// Initialize cart from localStorage or empty array
let cartItems = JSON.parse(localStorage.getItem("cart")) || [];
// let cartItems = [];

// compute initial cartCount from items
let cartCount = cartItems.reduce((sum, it) => sum + (it.quantity || 0), 0);
if (badgeEl) badgeEl.textContent = cartCount;

// Show/hide cart panel
if (cartButton) {
  cartButton.addEventListener("click", () => {
    if (cartPanel) {
      cartPanel.style.display = "block";
      renderCart();
    }
  });
}
if (closeCartButton) {
  closeCartButton.addEventListener("click", () => {
    if (cartPanel) cartPanel.style.display = "none";
  });
}

// Add item to cart (kept global)
function orderDrink(name, price) {
  const existingItem = cartItems.find((item) => item.name === name);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cartItems.push({ name, price, quantity: 1 });
  }
  saveCart();
  renderCart();

  // update badge & count
  cartCount = cartItems.reduce((s, it) => s + (it.quantity || 0), 0);
  if (badgeEl) badgeEl.textContent = cartCount;
}
window.orderDrink = orderDrink; // still exposed if other code calls it

// Remove item from cart
function removeItem(name) {
  cartItems = cartItems.filter((item) => item.name !== name);
  saveCart();
  renderCart();
  cartCount = cartItems.reduce((s, it) => s + (it.quantity || 0), 0);
  if (badgeEl) badgeEl.textContent = cartCount;
}
window.removeItem = removeItem; // ensure global for inline onclick (if any)

// Render cart items and total price
function renderCart() {
  if (!cartItemsContainer) return;
  cartItemsContainer.innerHTML = "";
  if (!cartItems || cartItems.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    if (totalElement) totalElement.textContent = "Total: 0円";
    return;
  }

  let total = 0;
  cartItems.forEach((item) => {
    const itemDiv = document.createElement("div");
    itemDiv.className = "cart-item";
    itemDiv.innerHTML = `
      <p>${item.name} × ${item.quantity} = ${item.price * item.quantity}円</p>
      <button class="remove-btn"></button>
    `;
    // attach remove handler (avoid inline onclick)
    const removeBtn = itemDiv.querySelector(".remove-btn");
    removeBtn.addEventListener("click", () => removeItem(item.name));

    cartItemsContainer.appendChild(itemDiv);
    total += item.price * item.quantity;
  });

  if (totalElement) totalElement.textContent = `Total: ${total}円`;
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cartItems));
}

// Checkout event
if (checkoutButton) {
  checkoutButton.addEventListener("click", () => {
    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }
    // alert("Thank you for your purchase!");

    // Create overlay (black background)
    const overlay = document.createElement("div");
    overlay.className = "invoice-overlay";

    // Create invoice box
    const invoiceDiv = document.createElement("div");
    invoiceDiv.className = "invoice-box";

    let total = 0;
    let itemsHTML = `<h2 style="font-size: 28px;">Receipt</h2><table><tr><th>Item</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr><tr><td colspan='4' style="border-bottom: 1px solid;"></td></tr>`;

    cartItems.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      itemsHTML += `<tr><td>${item.name}</td><td>${item.price}</td><td>${item.quantity}</td><td>${itemTotal}円</td></tr>`;
    });

    itemsHTML += `<tr><td colspan='4' style=" border-bottom: dotted 2px;"></td></tr><tr><td colspan="2" style="text-align: right; font-weight: 800;">Total: </td><td></td><td> ${total}円</td></table><hr/>`;
    itemsHTML +=
      `<div class="leftbox"><p>Table Number: ` +
      (localStorage.getItem("tableNo") || "N/A") +
      "</p>";
    itemsHTML +=
      "<p>Number of People: " +
      (localStorage.getItem("peopleNo") || "N/A") +
      "</p></div><hr/>";
    itemsHTML += "<p><i>Thank you for your purchase!</i></p>";
    itemsHTML += `<button class="close-btn">Close</button>`;

    invoiceDiv.innerHTML = itemsHTML;
    overlay.appendChild(invoiceDiv);
    document.body.appendChild(overlay);

    // Close button logic
    const closeBtn = invoiceDiv.querySelector(".close-btn");
    closeBtn.addEventListener("click", () => {
      document.body.removeChild(overlay);
    });

    cartItems = [];
    saveCart();
    renderCart();
    if (cartPanel) cartPanel.style.display = "none";
    cartCount = 0;
    if (badgeEl) badgeEl.textContent = cartCount;
  });
}

// Render cart on page load
document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  // Attach click handlers for order buttons (safely)
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (!card) return console.warn("card not found for add-to-cart");
      const img = card.querySelector(".thumb");
      const title = card.querySelector("h2")
        ? card.querySelector("h2").textContent.trim()
        : "Item";
      const priceText = card.querySelector("p")
        ? card.querySelector("p").textContent
        : "";
      // try extract price number from "Price: 650円"
      const priceMatch = priceText.match(/(\d+)/);
      const price = priceMatch ? Number(priceMatch[1]) : 0;

      // add to cart data model
      orderDrink(title, price);

      // run flying animation if image exists
      if (img) {
        flyToCart(img);
      }
    });
  });
});

/// ---------------- Fly to cart animation ----------------
// const cartEl =
//   document.getElementById("cart") ||
//   document.getElementById("cartbtn") ||
//   cartButton;
const badgeElement = badgeEl;

function flyToCart(imgEl) {
  if (!imgEl) return;
  if (!cartButton) return console.warn("cart element not found for flyToCart");

  const imgRect = imgEl.getBoundingClientRect();
  const cartRect = cartButton.getBoundingClientRect();

  const clone = imgEl.cloneNode(true);
  // ensure needed styles even if CSS missing
  clone.style.position = "fixed";
  clone.style.left = imgRect.left + "px";
  clone.style.top = imgRect.top + "px";
  clone.style.width = imgRect.width + "px";
  clone.style.height = imgRect.height + "px";
  clone.style.pointerEvents = "none";
  clone.style.zIndex = "9999";
  clone.style.borderRadius = "8px";
  clone.style.boxShadow = "0 12px 30px rgba(0,0,0,0.18)";
  // ensure transition exists so transform animates
  clone.style.transition =
    "transform 700ms cubic-bezier(.2,.8,.2,1), opacity 700ms ease";
  document.body.appendChild(clone);
  // force layout
  clone.getBoundingClientRect();

  const startCenterX = imgRect.left + imgRect.width / 2;
  const startCenterY = imgRect.top + imgRect.height / 2;
  const endCenterX = cartRect.left + cartRect.width / 2;
  const endCenterY = cartRect.top + cartRect.height / 2;

  const translateX = endCenterX - startCenterX;
  const translateY = endCenterY - startCenterY;
  const scale = Math.max(0.15, (cartRect.width / imgRect.width) * 0.9);
  const rotate = Math.random() * 20 - 10 + "deg";

  // trigger transform (will animate because transition set)
  requestAnimationFrame(() => {
    clone.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale}) rotate(${rotate})`;
    clone.style.opacity = "0.7";
  });

  const onTransitionEnd = (ev) => {
    if (
      ev.propertyName &&
      (ev.propertyName === "transform" || ev.propertyName === "opacity")
    ) {
      clone.removeEventListener("transitionend", onTransitionEnd);
      if (clone.parentNode) clone.parentNode.removeChild(clone);
      if (!clone.dataset.counted) {
        clone.dataset.counted = true;
        // cartCount += 1;
        badgeEl.textContent = cartCount;
      }

      if (cartButton.animate) {
        cartButton.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.15)" },
            { transform: "scale(1)" },
          ],
          { duration: 300, easing: "ease-out" }
        );
      }
    }
  };

  clone.addEventListener("transitionend", onTransitionEnd);

  // safety cleanup
  setTimeout(() => {
    if (document.body.contains(clone)) {
      clone.remove();
      cartCount += 1;
      if (badgeElement) badgeElement.textContent = cartCount;
    }
  }, 1200);
}

// checkout
