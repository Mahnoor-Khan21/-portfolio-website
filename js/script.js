/**
 * Portfolio Website — Main JavaScript
 * Handles navigation, scroll animations, form validation, and interactivity.
 */

(function () {
  'use strict';

  /* ==========================================================
     DOM Element References
     ========================================================== */
  const header = document.getElementById('header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav__link');
  const backToTop = document.getElementById('back-to-top');
  const contactForm = document.getElementById('contact-form');
  const currentYear = document.getElementById('current-year');
  const revealElements = document.querySelectorAll('.reveal');
  const statNumbers = document.querySelectorAll('.about__stat-number');
  const skillProgressBars = document.querySelectorAll('.skill-card__progress');

  /* ==========================================================
     Initialize
     ========================================================== */
  function init() {
    setCurrentYear();
    initMobileNav();
    initScrollEffects();
    initRevealAnimations();
    initCounterAnimation();
    initSkillBars();
    initContactForm();
    initBackToTop();
  }

  /** Set the copyright year dynamically */
  function setCurrentYear() {
    if (currentYear) {
      currentYear.textContent = new Date().getFullYear();
    }
  }

  /* ==========================================================
     Mobile Navigation
     ========================================================== */
  function initMobileNav() {
    // Create overlay element for mobile menu backdrop
    const overlay = document.createElement('div');
    overlay.className = 'nav__overlay';
    document.body.appendChild(overlay);

    /** Toggle mobile menu open/closed */
    function toggleMenu() {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', isOpen);
      overlay.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    /** Close mobile menu */
    function closeMenu() {
      navMenu.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    navToggle.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', closeMenu);

    // Close menu when a nav link is clicked
    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ==========================================================
     Scroll Effects — Header shadow & active nav link
     ========================================================== */
  function initScrollEffects() {
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', function () {
      const scrollY = window.scrollY;

      // Add shadow to header on scroll
      header.classList.toggle('scrolled', scrollY > 50);

      // Highlight active nav link based on scroll position
      sections.forEach(function (section) {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
          navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + sectionId) {
              link.classList.add('active');
            }
          });
        }
      });
    });
  }

  /* ==========================================================
     Scroll Reveal Animations (Intersection Observer)
     ========================================================== */
  function initRevealAnimations() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: show all elements immediately
      revealElements.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ==========================================================
     Animated Counter for About Stats
     ========================================================== */
  function initCounterAnimation() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach(function (stat) {
      observer.observe(stat);
    });
  }

  /** Animate a number from 0 to its target value */
  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'), 10);
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic for a smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.floor(eased * target);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  /* ==========================================================
     Skill Progress Bar Animation
     ========================================================== */
  function initSkillBars() {
    if (!('IntersectionObserver' in window)) {
      skillProgressBars.forEach(function (bar) {
        bar.style.width = bar.getAttribute('data-progress') + '%';
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const progress = entry.target.getAttribute('data-progress');
            entry.target.style.width = progress + '%';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    skillProgressBars.forEach(function (bar) {
      observer.observe(bar);
    });
  }

  /* ==========================================================
     Contact Form Validation & Submission
     ========================================================== */
  function initContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Clear previous errors
      clearErrors();

      const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim(),
      };

      // Validate all fields
      const errors = validateForm(formData);

      if (Object.keys(errors).length > 0) {
        displayErrors(errors);
        return;
      }

      // Simulate form submission with loading state
      submitForm();
    });

    // Remove error styling on input
    const inputs = contactForm.querySelectorAll('input, textarea');
    inputs.forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('error');
        const errorEl = document.getElementById(input.id + '-error');
        if (errorEl) errorEl.textContent = '';
      });
    });
  }

  /** Validate form fields and return error object */
  function validateForm(data) {
    const errors = {};

    if (!data.name) {
      errors.name = 'Please enter your name.';
    } else if (data.name.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!data.email) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(data.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!data.subject) {
      errors.subject = 'Please enter a subject.';
    }

    if (!data.message) {
      errors.message = 'Please enter your message.';
    } else if (data.message.length < 10) {
      errors.message = 'Message must be at least 10 characters.';
    }

    return errors;
  }

  /** Simple email format validation */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /** Display validation errors in the form */
  function displayErrors(errors) {
    Object.keys(errors).forEach(function (field) {
      const input = document.getElementById(field);
      const errorEl = document.getElementById(field + '-error');

      if (input) input.classList.add('error');
      if (errorEl) errorEl.textContent = errors[field];
    });
  }

  /** Clear all form errors */
  function clearErrors() {
    const errorElements = contactForm.querySelectorAll('.form__error');
    const inputs = contactForm.querySelectorAll('input, textarea');

    errorElements.forEach(function (el) {
      el.textContent = '';
    });
    inputs.forEach(function (input) {
      input.classList.remove('error');
    });
  }

  /** Simulate async form submission */
  function submitForm() {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const successMsg = document.getElementById('form-success');

    submitBtn.classList.add('btn--loading');
    submitBtn.disabled = true;

    // Simulate network delay (replace with actual API call in production)
    setTimeout(function () {
      submitBtn.classList.remove('btn--loading');
      submitBtn.disabled = false;
      contactForm.reset();
      successMsg.hidden = false;

      // Hide success message after 5 seconds
      setTimeout(function () {
        successMsg.hidden = true;
      }, 5000);
    }, 1500);
  }

  /* ==========================================================
     Back to Top Button
     ========================================================== */
  function initBackToTop() {
    if (!backToTop) return;

    window.addEventListener('scroll', function () {
      const show = window.scrollY > 400;
      backToTop.classList.toggle('visible', show);
      backToTop.hidden = !show;
    });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================
     Run on DOM Ready
     ========================================================== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
