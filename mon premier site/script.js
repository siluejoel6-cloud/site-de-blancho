/* =========================================
   BOSS LADY GLAM — script.js (v3 — corrigé)
   ========================================= */

/* ══════════════════════════════════════
   PRODUITS
══════════════════════════════════════ */
const PRODUCTS = [
  { id: 1, name: 'Rouge Passion', shade: 'Rouge intense', color: '#C8203A', price: 5000 },
  { id: 2, name: 'Lady Pink',     shade: 'Rose nacré',    color: '#F0AABB', price: 5000 },
  { id: 3, name: 'Glam Fuchsia',  shade: 'Fuchsia vif',   color: '#E83880', price: 5000 },
  { id: 4, name: 'Boss Pink',     shade: 'Rose glamour',  color: '#F080A0', price: 5000 },
];

const WHATSAPP_NUMBER = '2250797158857';

/* ══════════════════════════════════════
   PANIER
══════════════════════════════════════ */
let cart = {};

function addToCart(productName) {
  const p = PRODUCTS.find(p => p.name === productName);
  if (!p) return;
  cart[p.id] = (cart[p.id] || 0) + 1;
  updateCartBadge();
  showNotif('✓ ' + productName + ' ajouté au panier');
}

function removeFromCart(productId) {
  if (cart[productId] > 1) {
    cart[productId]--;
  } else {
    delete cart[productId];
  }
  updateCartBadge();
  renderCartItems();
}

function clearCart() {
  cart = {};
  updateCartBadge();
  renderCartItems();
}

