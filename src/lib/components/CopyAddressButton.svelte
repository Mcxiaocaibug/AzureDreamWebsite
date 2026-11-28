<script>
  import { onDestroy } from "svelte";
  import { SITE } from "$lib/site";

  let { address = SITE.serverAddress } = $props();

  let buttonText = $state("复制地址");
  let statusText = $state("");
  let isError = $state(false);
  let isCopied = $state(false);
  let resetTimer;

  onDestroy(() => {
    clearTimeout(resetTimer);
  });

  function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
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
    statusText = "复制失败，请手动复制地址";
    isError = true;
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(address);
        setCopiedState();
        return;
      }
      const copied = fallbackCopyText(address);
      if (copied) {
        setCopiedState();
        return;
      }
      setErrorState();
    } catch {
      const copied = fallbackCopyText(address);
      if (copied) {
        setCopiedState();
        return;
      }
      setErrorState();
    }
  }
</script>

<button class="btn btn--ghost" class:is-copied={isCopied} type="button" onclick={handleCopy}>
  {#if isCopied}
    <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  {:else}
    <svg class="btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5.5" y="5.5" width="7.5" height="8" rx="1.8" stroke="currentColor" stroke-width="1.4" />
      <path d="M10.5 5.5V4.2A1.7 1.7 0 0 0 8.8 2.5H4.2A1.7 1.7 0 0 0 2.5 4.2v5.6a1.7 1.7 0 0 0 1.7 1.7h1.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
    </svg>
  {/if}
  <span>{buttonText}</span>
</button>
<p class="copy-status" class:is-error={isError} class:is-visible={Boolean(statusText)} aria-live="polite">
  {statusText}
</p>
