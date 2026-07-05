/* ============================================================
   RetireWise – Shared JS Utilities
   ============================================================ */

/* Format Indian currency */
function formatINR(n) {
  if (n === null || n === undefined) return '₹0';
  return '₹\u00A0' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* Toggle notification panel */
function toggleNotif() {
  const panel = document.getElementById('notifPanel');
  if (panel) panel.classList.toggle('open');
}
document.addEventListener('click', function(e) {
  const panel = document.getElementById('notifPanel');
  if (!panel) return;
  if (!e.target.closest('.notif-btn') && !e.target.closest('#notifPanel')) {
    panel.classList.remove('open');
  }
});

/* Active nav link highlighting */
(function() {
  const path = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item').forEach(function(el) {
    const href = el.getAttribute('href');
    if (href && (href === path || path.startsWith(href.replace('.html','')))) {
      el.classList.add('active');
    }
  });
})();

/* Simple toast */
function showToast(msg, type) {
  let t = document.getElementById('__toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '__toast';
    t.style.cssText = 'position:fixed;bottom:24px;right:24px;padding:12px 20px;border-radius:8px;font-size:14px;font-weight:600;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.18);transition:opacity .3s;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.background = type === 'error' ? '#D32F2F' : '#2E7D32';
  t.style.color = '#fff';
  t.style.opacity = '1';
  clearTimeout(t._timer);
  t._timer = setTimeout(function() { t.style.opacity = '0'; }, 3000);
}

/* Mobile sidebar with overlay */
function toggleSidebar() {
  const sb = document.querySelector('.sidebar');
  if (!sb) return;
  sb.classList.toggle('open');
  // Create overlay if needed
  let ov = document.getElementById('__sidebarOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = '__sidebarOverlay';
    ov.className = 'sidebar-overlay';
    ov.onclick = function() { sb.classList.remove('open'); ov.classList.remove('open'); };
    document.body.appendChild(ov);
  }
  ov.classList.toggle('open', sb.classList.contains('open'));
}
