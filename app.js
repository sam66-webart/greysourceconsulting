document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initHeroSlider();
  initFormValidation();
  initFaqAccordion();
});

/* -------------------------------------------------------------
 * 1. NAVIGATION & SCROLL STATES
 * ------------------------------------------------------------- */
function initNavigation() {
  const header = document.querySelector('.header');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Change header appearance on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Toggle mobile navigation menu
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('active');
      
      // Animate hamburger icon (toggle path styles or class)
      const svg = mobileToggle.querySelector('svg');
      if (svg) {
        svg.style.transform = navMenu.classList.contains('active') ? 'rotate(90deg)' : 'none';
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target) && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        const svg = mobileToggle.querySelector('svg');
        if (svg) svg.style.transform = 'none';
      }
    });
  }

  // Highlight active page link based on current path
  const currentPath = window.location.pathname;
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href) {
      // Check if current path contains the link href (handling root index)
      if (currentPath === href || (currentPath.endsWith('/') && href.includes('index.html')) || currentPath.includes(href.replace('.html', ''))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    }
  });
}

/* -------------------------------------------------------------
 * 2. FLUID SCROLL REVEAL (Intersection Observer)
 * ------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null, // viewport
      rootMargin: '0px 0px -10% 0px', // trigger slightly before entering view
      threshold: 0.15 // 15% of element visible
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          obs.unobserve(entry.target); // Stop observing once animated
        }
      });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if observer is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }
}

/* -------------------------------------------------------------
 * 3. AUTO-ROTATING HERO BANNER (Vite Carousel)
 * ------------------------------------------------------------- */
function initHeroSlider() {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.slide');
  const dotsContainer = slider.querySelector('.slider-nav');
  const prevBtn = slider.querySelector('.slider-arrow-prev');
  const nextBtn = slider.querySelector('.slider-arrow-next');
  
  let currentIndex = 0;
  let slideInterval;
  const autoPlayTime = 6000; // 6 seconds auto-rotation

  // Create dot indicators
  slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('slider-dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(index));
    dotsContainer.appendChild(dot);
  });

  const dots = slider.querySelectorAll('.slider-dot');

  function updateSlides() {
    slides.forEach((slide, index) => {
      if (index === currentIndex) {
        slide.classList.add('active');
        if (dots[index]) dots[index].classList.add('active');
      } else {
        slide.classList.remove('active');
        if (dots[index]) dots[index].classList.remove('active');
      }
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlides();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlides();
  }

  function goToSlide(index) {
    currentIndex = index;
    updateSlides();
    resetAutoPlay();
  }

  // Hook controls
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoPlay();
    });
  }

  // Auto Play setup
  function startAutoPlay() {
    slideInterval = setInterval(nextSlide, autoPlayTime);
  }

  function stopAutoPlay() {
    clearInterval(slideInterval);
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  // Pause on hover
  slider.addEventListener('mouseenter', stopAutoPlay);
  slider.addEventListener('mouseleave', startAutoPlay);

  // Touch/Swipe Support
  let startX = 0;
  let endX = 0;
  
  slider.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    endX = e.changedTouches[0].clientX;
    const diff = startX - endX;
    
    if (Math.abs(diff) > 50) { // threshold of 50px
      if (diff > 0) {
        nextSlide(); // swipe left -> next slide
      } else {
        prevSlide(); // swipe right -> prev slide
      }
      resetAutoPlay();
    }
  }, { passive: true });

  // Launch Slider
  startAutoPlay();
}

/* -------------------------------------------------------------
 * 4. CLASSY FORM VALIDATION & SUCCESS FEEDBACK
 * ------------------------------------------------------------- */
function initFormValidation() {
  const forms = document.querySelectorAll('.validated-form');
  
  forms.forEach(form => {
    const successOverlay = form.querySelector('.form-success-overlay');
    
    // File inputs check
    const fileInput = form.querySelector('.file-upload-input');
    if (fileInput) {
      const uploadWrapper = form.querySelector('.file-upload-wrapper');
      const uploadText = form.querySelector('.file-upload-text');
      
      fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
          const fileName = fileInput.files[0].name;
          const fileSizeKB = Math.round(fileInput.files[0].size / 1024);
          uploadText.textContent = `${fileName} (${fileSizeKB} KB)`;
          uploadWrapper.style.borderColor = 'var(--accent)';
          uploadWrapper.style.background = 'rgba(13, 148, 136, 0.02)';
        } else {
          uploadText.textContent = 'Click to select or drag resume file';
          uploadWrapper.style.borderColor = 'var(--border-color)';
          uploadWrapper.style.background = 'var(--bg-secondary)';
        }
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Simple custom validation
      let isValid = true;
      const requiredInputs = form.querySelectorAll('[required]');
      
      requiredInputs.forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.classList.add('error');
          // Add border color style directly as red feedback
          input.style.borderColor = '#EF4444';
          input.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.1)';
        } else {
          input.classList.remove('error');
          input.style.borderColor = '';
          input.style.boxShadow = '';
        }
      });
      
      // Email pattern validation
      const emailInput = form.querySelector('input[type="email"]');
      if (emailInput && emailInput.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
          isValid = false;
          emailInput.style.borderColor = '#EF4444';
          emailInput.style.boxShadow = '0 0 0 4px rgba(239, 68, 68, 0.1)';
        }
      }

      if (isValid) {
        // Mocking successful form submission
        if (successOverlay) {
          successOverlay.classList.add('active');
          form.classList.add('submitted');
          
          // Reset form fields after delay (in case they close it)
          setTimeout(() => {
            form.reset();
            if (fileInput) {
              const uploadWrapper = form.querySelector('.file-upload-wrapper');
              const uploadText = form.querySelector('.file-upload-text');
              if (uploadText && uploadWrapper) {
                uploadText.textContent = 'Click to select or drag resume file';
                uploadWrapper.style.borderColor = 'var(--border-color)';
                uploadWrapper.style.background = 'var(--bg-secondary)';
              }
            }
          }, 1000);

          // Close button inside overlay
          const closeOverlayBtn = successOverlay.querySelector('.btn-close-overlay');
          if (closeOverlayBtn) {
            closeOverlayBtn.addEventListener('click', () => {
              successOverlay.classList.remove('active');
              form.classList.remove('submitted');
            });
          }
        } else {
          alert('Thank you! Your information has been successfully submitted.');
          form.reset();
        }
      }
    });
  });
}

/* -------------------------------------------------------------
 * 5. RESOURCES & ACCORDION (FAQs)
 * ------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      // Toggle current item
      const isActive = item.classList.contains('active');
      
      // Close other accordion items
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });
      
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // Resource Tab switching logic if applicable
  const categoryButtons = document.querySelectorAll('.resource-category-btn');
  const resourceLists = document.querySelectorAll('.resource-list');
  
  if (categoryButtons.length > 0 && resourceLists.length > 0) {
    categoryButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.category;
        
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        resourceLists.forEach(list => {
          if (list.id === target) {
            list.style.display = 'grid';
            // Trigger animation on newly shown elements
            const reveals = list.querySelectorAll('.reveal');
            reveals.forEach(r => r.classList.add('active'));
          } else {
            list.style.display = 'none';
          }
        });
      });
    });
  }
}
