import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

// Only animate for visitors who have not asked for reduced motion.
// Without this block the page is fully visible and static.
mm.add('(prefers-reduced-motion: no-preference)', () => {
  // Hero intro
  gsap
    .timeline({ defaults: { ease: 'power3.out', duration: 0.9 } })
    .from('.nav', { y: -24, autoAlpha: 0, duration: 0.6 })
    .from('.eyebrow', { y: 16, autoAlpha: 0 }, '-=0.3')
    .from('.headline .line > span', { yPercent: 110, stagger: 0.12 }, '-=0.6')
    .from('.lede', { y: 20, autoAlpha: 0 }, '-=0.5')
    .from('.cta', { y: 20, autoAlpha: 0 }, '-=0.6');

  // Ambient floating orb
  gsap.to('.orb', {
    y: 40,
    scale: 1.08,
    duration: 4,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  // Section headings reveal on scroll
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      y: 40,
      autoAlpha: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // Cards stagger in
  gsap.from('.card', {
    y: 60,
    autoAlpha: 0,
    duration: 0.8,
    ease: 'power2.out',
    stagger: 0.15,
    scrollTrigger: { trigger: '.cards', start: 'top 80%' },
  });

  // Box tied directly to scroll position
  gsap.to('.box', {
    x: () => {
      const track = document.querySelector('.track');
      const style = getComputedStyle(track);
      const inner = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return inner - document.querySelector('.box').offsetWidth;
    },
    rotation: 360,
    borderRadius: '50%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.motion',
      start: 'top 80%',
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
});
