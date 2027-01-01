(async function () {
  "use strict";

  const CHAT_FRAME_ID = "chatframe";
  const CHAT_INNER_STYLE_ID = "ytlc-inner-style";
  const CHAT_INNER_CSS = moduleReadFile("style.css");

  function getChatFrame() {
    return document.getElementById(CHAT_FRAME_ID);
  }

  function injectChatFrameStyle() {
    const frame = getChatFrame();
    if (!frame) return;

    let doc;
    try {
      doc = frame.contentDocument;
    } catch (_) {
      return;
    }
    if (!doc || !doc.head || doc.getElementById(CHAT_INNER_STYLE_ID)) return;

    const style = doc.createElement("style");
    style.id = CHAT_INNER_STYLE_ID;
    style.textContent = CHAT_INNER_CSS;
    doc.head.appendChild(style);
  }

  function bindFrame(frame) {
    if (!frame) return;
    injectChatFrameStyle();
    if (frame.onload !== injectChatFrameStyle) {
      frame.onload = injectChatFrameStyle;
    }
  }

  let cleanedUp = false;
  const observer = new MutationObserver(() => {
    if (cleanedUp) return;
    const frame = getChatFrame();
    if (frame) bindFrame(frame);
  });

  observer.observe(document.documentElement || document, {
    childList: true,
    subtree: true,
  });

  bindFrame(getChatFrame());

  function cleanup() {
    cleanedUp = true;
    observer.disconnect();
    const chatFrame = getChatFrame();
    if (chatFrame) {
      if (chatFrame.onload === injectChatFrameStyle) {
        chatFrame.onload = null;
      }
      try {
        chatFrame.contentDocument
          ?.getElementById(CHAT_INNER_STYLE_ID)
          ?.remove();
      } catch (_) {}
    }
  }
  if (typeof onCleanup === "function") onCleanup(cleanup);
})();
