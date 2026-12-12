<script>
  import { onDestroy } from "svelte";
  import { SITE } from "$lib/site";

  let { address = SITE.serverAddress } = $props();

  let buttonText = $state("复制地址");
  let statusText = $state("");
  let isError = $state(false);
  let isCopied = $state(false);
  let destroyed = false;
  let copyAttempt = 0;
  let resetTimer;

  onDestroy(() => {
    destroyed = true;
    clearTimeout(resetTimer);
  });

  function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.tabIndex = -1;
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    try {
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  function setCopiedState() {
    buttonText = "已复制";
    statusText = "已复制到剪贴板";
    isError = false;
    isCopied = true;

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      buttonText = "复制地址";
      statusText = "";
      isCopied = false;
    }, 2400);
  }

  function setErrorState() {
    clearTimeout(resetTimer);
    buttonText = "复制地址";
    isCopied = false;
    statusText = "复制失败，请手动复制";
    isError = true;

    resetTimer = setTimeout(() => {
      statusText = "";
      isError = false;
    }, 4000);
  }

  async function handleCopy() {
    const attempt = ++copyAttempt;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(address);
        if (destroyed || attempt !== copyAttempt) return;
        setCopiedState();
        return;
      } catch {
        if (destroyed || attempt !== copyAttempt) return;
        // Fall through to execCommand fallback if Clipboard API rejects.
      }
    }

    if (fallbackCopyText(address)) {
      setCopiedState();
    } else {
      setErrorState();
    }
  }
</script>

<div class="copy-control">
  <button
    class="btn btn--ghost"
    class:is-copied={isCopied}
    type="button"
    aria-label={isCopied ? `已复制 ${address}` : `复制地址 ${address}`}
    onclick={handleCopy}
  >
    {#if isCopied}
      <svg class="btn-icon" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3.5 8.5 6.5 11.5 12.5 4.5"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    {:else}
      <svg class="btn-icon" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="5.5" y="5" width="8" height="9" rx="1.75" stroke="currentColor" stroke-width="1.5" />
        <path
          d="M10.5 5V3.75A1.75 1.75 0 0 0 8.75 2H4.25A1.75 1.75 0 0 0 2.5 3.75v5.5A1.75 1.75 0 0 0 4.25 11H5.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </svg>
    {/if}
    <span>{buttonText}</span>
  </button>
  <p
    class="copy-status"
    class:is-error={isError}
    class:is-visible={Boolean(statusText)}
    aria-live="polite"
    aria-atomic="true"
  >
    {statusText}
  </p>
</div>
