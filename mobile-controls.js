(function () {
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let isAutoClicking = false;

  // Locate Ruffle's inner Shadow DOM canvas
  function getRuffleCanvas() {
    const player = document.querySelector("ruffle-player, ruffle-embed");
    if (player && player.shadowRoot) {
      return player.shadowRoot.querySelector("canvas");
    }
    return null;
  }

  document.addEventListener("pointerdown", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;
    startX = e.clientX;
    startY = e.clientY;
    startTime = Date.now();
  }, true);

  document.addEventListener("pointerup", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;

    const target = getRuffleCanvas() || e.composedPath()[0];
    if (!target || target.id === "fs-btn") return;

    const moveDistance = Math.hypot(e.clientX - startX, e.clientY - startY);
    const tapDuration = Date.now() - startTime;

    // Only assist quick, stationary taps (ignores drags and long presses)
    if (moveDistance < 25 && tapDuration < 400) {
      setTimeout(() => {
        isAutoClicking = true;
        const baseOpts = {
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

        // 1. Hover over the glossy pill button
        target.dispatchEvent(new PointerEvent("pointermove", { ...baseOpts, buttons: 0 }));

        // 2. Press down after 1 Flash frame (45ms)
        setTimeout(() => {
          target.dispatchEvent(new PointerEvent("pointerdown", { ...baseOpts, buttons: 1 }));

          // 3. Release click after another frame (45ms)
          setTimeout(() => {
            target.dispatchEvent(new PointerEvent("pointerup", { ...baseOpts, buttons: 0 }));
            isAutoClicking = false;
          }, 45);
        }, 45);
      }, 50);
    }
  }, true);
})();
