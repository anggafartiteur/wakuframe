/**
 * Phoenix LiveView hook for Wakuframe v0.2.0 subtree lifecycle management.
 *
 * Attach via `phx-hook="WakuframeHook"` on a LiveView container element
 * (for example `<main class="wk-content" id="wk-main-content" phx-hook="WakuframeHook">`).
 */
function getWakuframe() {
  return typeof window !== "undefined" ? window.Wakuframe : null;
}

const WakuframeHook = {
  mounted() {
    const api = getWakuframe();
    if (api && typeof api.init === "function") {
      api.init(this.el);
    }
  },

  beforeUpdate() {
    const api = getWakuframe();
    if (api && typeof api.destroy === "function") {
      api.destroy(this.el);
    }
  },

  updated() {
    const api = getWakuframe();
    if (api && typeof api.init === "function") {
      api.init(this.el);
    }
  },

  destroyed() {
    const api = getWakuframe();
    if (api && typeof api.destroy === "function") {
      api.destroy(this.el);
    }
  }
};

export function attachWakuframeLiveViewEvents() {
  if (typeof window === "undefined") {
    return;
  }
  window.addEventListener("phx:page-loading-stop", () => {
    const api = getWakuframe();
    if (api && typeof api.init === "function") {
      api.init(document);
    }
  });
}

export default WakuframeHook;
