/* Prairie AI Consulting: site interactions (vanilla JS, no tracking) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* ---------- Typing headline ---------- */
  var typedEl = document.getElementById('typed-text');
  var phrases = ['the busywork', 'follow-up chase', 'nighttime quotes', 'repeat questions', 'paperwork pile'];
  if (typedEl && !reduceMotion) {
    var phraseIndex = 0;
    var charIndex = phrases[0].length;
    var deleting = true;
    function tickType() {
      var current = phrases[phraseIndex];
      if (deleting) {
        charIndex -= 1;
        typedEl.textContent = current.slice(0, Math.max(charIndex, 0));
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tickType, 280);
          return;
        }
        setTimeout(tickType, 38);
      } else {
        var next = phrases[phraseIndex];
        charIndex += 1;
        typedEl.textContent = next.slice(0, charIndex);
        if (charIndex >= next.length) {
          deleting = true;
          setTimeout(tickType, 1600);
          return;
        }
        setTimeout(tickType, 70);
      }
    }
    setTimeout(tickType, 1400);
  }

  /* ---------- Animated counters ---------- */
  function formatCount(value, format) {
    var n = Math.round(value);
    if (format === 'comma') return n.toLocaleString('en-US');
    return String(n);
  }
  function animateCounter(el) {
    var target = Number(el.getAttribute('data-count') || '0');
    var format = el.getAttribute('data-format');
    if (reduceMotion) {
      el.textContent = formatCount(target, format);
      return;
    }
    var start = null;
    var duration = 1400;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatCount(target * eased, format);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = document.querySelectorAll('.counter');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- 3D tilt cards ---------- */
  if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width;
        var y = (e.clientY - rect.top) / rect.height;
        var rx = (0.5 - y) * 10;
        var ry = (x - 0.5) * 12;
        card.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Busywork calculator ---------- */
  var hoursInput = document.getElementById('calc-hours');
  var rateInput = document.getElementById('calc-rate');
  var hoursOut = document.getElementById('calc-hours-out');
  var rateOut = document.getElementById('calc-rate-out');
  var yearHours = document.getElementById('calc-year-hours');
  var yearDollars = document.getElementById('calc-year-dollars');
  function updateCalc() {
    if (!hoursInput || !rateInput) return;
    var hours = Number(hoursInput.value);
    var rate = Number(rateInput.value);
    var yearlyHours = hours * 52;
    var yearlyDollars = yearlyHours * rate;
    hoursOut.textContent = hours + (hours === 1 ? ' hour' : ' hours');
    rateOut.textContent = '$' + rate;
    yearHours.textContent = yearlyHours.toLocaleString('en-US');
    yearDollars.textContent = '$' + yearlyDollars.toLocaleString('en-US');
  }
  if (hoursInput && rateInput) {
    hoursInput.addEventListener('input', updateCalc);
    rateInput.addEventListener('input', updateCalc);
    updateCalc();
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
    dispensary: { label: 'Dispensary / liquor venue', short: 'dispensary and liquor venue' },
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
    dispensary: {
      questions: { title: 'Hours and policy answer drafts', text: 'Draft replies to common questions about hours, ID checks, pickup, and house policies, using your own rules.' },
      followups: { title: 'Vendor and account follow-ups', text: 'Keep a simple list of vendor, invoice, and account threads, with follow-up drafts ready for you to review.' },
      writing:   { title: 'Staff notes and customer emails', text: 'Turn shift notes into draft emails or internal write-ups for you to edit before anything goes out.' },
      leads:     { title: 'Local partner list', text: 'Build an organized list of nearby businesses and community partners that fit who you serve.' },
      records:   { title: 'Invoice and transfer log', text: 'Keep invoices, transfers, and follow-up dates in one organized place. Operational support only, not legal advice.' }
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
  var timeField = document.getElementById('f-time');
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
      li.className = 'result-card tilt-card';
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
    var lines = ['I tried the "What could AI do for my business?" tool on your site.'];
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
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  if (talkBtn) {
    talkBtn.addEventListener('click', function () {
      timeField.value = buildMessage(currentPicks);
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

  document.querySelectorAll('[data-package]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!timeField.value.trim()) {
        timeField.value = 'I\'d like to hear more about ' + a.getAttribute('data-package') + '.';
      }
    });
  });

  /* ---------- Contact form: FormSubmit AJAX ---------- */
  var contactForm = document.getElementById('contact-form');
  var formError = document.getElementById('form-error');
  var formSuccess = document.getElementById('form-success');
  var submitBtn = document.getElementById('contact-submit');
  var FORMSUBMIT_URL = 'https://formsubmit.co/ajax/brandonclaussen01@gmail.com';
  var FORM_SUBJECT = 'Prairie AI Consulting — free audit call request';

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name');
      var business = document.getElementById('f-business');
      var contact = document.getElementById('f-contact');
      var eating = document.getElementById('f-time');
      var honey = document.getElementById('f-honey');
      var fields = [name, business, contact, eating];
      var problems = [];
      fields.forEach(function (el) { el.removeAttribute('aria-invalid'); });
      if (!name.value.trim()) { problems.push('your name'); name.setAttribute('aria-invalid', 'true'); }
      if (!business.value.trim()) { problems.push('your business and town'); business.setAttribute('aria-invalid', 'true'); }
      if (!contact.value.trim()) { problems.push('your contact info'); contact.setAttribute('aria-invalid', 'true'); }
      if (!eating.value.trim()) { problems.push("what's eating your time"); eating.setAttribute('aria-invalid', 'true'); }
      if (problems.length) {
        formSuccess.hidden = true;
        formError.hidden = false;
        formError.textContent = 'Please enter ' + problems.join(', ') + '.';
        fields.filter(function (el) { return el.getAttribute('aria-invalid'); })[0].focus();
        return;
      }
      if (honey && honey.value.trim()) {
        formError.hidden = true;
        formSuccess.hidden = false;
        formSuccess.textContent = 'Thanks. I got your note and will follow up to set up the free 20-minute audit call.';
        contactForm.reset();
        return;
      }
      formError.hidden = true;
      formSuccess.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      var payload = {
        name: name.value.trim(),
        business_town: business.value.trim(),
        contact_info: contact.value.trim(),
        eating_your_time: eating.value.trim(),
        _subject: FORM_SUBJECT,
        _template: 'table',
        _captcha: 'false',
        _honey: ''
      };
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.value.trim())) {
        payload._replyto = contact.value.trim();
      }

      fetch(FORMSUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      }).then(function (result) {
        if (!result.ok) throw new Error('submit failed');
        formSuccess.hidden = false;
        formSuccess.textContent = 'Thanks. I got your note and will follow up to set up the free 20-minute audit call.';
        contactForm.reset();
      }).catch(function () {
        formError.hidden = false;
        formError.textContent = 'The form could not send just now. Please try again in a minute.';
      }).then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Request the free audit call';
      });
    });
  }
})();
