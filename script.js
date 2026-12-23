/* Prairie AI Consulting: draft site interactions (vanilla JS, no tracking) */
(function () {
  'use strict';

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.nav') && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- Fade-in on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- FAQ accordion ---------- */
  var accButtons = Array.prototype.slice.call(document.querySelectorAll('.acc-btn'));
  accButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.closest('.acc-item').classList.toggle('open', !open);
    });
    btn.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown') next = accButtons[(i + 1) % accButtons.length];
      if (e.key === 'ArrowUp') next = accButtons[(i - 1 + accButtons.length) % accButtons.length];
      if (e.key === 'Home') next = accButtons[0];
      if (e.key === 'End') next = accButtons[accButtons.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });
  });

  /* ---------- Interactive tool ---------- */
  var INDUSTRIES = {
    concrete:   { label: 'Concrete / construction trades', short: 'concrete and construction' },
    salon:      { label: 'Salon / beauty', short: 'salon and beauty' },
    restaurant: { label: 'Restaurant / bar / event venue', short: 'restaurant, bar, and event' },
    retail:     { label: 'Retail', short: 'retail' },
    sales:      { label: 'Sales / advertising', short: 'sales and advertising' },
    auto:       { label: 'Auto', short: 'auto' },
    ag:         { label: 'Ag', short: 'ag' },
    other:      { label: 'Other', short: 'small business' }
  };

  var HEADACHES = {
    questions: 'Answering the same customer questions',
    followups: 'Chasing leads and follow-ups',
    writing:   'Writing quotes, proposals, and emails',
    leads:     'Finding new customers',
    records:   'Keeping records organized'
  };
  var HEADACHE_ORDER = ['questions', 'followups', 'writing', 'leads', 'records'];

  /* Example ideas only. Qualitative, no numbers or results. */
  var IDEAS = {
    concrete: {
      questions: { title: 'Job-question answer drafts', text: 'An assistant loaded with your services, service area, and common answers drafts replies to questions like "Do you do stamped?" or "When can you pour?" for you to review.' },
      followups: { title: 'Estimate follow-up drafts', text: 'Keep a simple list of estimates you sent. The assistant drafts a friendly check-in for each one that has gone quiet, and you decide what goes out.' },
      writing:   { title: 'Quote drafts from job notes', text: 'Type or paste your site notes and measurements, and get a first-draft quote or proposal in your wording, ready for you to check the numbers.' },
      leads:     { title: 'Builder and contractor lead list', text: 'Put together an organized list of local builders, remodelers, and property managers who may need concrete work, with notes on who to contact.' },
      records:   { title: 'Job and customer tracker', text: 'Turn scattered notes, texts, and photos into one organized job log with customer details, job status, and next steps.' }
    },
    salon: {
      questions: { title: 'Service and booking answer drafts', text: 'Draft replies to common questions about services, prices, hours, and how to book, using your own service menu.' },
      followups: { title: 'Rebooking and reminder drafts', text: 'Draft friendly rebooking notes and appointment reminders for clients, ready for you to send.' },
      writing:   { title: 'Social posts and client emails', text: 'Turn a few notes into draft posts, promotions, or client emails in your salon\'s voice.' },
      leads:     { title: 'Local partnership ideas list', text: 'Build a list of nearby businesses, like bridal shops or gyms, that could be good partners for cross-promotion.' },
      records:   { title: 'Client notes organizer', text: 'Keep client preferences, color formulas, and visit notes organized so they\'re easy to find next time.' }
    },
    restaurant: {
      questions: { title: 'Menu and event question drafts', text: 'Draft answers to questions about hours, menus, private rooms, catering, and booking an event, based on your own info.' },
      followups: { title: 'Event inquiry follow-ups', text: 'Track event and catering inquiries and get follow-up drafts ready for anyone who hasn\'t replied.' },
      writing:   { title: 'Event proposal drafts', text: 'Turn an event inquiry into a first-draft proposal or confirmation email with the details filled in for you to check.' },
      leads:     { title: 'Group and corporate event list', text: 'Build an organized list of local businesses and organizations that book holiday parties, meetings, or group events.' },
      records:   { title: 'Event calendar and details log', text: 'Keep event dates, headcounts, menus, and special requests in one organized place.' }
    },
    retail: {
      questions: { title: 'Product and store question drafts', text: 'Draft replies to common questions about products, sizes, hours, and returns, using your own store info.' },
      followups: { title: 'Customer follow-up drafts', text: 'Draft thank-you notes, special-order updates, and follow-ups for customers who asked about an item.' },
      writing:   { title: 'Product descriptions and posts', text: 'Turn a few product details into draft descriptions, emails, and social posts for you to edit.' },
      leads:     { title: 'Local customer and partner list', text: 'Build a list of local businesses, offices, or groups that might buy from you or partner on promotions.' },
      records:   { title: 'Inventory and order notes', text: 'Organize special orders, supplier notes, and customer requests into a simple, searchable list.' }
    },
    sales: {
      questions: { title: 'Prospect question drafts', text: 'Draft clear answers to common prospect questions using your own offer sheet and pricing rules.' },
      followups: { title: 'Follow-up email drafts', text: 'After a call or meeting, turn your notes into a follow-up email draft, and keep track of who needs a nudge next.' },
      writing:   { title: 'Proposal and outreach drafts', text: 'Draft proposals and outreach emails in your style, marked as drafts until you approve them.' },
      leads:     { title: 'Prospect directory', text: 'Build and tidy a list of local businesses that fit your ideal customer, with notes for each one before you reach out.' },
      records:   { title: 'Lead tracker', text: 'Keep prospects, last contact, and next steps in one simple tracker you can update as you go.' }
    },
    auto: {
      questions: { title: 'Service question drafts', text: 'Draft answers to common questions about services, scheduling, and what to bring in, based on your shop\'s info.' },
      followups: { title: 'Service reminder drafts', text: 'Draft maintenance reminders and estimate follow-ups for customers, ready for you to review and send.' },
      writing:   { title: 'Estimate explanation drafts', text: 'Turn repair notes into a clear, plain-language explanation or email draft for the customer.' },
      leads:     { title: 'Fleet and business list', text: 'Build a list of local businesses with vehicles or fleets that may need service, with notes for outreach.' },
      records:   { title: 'Customer and vehicle log', text: 'Keep customer, vehicle, and service notes organized so the history is easy to pull up.' }
    },
    ag: {
      questions: { title: 'Customer question drafts', text: 'Draft answers to repeat questions from customers about products, services, availability, and scheduling, using your own notes.' },
      followups: { title: 'Quote and order follow-ups', text: 'Keep track of quotes and orders, and get follow-up drafts ready for customers who haven\'t gotten back to you.' },
      writing:   { title: 'Quote and confirmation drafts', text: 'Turn order or job details into first-draft quotes, confirmations, and emails for you to check.' },
      leads:     { title: 'Local ag business list', text: 'Build an organized list of nearby farms, co-ops, and ag businesses that fit who you serve.' },
      records:   { title: 'Customer and order records', text: 'Organize customer details, orders, and service notes into one simple list you can search.' }
    },
    other: {
      questions: { title: 'FAQ answer drafts', text: 'An assistant loaded with your own info drafts answers to the questions you hear every week, for you to review.' },
      followups: { title: 'Follow-up drafts and reminders', text: 'Keep a simple list of leads and customers, and get follow-up drafts ready so nobody gets forgotten.' },
      writing:   { title: 'Quote, proposal, and email drafts', text: 'Turn your notes into first drafts in your own voice, ready for you to edit and send.' },
      leads:     { title: 'Local lead list', text: 'Build and organize a list of local businesses or customers that fit who you serve.' },
      records:   { title: 'Simple records organizer', text: 'Put customer notes, open tasks, and follow-up dates in one organized place.' }
    }
  };

  var form = document.getElementById('tool-form');
  var placeholder = document.getElementById('tool-placeholder');
  var resultsWrap = document.getElementById('results-wrap');
  var resultsTitle = document.getElementById('results-title');
  var resultsGrid = document.getElementById('results-grid');
  var talkBtn = document.getElementById('talk-btn');
  var resetBtn = document.getElementById('reset-btn');
  var messageField = document.getElementById('f-message');
  var currentPicks = null;

  function getPicks() {
    var ind = form.querySelector('input[name="industry"]:checked');
    var heads = Array.prototype.slice.call(form.querySelectorAll('input[name="headache"]:checked')).map(function (el) { return el.value; });
    return { industry: ind ? ind.value : null, headaches: heads };
  }

  function renderTool() {
    var picks = getPicks();
    currentPicks = picks;
    if (!picks.industry) {
      resultsWrap.hidden = true;
      placeholder.hidden = false;
      placeholder.textContent = 'Pick your business type above to see example ideas.';
      return;
    }
    var heads = picks.headaches.length ? picks.headaches : HEADACHE_ORDER;
    var all = picks.headaches.length === 0;
    resultsTitle.textContent = (all ? 'Example ideas for ' : 'Ideas for ') + INDUSTRIES[picks.industry].short + ' businesses' + (all ? ' (check your headaches above to narrow these down)' : '');
    resultsGrid.innerHTML = '';
    heads.forEach(function (h) {
      var idea = IDEAS[picks.industry][h];
      var li = document.createElement('li');
      li.className = 'result-card';
      var tag = document.createElement('p');
      tag.className = 'result-tag';
      tag.textContent = HEADACHES[h];
      var t = document.createElement('h4');
      t.textContent = idea.title;
      var p = document.createElement('p');
      p.textContent = idea.text;
      li.appendChild(tag); li.appendChild(t); li.appendChild(p);
      resultsGrid.appendChild(li);
    });
    placeholder.hidden = true;
    resultsWrap.hidden = false;
  }

  function buildMessage(picks) {
    var lines = ['Hi Brandon,', '', 'I tried the "What could AI do for my business?" tool on your site.'];
    if (picks && picks.industry) {
      lines.push('', 'My business type: ' + INDUSTRIES[picks.industry].label);
      if (picks.headaches.length) {
        lines.push('My biggest headaches:');
        picks.headaches.forEach(function (h) { lines.push('- ' + HEADACHES[h]); });
      }
      var heads = picks.headaches.length ? picks.headaches : HEADACHE_ORDER;
      lines.push('', 'Ideas I saw:');
      heads.forEach(function (h) { lines.push('- ' + IDEAS[picks.industry][h].title); });
    }
    lines.push('', "I'd like to talk about these.");
    return lines.join('\n');
  }

  if (form) {
    form.addEventListener('change', renderTool);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    renderTool();
  }

  function scrollToEl(el) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  if (talkBtn) {
    talkBtn.addEventListener('click', function () {
      messageField.value = buildMessage(currentPicks);
      scrollToEl(document.getElementById('contact'));
      setTimeout(function () { document.getElementById('f-name').focus({ preventScroll: true }); }, 600);
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      renderTool();
      var first = form.querySelector('input[name="industry"]');
      if (first) first.focus();
    });
  }

  /* Package buttons pre-fill the message */
  document.querySelectorAll('[data-package]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!messageField.value.trim()) {
        messageField.value = 'Hi Brandon,\n\nI\'d like to hear more about the ' + a.getAttribute('data-package') + ' package.';
      }
    });
  });

  /* ---------- Contact form (mailto, no backend) ---------- */
  var CONTACT_EMAIL = 'prairieaiconsulting@gmail.com'; 
  var contactForm = document.getElementById('contact-form');
  var formError = document.getElementById('form-error');
  var fallback = document.getElementById('form-fallback');
  var fallbackText = document.getElementById('fallback-text');
  var copyBtn = document.getElementById('copy-btn');
  var copyStatus = document.getElementById('copy-status');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name');
      var business = document.getElementById('f-business');
      var phone = document.getElementById('f-phone');
      var email = document.getElementById('f-email');
      var problems = [];
      [name, email].forEach(function (el) { el.removeAttribute('aria-invalid'); });
      if (!name.value.trim()) { problems.push('your name'); name.setAttribute('aria-invalid', 'true'); }
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { problems.push('a valid email'); email.setAttribute('aria-invalid', 'true'); }
      if (problems.length) {
        formError.hidden = false;
        formError.textContent = 'Please enter ' + problems.join(' and ') + '.';
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        formError.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        (name.getAttribute('aria-invalid') ? name : email).focus({ preventScroll: true });
        return;
      }
      formError.hidden = true;

      var subject = 'Website inquiry from ' + name.value.trim() + (business.value.trim() ? ' (' + business.value.trim() + ')' : '');
      var body = [
        'Name: ' + name.value.trim(),
        'Business: ' + (business.value.trim() || '-'),
        'Phone: ' + (phone.value.trim() || '-'),
        'Email: ' + email.value.trim(),
        '',
        messageField.value.trim() || '(no message)'
      ].join('\n');

      fallbackText.value = 'To: ' + CONTACT_EMAIL + '\nSubject: ' + subject + '\n\n' + body;
      fallback.hidden = false;
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      fallbackText.select();
      var done = function () { copyStatus.textContent = 'Copied.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fallbackText.value).then(done, function () {
          try { document.execCommand('copy'); done(); } catch (err) { copyStatus.textContent = 'Select the text and copy it.'; }
        });
      } else {
        try { document.execCommand('copy'); done(); } catch (err) { copyStatus.textContent = 'Select the text and copy it.'; }
      }
    });
  }
})();
