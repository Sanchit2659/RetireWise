/* Injects Trustee sidebar + header */
(function() {
  const path = location.pathname.split('/').pop() || 'dashboard.html';
  function navItem(href, label) {
    const active = path === href ? 'active' : '';
    return `<a href="${href}" class="nav-item ${active}"><span>${label}</span></a>`;
  }
  const sidebar = `
<aside class="sidebar">
  <a href="dashboard.html" class="sidebar-logo" style="font-size:16px">
    <svg width="28" height="28" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="8" fill="#E8F5E9"/><path d="M8 30 L20 12 L32 30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M14 30 V22 H26 V30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/></svg>
    <span style="font-weight:800;color:#2E7D32">RetireWise</span>
    <span style="font-size:10px;background:#1B5E20;color:#fff;padding:2px 6px;border-radius:4px;margin-left:4px">TRUSTEE</span>
  </a>
  <nav class="sidebar-nav">
    ${navItem('dashboard.html','Dashboard')}
    ${navItem('oversight.html','Investment Oversight')}
    ${navItem('contributions.html','Contribution Monitor')}
    ${navItem('reports.html','Reports & Audits')}
    ${navItem('administration.html','Administration')}
    ${navItem('support-tickets.html','Support Tickets')}
  </nav>
  <div class="sidebar-footer">
    <a href="../trustee/login.html" class="nav-item" style="color:#D32F2F" onclick="sessionStorage.removeItem('rw_trustee')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      <span>Logout</span>
    </a>
  </div>
</aside>`;
  const header = `
<header class="app-header">
  <div class="header-left"><button class="hamburger" onclick="toggleSidebar()"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button></div>
  <div class="header-right">
    <div class="avatar" style="background:#1B5E20">TR</div>
    <span class="user-name">Trustee</span>
  </div>
</header>`;
  document.getElementById('app-sidebar').innerHTML = sidebar;
  document.getElementById('app-header').innerHTML = header;
})();
