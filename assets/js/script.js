const searchModal = document.getElementById("searchModal");
const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");
const voucherModal = document.getElementById("voucherModal");

const openSearchBtn = document.getElementById("searchButton");
const btn = document.getElementById("openLoginButton");
const registerBtn = document.getElementById("openRegisterButton");
const openVoucherBtn = document.getElementById("open-voucher-modal-btn");

const closeButtons = document.getElementsByClassName("close-button");
const showRegisterLink = document.getElementById("showRegisterLink");
const showLoginLink = document.getElementById("showLoginLink");
const voucherCloseBtn = voucherModal
    ? voucherModal.querySelector(".close-btn")
    : null;
const voucherCancelBtn = voucherModal
    ? voucherModal.querySelector(".cancel-btn")
    : null;
const voucherListContainer = document.getElementById("voucher-list");

const loginForm = document.getElementById("login-form");
const loginUsernameInput = document.getElementById("login-username");
const loginPasswordInput = document.getElementById("login-password");

const guestControls = document.getElementById("guest-controls");
const userControls = document.getElementById("user-controls");
const logoutButton = document.getElementById("logout-btn");

const discountDisplay = document.getElementById("discount-display");
const finalTotalDisplay = document.getElementById("final-total");
const cartTotalDisplay = document.getElementById("current-cart-total-display");

const couponInputModal = document.getElementById("couponInputModal");
const applyCouponCodeModalBtn = document.getElementById(
    "applyCouponCodeModalBtn"
);
const couponMessageModal = document.getElementById("couponMessageModal");

// THAM CHIẾU MỚI CHO TRANG SUCCESS
const successBaseTotal = document.getElementById("success-base-total");
const successDiscountDisplay = document.getElementById(
    "success-discount-display"
);
const successFinalTotal = document.getElementById("success-final-total");

const currentCartTotal = 76000;
let appliedDiscount = 0;
let appliedCode = "";

function getDiscountValueForCode(code) {
    switch (code) {
        case "WELCOME":
            return 10000;
        case "PASTEL5":
            return 5000;
        case "GIAM20K":
            return 20000;
        case "FREE_SHIP":
            return 30000;
        default:
            return 0;
    }
}

function formatCurrency(amount) {
    if (typeof amount !== "number" || isNaN(amount)) {
        amount = 0;
    }
    return Math.round(amount).toLocaleString("vi-VN") + "đ";
}

function showLoggedInUser() {
    if (guestControls) guestControls.classList.add("hidden");
    if (userControls) userControls.classList.remove("hidden");
}

function showGuestUser() {
    if (guestControls) guestControls.classList.remove("hidden");
    if (userControls) userControls.classList.add("hidden");
}

function openLoginModal() {
    closeAllModals();
    if (loginModal) loginModal.style.display = "flex";
    document.body.classList.add("modal-active");
}

function openRegisterModal() {
    closeAllModals();
    if (registerModal) registerModal.style.display = "flex";
    document.body.classList.add("modal-active");
}

function openSearchModal() {
    closeAllModals();
    if (searchModal) searchModal.style.display = "flex";
    document.body.classList.add("modal-active");
}

function openVoucherModal() {
    closeAllModals();
    if (voucherModal) voucherModal.style.display = "block";
    document.body.classList.add("modal-active");

    updateVoucherUI();

    if (couponInputModal) couponInputModal.value = appliedCode;
    if (couponMessageModal) couponMessageModal.textContent = "";
}

function closeAllModals() {
    if (loginModal) loginModal.style.display = "none";
    if (registerModal) registerModal.style.display = "none";
    if (searchModal) searchModal.style.display = "none";
    if (voucherModal) voucherModal.style.display = "none";
    document.body.classList.remove("modal-active");
}

function handleNavScroll() {
    const mainNav = document.getElementById("mainNavbar");
    if (mainNav) {
        if (window.scrollY > 50) {
            mainNav.classList.add("scrolled");
            mainNav.classList.remove("navbar-dark");
            mainNav.classList.add("navbar-light");
        } else {
            mainNav.classList.remove("scrolled");
            mainNav.classList.add("navbar-dark");
            mainNav.classList.remove("navbar-light");
        }
    }
}

