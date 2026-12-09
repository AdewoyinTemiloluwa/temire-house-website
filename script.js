
/* =========================================
   TEMÍRE HOUSE
   COMPLETE MULTI-PAGE WEBSITE JAVASCRIPT
========================================= */


/* =========================================
   1. SHOPPING BASKET
========================================= */

let basket = [];

const savedBasket = localStorage.getItem("temireBasket");

try {
    const parsedBasket = savedBasket ? JSON.parse(savedBasket) : [];

    if (Array.isArray(parsedBasket)) {
        basket = parsedBasket
            .filter(function (item) {
                return (
                    item &&
                    typeof item.name === "string" &&
                    Number.isFinite(Number(item.price)) &&
                    Number(item.price) > 0 &&
                    Number.isInteger(Number(item.quantity)) &&
                    Number(item.quantity) > 0
                );
            })
            .map(function (item) {
                return {
                    name: item.name,
                    price: Number(item.price),
                    quantity: Number(item.quantity)
                };
            });
    }
} catch (error) {
    console.error("Basket loading error:", error);
    basket = [];
}


/* =========================================
   2. PAGE ELEMENTS
========================================= */

const addButtons = document.querySelectorAll(".add-to-basket");
const basketItems = document.getElementById("basket-items");
const basketTotal = document.getElementById("basket-total");
const checkoutButton = document.getElementById("checkout-button");
const selectedPlan = document.getElementById("selected-plan");

const menuToggle = document.getElementById("menu-toggle");
const mainNavigation = document.getElementById("main-navigation");
const navigationLinks = document.querySelectorAll(".main-nav a");

const basketCountElements = document.querySelectorAll(".basket-count");


/* =========================================
   3. FORMAT PRICE
========================================= */

function formatPrice(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
}


/* =========================================
   4. SAVE BASKET
========================================= */

function saveBasket() {
    localStorage.setItem("temireBasket", JSON.stringify(basket));
    updateBasketCount();
}


/* =========================================
   5. UPDATE BASKET COUNT
========================================= */

function updateBasketCount() {
    const totalItems = basket.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);

    basketCountElements.forEach(function (element) {
        element.textContent = totalItems;
        element.hidden = totalItems === 0;
    });
}


/* =========================================
   6. ADD PRODUCT TO BASKET
========================================= */

function addToBasket(button) {
    const productName = button.dataset.name;
    const productPrice = Number(button.dataset.price);

    if (
        !productName ||
        !Number.isFinite(productPrice) ||
        productPrice <= 0
    ) {
        alert("This product could not be added. Please try again.");
        return;
    }

    const existingProduct = basket.find(function (item) {
        return item.name === productName;
    });

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        basket.push({
            name: productName,
            price: productPrice,
            quantity: 1
        });
    }

    saveBasket();
    displayBasket();

    const originalText = button.textContent;

    button.textContent = "Added ✓";
    button.disabled = true;

    setTimeout(function () {
        button.textContent = originalText;
        button.disabled = false;
    }, 1000);
}


/* =========================================
   7. PROTECT DISPLAYED TEXT
========================================= */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


/* =========================================
   8. DISPLAY BASKET
========================================= */

function displayBasket() {
    if (!basketItems) {
        return;
    }

    basketItems.innerHTML = "";

    if (basket.length === 0) {
        basketItems.innerHTML = `
            <p class="empty-basket">
                Your basket is currently empty.
            </p>
        `;

        updateBasketTotal();
        return;
    }

    basket.forEach(function (item, index) {
        const basketItem = document.createElement("div");

        basketItem.className = "basket-item";

        basketItem.innerHTML = `
            <div class="basket-item-details">
                <h3>${escapeHTML(item.name)}</h3>
                <p>${formatPrice(item.price)} each</p>
            </div>

            <div class="quantity-controls">
                <button
                    type="button"
                    class="quantity-btn"
                    data-action="decrease"
                    data-index="${index}"
                    aria-label="Decrease quantity">
                    −
                </button>

                <span>${item.quantity}</span>

                <button
                    type="button"
                    class="quantity-btn"
                    data-action="increase"
                    data-index="${index}"
                    aria-label="Increase quantity">
                    +
                </button>
            </div>

            <div class="basket-item-total">
                <strong>
                    ${formatPrice(item.price * item.quantity)}
                </strong>

                <button
                    type="button"
                    class="remove-item"
                    data-action="remove"
                    data-index="${index}">
                    Remove
                </button>
            </div>
        `;

        basketItems.appendChild(basketItem);
    });

    updateBasketTotal();
}


/* =========================================
   9. CALCULATE BASKET TOTAL
========================================= */

function calculateTotal() {
    return basket.reduce(function (total, item) {
        return total + (item.price * item.quantity);
    }, 0);
}