function updateCartBadge() {
  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  document.getElementById('ccount').textContent = total;
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(p => p.id == id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
}

/* ── Ouvrir le panier ── */
function openCart() {
  renderCartItems();
  showModal('cart-modal');
}
function closeCart() { hideModal('cart-modal'); }

function renderCartItems() {
  const list      = document.getElementById('cart-items-list');
  const empty     = document.getElementById('cart-empty');
  const totalRow  = document.getElementById('cart-total-row');
  const actions   = document.getElementById('cart-actions');
  const totalPrice= document.getElementById('cart-total-price');

  const items = Object.entries(cart).filter(([, qty]) => qty > 0);
  list.innerHTML = '';

  if (items.length === 0) {
    empty.style.display    = 'block';
    totalRow.style.display = 'none';
    actions.style.display  = 'none';
    return;
  }

  empty.style.display    = 'none';
  totalRow.style.display = 'flex';
  actions.style.display  = 'block';

  items.forEach(([id, qty]) => {
    const p = PRODUCTS.find(p => p.id == id);
    if (!p) return;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML =
      '<div style="width:38px;height:38px;border-radius:50%;background:' + p.color + ';border:2px solid rgba(0,0,0,0.1);flex-shrink:0;"></div>' +
      '<div class="ci-name">' + p.name + '</div>' +
      '<div class="ci-qty">' +
        '<button onclick="removeFromCart(' + p.id + ')">−</button>' +
        '<span>' + qty + '</span>' +
        '<button onclick="addToCart(\'' + p.name + '\')">+</button>' +
      '</div>' +
      '<div class="ci-price">' + (p.price * qty).toLocaleString('fr-FR') + ' FCFA</div>';
    list.appendChild(div);
  });

  totalPrice.textContent = cartTotal().toLocaleString('fr-FR') + ' FCFA';
}

/* ══════════════════════════════════════
   CONFIGURATION EMAILJS
   ─────────────────────────────────────
   👉 ÉTAPES (10 min, gratuit) :
   1. Va sur https://emailjs.com → créer un compte
   2. "Email Services" → connecte ton Gmail (siluejoel6@gmail.com)
      → note le Service ID (ex: service_abc123)
   3. "Email Templates" → crée 2 templates (voir guide dessous)
      → note les Template IDs
   4. "Account" → API Keys → copie ta Public Key
   5. Remplace les valeurs ci-dessous
══════════════════════════════════════ */
const EMAILJS_PUBLIC_KEY       = 'hJgP-TQskG3uI3xrT';
const EMAILJS_SERVICE_ID       = 'service_n1xzvsy';
const EMAILJS_TEMPLATE_OWNER   = 'template_bjaw407';
const EMAILJS_TEMPLATE_CLIENT  = 'template_yxg2qxr';

/* Email de la boutique */
const BOUTIQUE_EMAIL = 'siluejoel6@gmail.com';

/* Init EmailJS */
if (typeof emailjs !== 'undefined') {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

/* ══════════════════════════════════════
   FORMULAIRE DE COMMANDE
══════════════════════════════════════ */
function openOrderForm() {
  if (Object.keys(cart).length === 0) {
    showNotif('⚠️ Votre panier est vide !');
    return;
  }
  closeCart();
  /* Réinitialiser : montrer le formulaire, cacher la confirmation */
  document.getElementById('order-step-form').style.display    = 'block';
  document.getElementById('order-step-confirm').style.display = 'none';
  renderOrderSummary();
  showModal('order-modal');
}

function closeOrderForm() {
  hideModal('order-modal');
  /* Réinitialiser l'affichage pour la prochaine ouverture */
  document.getElementById('order-step-form').style.display    = 'block';
  document.getElementById('order-step-confirm').style.display = 'none';
}

function renderOrderSummary() {
  const items = Object.entries(cart).filter(([, qty]) => qty > 0);
  let html = '<strong>Récapitulatif :</strong><br>';
  items.forEach(([id, qty]) => {
    const p = PRODUCTS.find(p => p.id == id);
    if (p) html += '• ' + p.name + ' × ' + qty + ' — ' + (p.price * qty).toLocaleString('fr-FR') + ' FCFA<br>';
  });
  html += '<br><strong>Total : ' + cartTotal().toLocaleString('fr-FR') + ' FCFA</strong>';
  document.getElementById('order-summary').innerHTML = html;
}

function submitOrder() {
  const nameEl    = document.getElementById('o-name');
  const emailEl   = document.getElementById('o-email');
  const phoneEl   = document.getElementById('o-phone');
  const addressEl = document.getElementById('o-address');
  const paymentEl = document.getElementById('o-payment');
  const noteEl    = document.getElementById('o-note');
  const btn       = document.getElementById('order-submit-btn');

  const name    = nameEl.value.trim();
  const email   = emailEl.value.trim();
  const phone   = phoneEl.value.trim();
  const address = addressEl.value.trim();
  const payment = paymentEl.value;
  const note    = noteEl.value.trim();

  /* ── Validation ── */
  if (!name)                              { alert('Veuillez entrer votre nom.');             nameEl.focus();    return; }
  if (!email || !email.includes('@'))     { alert('Veuillez entrer un email valide.');       emailEl.focus();   return; }
  if (!phone || phone.length < 8)         { alert('Numéro de téléphone invalide.');          phoneEl.focus();   return; }
  if (!address)                           { alert('Veuillez entrer votre quartier / ville.'); addressEl.focus(); return; }
  if (!payment)                           { alert('Veuillez choisir un moyen de paiement.'); paymentEl.focus(); return; }

  /* ── Construire le détail commande ── */
  const items = Object.entries(cart).filter(([, qty]) => qty > 0);
  let produitsTexte = '';
  items.forEach(([id, qty]) => {
    const p = PRODUCTS.find(p => p.id == id);
    if (p) produitsTexte += '• ' + p.name + ' × ' + qty + ' = ' + (p.price * qty).toLocaleString('fr-FR') + ' FCFA\n';
  });
  const total = cartTotal().toLocaleString('fr-FR') + ' FCFA';
  const orderId = 'BLG-' + Date.now().toString().slice(-6);

  /* ── Désactiver le bouton pendant l'envoi ── */
  btn.disabled     = true;
  btn.textContent  = '⏳ Envoi en cours...';

  /* ── Sauvegarder localement ── */
  saveOrder({ name, email, phone, address, payment, note, items: Object.assign({}, cart), total: cartTotal(), id: orderId });

  /* ── Construire le HTML du reçu (pour l'email) ── */
  const receiptHtml = buildReceiptHtml({ orderId, date: new Date().toLocaleString('fr-FR'), name, phone, address, payment, note, produitsTexte, total });

  /* ── Paramètres communs ── */
  const baseParams = {
    order_id:       orderId,
    client_name:    name,
    client_email:   email,
    client_phone:   phone,
    client_address: address,
    payment_method: payment,
    produits:       produitsTexte.trim().replace(/\n/g, '\n'),
    total:          total,
    note:           note || '—',
    date:           new Date().toLocaleString('fr-FR'),
    receipt_html:   receiptHtml,
    boutique_email: BOUTIQUE_EMAIL,
  };

  const ejsReady = typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'REMPLACE_PAR_TA_PUBLIC_KEY';

  /* ── Email 1 → Toi (propriétaire) ── */
  const sendToOwner = ejsReady
    ? emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_OWNER, {
        ...baseParams,
        email:    BOUTIQUE_EMAIL,
        to_name:  'Boss Lady Glam',
      }).catch(err => console.error('❌ Email propriétaire:', JSON.stringify(err)))
    : Promise.resolve();

  /* ── Email 2 → Cliente ── */
  const sendToClient = ejsReady
    ? emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_CLIENT, {
        ...baseParams,
        email:    email,
        to_name:  name,
      }).catch(err => console.error('❌ Email cliente:', JSON.stringify(err)))
    : Promise.resolve();

  /* ── Envoi Netlify (backup base de données) ── */
  function submitToNetlify() {
    const formData = new FormData();
    formData.append('form-name',      'commande-blg');
    formData.append('order_id',       orderId);
    formData.append('client_name',    name);
    formData.append('client_email',   email);
    formData.append('client_phone',   phone);
    formData.append('client_address', address);
    formData.append('payment_method', payment);
    formData.append('produits',       produitsTexte);
    formData.append('total',          total);
    formData.append('note',           note || '—');
    return fetch('/', { method: 'POST', body: formData }).catch(() => {});
  }

  Promise.allSettled([sendToOwner, sendToClient, submitToNetlify()])
    .then(() => {
      showConfirmation(name, phone, address, payment, note, produitsTexte, total, orderId);
      [nameEl, emailEl, phoneEl, addressEl, noteEl].forEach(el => el.value = '');
      paymentEl.value = '';
      clearCart();
    })
    .catch(() => {
      showConfirmation(name, phone, address, payment, note, produitsTexte, total, orderId);
      clearCart();
    })
    .finally(() => {
      btn.disabled    = false;
      btn.textContent = '✅ Confirmer ma commande';
    });
}

