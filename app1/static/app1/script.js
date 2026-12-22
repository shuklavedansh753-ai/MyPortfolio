
document.addEventListener("DOMContentLoaded", function () {
    // Scroll reveal animation
    const revealElements = document.querySelectorAll(
        "#about, #experience .experience-card, " +
        "#skills .skills span, #projects .project-card, #contact"
    );

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach(function (element) {
            element.classList.add("is-visible");
        });
    } else {
        revealElements.forEach(function (element, index) {
            element.classList.add("reveal");
            element.style.transitionDelay = `${index * 80}ms`;
        });

        const observer = new IntersectionObserver(
            function (entries, observer) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );

        revealElements.forEach(function (element) {
            observer.observe(element);
        });
    }

    // Back to Top button
    const backToTop = document.getElementById("backToTop");

    if (backToTop) {
        window.addEventListener("scroll", function () {
            backToTop.classList.toggle("visible", window.scrollY > 300);
        });

        backToTop.addEventListener("click", function () {
            window.scrollTo({
                top: 0,
                behavior: reduceMotion ? "auto" : "smooth"
            });
        });
    }
});