/* =========================================
   10. UPDATE BASKET TOTAL
========================================= */

function updateBasketTotal() {
    if (basketTotal) {
        basketTotal.textContent = formatPrice(calculateTotal());
    }

    if (checkoutButton) {
        checkoutButton.disabled = basket.length === 0;
    }
}


/* =========================================
   11. CHANGE PRODUCT QUANTITY
========================================= */

function changeQuantity(index, change) {
    if (!basket[index]) {
        return;
    }

    basket[index].quantity += change;

    if (basket[index].quantity <= 0) {
        basket.splice(index, 1);
    }

    saveBasket();
    displayBasket();
}


/* =========================================
   12. REMOVE PRODUCT
========================================= */

function removeProduct(index) {
    if (!basket[index]) {
        return;
    }

    basket.splice(index, 1);

    saveBasket();
    displayBasket();
}


/* =========================================
   13. MENU PRODUCT BUTTONS
========================================= */

addButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        addToBasket(button);
    });
});


/* =========================================
   14. BASKET BUTTON EVENTS
========================================= */

if (basketItems) {
    basketItems.addEventListener("click", function (event) {
        const button = event.target.closest("[data-action]");

        if (!button) {
            return;
        }

        const action = button.dataset.action;
        const index = Number(button.dataset.index);

        if (!Number.isInteger(index) || !basket[index]) {
            return;
        }

        if (action === "increase") {
            changeQuantity(index, 1);
        } else if (action === "decrease") {
            changeQuantity(index, -1);
        } else if (action === "remove") {
            removeProduct(index);
        }
    });
}



/* =========================================
   15. CHECKOUT AND SAVED DELIVERY ADDRESSES
========================================= */

const checkoutSection = document.getElementById("checkout-section");

const savedDeliveryAddress =
    document.getElementById("savedDeliveryAddress");

const selectedDeliveryAddress =
    document.getElementById("selectedDeliveryAddress");

const deliveryAddressPreview =
    document.getElementById("deliveryAddressPreview");

const deliveryAddressMessage =
    document.getElementById("deliveryAddressMessage");

const backToBasketButton =
    document.getElementById("back-to-basket");

const checkoutSubtotal =
    document.getElementById("checkout-subtotal");

const checkoutOrderItems =
    document.getElementById("checkout-order-items");


/* LOAD CUSTOMER DELIVERY ADDRESSES */

