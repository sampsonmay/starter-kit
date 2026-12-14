const open = (item) => {
    const body = item.querySelector("[data-accordion-body]");
    const inner = item.querySelector("[data-accordion-height]") || body;

    item.classList.add("is-active");
    item.querySelector("[data-accordion-toggle]").setAttribute("aria-expanded", "true");

    body.style.maxHeight = `${inner.scrollHeight}px`;
    body.addEventListener("transitionend", () => {
        if (item.classList.contains("is-active")) body.style.maxHeight = "none";
    }, { once: true });
};

const close = (item) => {
    const body = item.querySelector("[data-accordion-body]");

    body.style.maxHeight = `${body.scrollHeight}px`;
    body.offsetHeight; // force reflow
    body.style.maxHeight = "0px";

    item.classList.remove("is-active");
    item.querySelector("[data-accordion-toggle]").setAttribute("aria-expanded", "false");
};

const Accordion = () => {

    document.querySelectorAll("[data-accordion-group]").forEach(group => {
        const single = group.dataset.accordionGroup === "single";
        const items = group.querySelectorAll("[data-accordion]");

        items.forEach((item, i) => {
            const toggle = item.querySelector("[data-accordion-toggle]");
            const body = item.querySelector("[data-accordion-body]");
            if (!toggle || !body) return;

            const id = item.dataset.accordion || `accordion_${i + 1}`;
            body.id = body.id || `${id}-body`;
            toggle.setAttribute("aria-controls", body.id);
            toggle.setAttribute("aria-expanded", item.classList.contains("is-active") ? "true" : "false");

            toggle.addEventListener("click", () => {
                if (item.classList.contains("is-active")) {
                    close(item);
                    return;
                }
                if (single) {
                    items.forEach(other => {
                        if (other !== item && other.classList.contains("is-active")) close(other);
                    });
                }
                open(item);
            });
        });
    });

}

export default Accordion;
