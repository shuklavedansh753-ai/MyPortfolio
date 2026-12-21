
document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const navItems = document.querySelectorAll(".nav-link");
    const backToTop = document.getElementById("backToTop");
    const sections = document.querySelectorAll("main section[id]");

    // Mobile navigation
    function closeMenu() {
        if (!menuToggle || !navLinks) return;

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        navLinks.classList.remove("open");
        document.body.classList.remove("menu-open");
    }

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";

            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Open navigation menu" : "Close navigation menu"
            );

            navLinks.classList.toggle("open", !isOpen);
            document.body.classList.toggle("menu-open", !isOpen);
        });

        navItems.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 720) closeMenu();
        });
    }

    // Scroll reveal animations
    const revealElements = document.querySelectorAll(".reveal");
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if ("IntersectionObserver" in window && !reducedMotion) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach((element) => {
            element.classList.add("is-visible");
        });
    }

    // Header and back-to-top state
    let ticking = false;

    function updateScrollState() {
        const scrollY = window.scrollY;

        if (header) {
            header.classList.toggle("scrolled", scrollY > 25);
        }

        if (backToTop) {
            backToTop.classList.toggle("visible", scrollY > 450);
        }

        ticking = false;
    }

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrollState);
                ticking = true;
            }
        },
        { passive: true }
    );

    updateScrollState();

    // Back-to-top button
    if (backToTop) {
        backToTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth"
            });
        });
    }

    // Highlight the current navigation section
    if ("IntersectionObserver" in window && sections.length) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    navItems.forEach((link) => {
                        const isActive =
                            link.getAttribute("href") ===
                            `#${entry.target.id}`;

                        link.classList.toggle("active", isActive);
                    });
                });
            },
            {
                rootMargin: "-25% 0px -60% 0px",
                threshold: 0
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });
    }
});

/* ========================================
   ANIMATED PARTICLE NETWORK BACKGROUND
   ======================================== */

(() => {
    const canvas = document.getElementById("particleCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const isMobile = window.matchMedia("(max-width: 720px)").matches;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrame = null;
    let lastFrame = 0;
    let pointer = { x: -1000, y: -1000 };
    let isVisible = true;

    const particleCount = isMobile ? 32 : 65;
    const connectionDistance = isMobile ? 100 : 135;

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        particles = Array.from({ length: particleCount }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.32,
            vy: (Math.random() - 0.5) * 0.32,
            radius: Math.random() * 1.7 + 0.7,
            hue: Math.random() > 0.72 ? 185 : 258,
            alpha: Math.random() * 0.4 + 0.25
        }));

        drawFrame();
    }

    function drawFrame() {
        ctx.clearRect(0, 0, width, height);

        // Move particles gently around the screen.
        for (const particle of particles) {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < -10) particle.x = width + 10;
            if (particle.x > width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = height + 10;
            if (particle.y > height + 10) particle.y = -10;

            // Subtle interaction with the mouse pointer.
            if (!isMobile && pointer.x > 0) {
                const dx = particle.x - pointer.x;
                const dy = particle.y - pointer.y;
                const distance = Math.hypot(dx, dy);

                if (distance < 115 && distance > 0) {
                    const force = (115 - distance) / 115;
                    particle.x += (dx / distance) * force * 0.45;
                    particle.y += (dy / distance) * force * 0.45;
                }
            }
        }

        // Connect nearby particles with delicate glowing lines.
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const a = particles[i];
                const b = particles[j];
                const distance = Math.hypot(a.x - b.x, a.y - b.y);

                if (distance < connectionDistance) {
                    const opacity =
                        (1 - distance / connectionDistance) * 0.19;

                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(151, 130, 255, ${opacity})`;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                }
            }
        }

        // Draw violet and cyan glowing points.
        for (const particle of particles) {
            ctx.beginPath();
            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `hsla(
                ${particle.hue},
                90%,
                76%,
                ${particle.alpha}
            )`;

            ctx.shadowBlur = 9;
            ctx.shadowColor = particle.hue === 185
                ? "#6ce5ed"
                : "#9b7bff";

            ctx.fill();
        }

        ctx.shadowBlur = 0;
    }

    function animate(timestamp) {
        if (!isVisible || document.hidden) {
            animationFrame = null;
            return;
        }

        // Limit animation to approximately 30 frames per second.
        if (timestamp - lastFrame >= 1000 / 30) {
            drawFrame();
            lastFrame = timestamp;
        }

        animationFrame = requestAnimationFrame(animate);
    }

    function startAnimation() {
        if (reducedMotion || !isVisible || document.hidden) return;
        if (animationFrame !== null) return;

        lastFrame = 0;
        animationFrame = requestAnimationFrame(animate);
    }

    function stopAnimation() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    if (!reducedMotion) {
        window.addEventListener("pointermove", (event) => {
            if (event.pointerType === "touch") return;

            pointer.x = event.clientX;
            pointer.y = event.clientY;
        }, { passive: true });

        window.addEventListener("pointerleave", () => {
            pointer.x = -1000;
            pointer.y = -1000;
        });

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                stopAnimation();
            } else {
                startAnimation();
            }
        });

        const canvasObserver = new IntersectionObserver((entries) => {
            isVisible = entries[0].isIntersecting;

            if (isVisible) {
                startAnimation();
            } else {
                stopAnimation();
            }
        });

        canvasObserver.observe(canvas);
    }

    window.addEventListener("resize", resizeCanvas, { passive: true });

    resizeCanvas();

    if (reducedMotion) {
        drawFrame();
    } else {
        startAnimation();
    }
})();
(() => {
    const canvas = document.getElementById("heroParticleCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let width, height, particles = [], animationId;
    const count = 42;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 2 + 1
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach((p, i) => {
            if (!reducedMotion) {
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
            }

            particles.slice(i + 1).forEach(q => {
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                const distance = Math.hypot(dx, dy);

                if (distance < 85) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle =
                        `rgba(139, 92, 246, ${1 - distance / 85})`;
                    ctx.globalAlpha = 0.35;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            });

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = i % 3 === 0 ? "#22d3ee" : "#a78bfa";
            ctx.shadowBlur = 10;
            ctx.shadowColor = ctx.fillStyle;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        if (!reducedMotion) {
            animationId = requestAnimationFrame(draw);
        }
    }

    resize();
    draw();

    window.addEventListener("resize", () => {
        cancelAnimationFrame(animationId);
        resize();
        draw();
    });
})();