async function loadCheckoutAddresses() {

    if (!savedDeliveryAddress) return;

    const supabase = window.supabaseClient;

    savedDeliveryAddress.innerHTML =
        '<option value="">Loading addresses...</option>';

    try {

        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {

            window.location.href = "account.html";
            return;

        }

        const customerId = sessionData.session.user.id;

        const { data: addresses, error } = await supabase
            .from("customer_addresses")
            .select("*")
            .eq("customer_id", customerId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        savedDeliveryAddress.innerHTML =
            '<option value="">Select a delivery address</option>';

        if (!addresses || addresses.length === 0) {

            savedDeliveryAddress.innerHTML =
                '<option value="">No saved addresses found</option>';

            deliveryAddressMessage.textContent =
                "Please add a delivery address to your account before continuing.";

            selectedDeliveryAddress.hidden = true;

            return;

        }

        addresses.forEach(function (address) {

            const option = document.createElement("option");

            option.value = address.id;

            option.textContent =
                address.address_label +
                (address.is_default ? " (Default)" : "");

            savedDeliveryAddress.appendChild(option);

        });

        const defaultAddress = addresses.find(function (address) {
            return address.is_default;
        });

        if (defaultAddress) {

            savedDeliveryAddress.value = defaultAddress.id;

        } else {

            savedDeliveryAddress.value = addresses[0].id;

        }

        displaySelectedDeliveryAddress(addresses);

    } catch (error) {

        console.error("Checkout address loading error:", error);

        savedDeliveryAddress.innerHTML =
            '<option value="">Unable to load addresses</option>';

        deliveryAddressMessage.textContent =
            "Unable to retrieve your saved addresses. Please refresh and try again.";

    }

}


/* DISPLAY SELECTED DELIVERY ADDRESS */

async function displaySelectedDeliveryAddress(addresses) {

    const selectedId = savedDeliveryAddress.value;

    const address = addresses.find(function (item) {
        return item.id === selectedId;
    });

    if (!address) {

        selectedDeliveryAddress.hidden = true;
        return;

    }

    deliveryAddressPreview.innerHTML = "";

    const details = [
        address.address_label,
        address.recipient_name,
        address.phone_number,
        address.street_address,
        address.city + ", " + address.state,
        address.additional_information
    ];

    details.forEach(function (detail) {

        if (detail) {

            const paragraph = document.createElement("p");

            paragraph.textContent = detail;

            deliveryAddressPreview.appendChild(paragraph);

        }

    });

    selectedDeliveryAddress.hidden = false;

    deliveryAddressMessage.textContent = "";

}


/* KEEP ADDRESS SELECTION UPDATED */

if (savedDeliveryAddress) {

    savedDeliveryAddress.addEventListener("change", async function () {

        try {

            const supabase = window.supabaseClient;

            const { data: sessionData, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError || !sessionData.session) {
                window.location.href = "account.html";
                return;
            }

            const { data: addresses, error } = await supabase
                .from("customer_addresses")
                .select("*")
                .eq("customer_id", sessionData.session.user.id);

            if (error) throw error;

            displaySelectedDeliveryAddress(addresses || []);

        } catch (error) {

            console.error("Address selection error:", error);

            deliveryAddressMessage.textContent =
                "Unable to display this address. Please try again.";

        }

    });

}


/* DISPLAY CHECKOUT ORDER SUMMARY */

function displayCheckoutSummary() {

    if (!checkoutOrderItems || !checkoutSubtotal) return;

    checkoutOrderItems.innerHTML = "";

    basket.forEach(function (item) {

        const row = document.createElement("div");

        row.className = "checkout-order-item";

        const name = document.createElement("span");

        name.textContent =
            item.name + " × " + item.quantity;

        const price = document.createElement("strong");

        price.textContent =
            formatPrice(item.price * item.quantity);

        row.appendChild(name);
        row.appendChild(price);

        checkoutOrderItems.appendChild(row);

    });

    checkoutSubtotal.textContent = formatPrice(calculateTotal());

}


/* OPEN CHECKOUT */

if (checkoutButton && checkoutSection) {

    checkoutButton.addEventListener("click", async function () {

        if (basket.length === 0) return;

        checkoutSection.hidden = false;

        checkoutSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        displayCheckoutSummary();

        await loadCheckoutAddresses();

    });

}


/* RETURN TO BASKET */

if (backToBasketButton && checkoutSection) {

    backToBasketButton.addEventListener("click", function () {

        checkoutSection.hidden = true;

        document.querySelector(".basket-section").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}



/* =========================================
   16. SUBSCRIPTION PLAN SELECTION
========================================= */

if (selectedPlan) {
    const urlParameters = new URLSearchParams(window.location.search);
    const requestedPlan = urlParameters.get("plan");

    const validPlans = [
        "Diabetes-Friendly Meal Plan",
        "Weight-Loss Meal Plan",
        "Insulin Resistance Meal Plan",
        "Balanced Nutrition Meal Plan"
    ];

    if (validPlans.includes(requestedPlan)) {
        selectedPlan.value = requestedPlan;
    }
}


/* =========================================
   17. MOBILE NAVIGATION
========================================= */

if (menuToggle && mainNavigation) {
    menuToggle.addEventListener("click", function () {
        const isOpen = mainNavigation.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });
}


/* =========================================
   18. ACTIVE PAGE NAVIGATION
========================================= */

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

navigationLinks.forEach(function (link) {
    const linkPage = link.getAttribute("href");

    if (linkPage === currentPage) {
        link.classList.add("active-link");
        link.setAttribute("aria-current", "page");
    }
});


/* =========================================
   19. CLOSE MOBILE MENU AFTER SELECTION
========================================= */

navigationLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        if (mainNavigation && menuToggle) {
            mainNavigation.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );
        }
    });
});


/* =========================================
   20. INITIALISE WEBSITE
========================================= */

displayBasket();
updateBasketCount();


/* =========================================
   21. CUSTOMER ACCOUNT FORM SWITCHING
========================================= */

function showAccountForm(formType) {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");

    if (!loginForm || !registerForm || !loginTab || !registerTab) {
        return;
    }

    if (formType === "register") {
        loginForm.hidden = true;
        registerForm.hidden = false;

        loginTab.classList.remove("active");
        registerTab.classList.add("active");
    } else {
        registerForm.hidden = true;
        loginForm.hidden = false;

        registerTab.classList.remove("active");
        loginTab.classList.add("active");
    }
}


/* =========================================
   22. SHOW AND HIDE PASSWORD
========================================= */

function togglePassword(inputId, button) {
    const passwordInput = document.getElementById(inputId);

    if (!passwordInput || !button) {
        return;
    }

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        button.textContent = "Show";
    }
}


