export const onInit = () => {
    let styleEl = document.createElement('style');
        
    styleEl.setAttribute("type", "text/css");

    styleEl.innerHTML = `
        @font-face {
            font-family: "FONTNAME";
            src: url('/assets/fonts/FONTNAME.woff2') format('woff2');
            font-weight: 100;
            font-display: swap;
            text-rendering: optimizeLegibility;
        }
        @font-face {
            font-family: "FONTNAME";
            src: url('/assets/fonts/FONTNAME.woff2') format('woff2');
            font-weight: 300;
            font-display: swap;
            text-rendering: optimizeLegibility;
        }
    `
        
    document.head.appendChild(styleEl);
}