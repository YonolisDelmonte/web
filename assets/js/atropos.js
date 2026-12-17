import Atropos from "https://cdn.jsdelivr.net/npm/atropos@2.0.2/atropos.min.mjs";

document.querySelectorAll(".my-atropos").forEach((el) => {
    Atropos({
        el,
        activeOffset: 40,
        rotateTouch: "scroll-y",
    });
});