/* =========================================
   23. CUSTOMER REGISTRATION
========================================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const phone = document.getElementById("phoneNumber").value.trim();

        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const acceptTerms = document.getElementById("acceptTerms").checked;

        const supabase = window.supabaseClient;

        if (!supabase) {
            alert("Connection unavailable. Please try again.");
            return;
        }

        if (!fullName || !email || !phone) {
            alert("Please complete all required fields.");
            return;
        }

        if (password.length < 8) {
            alert("Your password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Your passwords do not match.");
            return;
        }

        if (!acceptTerms) {
            alert("Please accept the Terms and Conditions.");
            return;
        }

        const submitButton =
            registerForm.querySelector(".account-submit");

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Creating Account...";
        }

        try {
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: fullName,
                        phone_number: phone
                    }
                }
            });

            if (error) {
                throw error;
            }

            if (data.user && !data.session) {
                alert(
                    "Registration successful! Please check your email " +
                    "to verify your account before signing in."
                );
            } else {
                alert(
                    "Your TEMÍRE HOUSE account has been created successfully!"
                );
            }

            registerForm.reset();

        } catch (error) {
            console.error("Registration error:", error);

            alert(error.message || "Registration failed. Please try again.");

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }
        }
    });
}


/* =========================================
   24. CUSTOMER LOGIN
========================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const supabase = window.supabaseClient;

        if (!supabase) {
            alert("Connection unavailable. Please try again.");
            return;
        }

        if (!email || !password) {
            alert("Please enter your email and password.");
            return;
        }

        const submitButton =
            loginForm.querySelector(".account-submit");

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Signing In...";
        }

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                throw error;
            }

            alert("Welcome back to TEMÍRE HOUSE!");

            window.location.href = "dashboard.html";

        } catch (error) {
            console.error("Login error:", error);

            alert(error.message || "Unable to sign in. Please try again.");

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Sign In";
            }
        }
    });
}


/* =========================================
   25. FORGOT PASSWORD
========================================= */

const forgotPassword = document.getElementById("forgotPassword");

if (forgotPassword) {
    forgotPassword.addEventListener("click", function (event) {
        event.preventDefault();

        alert(
            "Password recovery will be available once this feature is implemented."
        );
    });
}


/* =========================================
   26. DASHBOARD NAVIGATION
========================================= */

const dashboardLinks = document.querySelectorAll(".dashboard-link");

dashboardLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        dashboardLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


/* =========================================
   27. DASHBOARD SESSION PROTECTION
========================================= */

const dashboardContainer =
    document.querySelector(".dashboard-container");

if (dashboardContainer) {
    async function checkCustomerSession() {
        const supabase = window.supabaseClient;

        if (!supabase) {
            window.location.replace("account.html");
            return;
        }

        try {
            const { data, error } = await supabase.auth.getSession();

            if (error || !data.session) {
                window.location.replace("account.html");
            }

        } catch (error) {
            console.error("Session verification error:", error);
            window.location.replace("account.html");
        }
    }

    checkCustomerSession();
}


/* =========================================
   28. CUSTOMER LOGOUT
========================================= */

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
        const confirmLogout = confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmLogout) {
            return;
        }

        const supabase = window.supabaseClient;

        if (!supabase) {
            alert("Unable to connect. Please try again.");
            return;
        }

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            window.location.href = "account.html";

        } catch (error) {
            console.error("Logout error:", error);
            alert("Unable to log out. Please try again.");
        }
    });
}


/* =========================================
   29. LOAD CUSTOMER PROFILE
========================================= */

const customerProfileSection = document.querySelector(
    "#profile .customer-profile-details"
);

if (customerProfileSection) {
    async function loadCustomerProfile() {
        const supabase = window.supabaseClient;

        const nameElement =
            document.getElementById("customerFullName");

        const emailElement =
            document.getElementById("customerEmail");

        const phoneElement =
            document.getElementById("customerPhone");

        try {
            if (!supabase) {
                throw new Error("Supabase connection is unavailable.");
            }

            const { data: sessionData, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError || !sessionData.session) {
                window.location.replace("account.html");
                return;
            }

            const customerId = sessionData.session.user.id;

            const { data: profile, error } = await supabase
                .from("customer_profiles")
                .select("full_name, email, phone_number")
                .eq("id", customerId)
                .single();

            if (error) {
                throw error;
            }

            nameElement.textContent =
                profile.full_name || "Not provided";

            emailElement.textContent =
                profile.email || "Not provided";

            phoneElement.textContent =
                profile.phone_number || "Not provided";

        } catch (error) {
            console.error("Customer profile error:", error);

            nameElement.textContent = "Unable to load";
            emailElement.textContent = "Unable to load";
            phoneElement.textContent = "Unable to load";
        }
    }

    loadCustomerProfile();
}


/* =========================================
   30. CUSTOMER PROFILE EDITING
========================================= */

const editProfileButton =
    document.getElementById("editProfileButton");

const profileEditFormContainer =
    document.getElementById("profileEditFormContainer");

const profileEditForm =
    document.getElementById("profileEditForm");

const cancelProfileEdit =
    document.getElementById("cancelProfileEdit");

