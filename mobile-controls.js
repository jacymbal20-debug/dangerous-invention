(function () {
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let isAutoClicking = false;

  document.addEventListener("pointerdown", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;
    startX = e.clientX;
    startY = e.clientY;
    startTime = Date.now();
  }, true);

  document.addEventListener("pointerup", (e) => {
    if (isAutoClicking || e.pointerType !== "touch") return;

    const target = e.composedPath()[0];
    if (!target || target.id === "fs-btn") return;

    const moveDistance = Math.hypot(e.clientX - startX, e.clientY - startY);
    const tapDuration = Date.now() - startTime;

    // Only assist quick, stationary taps (ignores drags and long presses)
    if (moveDistance < 20 && tapDuration < 350) {
      setTimeout(() => {
        isAutoClicking = true;
        const rect = target.getBoundingClientRect();
        const opts = {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          clientX: e.clientX,
          clientY: e.clientY,
          screenX: e.screenX,
          screenY: e.screenY,
          button: 0,
          buttons: 1
        };

        target.dispatchEvent(new MouseEvent("mousemove", opts));
        target.dispatchEvent(new MouseEvent("mousedown", opts));
        setTimeout(() => {
          target.dispatchEvent(new MouseEvent("mouseup", { ...opts, buttons: 0 }));
          target.dispatchEvent(new MouseEvent("click", { ...opts, buttons: 0 }));
          isAutoClicking = false;
        }, 40);
      }, 50);
    }
  }, true);
})();
