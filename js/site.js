document.addEventListener('DOMContentLoaded', function(){
  const loading = document.getElementById('loadingScreen');
  const bar = loading ? loading.querySelector('.progress-bar') : null;
  if (loading && bar) {
    let p = 0;
    const tick = setInterval(()=>{ p = Math.min(90, p + 4); bar.style.width = p+'%'; }, 80);
    window.addEventListener('load', function(){ clearInterval(tick); bar.style.width = '100%'; setTimeout(()=> loading.classList.add('hidden'), 300); });
  }

  const cartCountEl = document.getElementById('cart-count');
  const updateCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('legendsCart')||'[]');
      const total = cart.reduce((t,i)=>t+(i.quantity||0),0);
      if (cartCountEl) cartCountEl.textContent = total;
    } catch(_) {}
  };
  updateCount();
  window.addEventListener('storage', (e) => { if (e.key==='legendsCart') updateCount(); });

  // Mobile navigation: hamburger toggle and close-on-link
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      // Toggle nav open/close on all viewports
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Navbar shadow on scroll for better mobile perception
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      if (window.scrollY > 100) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Inject WhatsApp floating button across pages
  (function ensureWhatsAppFloat(){
    if (!document.getElementById('whatsapp-float')) {
      const a = document.createElement('a');
      a.id = 'whatsapp-float';
      a.className = 'whatsapp-float';
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = '<i class="fab fa-whatsapp"></i>';
      document.body.appendChild(a);
      const style = document.createElement('style');
      style.textContent = '.whatsapp-float{position:fixed;right:16px;bottom:16px;background:#25D366;color:#fff;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 16px rgba(0,0,0,.2);z-index:1000;text-decoration:none} .whatsapp-float i{font-size:1.5rem;} .whatsapp-float:hover{filter:brightness(1.1);}';
      document.head.appendChild(style);
    }
    const btn = document.getElementById('whatsapp-float');
    if (btn) {
      const cart = getSafeCart();
      const count = cart.reduce((t,i)=>t+(i.quantity||0),0);
      const msg = count>0 ? `Hello Legends Rooftop, I want to order ${count} item(s).` : `Hello Legends Rooftop, I\'d like to order or book.`;
      btn.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    }
  })();

  // Make footer social links clickable
  (function wireSocialLinks(){
    const map = {
      'fa-facebook-f': 'https://facebook.com/LegendsRooftop',
      'fa-instagram': 'https://instagram.com/legendsrooftop',
      'fa-twitter': 'https://x.com/LegendsRooftop',
      'fa-whatsapp': 'https://wa.me/?text=' + encodeURIComponent('Hello Legends Rooftop')
    };
    document.querySelectorAll('.social-link').forEach(a => {
      const icon = a.querySelector('i');
      if (!icon) return;
      for (const cls of icon.classList) {
        if (map[cls]) { a.href = map[cls]; a.target = '_blank'; a.rel = 'noopener'; break; }
      }
    });
  })();

  function getSafeCart(){ try { return JSON.parse(localStorage.getItem('legendsCart')||'[]'); } catch(_) { return []; } }
});