if (editProfileButton && profileEditForm && profileEditFormContainer) {

    editProfileButton.addEventListener("click", function (event) {
        event.preventDefault();

        const fullName =
            document.getElementById("customerFullName").textContent;

        const phoneNumber =
            document.getElementById("customerPhone").textContent;

        document.getElementById("editFullName").value =
            fullName === "Not provided" ? "" : fullName;

        document.getElementById("editPhoneNumber").value =
            phoneNumber === "Not provided" ? "" : phoneNumber;

        profileEditFormContainer.hidden = false;

        profileEditFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    if (cancelProfileEdit) {
        cancelProfileEdit.addEventListener("click", function () {
            profileEditFormContainer.hidden = true;

            profileEditForm.reset();

            document.getElementById("profileEditMessage").textContent = "";
        });
    }


    profileEditForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const supabase = window.supabaseClient;

        const fullName =
            document.getElementById("editFullName").value.trim();

        const phoneNumber =
            document.getElementById("editPhoneNumber").value.trim();

        const message =
            document.getElementById("profileEditMessage");

        if (!fullName) {
            message.textContent = "Please enter your full name.";
            return;
        }

        message.textContent = "Saving changes...";

        try {
            const { data: sessionData, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError || !sessionData.session) {
                window.location.replace("account.html");
                return;
            }

            const customerId = sessionData.session.user.id;

            const { data, error } = await supabase
                .from("customer_profiles")
                .update({
                    full_name: fullName,
                    phone_number: phoneNumber,
                    updated_at: new Date().toISOString()
                })
                .eq("id", customerId)
                .select("full_name, phone_number")
                .single();

            if (error) {
                throw error;
            }

            document.getElementById("customerFullName").textContent =
                data.full_name || "Not provided";

            document.getElementById("customerPhone").textContent =
                data.phone_number || "Not provided";

            message.textContent =
                "Your profile has been updated successfully.";

        } catch (error) {
            console.error("Profile update error:", error);

            message.textContent =
                "Unable to update your profile. Please try again.";
        }
    });
}



/* =========================================
   CUSTOMER DELIVERY ADDRESS MANAGEMENT
========================================= */

const addAddressButton = document.getElementById("addAddressButton");
const addressFormContainer = document.getElementById("addressFormContainer");
const addressForm = document.getElementById("addressForm");
const cancelAddressButton = document.getElementById("cancelAddressButton");
const savedAddresses = document.getElementById("savedAddresses");

let editingAddressId = null;

