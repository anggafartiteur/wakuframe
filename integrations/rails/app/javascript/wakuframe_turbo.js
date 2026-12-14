import Wakuframe from "wakuframe";

function initScope(root) {
  const api = Wakuframe || window.Wakuframe;
  if (api && typeof api.init === "function") {
    api.init(root || document);
  }
}

function destroyScope(root) {
  const api = Wakuframe || window.Wakuframe;
  if (api && typeof api.destroy === "function") {
    api.destroy(root || document);
  }
}

document.addEventListener("turbo:before-cache", () => {
  destroyScope(document.body);
});

document.addEventListener("turbo:load", () => {
  initScope(document);
});

document.addEventListener("turbo:frame-load", (event) => {
  initScope(event.target);
});

document.addEventListener("turbo:before-stream-render", (event) => {
  const originalRender = event.detail && event.detail.render;
  if (typeof originalRender !== "function") {
    return;
  }
  event.detail.render = (streamElement) => {
    originalRender(streamElement);
    const targetId = streamElement.getAttribute("target");
    const target = targetId ? document.getElementById(targetId) : document;
    initScope(target || document);
  };
});
