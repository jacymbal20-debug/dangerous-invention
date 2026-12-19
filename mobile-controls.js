(function () {
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let isAutoClicking = false;

  function getRuffleCanvas() {
    const player = document.querySelector("ruffle-player, ruffle-embed");
    if (player && player.shadowRoot) {
      return player.shadowRoot.querySelector("canvas");
    }
    return null;
  }

  function isUiControl(event) {
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    const elements = [event.target, ...path].filter((el) => el && el.nodeType === 1);
    return elements.some((el) =>
      el.matches?.("header, .topbar, a, button, input, select, textarea, label, [role='button']")
    );
  }

  document.addEventListener("pointerdown", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;
    if (isUiControl(e)) return;
    startX = e.clientX;
    startY = e.clientY;
    startTime = Date.now();
  }, true);

  document.addEventListener("pointerup", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;
    if (isUiControl(e)) return;

    const canvas = getRuffleCanvas();
    const pathTarget = typeof e.composedPath === "function" ? e.composedPath()[0] : e.target;
    const target = canvas || pathTarget;
    if (!target || target.id === "fs-btn") return;

    const moveDistance = Math.hypot(e.clientX - startX, e.clientY - startY);
    const tapDuration = Date.now() - startTime;

    if (moveDistance < 25 && tapDuration < 400) {
      isAutoClicking = true;

      const pointerOpts = {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        clientX: startX,
        clientY: startY,
        screenX: e.screenX,
        screenY: e.screenY,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        button: 0
      };

      const mouseOpts = {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        clientX: startX,
        clientY: startY,
        screenX: e.screenX,
        screenY: e.screenY,
        button: 0
      };

      setTimeout(() => {
        try {
          target.dispatchEvent(new PointerEvent("pointermove", { ...pointerOpts, buttons: 0 }));
          target.dispatchEvent(new MouseEvent("mousemove", { ...mouseOpts, buttons: 0 }));
        } catch {}

        setTimeout(() => {
          try {
            target.dispatchEvent(new PointerEvent("pointerdown", { ...pointerOpts, buttons: 1 }));
            target.dispatchEvent(new MouseEvent("mousedown", { ...mouseOpts, buttons: 1 }));
          } catch {}

          setTimeout(() => {
            try {
              target.dispatchEvent(new PointerEvent("pointerup", { ...pointerOpts, buttons: 0 }));
              target.dispatchEvent(new MouseEvent("mouseup", { ...mouseOpts, buttons: 0 }));
              target.dispatchEvent(new MouseEvent("click", { ...mouseOpts, buttons: 0 }));
            } finally {
              isAutoClicking = false;
            }
          }, 45);
        }, 45);
      }, 50);
    }
  }, true);
})();