function showLoginSuccess() {
    if (typeof Swal !== "undefined") {
        Swal.fire({
            icon: "success",
            title: "Yay! Thành công!",
            text: "Chào mừng bạn đến với tiệm bánh!",
            confirmButtonText: "Tuyệt vời <3",
            confirmButtonColor: "#F48FB1",
            timer: 2000,
            timerProgressBar: true,
            customClass: { popup: "cute-alert" },
        }).then(() => {
            closeAllModals();
            showLoggedInUser();
        });
    } else {
        alert("Đăng nhập thành công!");
        closeAllModals();
        showLoggedInUser();
    }
}

function showLogoutSuccess() {
    if (typeof Swal !== "undefined") {
        Swal.fire({
            icon: "success",
            title: "Đăng xuất rồi!",
            text: "Hẹn gặp lại bạn sớm nha! 👋",
            confirmButtonText: "Bye bye",
            confirmButtonColor: "#F48FB1",
            timer: 2000,
            timerProgressBar: true,
            customClass: { popup: "cute-alert" },
        }).then(() => {
            showGuestUser();
        });
    } else {
        alert("Đăng xuất thành công!");
        showGuestUser();
    }
}

function showLoginError(
    errorMessage = "Sai tên đăng nhập hoặc mật khẩu mất rồi!"
) {
    if (typeof Swal !== "undefined") {
        Swal.fire({
            icon: "error",
            title: "Úi! Có lỗi...",
            text: errorMessage,
            confirmButtonText: "Thử lại nha 🥺",
            confirmButtonColor: "#F48FB1",
            customClass: { popup: "cute-alert" },
        });
    } else {
        alert(errorMessage);
    }
}

function startCountdown(hours = 0, minutes = 0, seconds = 0, isAdmin = false) {
    const SALE_END_KEY = "fastSaleEndTime";
    const SALE_COMPLETED_KEY = "fastSaleCompleted";

    const fastSaleSection = document.querySelector("#fast-sale");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");
    const timerWrapper = document.querySelector(".countdown-wrapper");

    if (!hoursEl || !minutesEl || !secondsEl || !fastSaleSection) return;

    if (!isAdmin && localStorage.getItem(SALE_COMPLETED_KEY) === "true") {
        fastSaleSection.style.display = "none";
        return;
    }

    let endTime;
    let storedEndTime;

    if (!isAdmin) {
        storedEndTime = localStorage.getItem(SALE_END_KEY);
    }

    if (storedEndTime) {
        endTime = parseInt(storedEndTime, 10);
    } else {
        const hoursInMs = hours * 60 * 60 * 1000;
        const minutesInMs = minutes * 60 * 1000;
        const secondsInMs = seconds * 1000;
        const saleDuration = hoursInMs + minutesInMs + secondsInMs;

        if (saleDuration <= 0) return;

        endTime = new Date().getTime() + saleDuration;

        if (!isAdmin) {
            localStorage.setItem(SALE_END_KEY, endTime.toString());
        }
    }

    const interval = setInterval(function () {
        const now = new Date().getTime();
        const distance = endTime - now;

        if (distance < 0) {
            clearInterval(interval);

            if (!isAdmin) {
                localStorage.setItem(SALE_COMPLETED_KEY, "true");
                localStorage.removeItem(SALE_END_KEY);
            }

            hoursEl.textContent = "00";
            minutesEl.textContent = "00";
            secondsEl.textContent = "00";

            if (timerWrapper) {
                timerWrapper.innerHTML = "Ưu đãi đã kết thúc!";
            }

            setTimeout(() => {
                fastSaleSection.style.display = "none";
            }, 500);

            return;
        }

        const totalSeconds = Math.floor(distance / 1000);
        const remainingHours = Math.floor(totalSeconds / 3600);
        const remainingMinutes = Math.floor((totalSeconds % 3600) / 60);
        const remainingSeconds = totalSeconds % 60;

        hoursEl.textContent = String(remainingHours).padStart(2, "0");
        minutesEl.textContent = String(remainingMinutes).padStart(2, "0");
        secondsEl.textContent = String(remainingSeconds).padStart(2, "0");
    }, 1000);
}

