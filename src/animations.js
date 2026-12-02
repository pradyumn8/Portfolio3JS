import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cameraPath, personal } from './content.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Portfolio GSAP animations:
 * - Hero intro sequence with typewriter
 * - CSS MacBook intro (lid opens), idle float, mouse tilt and scroll
 *   sequence (swing to centre, lid closes, lifts away as hero ends)
 * - Scroll-driven camera movement through 3D space
 * - Section reveals (about, skills, projects, timeline, contact)
 * - Navigation highlighting
 * - 3D object glow on scroll
 */
export function initAnimations(scene3d) {
    const camera = scene3d.getCamera();
    const sectionObjects = scene3d.getSectionObjects();

    // =============================
    // TYPEWRITER EFFECT
    // =============================
    const roles = personal.roles;
    const roleEl = document.getElementById('hero-role');
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeWriter() {
        const current = roles[roleIndex];
        if (!roleEl) return;

        if (isDeleting) {
            roleEl.textContent = current.substring(0, charIndex - 1);
            charIndex--;
        } else {
            roleEl.textContent = current.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 80;

        if (!isDeleting && charIndex === current.length) {
            speed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            speed = 300;
        }

        setTimeout(typeWriter, speed);
    }

    setTimeout(typeWriter, 2500);

    // =============================
    // NAVBAR SHOW ON SCROLL
    // =============================
    const navbar = document.getElementById('navbar');

    ScrollTrigger.create({
        trigger: '#about',
        start: 'top 80%',
        onEnter: () => navbar && navbar.classList.add('visible'),
        onLeaveBack: () => navbar && navbar.classList.remove('visible'),
    });

    // =============================
    // NAV LINK ACTIVE STATE
    // =============================
    const sections = ['about', 'skills', 'projects', 'timeline', 'contact'];
    const navLinks = document.querySelectorAll('.nav-link');

    sections.forEach((sectionId) => {
        ScrollTrigger.create({
            trigger: `#${sectionId}`,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => setActiveNav(sectionId),
            onEnterBack: () => setActiveNav(sectionId),
        });
    });

    function setActiveNav(id) {
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === id);
        });
    }

    // =============================
    // HERO INTRO ANIMATION
    // =============================
    const heroTl = gsap.timeline({
        delay: 0.3,
        onComplete: () => ScrollTrigger.refresh(),
    });

    heroTl
        .to('#hero-status', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        })
        .to('#hero-title', {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
        }, '-=0.3')
        .to('.hero__role-wrapper', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.4')
        .to('#hero-bio', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.3')
        .to('#hero-actions', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.3')
        .to('#hero-socials', {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
        }, '-=0.4')
        .to('#scroll-indicator', {
            opacity: 0.6,
            duration: 1,
            ease: 'power2.out',
        }, '-=0.3');

    // =============================
    // CSS MACBOOK INTRO + SCROLL
    // =============================
    // Each layer has exactly one owner so tweens never fight (see macbook.js):
    //   wrap (fixed anchor) + inner + lid → intro, then scroll
    //   float → idle bob, tilt → mouse parallax
    const mbWrap = document.getElementById('hero-macbook');
    const mb = mbWrap && mbWrap.querySelector('.mb');
    if (mb) {
        const float = mb.querySelector('.mb__float');
        const tilt = mb.querySelector('.mb__tilt');
        const inner = mb.querySelector('.mb__inner');
        const lid = mb.querySelector('.mb__lid');
        const shadow = mb.querySelector('.mb__shadow');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Start closed and turned away; the intro opens it.
        gsap.set(mbWrap, { autoAlpha: 0, y: 40 });
        gsap.set(inner, { rotationX: -14, rotationY: -60 });
        gsap.set(lid, { rotationX: -90 });

        gsap.timeline({ delay: 0.5, onComplete: initMacbookScroll })
            .to(mbWrap, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' })
            .to(inner, { rotationY: -26, duration: 1.8, ease: 'power3.out' }, 0)
            .to(lid, {
                rotationX: 14,
                duration: 1.4,
                ease: 'power3.inOut',
                onStart: () => mb.classList.add('is-on'),
            }, 0.35);

        if (!reduceMotion) {
            // Idle bob — shadow tightens as the laptop rises
            gsap.to(float, { y: -12, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
            gsap.to(shadow, { scale: 0.88, opacity: 0.7, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });

            // Mouse parallax tilt
            const tiltX = gsap.quickTo(tilt, 'rotationX', { duration: 0.9, ease: 'power3.out' });
            const tiltY = gsap.quickTo(tilt, 'rotationY', { duration: 0.9, ease: 'power3.out' });
            window.addEventListener('mousemove', (e) => {
                tiltY((e.clientX / window.innerWidth - 0.5) * 14);
                tiltX(-(e.clientY / window.innerHeight - 0.5) * 8);
            });
        }

        // Scroll through the hero: the laptop swings to face you and drifts to
        // centre, then the lid closes and it lifts away before #about arrives.
        // Built after the intro so its start values are the intro's end state.
        function initMacbookScroll() {
            gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: {
                    trigger: '#hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 1,
                    invalidateOnRefresh: true,
                },
            })
                .to(inner, { rotationY: 6, rotationX: -6, duration: 0.4, ease: 'power1.inOut' }, 0)
                .to(mbWrap, { x: () => -window.innerWidth * 0.2, scale: 1.1, duration: 0.4, ease: 'power1.inOut' }, 0)
                .to(lid, { rotationX: -90, duration: 0.3, ease: 'power2.in' }, 0.35)
                .to(inner, { rotationX: -50, rotationY: 20, duration: 0.35, ease: 'power1.inOut' }, 0.4)
                .to(mbWrap, { y: () => -window.innerHeight * 0.5, scale: 0.5, duration: 0.4, ease: 'power2.in' }, 0.45)
                .to(mbWrap, { autoAlpha: 0, duration: 0.2 }, 0.65)
                .set({}, {}, 1); // pad so the sequence finishes before #about is in view
        }
    }

    // =============================
    // SCROLL-DRIVEN CAMERA
    // =============================
    const cameraTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: '#scroll-container',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.5,
        }
    });

    cameraPath.forEach((point, i) => {
        if (i === 0) return;
        cameraTimeline.to(camera.position, {
            x: point.x,
            y: point.y,
            z: point.z,
            duration: 1,
            ease: 'none',
        }, (i - 1));
    });

    // =============================
    // HERO FADE ON SCROLL
    // =============================
    gsap.to('.hero__content', {
        opacity: 0,
        y: -80,
        scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: '50% top',
            scrub: 1,
        }
    });

    gsap.to('#scroll-indicator', {
        opacity: 0,
        scrollTrigger: {
            trigger: '#hero',
            start: '10% top',
            end: '30% top',
            scrub: 1,
        }
    });

    // =============================
    // ABOUT SECTION
    // =============================
    const aboutSection = document.querySelector('#about');
    if (aboutSection) {
        gsap.to('#about .section__label', {
            opacity: 1, y: 0, duration: 0.8,
            scrollTrigger: { trigger: '#about', start: 'top 75%', end: 'top 45%', scrub: 1 }
        });
        gsap.to('#about .section__title', {
            opacity: 1, y: 0, duration: 1,
            scrollTrigger: { trigger: '#about', start: 'top 70%', end: 'top 40%', scrub: 1 }
        });

        const aboutParagraphs = aboutSection.querySelectorAll('.about__text p');
        aboutParagraphs.forEach((p, i) => {
            gsap.to(p, {
                opacity: 1, y: 0, duration: 0.8,
                scrollTrigger: {
                    trigger: '#about',
                    start: `top ${65 - i * 8}%`,
                    end: `top ${40 - i * 5}%`,
                    scrub: 1
                }
            });
        });

        const statCards = aboutSection.querySelectorAll('.stat-card');
        statCards.forEach((card, i) => {
            gsap.to(card, {
                opacity: 1, x: 0, duration: 0.8,
                scrollTrigger: {
                    trigger: '#about',
                    start: `top ${60 - i * 8}%`,
                    end: `top ${35 - i * 5}%`,
                    scrub: 1
                }
            });
        });
    }

    // =============================
    // SKILLS SECTION
    // =============================
    gsap.to('#skills .section__label', {
        opacity: 1, y: 0, duration: 0.8,
        scrollTrigger: { trigger: '#skills', start: 'top 75%', end: 'top 50%', scrub: 1 }
    });
    gsap.to('#skills .section__title', {
        opacity: 1, y: 0, duration: 1,
        scrollTrigger: { trigger: '#skills', start: 'top 70%', end: 'top 45%', scrub: 1 }
    });

    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach((card, i) => {
        gsap.to(card, {
            opacity: 1, y: 0, scale: 1, duration: 0.6,
            scrollTrigger: {
                trigger: '#skills',
                start: `top ${65 - i * 3}%`,
                end: `top ${40 - i * 2}%`,
                scrub: 1
            }
        });
    });

    // =============================
    // PROJECTS SECTION
    // =============================
    gsap.to('#projects .section__label', {
        opacity: 1, y: 0, duration: 0.8,
        scrollTrigger: { trigger: '#projects', start: 'top 75%', end: 'top 50%', scrub: 1 }
    });
    gsap.to('#projects .section__title', {
        opacity: 1, y: 0, duration: 1,
        scrollTrigger: { trigger: '#projects', start: 'top 70%', end: 'top 45%', scrub: 1 }
    });

    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card) => {
        gsap.to(card, {
            opacity: 1, y: 0, duration: 0.8,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                end: 'top 55%',
                scrub: 1,
            }
        });
    });

    // =============================
    // TIMELINE SECTION
    // =============================
    gsap.to('#timeline .section__label', {
        opacity: 1, y: 0, duration: 0.8,
        scrollTrigger: { trigger: '#timeline', start: 'top 75%', end: 'top 50%', scrub: 1 }
    });
    gsap.to('#timeline .section__title', {
        opacity: 1, y: 0, duration: 1,
        scrollTrigger: { trigger: '#timeline', start: 'top 70%', end: 'top 45%', scrub: 1 }
    });

    const timelineItems = document.querySelectorAll('.timeline__item');
    timelineItems.forEach((item) => {
        gsap.to(item, {
            opacity: 1, x: 0, duration: 0.8,
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                end: 'top 60%',
                scrub: 1,
            }
        });
    });

    // =============================
    // CONTACT SECTION
    // =============================
    gsap.to('#contact .section__label', {
        opacity: 1, y: 0, duration: 0.8,
        scrollTrigger: { trigger: '#contact', start: 'top 75%', end: 'top 50%', scrub: 1 }
    });
    gsap.to('#contact .section__title', {
        opacity: 1, y: 0, duration: 1,
        scrollTrigger: { trigger: '#contact', start: 'top 70%', end: 'top 45%', scrub: 1 }
    });
    gsap.to('#contact-subtitle', {
        opacity: 1, duration: 0.8,
        scrollTrigger: { trigger: '#contact', start: 'top 65%', end: 'top 40%', scrub: 1 }
    });

    const contactCards = document.querySelectorAll('.contact-card');
    contactCards.forEach((card, i) => {
        gsap.to(card, {
            opacity: 1, y: 0, duration: 0.8,
            scrollTrigger: {
                trigger: '#contact',
                start: `top ${55 - i * 6}%`,
                end: `top ${35 - i * 4}%`,
                scrub: 1,
            }
        });
    });

    // =============================
    // 3D OBJECT GLOW ON SCROLL
    // =============================
    // Section objects now map: 0=about, 1=skills, 2=projects, 3=timeline, 4=contact
    const sectionIds = ['about', 'skills', 'projects', 'timeline', 'contact'];
    sectionIds.forEach((id, i) => {
        if (!sectionObjects[i]) return;

        gsap.to(sectionObjects[i].material, {
            opacity: 0.55,
            emissiveIntensity: 0.45,
            scrollTrigger: {
                trigger: `#${id}`,
                start: 'top 80%',
                end: 'top 40%',
                scrub: 1,
            }
        });

        gsap.to(sectionObjects[i].material, {
            opacity: 0.12,
            emissiveIntensity: 0.08,
            scrollTrigger: {
                trigger: `#${id}`,
                start: 'bottom 60%',
                end: 'bottom 20%',
                scrub: 1,
            }
        });

        gsap.to(sectionObjects[i].scale, {
            x: 1.4, y: 1.4, z: 1.4,
            scrollTrigger: {
                trigger: `#${id}`,
                start: 'top 70%',
                end: 'center center',
                scrub: 1,
            }
        });

        gsap.to(sectionObjects[i].scale, {
            x: 1, y: 1, z: 1,
            scrollTrigger: {
                trigger: `#${id}`,
                start: 'center center',
                end: 'bottom 30%',
                scrub: 1,
            }
        });
    });

    // =============================
    // SMOOTH SCROLL FOR NAV LINKS
    // =============================
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}
