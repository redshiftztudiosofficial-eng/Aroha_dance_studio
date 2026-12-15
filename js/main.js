// Aroha workshop portal — behaviour shared by all pages.
// ---- Settings (placeholders: replace when real details are ready) ----
const WHATSAPP_NUMBER = "918138882906"; // studio WhatsApp, country code first, no +
const UPI = { pa: '9207512683@ybl', pn: 'MITHILA VENUGOPAL', am: '699.00', cu: 'INR', tn: 'Aroha Dance Workshop' }; // also update assets/upi-qr.png and the ID in index.html

{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const page = document.body.dataset.page;

$$('.year').forEach(el => el.textContent = new Date().getFullYear());

/* ---------- nav ---------- */
const nav = $('#nav'), links = $('#links');
$('#burger').onclick = () => links.classList.toggle('open');
links.onclick = e => { if (e.target.tagName === 'A') links.classList.remove('open') };
if (page !== 'home') nav.classList.add('solid');

/* ---------- home: nav background + active link ---------- */
if (page === 'home') {
  const solid = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();

  // Highlight the nav link of the section in view.
  const navLinks = $$('.links a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id)) }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'enroll', 'location', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el) });
}

/* ---------- enroll: validate, send to WhatsApp, go to thanks ---------- */
const form = $('#enroll-form');
if (form) {
  const f = { name: form.name, mobile: form.mobile, place: form.place };
  const err = (k, m) => { form.querySelector(`.error[data-for="${k}"]`).textContent = m; f[k].setAttribute('aria-invalid', m ? 'true' : 'false') };
  const valid = {
    name: v => v.trim().length >= 2,
    mobile: v => /^[6-9]\d{9}$/.test(v.replace(/\s+/g, '')),
    place: v => v.trim().length >= 2
  };
  const prog = $('#qprog');
  const update = () => { const n = Object.keys(f).filter(k => valid[k](f[k].value)).length; prog.style.width = (n / 3 * 100) + '%' };
  f.mobile.addEventListener('input', () => { f.mobile.value = f.mobile.value.replace(/\D/g, '').slice(0, 10) });
  Object.values(f).forEach(i => i.addEventListener('input', () => { update(); if (i.getAttribute('aria-invalid') === 'true') err(i.name, '') }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    if (!valid.name(f.name.value)) { err('name', 'Please enter your name.'); ok = false } else err('name', '');
    if (!valid.mobile(f.mobile.value)) { err('mobile', 'Enter a valid 10-digit mobile number.'); ok = false } else err('mobile', '');
    if (!valid.place(f.place.value)) { err('place', 'Please enter your place / location.'); ok = false } else err('place', '');
    if (!ok) { form.querySelector('[aria-invalid=true]').focus(); return }

    const name = f.name.value.trim(), mobile = f.mobile.value, place = f.place.value.trim();
    const msg = [
      '*New Workshop Enrollment* ✦',
      'First Ever Dance Workshop at AROHA',
      'Sun, 10 Jan 2027 · 2:30 – 5:00 PM',
      'Aroha Dance Studio, Edappally, Unnichira',
      'Workshop fee: ₹699',
      '',
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Place: ${place}`
    ].join('\n');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    location.href = `thanks.html?name=${encodeURIComponent(name)}`;
  });

  const cp = $('#copyupi');
  cp.onclick = async () => { try { await navigator.clipboard.writeText($('#upi').textContent.trim()); cp.textContent = 'Copied ✓' } catch (e) { cp.textContent = 'Copy failed — select the ID' } setTimeout(() => cp.textContent = 'Copy UPI ID', 2000) };
}

/* ---------- pay: tap the QR or UPI ID to open a payment app with the fee filled in ---------- */
const payEls = $$('[data-pay]');
if (payEls.length) {
  const query = Object.entries(UPI).map(([k, v]) => k + '=' + (k === 'pa' ? v : encodeURIComponent(v))).join('&');
  const APPS = { upi: 'upi://pay?', gpay: 'gpay://upi/pay?', phonepe: 'phonepe://pay?', paytm: 'paytmmp://pay?' };
  const android = /Android/i.test(navigator.userAgent);
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const pick = $('#paypick'), help = $('#payhelp');
  // The page can't tell whether an app opened or accepted the payment, so always offer the manual route.
  const offerHelp = () => setTimeout(() => { help.hidden = false }, 2500);

  if (android || ios) {
    $('.paybtn').hidden = false;
    payEls.forEach(el => {
      el.href = APPS.upi + query;
      el.addEventListener('click', e => { if (ios) { e.preventDefault(); pick.showModal() } else offerHelp() });
    });
    pick.querySelectorAll('[data-app]').forEach(a => {
      a.href = APPS[a.dataset.app] + query;
      a.addEventListener('click', () => { pick.close(); offerHelp() });
    });
    $('#paypick-x').onclick = () => pick.close();
    pick.addEventListener('click', e => { if (e.target === pick) pick.close() });
  }
}

/* ---------- thanks: name + falling petals ---------- */
if (page === 'thanks') {
  const name = new URLSearchParams(location.search).get('name');
  if (name) $('#who').textContent = ', ' + name.trim().split(/\s+/)[0];
  if (!RM) for (let i = 0; i < 40; i++) { const p = document.createElement('i'); p.className = 'petal'; p.style.left = Math.random() * 100 + 'vw'; p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px'); p.style.animationDuration = (2.5 + Math.random() * 2.5) + 's'; p.style.animationDelay = Math.random() * .8 + 's'; p.style.opacity = .6 + Math.random() * .4; document.body.appendChild(p); setTimeout(() => p.remove(), 6000) }
}
}