function showCartSuccess(quantity) {
    if (typeof Swal !== "undefined") {
        Swal.fire({
            icon: "success",
            title: "Đã thêm vào giỏ!",
            text: `Đã thêm ${quantity} sản phẩm vào giỏ hàng.`,
            showConfirmButton: false,
            timer: 1500,
            customClass: { popup: "cute-alert" },
        });
    }
}

function loadCartCount() {
    const savedCount = localStorage.getItem("cartCount");
    const cartCountElements = document.querySelectorAll(".cart");
    const count = savedCount ? parseInt(savedCount, 10) : 0;

    cartCountElements.forEach((el) => {
        el.textContent = count;
    });
}

function updateCartCount(quantityToAdd) {
    const cartCountElements = document.querySelectorAll(".cart");
    let currentCount = localStorage.getItem("cartCount")
        ? parseInt(localStorage.getItem("cartCount"), 10)
        : 0;

    currentCount += quantityToAdd;

    localStorage.setItem("cartCount", currentCount.toString());

    cartCountElements.forEach((el) => {
        el.textContent = currentCount;
    });

    showCartSuccess(quantityToAdd);
}

function resetCart() {
    localStorage.removeItem("cartCount");
    const cartCountElements = document.querySelectorAll(".cart");

    cartCountElements.forEach((el) => {
        el.textContent = "0";
    });

    if (typeof Swal !== "undefined") {
        Swal.fire({
            icon: "info",
            title: "Giỏ hàng đã được Reset!",
            text: "Số lượng sản phẩm đã được đưa về 0.",
            confirmButtonText: "OK",
            confirmButtonColor: "#F48FB1",
            customClass: { popup: "cute-alert" },
        });
    } else {
        console.log("Giỏ hàng đã được reset về 0.");
    }
}

function calculateDiscountFromDOM(voucherElement) {
    const minOrder = parseInt(voucherElement.dataset.minOrder, 10) || 0;
    const isExpired = voucherElement.dataset.expired === "true";
    const discountValue =
        parseInt(voucherElement.dataset.discountValue, 10) || 0;
    const discountType = voucherElement.dataset.type;

    if (currentCartTotal < minOrder || isExpired) {
        return 0;
    }

    let discount = 0;
    if (discountType === "fixed" || discountType === "shipping") {
        discount = discountValue;
    }

    return Math.min(discount, currentCartTotal);
}

function updateVoucherUI() {
    const allVouchers = document.querySelectorAll(
        "#voucher-list .voucher-item-ticket"
    );

    allVouchers.forEach((voucherEl) => {
        const voucherCode = voucherEl.dataset.code;
        const minOrder = parseInt(voucherEl.dataset.minOrder, 10) || 0;
        const isExpired = voucherEl.dataset.expired === "true";
        const applyBtn = voucherEl.querySelector(".apply-btn");

        voucherEl.classList.remove("applied", "disabled");
        applyBtn.classList.remove("applied-btn", "disabled-btn");
        applyBtn.disabled = false;

        if (voucherCode === appliedCode) {
            voucherEl.classList.add("applied");
            applyBtn.classList.add("applied-btn");
            applyBtn.textContent = "Đang Áp Dụng";
            applyBtn.disabled = false;
            return;
        }

        if (isExpired) {
            voucherEl.classList.add("disabled");
            applyBtn.classList.add("disabled-btn");
            applyBtn.textContent = "Đã Hết Hạn";
            applyBtn.disabled = true;
        } else if (currentCartTotal < minOrder) {
            voucherEl.classList.add("disabled");
            applyBtn.classList.add("disabled-btn");
            const needed = minOrder - currentCartTotal;
            applyBtn.textContent = `Thiếu ${formatCurrency(needed)}`;
            applyBtn.disabled = true;
        } else {
            applyBtn.textContent = "Chọn";
        }
    });
}

