// --- ⬇️ วาง Web app URL ของคุณเหมือนเดิม ตรงนี้! ⬇️ ---
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyuqRNX2DUOREP_2F5wWStITvwNIm8O1PiY4M9XAwosmcb0AeaznbURLgmZF8TCC1M-/exec';
// ---------------------------------------------------------------

window.addEventListener('DOMContentLoaded', () => {
    const menuContainer = document.getElementById('menu-container');
    const loadingMessage = document.getElementById('loading-menu');
    const form = document.getElementById('order-form');
    const submitBtn = document.getElementById('submit-btn');
    const statusMessage = document.getElementById('status-message');
    const getLocationBtn = document.getElementById('get-location-btn');
    const locationStatus = document.getElementById('location-status');
    let userLocation = null;
    let menuData = [];

    async function fetchMenu() {
        try {
            const response = await fetch(WEB_APP_URL); // ใช้ GET request เพื่อดึงเมนู
            const result = await response.json();
            if (result.status === 'success') {
                menuData = result.data;
                renderMenu(menuData);
            } else {
                loadingMessage.textContent = 'ไม่สามารถโหลดเมนูได้';
            }
        } catch (error) {
            loadingMessage.textContent = 'เกิดข้อผิดพลาดในการเชื่อมต่อ';
        }
    }

    function renderMenu(items) {
        loadingMessage.style.display = 'none';
        items.forEach(item => {
            const menuItemHTML = `
                <div class="menu-item-dynamic">
                    <img src="${item.ImageURL}" alt="${item.Name}">
                    <div class="menu-item-info">
                        <span>${item.Name}</span>
                        <small>${item.Price} บาท</small>
                    </div>
                    <input type="number" data-itemid="${item.ItemID}" min="0" value="0" class="quantity-input">
                </div>
            `;
            menuContainer.innerHTML += menuItemHTML;
        });
                updateTotalAndListeners();
    }
    function updateTotalAndListeners() {
    const quantityInputs = document.querySelectorAll('.quantity-input');
    const totalPriceValue = document.getElementById('total-price-value');
    let totalPrice = 0;

    quantityInputs.forEach(input => {
        const quantity = parseInt(input.value, 10);
        if (quantity > 0) {
            const selectedItem = menuData.find(item => item.ItemID === input.dataset.itemid);
            if (selectedItem) {
                totalPrice += selectedItem.Price * quantity;
            }
        }
        // เพิ่ม Event Listener ให้กับ Input แต่ละตัว
        input.addEventListener('change', updateTotalAndListeners);
        input.addEventListener('keyup', updateTotalAndListeners);
    });

    totalPriceValue.textContent = totalPrice;
}
    getLocationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            locationStatus.textContent = "กำลังค้นหาตำแหน่ง...";
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    userLocation = { latitude: position.coords.latitude, longitude: position.coords.longitude };
                    locationStatus.textContent = "✅ ได้รับตำแหน่งแล้ว!";
                    locationStatus.style.color = "green";
                },
                () => {
                    locationStatus.textContent = "⚠️ ไม่สามารถเข้าถึงตำแหน่งได้";
                    locationStatus.style.color = "red";
                }
            );
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!userLocation) {
            statusMessage.textContent = "กรุณากดขอตำแหน่งปัจจุบันก่อนสั่งอาหาร";
            statusMessage.style.color = 'red';
            return;
        }

        const customerName = document.getElementById('customer-name').value;
        const quantities = document.querySelectorAll('.quantity-input');
        
        const orderDetails = [];
        let totalPrice = 0;

        quantities.forEach(input => {
            const quantity = parseInt(input.value, 10);
            if (quantity > 0) {
                const selectedItem = menuData.find(item => item.ItemID === input.dataset.itemid);
                orderDetails.push(`${selectedItem.Name}: ${quantity}`);
                totalPrice += selectedItem.Price * quantity;
            }
        });

        if (orderDetails.length === 0) {
            statusMessage.textContent = "กรุณาเลือกอาหารอย่างน้อย 1 รายการ";
            statusMessage.style.color = 'red';
            return;
        }
        
        const orderData = {
            name: customerName,
            orderDetails: orderDetails.join(', '),
            totalPrice: totalPrice,
            latitude: userLocation.latitude,
            longitude: userLocation.longitude
        };

        submitBtn.disabled = true;
        submitBtn.textContent = 'กำลังส่ง...';

        fetch(WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: JSON.stringify(orderData)
        })
        .then(() => {
            statusMessage.textContent = '✔ ได้รับออเดอร์ของคุณแล้ว! ขอบคุณครับ';
            statusMessage.style.color = 'green';
            form.reset();
            locationStatus.textContent = 'ยังไม่ได้ระบุตำแหน่ง';
        })
        .catch(error => {
            statusMessage.textContent = `เกิดข้อผิดพลาด: ${error}`;
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'สั่งอาหาร';
        });
    });

    fetchMenu();
});