if (addAddressButton && addressForm && savedAddresses) {

    const supabase = window.supabaseClient;

    const addressMessage = document.getElementById("addressFormMessage");

    // GET SIGNED-IN CUSTOMER

    async function getCustomerId() {

        const { data, error } = await supabase.auth.getSession();

        if (error || !data.session) {
            window.location.replace("account.html");
            return null;
        }

        return data.session.user.id;
    }


    // OPEN FORM FOR A NEW ADDRESS

    addAddressButton.addEventListener("click", function () {

        editingAddressId = null;

        addressForm.reset();

        document.getElementById("addressFormTitle").textContent =
            "Add New Address";

        document.getElementById("addressFormMessage").textContent = "";

        addressFormContainer.hidden = false;

        addressFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });


    // CLOSE FORM

    cancelAddressButton.addEventListener("click", function () {

        addressFormContainer.hidden = true;

        addressForm.reset();

        editingAddressId = null;

    });


    // LOAD AND DISPLAY SAVED ADDRESSES

    async function loadCustomerAddresses() {

        savedAddresses.innerHTML =
            '<p class="dashboard-placeholder">Loading addresses...</p>';

        try {

            const customerId = await getCustomerId();

            if (!customerId) return;

            const { data: addresses, error } = await supabase
                .from("customer_addresses")
                .select("*")
                .eq("customer_id", customerId)
                .order("created_at", { ascending: false });

            if (error) throw error;

            savedAddresses.innerHTML = "";

            if (!addresses || addresses.length === 0) {

                savedAddresses.innerHTML =
                    '<p class="dashboard-placeholder">No delivery address has been added yet.</p>';

                return;

            }

            addresses.forEach(function (address) {

                const card = document.createElement("div");
                card.className = "saved-address-card";

                const heading = document.createElement("h3");
                heading.textContent = address.address_label;

                card.appendChild(heading);

                if (address.is_default) {

                    const defaultLabel = document.createElement("span");

                    defaultLabel.className = "default-address-label";
                    defaultLabel.textContent = "Default Address";

                    card.appendChild(defaultLabel);

                }

                const details = [
                    address.recipient_name,
                    address.phone_number,
                    address.street_address,
                    address.city + ", " + address.state,
                    address.additional_information
                ];

                details.forEach(function (detail) {

                    if (detail) {

                        const paragraph = document.createElement("p");
                        paragraph.textContent = detail;

                        card.appendChild(paragraph);

                    }

                });


                // ADDRESS ACTION BUTTONS

                const actions = document.createElement("div");
                actions.className = "saved-address-actions";


                // EDIT BUTTON

                const editButton = document.createElement("button");

                editButton.type = "button";
                editButton.textContent = "Edit";

                editButton.addEventListener("click", function () {

                    editingAddressId = address.id;

                    document.getElementById("addressLabel").value =
                        address.address_label;

                    document.getElementById("recipientName").value =
                        address.recipient_name;

                    document.getElementById("addressPhone").value =
                        address.phone_number;

                    document.getElementById("streetAddress").value =
                        address.street_address;

                    document.getElementById("addressCity").value =
                        address.city;

                    document.getElementById("addressState").value =
                        address.state;

                    document.getElementById("additionalInformation").value =
                        address.additional_information || "";

                    document.getElementById("defaultAddress").checked =
                        address.is_default;

                    document.getElementById("addressFormTitle").textContent =
                        "Edit Delivery Address";

                    addressMessage.textContent = "";

                    addressFormContainer.hidden = false;

                    addressFormContainer.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                });

                actions.appendChild(editButton);


                // SET AS DEFAULT BUTTON

                if (!address.is_default) {

                    const defaultButton = document.createElement("button");

                    defaultButton.type = "button";
                    defaultButton.textContent = "Set as Default";

                    defaultButton.addEventListener("click", async function () {

                        const confirmed = confirm(
                            "Set this as your default delivery address?"
                        );

                        if (!confirmed) return;

                        try {

                            const customerId = await getCustomerId();

                            if (!customerId) return;

                            const { error: defaultError } = await supabase
                                .from("customer_addresses")
                                .update({ is_default: true })
                                .eq("id", address.id)
                                .eq("customer_id", customerId);

                            if (defaultError) throw defaultError;

                            const { error: otherError } = await supabase
                                .from("customer_addresses")
                                .update({ is_default: false })
                                .eq("customer_id", customerId)
                                .neq("id", address.id);

                            if (otherError) throw otherError;

                            await loadCustomerAddresses();

                        } catch (error) {

                            console.error("Default address error:", error);

                            alert("Unable to change your default address. Please try again.");

                        }

                    });

                    actions.appendChild(defaultButton);

                }


                // DELETE BUTTON

                const deleteButton = document.createElement("button");

                deleteButton.type = "button";
                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", async function () {

                    const confirmed = confirm(
                        "Are you sure you want to delete this delivery address?"
                    );

                    if (!confirmed) return;

                    try {

                        const customerId = await getCustomerId();

                        if (!customerId) return;

                        const { error } = await supabase
                            .from("customer_addresses")
                            .delete()
                            .eq("id", address.id)
                            .eq("customer_id", customerId);

                        if (error) throw error;

                        await loadCustomerAddresses();

                    } catch (error) {

                        console.error("Address deletion error:", error);

                        alert("Unable to delete this address. Please try again.");

                    }

                });

                actions.appendChild(deleteButton);

                card.appendChild(actions);

                savedAddresses.appendChild(card);

            });

        } catch (error) {

            console.error("Address loading error:", error);

            savedAddresses.innerHTML =
                '<p class="dashboard-placeholder">Unable to load your addresses. Please refresh the page.</p>';

        }

    }


    // SAVE NEW ADDRESS OR UPDATE EXISTING ADDRESS

    addressForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = document.getElementById("addressFormMessage");

        const addressData = {

            address_label: document.getElementById("addressLabel").value,

            recipient_name: document.getElementById("recipientName").value.trim(),

            phone_number: document.getElementById("addressPhone").value.trim(),

            street_address: document.getElementById("streetAddress").value.trim(),

            city: document.getElementById("addressCity").value.trim(),

            state: document.getElementById("addressState").value.trim(),

            additional_information:
                document.getElementById("additionalInformation").value.trim(),

            is_default: document.getElementById("defaultAddress").checked

        };

        message.textContent = "Saving address...";

        try {

            const customerId = await getCustomerId();

            if (!customerId) return;

            let savedAddressId = editingAddressId;

            if (editingAddressId) {

                // UPDATE EXISTING ADDRESS

                const { error } = await supabase
                    .from("customer_addresses")
                    .update(addressData)
                    .eq("id", editingAddressId)
                    .eq("customer_id", customerId);

                if (error) throw error;

                message.textContent =
                    "Your delivery address has been updated successfully.";

            } else {

                // INSERT NEW ADDRESS

                addressData.customer_id = customerId;

                const { data, error } = await supabase
                    .from("customer_addresses")
                    .insert([addressData])
                    .select("id")
                    .single();

                if (error) throw error;

                savedAddressId = data.id;

                message.textContent =
                    "Your delivery address has been saved successfully.";

            }


            // KEEP ONLY ONE DEFAULT ADDRESS

            if (addressData.is_default) {

                const { error } = await supabase
                    .from("customer_addresses")
                    .update({ is_default: false })
                    .eq("customer_id", customerId)
                    .neq("id", savedAddressId);

                if (error) throw error;

            }

            addressForm.reset();

            editingAddressId = null;

            await loadCustomerAddresses();

            setTimeout(function () {

                addressFormContainer.hidden = true;

            }, 1500);

        } catch (error) {

            console.error("Address saving error:", error);

            message.textContent =
                "Unable to save your address. Please try again.";

        }

    });


    // LOAD ADDRESSES WHEN DASHBOARD OPENS

    loadCustomerAddresses();

}

