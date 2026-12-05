(function () {
  "use strict";
  if (document.getElementById("fullscreenToggle")) return;

  var root = document.documentElement;
  var style = document.createElement("style");
  style.textContent = [
    ".fs-toggle{position:fixed;right:18px;bottom:18px;z-index:1100;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:110px;min-height:48px;padding:8px 12px;border:2px solid #69574c;border-radius:999px;background:#fffaf0;color:#173b57;font:800 14px/1.2 'Noto Sans TC','Microsoft JhengHei',sans-serif;box-shadow:0 4px 0 #ceb79c;cursor:pointer;white-space:nowrap}",
    ".fs-toggle:hover,.fs-toggle:focus-visible{background:#f6e8cf;outline:3px solid #457394;outline-offset:2px}",
    ".fs-toggle .fs-icon{font-size:20px;line-height:1}",
    ".fs-toast{position:fixed;right:18px;bottom:78px;z-index:1101;max-width:min(320px,calc(100vw - 36px));padding:10px 14px;border:1px solid #9fb8b2;border-radius:12px;background:#fffaf0;color:#173b57;font:700 14px/1.4 'Noto Sans TC','Microsoft JhengHei',sans-serif;box-shadow:0 4px 12px #173b5726}",
    ".fs-toast[hidden]{display:none!important}",
    "html.fs-fallback,html.fs-fallback body{height:100%!important;overflow:hidden!important}",
    "html.fs-fallback body{position:fixed!important;inset:0!important;width:100vw!important;min-height:100dvh!important;margin:0!important}",
    "html.fs-fallback .app{height:100dvh!important;min-height:100dvh!important}",
    "@media(max-width:560px){.fs-toggle{right:10px;bottom:10px;min-width:96px;min-height:46px;padding:7px 9px;font-size:13px}.fs-toast{right:10px;bottom:68px}}"
  ].join("");
  document.head.appendChild(style);

  var button = document.createElement("button");
  button.id = "fullscreenToggle";
  button.className = "fs-toggle";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = '<span class="fs-icon" aria-hidden="true">⛶</span><span class="fs-label">全螢幕</span>';
  button.setAttribute("aria-label", "進入全螢幕");
  button.title = "進入全螢幕";
  document.body.appendChild(button);

  var toast = document.createElement("div");
  toast.className = "fs-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.hidden = true;
  document.body.appendChild(toast);
  var toastTimer = 0;

  var collectionButton = document.querySelector(".tc-toggle");
  var collectionFloats = collectionButton && collectionButton.parentElement === document.body;
  function positionCollectionButton() {
    if (!collectionFloats) return;
    collectionButton.style.right = (button.getBoundingClientRect().width + 28) + "px";
  }

  function nativeFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function isFullscreen() {
    return nativeFullscreen() || root.classList.contains("fs-fallback");
  }
  function updateButton() {
    var active = isFullscreen();
    var label = active ? "退出全螢幕" : "全螢幕";
    var action = active ? "退出全螢幕" : "進入全螢幕";
    button.querySelector(".fs-label").textContent = label;
    button.setAttribute("aria-label", action);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.title = action;
    positionCollectionButton();
  }
  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 2600);
  }
  function enterFallback() {
    root.classList.add("fs-fallback");
    updateButton();
  }

  button.addEventListener("click", async function () {
    try {
      if (isFullscreen()) {
        if (nativeFullscreen()) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else {
          root.classList.remove("fs-fallback");
          updateButton();
        }
        return;
      }
      var enter = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!enter || document.fullscreenEnabled === false) {
        enterFallback();
        return;
      }
      await enter.call(root);
    } catch (_) {
      enterFallback();
      showToast("已切換為滿版檢視。");
    }
  });

  document.addEventListener("fullscreenchange", updateButton);
  document.addEventListener("webkitfullscreenchange", updateButton);
  window.addEventListener("resize", positionCollectionButton, { passive: true });
  window.requestAnimationFrame(positionCollectionButton);
  updateButton();
})();