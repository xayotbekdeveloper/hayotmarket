function showToast(message, timeout = 3500) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), timeout);
}

function formatPrice(n) {
  try {
    return n.toLocaleString('ru-RU') + " soʻm";
  } catch (e) {
    return n + ' soʻm';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const demoBtn = document.getElementById('demoBtn');
  const productGrid = document.getElementById('productGrid');

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      // quick demo fill (Uzbek values)
      if (!form) return;
      form.fullname.value = 'Demo Sotuvchi';
      form.storename.value = "Demo Do'kon";
      form.email.value = 'demo@misol.uz';
      form.phone.value = '+998901234567';
      form.password.value = 'parol1234';
      form.confirm.value = 'parol1234';
      showToast('Demo maʼlumotlar toʻldirildi — yuboring');
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      const fullname = f.fullname.value.trim();
      const storename = f.storename.value.trim();
      const email = f.email.value.trim();
      const phone = f.phone.value.trim();
      const password = f.password.value;
      const confirm = f.confirm.value;

      if (!fullname || !storename || !email || !password || !confirm) {
        showToast('Iltimos, majburiy maydonlarni toʻldiring');
        return;
      }

      const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
      if (!emailRe.test(email)) {
        showToast('Yaroqli email kiriting');
        return;
      }
      if (password.length < 8) {
        showToast('Parol kamida 8 ta belgidan iborat boʻlishi kerak');
        return;
      }
      if (password !== confirm) {
        showToast('Parollar mos emas');
        return;
      }

      const payload = { fullname, storename, email, phone, password };

      try {
        const resp = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (resp.ok) {
          showToast('Hisob yaratildi — Hayotga xush kelibsiz!', 3000);
          form.reset();
        } else {
          const err = await resp.json().catch(() => ({ error: 'Server xatosi' }));
          showToast(err.error || 'Roʻyxatdan oʻtishda xato');
        }
      } catch (err) {
        // fallback to localStorage
        try {
          const account = { fullname, storename, email, phone, created: new Date().toISOString() };
          localStorage.setItem('hayot_demo_account', JSON.stringify(account));
          showToast('Mahalliy saqlandi (server yoʻq). Serverni ishga tushiring.', 3500);
          form.reset();
        } catch (e) {
          showToast('Roʻyxatdan oʻtishda xato');
        }
      }
    });
  }

  // Sample popular products (Uzbek labels, placeholder images)
  const products = [
    { id: 'p-airpods4', title: 'AirPods 4', price: 124000, img: 'd:\Рабочий стол\Hayotillo backend\a4.jpg' },
    { id: 'p-samsung-s23', title: 'Samsung Galaxy S23', price: 3200000, img: 'https://picsum.photos/seed/galaxy/400/300' },
    { id: 'p-redmi', title: 'Xiaomi Redmi Note', price: 900000, img: 'https://picsum.photos/seed/redmi/400/300' },
    { id: 'p-tv43', title: 'Smart TV 43"', price: 2200000, img: 'https://picsum.photos/seed/tv/400/300' },
    { id: 'p-nike', title: 'Nike Sport Poyabzal', price: 550000, img: 'https://picsum.photos/seed/nike/400/300' },
    { id: 'p-power', title: 'Powerbank 20000mAh', price: 180000, img: 'https://picsum.photos/seed/powerbank/400/300' }
  ];


  function renderProducts() {
    if (!productGrid) return;
    productGrid.innerHTML = '';
    products.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';

      const img = document.createElement('img');
      img.className = 'product-img';
      img.src = p.img;
      img.alt = p.title;

      const title = document.createElement('div');
      title.className = 'product-title';
      title.textContent = p.title;

      const price = document.createElement('div');
      price.className = 'product-price';
      price.textContent = formatPrice(p.price);

      const actions = document.createElement('div');
      actions.className = 'product-actions';

      const detailsBtn = document.createElement('button');
      detailsBtn.className = 'btn ghost';
      detailsBtn.textContent = 'Batafsil';
      detailsBtn.addEventListener('click', () => showToast(p.title + 'Bu juda yaxshi mahsulot! Toliq malumot uchun telefon raqamlarimiz: +998903802822'));

      const buyBtn = document.createElement('button');
      buyBtn.className = 'btn primary';
      buyBtn.textContent = 'Sotib olish';
      buyBtn.addEventListener('click', () => showToast(p.title + ' savatga qo\'shildi'));

      actions.appendChild(detailsBtn);
      actions.appendChild(buyBtn);

      card.appendChild(img);
      card.appendChild(title);
      card.appendChild(price);
      card.appendChild(actions);

      productGrid.appendChild(card);
    });
  }

  renderProducts();
});
