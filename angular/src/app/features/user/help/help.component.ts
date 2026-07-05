import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'rw-help',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="page-body">
  <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:16px" class="help-grid">
    <div class="card">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px">
        <div style="background:var(--green-light);width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
        <div><h2 style="margin-bottom:2px">Frequently Asked Questions</h2><p class="text-muted text-sm">Quick answers to common questions.</p></div>
      </div>
      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
      @for(faq of faqs; track faq.q; let i = $index) {
        <div style="border-bottom:1px solid var(--border)">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;cursor:pointer;font-weight:500" (click)="toggle(i)">
            <span>{{ faq.q }}</span>
            <svg [style.transform]="open()[i] ? 'rotate(180deg)' : ''" style="transition:transform .2s;flex-shrink:0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          @if(open()[i]) { <div style="padding:0 0 14px;color:var(--text-secondary);font-size:13px;line-height:1.7">{{ faq.a }}</div> }
        </div>
      }
      <div class="mt-16 text-sm text-muted">Still need help? <a href="#" class="text-green" style="font-weight:600">Contact our support team.</a></div>
    </div>

    <div class="card">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px">
        <div style="background:var(--green-light);width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 5.61 5.61l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
        <div><h2 style="margin-bottom:2px">Contact Us</h2><p class="text-muted text-sm">We're here to help.</p></div>
      </div>
      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
      @for(c of contacts; track c.label) {
        <div style="display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-bottom:1px solid var(--border)">
          <div style="width:38px;height:38px;border-radius:10px;background:var(--green-light);display:flex;align-items:center;justify-content:center;flex-shrink:0"><span [innerHTML]="c.icon"></span></div>
          <div><b>{{ c.label }}</b><div><a [href]="c.href" class="text-green">{{ c.value }}</a></div><div class="text-muted text-sm">{{ c.sub }}</div></div>
        </div>
      }
      <div style="padding-top:14px">
        <b>Registered Office</b>
        <div class="text-muted text-sm mt-4">RetireWise Financial Services Pvt. Ltd.<br>1st Floor, Prestige Tech Park,<br>Marathahalli Outer Ring Road,<br>Bengaluru – 560103, Karnataka, India</div>
      </div>
    </div>
  </div>
</div>
  `
})
export class HelpComponent {
  open = signal<boolean[]>(new Array(8).fill(false));

  toggle(i: number) { this.open.update(arr => { const n = [...arr]; n[i] = !n[i]; return n; }); }

  faqs = [
    { q: 'How is my monthly SIP contribution calculated?', a: 'Using the formula: Monthly Investment = (C × r) / ((1+r)^n − 1), where C is desired corpus, r is monthly rate, and n is total months to retirement.' },
    { q: 'Are my investments secure?', a: 'Yes. Your investments are managed by SEBI-registered Asset Managers under licensed Trustees in a regulated Trust structure.' },
    { q: 'Can I withdraw my money before retirement?', a: 'Early withdrawals are allowed under specific conditions. They incur an applicable penalty and require Trustee approval.' },
    { q: 'How can I update my KYC details?', a: 'Go to Bank Details & KYC in the sidebar. Upload new documents and submit for re-verification (1–2 business days).' },
    { q: 'How do I nominate someone?', a: 'Navigate to Bank Details → Step 3 (Nominee Details). You can add a nominee with relationship and allocation percentage.' },
    { q: 'How is the estimated retirement corpus calculated?', a: 'The calculator uses compound interest on current savings plus future value of SIP contributions, adjusted for inflation.' },
    { q: 'When will I receive my withdrawal amount?', a: 'After Trustee approval (2–3 business days), transfer to your verified bank account within 5–7 business days.' },
    { q: 'Where can I view my transaction history?', a: 'Go to Transactions in the sidebar. Filter by type, status, and date range.' },
  ];

  contacts = [
    { label: 'Email', value: 'support@retirewise.in', href: 'mailto:support@retirewise.in', sub: 'We aim to reply within 24 hours.', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8l10 7 10-7"/></svg>` },
    { label: 'Phone', value: '+91 80 1234 5678', href: 'tel:+918012345678', sub: 'Mon–Fri, 9:00 AM – 6:00 PM IST', icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07"/></svg>` },
  ];
}
