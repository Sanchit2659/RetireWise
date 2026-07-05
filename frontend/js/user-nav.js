/* Injects User sidebar + header into any user page */
(function() {
  const user = JSON.parse(sessionStorage.getItem('rw_user') || '{"name":"Nilanjana Chakraborty","initials":"NC"}');
  const path = location.pathname.split('/').pop() || 'dashboard.html';

  function navItem(href, icon, label) {
    const active = path === href ? 'active' : '';
    return `<a href="${href}" class="nav-item ${active}">${icon}<span>${label}</span></a>`;
  }

  const icons = {
    dash: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    profile: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    bank: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/><line x1="12" y1="12" x2="12" y2="16"/></svg>`,
    kyc: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    goal: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    withdraw: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/></svg>`,
    txn: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    portfolio: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    calc: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>`,
    help: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    logout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  };

  const sidebar = `
<aside class="sidebar">
  <a href="dashboard.html" class="sidebar-logo">
    <svg width="28" height="28" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="8" fill="#E8F5E9"/><path d="M8 30 L20 12 L32 30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M14 30 V22 H26 V30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/></svg>
    <span style="font-size:18px;font-weight:800;color:#2E7D32;">RetireWise</span>
  </a>
  <nav class="sidebar-nav">
    ${navItem('dashboard.html', icons.dash, 'Dashboard')}
    ${navItem('profile.html', icons.profile, 'Profile Settings')}
    ${navItem('bank-details.html', icons.bank, 'Bank Details & KYC')}
    ${navItem('investment-goals.html', icons.goal, 'Investment Goals')}
    ${navItem('withdrawal.html', icons.withdraw, 'Withdrawal Request')}
    ${navItem('transactions.html', icons.txn, 'Transactions')}
    ${navItem('portfolio.html', icons.portfolio, 'EPFO Portfolio')}
    ${navItem('retirement-calculator.html', icons.calc, 'Retirement Calculator')}
    ${navItem('help.html', icons.help, 'Help & Support')}
  </nav>
  <div class="sidebar-footer">
    <a href="../login.html" class="nav-item" style="color:#D32F2F;" onclick="sessionStorage.clear()">
      ${icons.logout}<span>Logout</span>
    </a>
  </div>
</aside>`;

  const header = `
<header class="app-header">
  <div class="header-left">
    <button class="hamburger" onclick="toggleSidebar()">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
  </div>
  <div class="header-right">
    <button class="notif-btn" onclick="toggleNotif()">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      <span class="notif-badge">3</span>
    </button>
    <div id="notifPanel" class="notif-panel">
      <div class="notif-header"><span>Notifications</span><a href="#" style="font-size:12px;font-weight:400">Mark all as read</a></div>
      <div class="notif-item"><div class="notif-dot"></div><div><b>KYC Verification Complete</b><p class="text-muted text-sm">Your onboarding profile has been CKYC verified successfully.</p><p class="text-muted text-sm">02 Jul, 14:42</p></div></div>
      <div class="notif-item"><div class="notif-dot"></div><div><b>SIP Contribution Successful</b><p class="text-muted text-sm">Your SIP of ₹10,000 has been processed successfully.</p><p class="text-muted text-sm">01 Jul, 10:15</p></div></div>
      <div class="notif-item" style="border:none"><div style="width:8px;height:8px;border-radius:50%;background:#ccc;margin-top:4px;flex-shrink:0"></div><div><b>Market Update</b><p class="text-muted text-sm">Markets closed higher today. Check your portfolio performance.</p><p class="text-muted text-sm">30 Jun, 18:30</p></div></div>
      <div class="notif-footer"><a href="notifications.html">View all notifications ›</a></div>
    </div>
    <div class="user-dropdown">
      <div class="avatar">${user.initials || 'NC'}</div>
      <span class="user-name">${user.name || 'User'}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </div>
  </div>
</header>`;

  document.getElementById('app-sidebar').innerHTML = sidebar;
  document.getElementById('app-header').innerHTML = header;
})();
