// Interactive Portfolio Scripts
document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Year
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Theme Toggle (Dark / Light)
  const themeToggle = document.getElementById('themeToggle');
  document.documentElement.setAttribute('data-theme', 'dark');
  updateThemeIcon('dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', targetTheme);
      localStorage.setItem('portfolio-theme', targetTheme);
      updateThemeIcon(targetTheme);
    });
  }

  function updateThemeIcon(theme) {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (theme === 'light') {
      icon.className = 'fa-solid fa-sun';
    } else {
      icon.className = 'fa-solid fa-moon';
    }
  }

  // 3. Navbar scroll effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 4. Mobile Menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const icon = mobileMenuBtn.querySelector('i');
      if (navLinks.classList.contains('open')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars';
      }
    });

    // Close when clicking any link
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      });
    });
  }

  // 5. Active Link Spy on Scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach((current) => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const link = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (link) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      }
    });
  });

  // 6. Smooth Scroll Reveal (IntersectionObserver)
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.achievement-card, .creative-card, .about-card, .timeline-content, .skill-category, .contact-wrapper').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
  });

  // Apply in-view styling
  const styleSheet = document.createElement("style");
  styleSheet.innerText = `
    .in-view {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(styleSheet);

  // 7. 3D achievement stage
  const stageCards = Array.from(document.querySelectorAll('.stage-card'));
  const stageDots = Array.from(document.querySelectorAll('.stage-dot'));
  const stagePrev = document.getElementById('stagePrev');
  const stageNext = document.getElementById('stageNext');
  const achievementStage = document.getElementById('achievementStage');
  let activeStageIndex = 0;

  function renderAchievementStage(index) {
    activeStageIndex = (index + stageCards.length) % stageCards.length;

    stageCards.forEach((card, cardIndex) => {
      let distance = cardIndex - activeStageIndex;
      if (distance > stageCards.length / 2) distance -= stageCards.length;
      if (distance < -stageCards.length / 2) distance += stageCards.length;

      const absoluteDistance = Math.abs(distance);
      card.classList.toggle('stage-card-active', distance === 0);
      card.style.setProperty('--x', `${distance * 230}px`);
      card.style.setProperty('--z', `${absoluteDistance === 0 ? 120 : -80 - absoluteDistance * 80}px`);
      card.style.setProperty('--ry', `${distance * -23}deg`);
      card.style.setProperty('--scale', `${Math.max(0.58, 1 - absoluteDistance * 0.16)}`);
      card.style.setProperty('--opacity', `${absoluteDistance === 0 ? 1 : Math.max(0.12, 0.62 - absoluteDistance * 0.18)}`);
      card.style.setProperty('--blur', `${Math.max(0, absoluteDistance - 1) * 1.8}px`);
      card.style.zIndex = String(10 - absoluteDistance);
    });

    stageDots.forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === activeStageIndex);
    });
  }

  if (stageCards.length) {
    renderAchievementStage(0);
    stagePrev?.addEventListener('click', () => renderAchievementStage(activeStageIndex - 1));
    stageNext?.addEventListener('click', () => renderAchievementStage(activeStageIndex + 1));
    stageDots.forEach(dot => {
      dot.addEventListener('click', () => renderAchievementStage(Number(dot.dataset.index)));
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.setInterval(() => {
        if (!document.hidden) renderAchievementStage(activeStageIndex + 1);
      }, 4600);
    }

    achievementStage?.addEventListener('mousemove', event => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const bounds = achievementStage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      achievementStage.style.transform = `rotateY(${x * 5}deg) rotateX(${y * -4}deg)`;
    });

    achievementStage?.addEventListener('mouseleave', () => {
      achievementStage.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  // 8. Cursor spotlight and hero parallax
  const heroSection = document.querySelector('.hero-section');
  const heroContent = document.querySelector('.hero-content');
  const heroVisual = document.querySelector('.hero-visual');

  window.addEventListener('pointermove', event => {
    document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);

    if (!heroSection || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = heroSection.getBoundingClientRect();
    if (event.clientY > bounds.bottom || event.clientY < bounds.top) return;

    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    heroContent?.style.setProperty('transform', `translate3d(${x * -8}px, ${y * -5}px, 30px)`);
    heroVisual?.style.setProperty('transform', `translate3d(${x * 14}px, ${y * 10}px, 55px) rotateY(${x * 3}deg)`);
  });

  // 9. Ambient particle field
  const canvas = document.getElementById('particleField');
  const context = canvas?.getContext('2d');
  if (canvas && context && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let particles = [];

    function resizeParticles() {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      particles = Array.from({ length: Math.min(55, Math.floor(window.innerWidth / 24)) }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 1.2 + 0.25,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        alpha: Math.random() * 0.42 + 0.08
      }));
    }

    function drawParticles() {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -10) particle.x = window.innerWidth + 10;
        if (particle.x > window.innerWidth + 10) particle.x = -10;
        if (particle.y < -10) particle.y = window.innerHeight + 10;
        if (particle.y > window.innerHeight + 10) particle.y = -10;

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(165, 180, 252, ${particle.alpha})`;
        context.fill();
      }
      window.requestAnimationFrame(drawParticles);
    }

    resizeParticles();
    drawParticles();
    window.addEventListener('resize', resizeParticles);
  }
});

// Form submit helper
function handleFormSubmit() {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const subject = document.getElementById('subject').value;
  const message = document.getElementById('message').value;
  const feedback = document.getElementById('formFeedback');

  if (feedback) {
    feedback.className = 'form-feedback success';
    feedback.innerHTML = `✨ Thank you, <strong>${name}</strong>! Your message has been prepared. (Redirecting to your mail client...)`;
    
    // Open mail client after brief delay
    setTimeout(() => {
      const mailtoUrl = `mailto:anshika@example.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("From: " + name + " (" + email + ")\n\n" + message)}`;
      window.location.href = mailtoUrl;
    }, 1200);
  }
}
window.handleFormSubmit = handleFormSubmit;

