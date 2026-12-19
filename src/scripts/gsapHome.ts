import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initJmktGsapAnimations(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // 1. Razor-thin top scroll progress bar driven by GSAP ScrollTrigger
  const progressBar = document.getElementById('gsap-scroll-bar');
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0, transformOrigin: 'left center' });
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15,
      },
    });
  }

  // 2. Hero Cinematic 3D Entrance + Scroll-Scrubbed Depth Choreography
  const heroSection = document.querySelector<HTMLElement>('main > section:first-of-type');
  if (heroSection) {
    const heroKanban = heroSection.querySelector<HTMLElement>('[data-hero-kanban]');
    const heroCols = heroSection.querySelectorAll<HTMLElement>(
      '.kanban-col-pulse-1, .kanban-col-pulse-2, .kanban-col-pulse-3'
    );
    const heroGlow = heroSection.querySelector<HTMLElement>('.ambient-glow');
    const heroFloatCard = heroSection.querySelector<HTMLElement>('.hero-enter-4 > .float-3d-c');
    const heroIcons = heroSection.querySelectorAll<HTMLElement>('[data-parallax-3d]');

    // Staggered entrance of the 3 Kanban columns + floating notification badge
    if (heroCols.length > 0) {
      heroCols.forEach((col) => {
        col.style.animationPlayState = 'paused';
      });
      gsap.from(heroCols, {
        y: 26,
        opacity: 0,
        scale: 0.96,
        duration: 0.75,
        stagger: 0.11,
        delay: 0.25,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          heroCols.forEach((col) => {
            col.style.animationPlayState = 'running';
          });
        },
      });
    }

    if (heroFloatCard) {
      heroFloatCard.style.animation = 'none';
      gsap.from(heroFloatCard, {
        x: -34,
        opacity: 0,
        duration: 0.85,
        delay: 0.42,
        ease: 'back.out(1.4)',
        clearProps: 'opacity',
      });
      gsap.fromTo(
        heroFloatCard,
        { y: 0, rotation: -2 },
        {
          y: -28,
          rotation: 2.8,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        }
      );
    }

    // 3D Perspective Unfold on Hero Panel Mockup as user scrolls
    if (heroKanban) {
      gsap.fromTo(
        heroKanban,
        {
          transformPerspective: 1400,
          rotateX: 8,
          scale: 0.965,
          y: 10,
        },
        {
          transformPerspective: 1400,
          rotateX: 0,
          scale: 1.02,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        }
      );
    }

    // Ambient emerald/lime glow bloom on scroll (preserve centering with xPercent: -50)
    if (heroGlow) {
      gsap.set(heroGlow, { animation: 'none', xPercent: -50, opacity: 0.48, scale: 1 });
      gsap.to(heroGlow, {
        scale: 1.45,
        y: 95,
        opacity: 0.74,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1,
        },
      });
    }

    // Multi-plane 3D scroll parallax for floating Hero 3D icons
    heroIcons.forEach((icon, index) => {
      icon.style.animation = 'none';
      const depth = Number(icon.dataset.parallax3d || 20);
      const yTravel = depth > 0 ? -depth * 3.2 : -depth * 2.7;
      const rot = index % 2 === 0 ? 15 : -15;
      gsap.fromTo(
        icon,
        { y: 0, rotation: index % 2 === 0 ? -5 : 5, scale: 1 },
        {
          y: yTravel,
          rotation: rot,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );
    });
  }

  // 3. Scrubbed 3D depth float on section 3D studio icons while scrolling (excluding sticky #camino-jmkt & #apple-scroll-showcase)
  const sectionIcons = Array.from(
    document.querySelectorAll<HTMLElement>(
      'main > section:not(:first-of-type):not(#camino-jmkt):not(#apple-scroll-showcase) img[src*="/assets/3d/"]'
    )
  );
  sectionIcons.forEach((img, idx) => {
    // Only take over standalone decorative 3D icons, not tiny inline UI icons
    if (img.classList.contains('w-5') || img.classList.contains('w-6') || img.classList.contains('w-7')) {
      return;
    }
    img.style.animation = 'none';
    const dir = idx % 2 === 0 ? 1 : -1;
    gsap.fromTo(
      img,
      { y: 14 * dir, rotation: -5 * dir },
      {
        y: -14 * dir,
        rotation: 6 * dir,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('section') || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.85,
        },
      }
    );
  });

  // 4. Video Showcase (#video) Cinema 3D Zoom-Unfold + Staggered Steps
  const videoSection = document.getElementById('video');
  if (videoSection) {
    const videoCard = videoSection.querySelector<HTMLElement>('.reveal-scale');
    const phoneFrame = videoSection.querySelector<HTMLElement>('video')?.closest<HTMLElement>('.rounded-\\[2rem\\]');
    const stepCards = Array.from(videoSection.querySelectorAll<HTMLElement>('.space-y-4 > div'));

    if (videoCard) {
      // Hand off transform & opacity cleanly from CSS .reveal-scale to GSAP
      videoCard.classList.add('revealed');
      gsap.fromTo(
        videoCard,
        { transformPerspective: 1400, rotateX: 4, scale: 0.96, y: 18, opacity: 1 },
        {
          transformPerspective: 1400,
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: videoSection,
            start: 'top bottom',
            end: 'top 42%',
            scrub: 0.6,
          },
        }
      );
    }

    if (phoneFrame) {
      gsap.fromTo(
        phoneFrame,
        { y: 18, rotation: -1.2 },
        {
          y: -12,
          rotation: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: videoSection,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    }

    if (stepCards.length > 0) {
      stepCards.forEach((el) => el.classList.add('revealed'));
      gsap.fromTo(
        stepCards,
        { x: 24, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: videoSection,
            start: 'top 96%',
            once: true,
          },
        }
      );
    }
  }

  // 5. Crisp 3D Staggered Wave Reveal on Bento, Metric & Pricing Cards (triggers immediately on viewport entry)
  const cardGroups = document.querySelectorAll<HTMLElement>(
    'section:not(#camino-jmkt):not(#video):not(#apple-scroll-showcase) .grid'
  );
  cardGroups.forEach((grid) => {
    const cards = Array.from(grid.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        (el.classList.contains('reveal') ||
          el.classList.contains('reveal-scale') ||
          el.classList.contains('rounded-[26px]') ||
          el.classList.contains('rounded-[28px]'))
    );
    if (cards.length < 2) return;

    // Hand off from CSS .reveal transition to GSAP so transforms never conflict
    cards.forEach((card) => card.classList.add('revealed'));

    gsap.fromTo(
      cards,
      {
        y: 22,
        opacity: 0,
        scale: 0.975,
        transformPerspective: 1100,
        rotateX: 3.5,
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotateX: 0,
        duration: 0.52,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 98%',
          once: true,
        },
      }
    );
  });

  // 6. Magnetic Micro-Interaction on Primary CTA Buttons (Desktop Fine Pointer)
  if (window.matchMedia('(pointer: fine)').matches) {
    const magneticBtns = document.querySelectorAll<HTMLElement>('.btn-shimmer, a[href="/demo"]');
    magneticBtns.forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        xTo(relX * 6);
        yTo(relY * 4);
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  // Recalculate trigger positions after pinned sections, fonts & images finish loading
  requestAnimationFrame(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }
  window.setTimeout(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, 450);
  window.addEventListener('load', () => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });
}