function updateCartSummary(discountValue) {
    appliedDiscount = discountValue;

    const finalTotal = currentCartTotal - discountValue;

    if (discountDisplay)
        discountDisplay.textContent = `- ${formatCurrency(discountValue)}`;
    if (finalTotalDisplay)
        finalTotalDisplay.textContent = formatCurrency(finalTotal);
    if (cartTotalDisplay)
        cartTotalDisplay.textContent = formatCurrency(currentCartTotal); // Đảm bảo Tạm tính là giá gốc

    if (openVoucherBtn) {
        if (appliedCode && appliedDiscount > 0) {
            openVoucherBtn.innerHTML = `✅ Đã áp dụng: (-${formatCurrency(
                appliedDiscount
            )})`;
            localStorage.setItem("appliedVoucherCode", appliedCode);
            localStorage.setItem("appliedDiscountValue", appliedDiscount);
        } else {
            openVoucherBtn.textContent = `🎁 Chọn Mã Ưu Đãi`;
            localStorage.removeItem("appliedVoucherCode");
            localStorage.removeItem("appliedDiscountValue");
        }
    }

    if (couponInputModal) couponInputModal.value = appliedCode;
    if (couponMessageModal) couponMessageModal.textContent = "";

    if (voucherModal) voucherModal.style.display = "none";
    updateVoucherUI();
}

function handleManualCode(code, messageDisplayElement) {
    const voucherEl = document.querySelector(
        `.voucher-item-ticket[data-code="${code}"]`
    );

    if (voucherEl) {
        const minOrder = parseInt(voucherEl.dataset.minOrder, 10) || 0;
        const isExpired = voucherEl.dataset.expired === "true";
        const canApply = currentCartTotal >= minOrder && !isExpired;

        if (canApply) {
            appliedDiscount = calculateDiscountFromDOM(voucherEl);
            appliedCode = code;
            updateCartSummary(appliedDiscount);
            messageDisplayElement.textContent = `Mã ${code} đã được áp dụng!`;
            messageDisplayElement.classList.remove("text-danger");
            messageDisplayElement.classList.add("text-success");
        } else {
            appliedDiscount = 0;
            appliedCode = "";
            updateCartSummary(appliedDiscount);
            messageDisplayElement.textContent = `Mã ${code} không đủ điều kiện (đơn tối thiểu ${formatCurrency(
                minOrder
            )}).`;
            messageDisplayElement.classList.remove("text-success");
            messageDisplayElement.classList.add("text-danger");
        }
    } else {
        appliedDiscount = 0;
        appliedCode = "";
        updateCartSummary(appliedDiscount);
        messageDisplayElement.textContent = `Mã ${code} không tồn tại.`;
        messageDisplayElement.classList.remove("text-success");
        messageDisplayElement.classList.add("text-danger");
    }

    updateVoucherUI();
}

function handleVoucherClick(e) {
    if (e.target.classList.contains("apply-btn") && !e.target.disabled) {
        const selectedCode = e.target.getAttribute("data-code");
        const voucherEl = e.target.closest(".voucher-item-ticket");

        appliedDiscount = calculateDiscountFromDOM(voucherEl);
        appliedCode = selectedCode;
        updateCartSummary(appliedDiscount);
    } else if (
        e.target.classList.contains("applied-btn") &&
        !e.target.disabled
    ) {
        appliedDiscount = 0;
        appliedCode = "";
        updateCartSummary(appliedDiscount);
    }
}

