document.addEventListener('DOMContentLoaded', function () {
  var animatedElements = document.querySelectorAll('[data-animate]');
  var navToggle = document.getElementById('nav-toggle');
  var navToggleLabel = document.querySelector('.nav-toggle-label');
  var navbar = document.getElementById('navbar');
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  var navBackdrop = document.querySelector('.nav-backdrop');
  var scrollProgress = document.querySelector('.scroll-progress');
  var trackedSections = document.querySelectorAll('header[id], main section[id]');
  var backToTop = document.getElementById('back-to-top');
  var floatingCta = document.getElementById('floating-cta');
  var hero = document.querySelector('.hero');

  var galleryItems = document.querySelectorAll('.gallery-item');
  var galleryArray = Array.prototype.slice.call(galleryItems);
  var currentGalleryIndex = 0;
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightbox-image');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxClose = document.querySelector('.lightbox-close');
  var lightboxPrev = document.querySelector('.lightbox-prev');
  var lightboxNext = document.querySelector('.lightbox-next');

  // Throttle helper
  var scrollTicking = false;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animatedElements.forEach(function (el) {
      el.classList.add('animated');
    });
  } else if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(function () {
            entry.target.classList.add('animated');
          }, parseInt(delay, 10));
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    animatedElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    animatedElements.forEach(function (el) {
      el.classList.add('animated');
    });
  }

  // Counter animation for about stats
  var statElements = document.querySelectorAll('.about-stat');
  if ('IntersectionObserver' in window && statElements.length) {
    var statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('counted');
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statElements.forEach(function (el) {
      statsObserver.observe(el);
    });
  }

  function updateNavbar() {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  function updateMenuState() {
    if (navToggle && navToggleLabel) {
      navToggleLabel.setAttribute('aria-expanded', navToggle.checked ? 'true' : 'false');
    }
  }

  function closeMenu() {
    if (navToggle) {
      navToggle.checked = false;
      updateMenuState();
    }
  }

  function updateScrollProgress() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (docHeight > 0 && scrollProgress) {
      scrollProgress.style.width = (scrollTop / docHeight * 100) + '%';
    }
  }

  function updateActiveLink() {
    var currentId = 'home';

    trackedSections.forEach(function (section) {
      var top = section.offsetTop - 140;
      if (window.scrollY >= top) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  }

  function updateBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  function updateFloatingCta() {
    if (!floatingCta) return;
    if (window.scrollY > 200) {
      floatingCta.classList.add('visible');
    } else {
      floatingCta.classList.remove('visible');
    }
  }

  // Subtle parallax on hero background
  function updateParallax() {
    if (!hero || window.scrollY > window.innerHeight) return;
    var offset = window.scrollY * 0.3;
    hero.style.backgroundPositionY = 'calc(50% + ' + offset + 'px)';
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateNavbar();
      updateScrollProgress();
      updateActiveLink();
      updateBackToTop();
      updateFloatingCta();
      updateParallax();
      scrollTicking = false;
    });
  }

  // Lightbox functions
  function openLightboxAt(index) {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    if (index < 0 || index >= galleryArray.length) return;

    currentGalleryIndex = index;
    var item = galleryArray[index];
    var image = item.querySelector('img');
    var caption = item.querySelector('.gallery-caption');

    if (!image) return;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || '';
    lightboxCaption.textContent = caption ? caption.textContent.trim() : (image.alt || 'Gallery image');
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Update nav button visibility
    if (lightboxPrev) lightboxPrev.style.display = index > 0 ? '' : 'none';
    if (lightboxNext) lightboxNext.style.display = index < galleryArray.length - 1 ? '' : 'none';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lightboxImage) lightboxImage.src = '';
  }

  function lightboxNavigate(direction) {
    var newIndex = currentGalleryIndex + direction;
    if (newIndex >= 0 && newIndex < galleryArray.length) {
      openLightboxAt(newIndex);
    }
  }

  galleryItems.forEach(function (item, index) {
    var image = item.querySelector('img');
    var caption = item.querySelector('.gallery-caption');

    if (!image) return;

    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', 'Open image: ' + (caption ? caption.textContent.trim() : (image.alt || 'Gallery image')));

    item.addEventListener('click', function () {
      openLightboxAt(index);
    });

    item.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightboxAt(index);
      }
    });
  });

  // Button ripple position tracking
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var rect = btn.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width * 100);
      var y = ((e.clientY - rect.top) / rect.height * 100);
      btn.style.setProperty('--ripple-x', x + '%');
      btn.style.setProperty('--ripple-y', y + '%');
    });
  });

  // Initial state
  updateNavbar();
  updateMenuState();
  updateScrollProgress();
  updateActiveLink();
  updateBackToTop();
  updateFloatingCta();

  // Scroll listener (throttled via rAF)
  window.addEventListener('scroll', onScroll, { passive: true });

  if (navToggle) {
    navToggle.addEventListener('change', updateMenuState);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  if (navBackdrop) {
    navBackdrop.addEventListener('click', closeMenu);
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function (e) {
      e.stopPropagation();
      lightboxNavigate(-1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function (e) {
      e.stopPropagation();
      lightboxNavigate(1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (navToggle && navToggle.checked) {
        closeMenu();
      }
      if (lightbox && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    }

    // Lightbox keyboard navigation
    if (lightbox && lightbox.classList.contains('active')) {
      if (event.key === 'ArrowLeft') {
        lightboxNavigate(-1);
      } else if (event.key === 'ArrowRight') {
        lightboxNavigate(1);
      }
    }
  });

  // Touch swipe support for lightbox
  var touchStartX = 0;
  var touchEndX = 0;

  if (lightbox) {
    lightbox.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          lightboxNavigate(1); // swipe left = next
        } else {
          lightboxNavigate(-1); // swipe right = prev
        }
      }
    }, { passive: true });
  }
});
