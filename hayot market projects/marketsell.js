document.addEventListener('DOMContentLoaded', () => {
  const toastEl = document.getElementById('toast');

  function showToast(text, ms = 2600) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function createModal() {
    const backdrop = document.createElement('div');
    backdrop.className = 'ms-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'ms-modal';
    modal.innerHTML = `
      <button class="close-btn" aria-label="close">✕</button>
      <div class="modal-inner">
        <div class="modal-image"><!-- image --></div>
        <div class="modal-body">
          <h3 class="modal-title"></h3>
          <p class="modal-desc"></p>
          <div class="modal-meta"></div>
          <div class="modal-actions"></div>
        </div>
      </div>`;

    backdrop.appendChild(modal);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.classList.contains('close-btn')) backdrop.remove();
    });

    return backdrop;
  }

  async function fetchExternalInfo(query) {
    // Try to fetch from dummyjson search endpoint. If network fails, return null.
    try {
      const res = await fetch('https://dummyjson.com/products/search?q=' + encodeURIComponent(query));
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.products && data.products.length) return data.products[0];
    } catch (e) {
      return null;
    }
    return null;
  }

  // Setup listeners for each product card
  document.querySelectorAll('.product-card').forEach(card => {
    const title = card.querySelector('.product-title')?.textContent?.trim() || 'Mahsulot';
    const desc = card.querySelector('.product-desc')?.textContent?.trim() || '';
    const price = card.querySelector('.price')?.textContent?.trim() || '';
    const imgEl = card.querySelector('.image img');
    const imgSrc = imgEl ? imgEl.getAttribute('src') : '';

  
    const buyBtn = card.querySelector('.btn-primary');
    if (buyBtn) buyBtn.addEventListener('click', () => {
      
      try {
        const cart = JSON.parse(localStorage.getItem('hayot_cart') || '[]');
        cart.push({ title, price, img: imgSrc });
        localStorage.setItem('hayot_cart', JSON.stringify(cart));
      } catch (e) {}
      showToast(`Savatga qo'shildi: ${title}`);
      
      renderCart();
      openCart();
    });

   
    const detailsBtn = card.querySelector('.btn-outline');
    if (detailsBtn) detailsBtn.addEventListener('click', async () => {
      const backdrop = createModal();
      const modal = backdrop.querySelector('.ms-modal');
      backdrop.querySelector('.modal-title').textContent = title;
      backdrop.querySelector('.modal-desc').textContent = desc || 'Batafsil ma\'lumot topilmadi.';
      backdrop.querySelector('.modal-meta').textContent = price;
      const imageContainer = backdrop.querySelector('.modal-image');
      imageContainer.innerHTML = '';
      if (imgSrc) {
        const i = document.createElement('img');
        i.src = imgSrc;
        i.alt = title;
        imageContainer.appendChild(i);
      }

      document.body.appendChild(backdrop);

      
      const external = await fetchExternalInfo(title);
      if (external) {
        backdrop.querySelector('.modal-desc').textContent = external.description || backdrop.querySelector('.modal-desc').textContent;
     
        if (!imgSrc && external.images && external.images.length) {
          const i = document.createElement('img');
          i.src = external.images[0];
          i.alt = title;
          imageContainer.appendChild(i);
        }
      }
    });
  });


  const cartPanel = document.getElementById('cartPanel');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountEl = document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal');

  function getCart(){
    try{ return JSON.parse(localStorage.getItem('hayot_cart')||'[]'); }catch(e){return []}
  }

  function saveCart(cart){
    try{ localStorage.setItem('hayot_cart', JSON.stringify(cart)); }catch(e){}
  }

  function formatPrice(p){
    if (!p) return p || '0';

    const digits = String(p).replace(/[^0-9.,]/g,'').replace(/,/g,'');
    return digits ? digits + " so'm" : p;
  }

  function renderCart(){
    const cart = getCart();
    cartItemsEl.innerHTML = '';
    let total = 0;
    cart.forEach((it, idx) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${it.img||''}" alt="${(it.title||'').replace(/"/g,'')}">
        <div class="ci-body">
          <p class="ci-title">${it.title||'Mahsulot'}</p>
          <div class="ci-price">${formatPrice(it.price)}</div>
        </div>
        <div>
          <button class="ci-remove" data-idx="${idx}">O'chirish</button>
        </div>`;
      cartItemsEl.appendChild(row);
   
      const num = Number(String(it.price||'').replace(/[^0-9]/g,''));
      if (!isNaN(num)) total += num;
    });
    cartCountEl.textContent = String(cart.length);
    cartTotalEl.textContent = 'Jami: ' + (total? total + " so'm" : '0');
    // attach remove handlers
    cartItemsEl.querySelectorAll('.ci-remove').forEach(btn => {
      btn.addEventListener('click', (e) =>{
        const i = Number(btn.getAttribute('data-idx'));
        const c = getCart();
        c.splice(i,1);
        saveCart(c);
        renderCart();
      });
    });
  }

  function openCart(){
    if (!cartPanel) return;
    cartPanel.setAttribute('aria-hidden','false');
  }

  function closeCart(){
    if (!cartPanel) return;
    cartPanel.setAttribute('aria-hidden','true');
  }

  const cartToggle = document.getElementById('cartToggle');
  const cartClose = document.getElementById('cartClose');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');

  if (cartToggle) cartToggle.addEventListener('click', ()=>{
    const hidden = cartPanel && cartPanel.getAttribute('aria-hidden') === 'false';
    if (hidden) closeCart(); else { renderCart(); openCart(); }
  });
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (clearCartBtn) clearCartBtn.addEventListener('click', ()=>{ saveCart([]); renderCart(); showToast('Savat tozalandi'); });
  if (checkoutBtn) checkoutBtn.addEventListener('click', ()=>{ showToast('To\'lov funksiyasi mavjud emas'); });

  window.addEventListener('storage', (e)=>{
    if (e.key === 'hayot_cart') renderCart();
  });

  renderCart();

});


