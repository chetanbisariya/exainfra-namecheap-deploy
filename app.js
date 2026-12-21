/**
 * ExaInfra Technologies — App Publication Studio & Digital Services
 * Handles mobile navigation, toast alerts, and Support Desk form submission (api/contact.php).
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Toast Notification System
  function showToast(message, type = 'emerald') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(30px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 4000);
  }
  window.showToast = showToast;

  // 2. Mobile Navigation Drawer
  const btnMobileToggle = document.getElementById('btnMobileToggle');
  const btnMobileClose = document.getElementById('btnMobileClose');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');

  function openMobileNav() {
    if (mobileNavDrawer) mobileNavDrawer.classList.add('active');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.add('active');
    if (btnMobileToggle) btnMobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (mobileNavDrawer) mobileNavDrawer.classList.remove('active');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.remove('active');
    if (btnMobileToggle) btnMobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  window.openMobileNav = openMobileNav;
  window.closeMobileNav = closeMobileNav;

  if (btnMobileToggle) btnMobileToggle.addEventListener('click', openMobileNav);
  if (btnMobileClose) btnMobileClose.addEventListener('click', closeMobileNav);
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', closeMobileNav);

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => closeMobileNav());
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileNav();
    }
  });

  // 3. Support & Contact Form Handler (api/contact.php)
  const formContactUs = document.getElementById('formContactUs');
  if (formContactUs) {
    const params = new URLSearchParams(window.location.search);
    const subjectParam = params.get('subject');
    const subjectSelect = document.getElementById('contactSubject');
    if (subjectParam && subjectSelect) {
      const opt = document.createElement('option');
      opt.value = subjectParam;
      opt.textContent = subjectParam;
      opt.selected = true;
      subjectSelect.prepend(opt);
    }

    formContactUs.addEventListener('submit', async (e) => {
      e.preventDefault();

      const honey = document.getElementById('contactHoney');
      if (honey && honey.value.trim() !== '') {
        return;
      }

      const nameEl = document.getElementById('contactName');
      const emailEl = document.getElementById('contactEmail');
      const messageEl = document.getElementById('contactMessage');
      const btnSubmit = document.getElementById('btnSubmitContact');
      const feedbackEl = document.getElementById('contactFeedback');

      const name = nameEl ? nameEl.value.trim() : '';
      const email = emailEl ? emailEl.value.trim() : '';
      const subject = subjectSelect ? subjectSelect.value : 'App Support & Digital Services Inquiry';
      const message = messageEl ? messageEl.value.trim() : '';

      if (!name || !email || !message) {
        showToast('Please fill in all required fields.', 'crimson');
        return;
      }

      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span>Transmitting Request...</span>';
      }

      try {
        const res = await fetch('api/contact.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, subject, message })
        });

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Static preview mode');
        }

        const data = await res.json();
        if (res.ok && data.status === 'success') {
          showToast(data.message || 'Support request transmitted to contact@exainfra.in.', 'emerald');
          if (feedbackEl) {
            feedbackEl.style.display = 'block';
            feedbackEl.style.background = 'var(--emerald-light)';
            feedbackEl.style.color = '#065F46';
            feedbackEl.style.border = '1px solid var(--emerald-border)';
            feedbackEl.textContent = data.message || 'Your message has been securely transmitted.';
          }
          formContactUs.reset();
        } else {
          throw new Error(data.message || 'Submission failed.');
        }
      } catch (err) {
        showToast('Please email support@exainfra.in or contact@exainfra.in directly.', 'saffron');
        if (feedbackEl) {
          feedbackEl.style.display = 'block';
          feedbackEl.style.background = 'var(--saffron-light)';
          feedbackEl.style.color = '#92400E';
          feedbackEl.style.border = '1px solid var(--saffron-border)';
          feedbackEl.innerHTML =
            'Direct mail server unavailable in static preview. Reach us anytime at <a href="mailto:support@exainfra.in" style="text-decoration:underline; font-weight:700;">support@exainfra.in</a> or <a href="mailto:contact@exainfra.in" style="text-decoration:underline; font-weight:700;">contact@exainfra.in</a>.';
        }
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span>Transmit Support Request &rarr;</span>';
        }
      }
    });
  }
});