// **HÀM KHỞI TẠO VOUCHER KHI TẢI TRANG (Đọc từ Local Storage)**
function initializeVoucherFromStorage() {
    const savedDiscount =
        parseFloat(localStorage.getItem("appliedDiscountValue")) || 0;

    if (savedDiscount > 0) {
        appliedDiscount = savedDiscount;

        const finalTotal = currentCartTotal - appliedDiscount;

        // CẬP NHẬT GIAO DIỆN CHUNG (Cart & Checkout)
        if (cartTotalDisplay)
            cartTotalDisplay.textContent = formatCurrency(currentCartTotal);
        if (finalTotalDisplay)
            finalTotalDisplay.textContent = formatCurrency(finalTotal);
        if (discountDisplay)
            discountDisplay.textContent = `- ${formatCurrency(
                appliedDiscount
            )}`;

        // CẬP NHẬT GIAO DIỆN TRANG SUCCESS
        if (successBaseTotal)
            successBaseTotal.textContent =
                formatCurrency(currentCartTotal) + " VNĐ";
        if (successDiscountDisplay)
            successDiscountDisplay.textContent = `- ${formatCurrency(
                appliedDiscount
            )} VNĐ`;
        if (successFinalTotal)
            successFinalTotal.textContent = formatCurrency(finalTotal) + " VNĐ";

        // Cập nhật nút ở trang Cart
        if (openVoucherBtn) {
            openVoucherBtn.innerHTML = `✅ Đã áp dụng: (-${formatCurrency(
                appliedDiscount
            )})`;
        }
    } else {
        // Reset/Khởi tạo các giá trị mặc định cho trang Success
        if (successBaseTotal)
            successBaseTotal.textContent =
                formatCurrency(currentCartTotal) + " VNĐ";
        if (successDiscountDisplay)
            successDiscountDisplay.textContent = `0 VNĐ`;
        if (successFinalTotal)
            successFinalTotal.textContent =
                formatCurrency(currentCartTotal) + " VNĐ";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    initializeVoucherFromStorage();

    if (!appliedCode) {
        if (cartTotalDisplay)
            cartTotalDisplay.textContent = formatCurrency(currentCartTotal);
        if (finalTotalDisplay)
            finalTotalDisplay.textContent = formatCurrency(currentCartTotal);
        if (discountDisplay) discountDisplay.textContent = formatCurrency(0);
        if (openVoucherBtn) openVoucherBtn.textContent = `🎁 Chọn Mã Ưu Đãi`;
    }

    const navbarElement = document.getElementById("mainNavbar");
    const navLinks = document.querySelectorAll("#mainNavbar .nav-link");

    if (navbarElement && navLinks.length > 0) {
        function toggleHomeClass(isHome) {
            if (isHome) {
                navbarElement.classList.add("home");
            } else {
                navbarElement.classList.remove("home");
            }
        }

        navLinks.forEach((link) => {
            const linkHref = link.getAttribute("href") || "";
            const isHomeLink =
                linkHref === "/" ||
                linkHref.toLowerCase().endsWith("index.html") ||
                linkHref === "#";

            if (linkHref) {
                link.addEventListener("click", () => {
                    toggleHomeClass(isHomeLink);
                });
            }
        });

        const currentPathname = window.location.pathname.toLowerCase();

        const isCurrentlyHome =
            currentPathname === "/" ||
            currentPathname.endsWith("/index.html") ||
            currentPathname.endsWith("/home.html") ||
            currentPathname.endsWith("/");

        toggleHomeClass(isCurrentlyHome);
    }

    if (btn) btn.onclick = openLoginModal;
    if (registerBtn) registerBtn.onclick = openRegisterModal;
    if (openSearchBtn) openSearchBtn.onclick = openSearchModal;
    if (showRegisterLink) showRegisterLink.onclick = openRegisterModal;
    if (showLoginLink) showLoginLink.onclick = openLoginModal;
    if (openVoucherBtn) openVoucherBtn.onclick = openVoucherModal;

    if (applyCouponCodeModalBtn) {
        applyCouponCodeModalBtn.onclick = function () {
            const code = couponInputModal.value.trim().toUpperCase();
            if (code) {
                handleManualCode(code, couponMessageModal);
            } else {
                couponMessageModal.textContent = "Vui lòng nhập mã ưu đãi!";
                couponMessageModal.classList.remove("text-success");
                couponMessageModal.classList.add("text-danger");
            }
        };
    }

    for (var i = 0; i < closeButtons.length; i++) {
        closeButtons[i].onclick = closeAllModals;
    }
    if (voucherCloseBtn) voucherCloseBtn.onclick = closeAllModals;
    if (voucherCancelBtn) voucherCancelBtn.onclick = closeAllModals;

    window.onclick = function (event) {
        if (
            event.target == loginModal ||
            event.target == registerModal ||
            event.target == searchModal ||
            event.target == voucherModal
        ) {
            closeAllModals();
        }
    };

    window.addEventListener("scroll", handleNavScroll);
    handleNavScroll();

    if (typeof Sakura !== "undefined") {
        var sakura = new Sakura("body", {
            colors: [
                {
                    gradientColorStart: "rgba(255, 183, 197, 1)",
                    gradientColorEnd: "rgba(255, 197, 208, 1)",
                    gradientColorDegree: 120,
                },
                {
                    gradientColorStart: "rgba(255,183,197, 0.7)",
                    gradientColorEnd: "rgba(255, 197, 208, 0.7)",
                    gradientColorDegree: 120,
                },
                {
                    gradientColorStart: "rgba(255, 240, 245, 0.3)",
                    gradientColorEnd: "rgba(255, 235, 240, 0.3)",
                    gradientColorDegree: 120,
                },
            ],
            delay: 600,
            minSize: 15,
            maxSize: 35,
            fallSpeed: 0.6,
            maxBlur: 2,
        });
    }

    if (voucherListContainer) {
        voucherListContainer.addEventListener("click", handleVoucherClick);
        updateVoucherUI();
    }

    const filterOptions = document.querySelectorAll(
        ".cat-tree .filter-option, .price-radio-group .radio-option"
    );

    filterOptions.forEach((option) => {
        const input = option.querySelector(
            'input[type="checkbox"], input[type="radio"]'
        );

        if (input) {
            if (input.type === "checkbox") {
                if (input.checked) {
                    option.classList.add("active");
                }

                input.addEventListener("change", () => {
                    if (input.checked) {
                        option.classList.add("active");
                    } else {
                        option.classList.remove("active");
                    }
                });
            } else if (input.type === "radio") {
                if (input.checked) {
                    option.classList.add("active");
                }
                input.addEventListener("change", () => {
                    const groupName = input.name;
                    const siblingRadios = document.querySelectorAll(
                        `input[name="${groupName}"]`
                    );
                    siblingRadios.forEach((siblingInput) => {
                        const parentLabel = siblingInput.closest("label");
                        if (parentLabel) {
                            parentLabel.classList.remove("active");
                        }
                    });
                    option.classList.add("active");
                });
            }
        }
    });

    const filterButtons = document.querySelectorAll(
        ".filter-buttons .filter-btn"
    );
    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            filterButtons.forEach((btn) => btn.classList.remove("active"));
            button.classList.add("active");
        });
    });

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const username = loginUsernameInput.value.trim();
            const password = loginPasswordInput.value.trim();
            const correctUsername = "admin";
            const correctPassword = "123";
            if (username === correctUsername && password === correctPassword) {
                showLoginSuccess();
            } else {
                showLoginError();
            }
        });
    }
    if (logoutButton) {
        logoutButton.addEventListener("click", function (e) {
            e.preventDefault();
            showLogoutSuccess();
        });
    }
    const isLoggedIn = false;
    if (isLoggedIn) {
        showLoggedInUser();
    } else {
        showGuestUser();
    }

    document.addEventListener("click", function (e) {
        const container = document.createElement("div");
        container.className = "tap-container";
        container.style.left = `${e.pageX}px`;
        container.style.top = `${e.pageY}px`;
        const wave = document.createElement("div");
        wave.className = "tap-wave";
        wave.innerText = "🌸";
        const icon = document.createElement("div");
        icon.className = "tap-icon";
        icon.innerText = "🌸";
        container.appendChild(wave);
        container.appendChild(icon);
        document.body.appendChild(container);
        setTimeout(() => {
            container.remove();
        }, 500);
    });

    startCountdown(0, 1, 0, true);

    const mainImage = document.getElementById("mainProductImage");
    const thumbnails = document.querySelectorAll(".product-thumbnail");
    if (mainImage && thumbnails.length > 0) {
        thumbnails.forEach((thumbnail) => {
            thumbnail.addEventListener("click", function () {
                const newSrc = this.getAttribute("data-src");
                mainImage.src = newSrc;
                mainImage.alt = this.alt;
                thumbnails.forEach((thumb) => thumb.classList.remove("active"));
                this.classList.add("active");
            });
        });
    }

    const detailForm = document.querySelector(".col-lg-5 form");
    const quantitySelect = document.querySelector(
        ".col-lg-5 select.form-select"
    );
    if (detailForm && quantitySelect) {
        detailForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const quantity = parseInt(quantitySelect.value, 10);
            updateCartCount(quantity);
        });
    }
});
