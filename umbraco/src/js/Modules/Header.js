import Headroom from "headroom.js";

const Header = () => {
    const header = document.querySelector("[data-header]");
    if (!header) return;

    const headroom = new Headroom(header, {
        tolerance: {
            up: 15,
            down: 0
        }
    });
    headroom.init();
}

export default Header;
