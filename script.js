"use strict";

const menu = document.querySelector(".menu-toggle");
const links = document.querySelector("#nav-links");
const navItems = [...document.querySelectorAll("#nav-links a")];

// Mobile Navigation

function setMenu(open) {
    links.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation"
    );
}

menu.addEventListener("click", () => {
    setMenu(!links.classList.contains("open"));
});

navItems.forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        links.classList.contains("open")
    ) {
        setMenu(false);
        menu.focus();
    }
});

window.matchMedia("(min-width: 1051px)")
    .addEventListener("change", () => setMenu(false));


// Profile Picture

const photo = document.getElementById("profile-photo");

function showPhoto() {
    photo.closest(".photo-ring").classList.toggle(
        "has-photo",
        photo.naturalWidth > 0
    );
}

photo.addEventListener("load", showPhoto);
photo.addEventListener("error", showPhoto);

if (photo.complete) {
    showPhoto();
}


// Project Filters

const filters = [...document.querySelectorAll(".filter")];
const projects = [...document.querySelectorAll(".project-card")];

filters.forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.filter;

        filters.forEach(filter => {

            const selected = filter === button;

            filter.classList.toggle("active", selected);

            filter.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

        let count = 0;

        projects.forEach(project => {

            const visible =
                category === "all" ||
                project.dataset.categories
                    .split(" ")
                    .includes(category);

            project.hidden = !visible;

            if (visible) count++;

        });

        document.querySelector("#filter-status").textContent =
            count + (
                count === 1
                    ? " project shown."
                    : " projects shown."
            );

    });

});


// Certificate and Resume Previews

const dialog = document.getElementById("document-dialog");
const content = document.getElementById("document-content");
const original = document.getElementById("document-open");
const title = document.getElementById("document-title");

let lastPreviewLink = null;

document.querySelectorAll(".preview-link").forEach(link => {

    link.addEventListener("click", event => {

        if (
            typeof dialog.showModal !== "function" ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) return;

        event.preventDefault();

        lastPreviewLink = link;

        title.textContent = link.dataset.title;
        original.href = link.href;

        content.replaceChildren();

        if (link.dataset.type === "image") {

            const image = document.createElement("img");

            image.alt = link.dataset.title;

            image.addEventListener("error", () => {
                content.textContent =
                    "Preview unavailable. Check the original file in the certificates folder.";
            });

            image.src = link.href;

            content.append(image);

        } else {

            const frame = document.createElement("iframe");

            frame.title = link.dataset.title;
            frame.src = link.href;

            content.append(frame);

        }

        dialog.showModal();

    });

});

document.querySelector(".dialog-close")
    .addEventListener("click", () => dialog.close());

dialog.addEventListener("click", event => {

    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
    ) {
        dialog.close();
    }

});

dialog.addEventListener("close", () => {

    content.replaceChildren();

    if (lastPreviewLink) {
        lastPreviewLink.focus();
    }

});


// Scroll Animations

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

if (
    "IntersectionObserver" in window &&
    !reducedMotion.matches
) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.04
    });

    document.querySelectorAll(
        ".section-heading, .about-text, .about-cards, " +
        ".skill-grid, .experience-card, .project-grid, " +
        ".timeline, .certificate-grid, .resume-card, " +
        ".contact-grid"
    ).forEach(element => {

        if (
            element.getBoundingClientRect().top >
            window.innerHeight
        ) {

            element.classList.add("reveal");

            observer.observe(element);

        }

    });

}


// Active Navigation and Back-to-Top Button

const sections = [
    ...document.querySelectorAll("main > section")
];

const backToTop = document.getElementById("back-to-top");

let scheduled = false;

function updateScroll() {

    const headerHeight = document
        .querySelector(".site-header")
        .getBoundingClientRect().height;

    let active = sections[0].id;

    for (const section of sections) {

        if (
            section.getBoundingClientRect().top <=
            headerHeight + 110
        ) {
            active = section.id;
        }

    }

    if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 10
    ) {

        active = sections.at(-1).id;

    }

    navItems.forEach(link => {

        const selected = link.hash === "#" + active;

        link.classList.toggle("active", selected);

        if (selected) {

            link.setAttribute(
                "aria-current",
                "location"
            );

        } else {

            link.removeAttribute("aria-current");

        }

    });

    backToTop.hidden = window.scrollY < 450;

    scheduled = false;

}

window.addEventListener("scroll", () => {

    if (!scheduled) {

        scheduled = true;

        requestAnimationFrame(updateScroll);

    }

}, {
    passive: true
});

window.addEventListener("resize", updateScroll);

backToTop.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: reducedMotion.matches
            ? "auto"
            : "smooth"

    });

});

updateScroll();