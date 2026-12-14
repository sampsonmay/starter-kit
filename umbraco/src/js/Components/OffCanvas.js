const body = document.body;

let activeOpenCallback = null;
let activeCloseCallback = null;

const runClose = () => {
    if (typeof activeCloseCallback === "function") activeCloseCallback();
};


/**
 * Remove Off Canvas Classes
 * Removes every oc-* class from the body
 */
const removeOcClasses = () => {
    [...body.classList]
        .filter(name => name.startsWith("oc-"))
        .forEach(name => body.classList.remove(name));
};


/**
 * Off Canvas
 * @param {string} id               class applied to the body, e.g. "oc-navigation"
 * @param {function} openCallback
 * @param {function} closeCallback
 * @param {boolean} closeIfOpen     toggle closed if already open
 */
const OffCanvas = (id, openCallback = null, closeCallback = null, closeIfOpen = true) => {

    activeOpenCallback = openCallback;
    activeCloseCallback = closeCallback;

    if (closeIfOpen && body.classList.contains(id)) {
        body.classList.remove(id);
        runClose();
        return;
    }

    removeOcClasses();
    body.classList.add(id);

    if (typeof activeOpenCallback === "function") activeOpenCallback();
};


// Close on Escape or a [data-oc-close] click
window.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    removeOcClasses();
    runClose();
});

window.addEventListener("click", e => {
    if (!e.target.hasAttribute("data-oc-close")) return;
    runClose();
    removeOcClasses();
});


export { OffCanvas, removeOcClasses };