/* ══════════════════════════════════════
   CONSTRUCTION DU HTML DU REÇU
   (réutilisé pour email + PDF)
══════════════════════════════════════ */
function buildReceiptHtml({ orderId, date, name, phone, address, payment, note, produitsTexte, total }) {
  const lignes = produitsTexte.trim().split('\n').filter(Boolean)
    .map(l => '<tr><td style="padding:8px 0;border-bottom:0.5px solid #f0e8e8;color:#555;font-size:13px;">' + l + '</td></tr>')
    .join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Reçu ${orderId} — Boss Lady Glam</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Jost:wght@300;400;500&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Jost',sans-serif;color:#1a1a1a;background:#fff;}
  .page{max-width:580px;margin:0 auto;padding:48px 40px;}
  .header{text-align:center;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #B8687A;}
  .logo{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:400;letter-spacing:.05em;}
  .logo em{color:#B8687A;font-style:italic;}
  .tagline{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#999;margin-top:4px;}
  .receipt-title{font-size:12px;letter-spacing:.15em;text-transform:uppercase;color:#B8687A;margin-top:14px;font-weight:500;}
  .badge{background:#fdf2f4;border:1px solid #f0d5da;border-radius:10px;padding:14px 18px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center;}
  .badge .num{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600;color:#B8687A;}
  .badge .dt{font-size:11px;color:#999;}
  .stitle{font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:#B8687A;font-weight:500;margin-bottom:8px;}
  .igrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:22px;}
  .iitem{background:#fafafa;border-radius:8px;padding:10px 12px;}
  .ilbl{font-size:8px;letter-spacing:.15em;text-transform:uppercase;color:#bbb;margin-bottom:2px;}
  .ival{font-size:13px;font-weight:500;}
  table{width:100%;border-collapse:collapse;margin-bottom:16px;}
  .trow-total td{padding:12px 0 0;font-size:17px;font-weight:600;color:#B8687A;font-family:'Cormorant Garamond',serif;}
  .foot{margin-top:28px;padding-top:16px;border-top:.5px solid #f0e8e8;text-align:center;}
  .foot p{font-size:11px;color:#bbb;line-height:1.9;}
  .foot strong{color:#B8687A;}
  .merci{font-family:'Cormorant Garamond',serif;font-size:20px;color:#B8687A;font-style:italic;margin-top:8px;}
  .stamp{border:2px solid #B8687A;border-radius:50%;width:80px;height:80px;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:16px auto 0;opacity:.3;}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="logo">Boss Lady <em>Glam</em></div>
    <div class="tagline">Cosmetics · Côte d'Ivoire · Abidjan</div>
    <div class="receipt-title">✦ Reçu de commande ✦</div>
  </div>
  <div class="badge">
    <div>
      <div style="font-size:8px;letter-spacing:.15em;text-transform:uppercase;color:#bbb;margin-bottom:3px;">N° de commande</div>
      <div class="num">${orderId}</div>
    </div>
    <div class="dt">${date}</div>
  </div>
  <div class="stitle">Informations client</div>
  <div class="igrid">
    <div class="iitem"><div class="ilbl">Nom</div><div class="ival">${name}</div></div>
    <div class="iitem"><div class="ilbl">Téléphone</div><div class="ival">${phone}</div></div>
    <div class="iitem"><div class="ilbl">Adresse</div><div class="ival">${address}</div></div>
    <div class="iitem"><div class="ilbl">Paiement</div><div class="ival">${payment}</div></div>
    ${note ? `<div class="iitem" style="grid-column:1/-1"><div class="ilbl">Note</div><div class="ival">${note}</div></div>` : ''}
  </div>
  <div class="stitle">Détail de la commande</div>
  <table>
    ${lignes}
    <tr class="trow-total">
      <td>Total à payer</td>
      <td style="text-align:right">${total}</td>
    </tr>
  </table>
  <div class="foot">
    <div class="stamp"><span style="font-size:18px;">💄</span><span style="font-size:8px;letter-spacing:.1em;text-transform:uppercase;color:#B8687A;margin-top:2px;">Confirmé</span></div>
    <p style="margin-top:14px;">
      Vous serez contactée sur WhatsApp au <strong>${phone}</strong><br>
      pour confirmer la livraison et le paiement.<br><br>
      📞 <strong>0797158857</strong> · 📸 <strong>@boss_lady_glam2026</strong>
    </p>
    <div class="merci">Merci de votre confiance 💄</div>
  </div>
</div>
<script>window.onload=function(){window.print();}<\/script>
</body>
</html>`;
}

function showConfirmation(name, phone, address, payment, note, produitsTexte, total, orderId) {
  const date = new Date().toLocaleString('fr-FR');

  /* ── 1. Afficher la confirmation ── */
  document.getElementById('order-step-form').style.display    = 'none';
  document.getElementById('order-step-confirm').style.display = 'block';

  const produitsHtml = produitsTexte.trim().replace(/\n/g, '<br>');
  document.getElementById('confirm-recap').innerHTML =
    '<strong>N° ' + orderId + '</strong> · ' + date + '<br><br>' +
    produitsHtml +
    '<br><br><strong>Total : ' + total + '</strong><br>' +
    '💳 ' + payment;

  /* ── 2. Construire le message WhatsApp ── */
  const waMsg =
    '🛍️ *Nouvelle commande Boss Lady Glam*\n\n' +
    '🔖 *N° :* ' + orderId + '\n' +
    '📅 *Date :* ' + date + '\n\n' +
    '👤 *Nom :* ' + name + '\n' +
    '📞 *Tél :* ' + phone + '\n' +
    '📍 *Adresse :* ' + address + '\n' +
    '💳 *Paiement :* ' + payment + '\n' +
    (note ? '📝 *Note :* ' + note + '\n' : '') +
    '\n*Produits :*\n' + produitsTexte +
    '\n💰 *TOTAL : ' + total + '*';

  const waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waMsg);

  /* ── 3. Mettre l'URL sur le bouton ── */
  const waBtn = document.getElementById('wa-order-btn');
  if (waBtn) waBtn.href = waUrl;

  /* ── 4. Bouton PDF ── */
  const pdfBtn = document.getElementById('download-receipt-btn');
  if (pdfBtn) {
    pdfBtn.onclick = function() {
      downloadReceiptPDF({ orderId, date, name, phone, address, payment, note, produitsTexte, total });
    };
  }
}

/* ── Gestion clic WhatsApp (marche sur iPhone Safari) ── */
function handleWaClick(el) {
  const url = el.href;
  if (!url || url === '#') return false;
  /* iPhone : location.href est plus fiable que target="_blank" */
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    window.location.href = url;
    return false;
  }
  window.open(url, '_blank');
  return false;
}

/* ══════════════════════════════════════
   TÉLÉCHARGEMENT DU REÇU PDF
══════════════════════════════════════ */
function downloadReceiptPDF(params) {
  const html = buildReceiptHtml(params);
  const win  = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  } else {
    /* Fallback si popups bloquées */
    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'recu-' + params.orderId + '-BossLadyGlam.html';
    a.click();
    URL.revokeObjectURL(url);
  }
}

/* ══════════════════════════════════════
   STOCKAGE COMMANDES
══════════════════════════════════════ */
function getOrders() {
  try { return JSON.parse(localStorage.getItem('blg_orders') || '[]'); } catch { return []; }
}

function saveOrder(order) {
  const orders = getOrders();
  if (!order.id) order.id = 'BLG-' + Date.now().toString().slice(-6);
  order.date   = new Date().toLocaleString('fr-FR');
  order.status = 'En attente';
  orders.unshift(order);
  localStorage.setItem('blg_orders', JSON.stringify(orders));
}

function updateOrderStatus(orderId) {
  const orders = getOrders();
  const o = orders.find(x => x.id === orderId);
  if (o) {
    o.status = o.status === 'En attente' ? 'Livrée ✓' : 'En attente';
    localStorage.setItem('blg_orders', JSON.stringify(orders));
    renderAdminOrders();
    updateAdminStats();
  }
}

/* ══════════════════════════════════════
   ESPACE ADMIN — accès par URL secrète
   Exemple : monsite.netlify.app/#admin-blg2026
   Tu peux changer "blg2026" par ce que tu veux
══════════════════════════════════════ */
const ADMIN_HASH    = 'admin-blg2026';   // ← change ce mot ici si tu veux
const ADMIN_PASSWORD = 'BossGlam@2026'; // ← mot de passe fort

/* Vérifier si l'URL contient le hash secret au chargement */
window.addEventListener('load', () => {
  if (window.location.hash === '#' + ADMIN_HASH) {
    /* Nettoyer l'URL pour ne pas laisser le hash visible */
    history.replaceState(null, '', window.location.pathname);
    openAdminLogin();
  }
});

function openAdminLogin() {
  document.getElementById('admin-login').style.display = 'flex';
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('admin-pwd').focus(), 200);
}

let loginAttempts = 0;
let loginBlocked  = false;
let loginTimer    = null;

function adminLogin() {
  if (loginBlocked) return;

  const pwd        = document.getElementById('admin-pwd').value;
  const lockoutEl  = document.getElementById('admin-lockout');
  const attemptsEl = document.getElementById('admin-attempts');

  if (pwd === ADMIN_PASSWORD) {
    /* Succès */
    loginAttempts = 0;
    document.getElementById('admin-login').style.display = 'none';
    document.getElementById('admin-pwd').value = '';
    lockoutEl.style.display  = 'none';
    attemptsEl.textContent   = '';
    openAdminPanel();

    /* Session : fermeture auto après 15 min sans activité */
    startAdminSessionTimer();

  } else {
    loginAttempts++;
    document.getElementById('admin-pwd').value = '';

    if (loginAttempts >= 5) {
      /* Bloquer 10 minutes */
      loginBlocked = true;
      let remaining = 600;
      lockoutEl.style.display = 'block';
      attemptsEl.textContent  = '';
      loginTimer = setInterval(() => {
        remaining--;
        lockoutEl.textContent = '🔒 Trop de tentatives. Réessayez dans ' + remaining + 's.';
        if (remaining <= 0) {
          clearInterval(loginTimer);
          loginBlocked  = false;
          loginAttempts = 0;
          lockoutEl.style.display = 'none';
        }
      }, 1000);
    } else {
      const left = 5 - loginAttempts;
      attemptsEl.textContent = '❌ Mot de passe incorrect. ' + left + ' tentative(s) restante(s).';
      lockoutEl.style.display = 'none';
    }
  }
}

/* ── Session timer admin ── */
let adminSessionTimer = null;
function startAdminSessionTimer() {
  clearTimeout(adminSessionTimer);
  adminSessionTimer = setTimeout(() => {
    closeAdmin();
    showNotif('⏰ Session admin expirée (15 min).');
  }, 15 * 60 * 1000);
  /* Réinitialiser au moindre clic dans le panel */
  document.getElementById('admin-panel').addEventListener('click', () => {
    clearTimeout(adminSessionTimer);
    startAdminSessionTimer();
  }, { once: true });
}

function openAdminPanel() {
  renderAdminOrders();
  renderAdminProducts();
  updateAdminStats();
  showModal('admin-panel');
}

function closeAdmin() {
  hideModal('admin-panel');
  clearTimeout(adminSessionTimer);
}

function updateAdminStats() {
  const orders  = getOrders();
  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  document.getElementById('stat-orders').textContent  = orders.length;
  document.getElementById('stat-revenue').textContent = revenue.toLocaleString('fr-FR') + ' FCFA';
}

function renderAdminOrders() {
  const orders   = getOrders();
  const list     = document.getElementById('orders-list');
  const noOrders = document.getElementById('no-orders');

  if (orders.length === 0) {
    list.innerHTML        = '';
    noOrders.style.display = 'block';
    return;
  }
  noOrders.style.display = 'none';

  list.innerHTML = orders.map(o => {
    const itemsText = Object.entries(o.items || {}).map(([id, qty]) => {
      const p = PRODUCTS.find(p => p.id == id);
      return p ? p.name + ' ×' + qty : '';
    }).filter(Boolean).join(', ');

    return '<div class="admin-order-card">' +
      '<div class="aoc-head">' +
        '<span class="aoc-id">' + o.id + '</span>' +
        '<span class="aoc-status ' + (o.status === 'Livrée ✓' ? 'livree' : '') + '" ' +
              'onclick="updateOrderStatus(\'' + o.id + '\')">' + o.status + '</span>' +
      '</div>' +
      '<strong>' + o.name + '</strong> · 📞 ' + o.phone + '<br>' +
      '📍 ' + o.address + ' · 💳 ' + o.payment + '<br>' +
      '🛍️ ' + itemsText + '<br>' +
      '💰 <strong>' + (o.total || 0).toLocaleString('fr-FR') + ' FCFA</strong> · 🕐 ' + o.date +
      (o.note ? '<br>📝 ' + o.note : '') +
      '</div>';
  }).join('');
}

function renderAdminProducts() {
  const container = document.getElementById('products-manager');
  container.innerHTML = PRODUCTS.map(p =>
    '<div class="pm-item">' +
      '<div class="pm-dot" style="background:' + p.color + ';"></div>' +
      '<div class="pm-info">' +
        '<div class="pm-name">' + p.name + '</div>' +
        '<div class="pm-price">' + p.price.toLocaleString('fr-FR') + ' FCFA</div>' +
      '</div>' +
      '<button class="pm-edit" onclick="editProduct(' + p.id + ')">✏️ Modifier le prix</button>' +
    '</div>'
  ).join('');
}

function editProduct(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return;
  const newPrice = prompt('Nouveau prix pour "' + p.name + '" (FCFA) :', p.price);
  if (newPrice && !isNaN(newPrice) && parseInt(newPrice) > 0) {
    p.price = parseInt(newPrice);
    renderAdminProducts();
    showNotif('✅ Prix mis à jour : ' + p.name);
  }
}

function exportOrders() {
  const orders = getOrders();
  if (orders.length === 0) { alert('Aucune commande à exporter.'); return; }

  let csv = 'ID,Date,Nom,Téléphone,Adresse,Paiement,Produits,Total,Statut\n';
  orders.forEach(o => {
    const itemsText = Object.entries(o.items || {}).map(([id, qty]) => {
      const p = PRODUCTS.find(p => p.id == id);
      return p ? p.name + ' x' + qty : '';
    }).filter(Boolean).join(' | ');
    csv += o.id + ',' + o.date + ',"' + o.name + '","' + o.phone + '","' + o.address +
           '","' + o.payment + '","' + itemsText + '",' + o.total + ',' + o.status + '\n';
  });

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'commandes_boss_lady_glam.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function showAdminTab(tab) {
  document.getElementById('admin-orders').style.display   = tab === 'orders'   ? 'block' : 'none';
  document.getElementById('admin-products').style.display = tab === 'products' ? 'block' : 'none';
  document.querySelectorAll('.atab').forEach((el, i) => {
    el.classList.toggle('active',
      (i === 0 && tab === 'orders') || (i === 1 && tab === 'products'));
  });
}

/* ══════════════════════════════════════
   UTILITAIRES MODALS
══════════════════════════════════════ */
function showModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
}
function hideModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; document.body.style.overflow = ''; }
}

/* Fermer en cliquant sur le fond */
['cart-modal', 'order-modal', 'admin-login', 'admin-panel'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', e => { if (e.target === el) hideModal(id); });
});

/* ══════════════════════════════════════
   NOTIFICATION
══════════════════════════════════════ */
function showNotif(msg) {
  const notif = document.getElementById('notif');
  notif.textContent  = msg;
  notif.style.display = 'block';
  clearTimeout(notif._timer);
  notif._timer = setTimeout(() => { notif.style.display = 'none'; }, 2800);
}

/* ══════════════════════════════════════
   NEWSLETTER
══════════════════════════════════════ */
function subscribeNewsletter() {
  const input = document.getElementById('newsletter-email');
  const email = input.value.trim();
  if (!email || !email.includes('@') || !email.includes('.')) {
    alert('Veuillez entrer une adresse email valide.');
    return;
  }
  alert('Merci ! Vous êtes maintenant inscrite à la newsletter Boss Lady Glam 💄');
  input.value = '';
}

/* ══════════════════════════════════════
   CAROUSEL GALERIE AUTOMATIQUE
══════════════════════════════════════ */
(function() {
  const strip  = document.getElementById('gstrip');
  const dotsEl = document.getElementById('gcarousel-dots');
  if (!strip || !dotsEl) return;

  const items      = strip.querySelectorAll('.gitem');
  const total      = items.length;
  let   current    = 0;
  let   autoTimer  = null;
  let   perView    = window.innerWidth <= 600 ? 2 : 4;

  const steps = total - perView + 1; // nombre de positions possibles

  /* ── Créer les dots ── */
  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i < steps; i++) {
      const btn = document.createElement('button');
      btn.className = 'gdot' + (i === 0 ? ' active' : '');
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    }
  }

  /* ── Aller à un slide ── */
  function goTo(index) {
    current = ((index % steps) + steps) % steps;

    /* Calcul du décalage en px */
    const itemW  = items[0].offsetWidth + 8; /* largeur + gap */
    strip.style.transform = 'translateX(-' + (current * itemW) + 'px)';

    /* Mettre à jour les dots */
    dotsEl.querySelectorAll('.gdot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  /* ── Autoplay toutes les 3 secondes ── */
  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 3000);
  }

  /* ── Pause au survol ── */
  strip.addEventListener('mouseenter', () => clearInterval(autoTimer));
  strip.addEventListener('mouseleave', startAuto);

  /* ── Swipe tactile ── */
  let touchStartX = 0;
  strip.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  strip.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
    startAuto();
  });

  /* ── Recalcul au resize ── */
  window.addEventListener('resize', () => {
    perView = window.innerWidth <= 600 ? 2 : 4;
    buildDots();
    goTo(0);
  });

  /* ── Init ── */
  buildDots();
  startAuto();
})();
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ══════════════════════════════════════
   ANIMATION FADE-IN AU SCROLL
══════════════════════════════════════ */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.pcard, .bitem, .tcard').forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

/* ══════════════════════════════════════
   LECTEUR VIDÉO
══════════════════════════════════════ */
const video   = document.getElementById('marketing-video');
const overlay = document.getElementById('video-overlay');
const playBtn = document.getElementById('play-btn');

if (video && overlay && playBtn) {
  playBtn.addEventListener('click', e => { e.stopPropagation(); startVideo(); });
  overlay.addEventListener('click', () => { startVideo(); });
  video.addEventListener('click', () => {
    if (!video.paused) { video.pause(); overlay.classList.remove('hidden'); }
  });

  new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        video.muted = true;
        video.play().then(() => overlay.classList.add('hidden')).catch(() => {});
      } else {
        video.pause();
        overlay.classList.remove('hidden');
      }
    });
  }, { threshold: 0.5 }).observe(video);
}

function startVideo() {
  video.muted = false;
  video.play()
    .then(() => overlay.classList.add('hidden'))
    .catch(() => { video.muted = true; video.play(); overlay.classList.add('hidden'); });
}