/* =========================================
   TEMÍRE HOUSE
   CUSTOMER ORDER PLACEMENT
========================================= */

const placeOrderButton = document.getElementById("place-order-button");

if (placeOrderButton) {

    placeOrderButton.addEventListener("click", async function () {

        const checkoutMessage = document.getElementById("checkout-message");
        const selectedAddressId = document.getElementById("savedDeliveryAddress").value;
        const deliveryInstructions = document.getElementById("deliveryInstructions").value.trim();

        try {

            if (!window.supabaseClient) {
                throw new Error("Database connection is unavailable.");
            }

            if (!basket.length) {
                throw new Error("Your basket is empty.");
            }

            if (!selectedAddressId) {
                throw new Error("Please select a delivery address.");
            }

            placeOrderButton.disabled = true;
            placeOrderButton.textContent = "Processing Order...";

            checkoutMessage.textContent = "Saving your order...";
            checkoutMessage.style.color = "inherit";

            // 1. Verify customer session

            const { data: userData, error: userError } =
                await window.supabaseClient.auth.getUser();

            if (userError || !userData.user) {
                throw new Error("Please log in before placing your order.");
            }

            const customerId = userData.user.id;

            // 2. Retrieve selected delivery address

            const { data: address, error: addressError } =
                await window.supabaseClient
                    .from("customer_addresses")
                    .select("*")
                    .eq("id", selectedAddressId)
                    .eq("customer_id", customerId)
                    .single();

            if (addressError || !address) {
                throw new Error("Unable to verify your delivery address.");
            }

            // 3. Calculate order subtotal

            const subtotal = basket.reduce(function (total, item) {
                return total + (Number(item.price) * Number(item.quantity));
            }, 0);

            // 4. Generate order reference

            const orderReference =
                "TH-" +
                Date.now().toString(36).toUpperCase() +
                "-" +
                Math.random().toString(36).substring(2, 7).toUpperCase();

            // 5. Save main order

            const { data: order, error: orderError } =
                await window.supabaseClient
                    .from("customer_orders")
                    .insert({
                        customer_id: customerId,
                        order_reference: orderReference,
                        subtotal: subtotal,
                        delivery_address: {
                            address_label: address.address_label,
                            recipient_name: address.recipient_name,
                            phone_number: address.phone_number,
                            street_address: address.street_address,
                            city: address.city,
                            state: address.state,
                            additional_information: address.additional_information
                        },
                        delivery_instructions: deliveryInstructions
                    })
                    .select()
                    .single();

            if (orderError) {
                throw orderError;
            }

            // 6. Save individual order items

            const orderItems = basket.map(function (item) {

                return {
                    order_id: order.id,
                    product_name: item.name,
                    unit_price: Number(item.price),
                    quantity: Number(item.quantity),
                    line_total: Number(item.price) * Number(item.quantity)
                };

            });

            const { error: itemsError } =
                await window.supabaseClient
                    .from("customer_order_items")
                    .insert(orderItems);

            if (itemsError) {
                throw new Error(
                    "The order was created, but its items could not be saved. Please contact us before trying again. Order reference: " +
                    orderReference
                );
            }


// 7. Save order details for the confirmation page

localStorage.setItem("temireLastOrderId", order.id);

localStorage.setItem(
    "temireLastOrderReference",
    order.order_reference
);


// 8. Clear basket after successful saving

basket = [];

localStorage.removeItem("temireBasket");

displayBasket();
updateBasketTotal();
updateBasketCount();


// 9. Redirect to confirmation page

window.location.href = "order-confirmation.html";

        } catch (error) {

            console.error("Order placement error:", error);

            checkoutMessage.textContent =
                error.message || "Unable to place your order. Please try again.";

            checkoutMessage.style.color = "#A65F46";

            placeOrderButton.disabled = false;
            placeOrderButton.textContent = "Continue to Order Confirmation";

        }


        }
);

}



/* =========================================
   TEMÍRE HOUSE
   ORDER CONFIRMATION PAGE
========================================= */

const confirmationReference = document.getElementById(
    "confirmation-order-reference"
);

if (confirmationReference) {

    async function loadOrderConfirmation() {

        const confirmationMessage = document.getElementById(
            "confirmation-message"
        );

        try {

            const orderId = localStorage.getItem("temireLastOrderId");

            if (!orderId) {
                throw new Error("No recent order was found.");
            }

            const { data: userData, error: userError } =
                await window.supabaseClient.auth.getUser();

            if (userError || !userData.user) {
                throw new Error("Please log in to view your order.");
            }

            const customerId = userData.user.id;

            // Retrieve the customer's order

            const { data: order, error: orderError } =
                await window.supabaseClient
                    .from("customer_orders")
                    .select("*")
                    .eq("id", orderId)
                    .eq("customer_id", customerId)
                    .single();

            if (orderError || !order) {
                throw new Error("Unable to retrieve your order.");
            }

            // Retrieve the order items

            const { data: items, error: itemsError } =
                await window.supabaseClient
                    .from("customer_order_items")
                    .select("*")
                    .eq("order_id", order.id);

            if (itemsError) {
                throw new Error("Unable to retrieve your order items.");
            }

            // Format Nigerian Naira

            function formatConfirmationPrice(amount) {
                return new Intl.NumberFormat("en-NG", {
                    style: "currency",
                    currency: "NGN",
                    minimumFractionDigits: 2
                }).format(Number(amount));
            }

            // Display order reference and status

            confirmationReference.textContent = order.order_reference;

            document.getElementById(
                "confirmation-order-status"
            ).textContent = order.order_status;

            // Display order items

            const itemsContainer = document.getElementById(
                "confirmation-order-items"
            );

            itemsContainer.innerHTML = "";

            items.forEach(function (item) {

                const itemRow = document.createElement("div");

                itemRow.className = "confirmation-item";

                const itemName = document.createElement("span");

                itemName.textContent =
                    item.product_name + " × " + item.quantity;

                const itemPrice = document.createElement("strong");

                itemPrice.textContent =
                    formatConfirmationPrice(item.line_total);

                itemRow.appendChild(itemName);
                itemRow.appendChild(itemPrice);

                itemsContainer.appendChild(itemRow);

            });

            // Display subtotal

            document.getElementById(
                "confirmation-order-total"
            ).textContent = formatConfirmationPrice(order.subtotal);

            // Display delivery address

            const address = order.delivery_address;

            const addressContainer = document.getElementById(
                "confirmation-delivery-address"
            );

            addressContainer.innerHTML = "";

            const addressDetails = [
                address.address_label,
                address.recipient_name,
                address.phone_number,
                address.street_address,
                address.city,
                address.state,
                address.additional_information
            ];

            addressDetails.forEach(function (detail) {

                if (detail) {

                    const paragraph = document.createElement("p");

                    paragraph.textContent = detail;

                    addressContainer.appendChild(paragraph);

                }

            });

            // Display delivery instructions

            document.getElementById(
                "confirmation-delivery-instructions"
            ).textContent =
                order.delivery_instructions || "No additional instructions.";

            confirmationMessage.textContent =
                "Your order details have been loaded successfully.";

        } catch (error) {

            console.error("Order confirmation error:", error);

            confirmationMessage.textContent =
                error.message || "Unable to load your order details.";

        }

    }

    loadOrderConfirmation();

}



/* =========================================
   TEMÍRE HOUSE
   PAYSTACK PAYMENT INITIALIZATION
========================================= */

const payNowButton = document.getElementById("pay-now-button");

if (payNowButton) {

    payNowButton.addEventListener("click", async function () {

        const confirmationMessage = document.getElementById(
            "confirmation-message"
        );

        try {

            const orderId = localStorage.getItem("temireLastOrderId");

            if (!orderId) {
                throw new Error("Order information could not be found.");
            }

            if (!window.supabaseClient) {
                throw new Error("Database connection is unavailable.");
            }

            payNowButton.disabled = true;
            payNowButton.textContent = "Preparing Payment...";

            confirmationMessage.textContent =
                "Connecting securely to Paystack...";

            // Initialize payment through Supabase Edge Function

            const { data, error } =
                await window.supabaseClient.functions.invoke(
                    "initialize-payment",
                    {
                        body: {
                            orderId: orderId
                        }
                    }
                );

            if (error) {
                throw error;
            }

            if (!data || !data.success || !data.authorization_url) {
                throw new Error(
                    data?.error || "Unable to start payment."
                );
            }

            // Redirect customer to Paystack checkout

            window.location.href = data.authorization_url;

        } catch (error) {

            console.error("Payment initialization error:", error);

            confirmationMessage.textContent =
                error.message || "Unable to initialize payment.";

            payNowButton.disabled = false;
            payNowButton.textContent = "Pay Now";

        }

    });

}
