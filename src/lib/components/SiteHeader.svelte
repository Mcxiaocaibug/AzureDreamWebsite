<script>
  import { tick } from "svelte";

  let { active } = $props();

  const navItems = [
    { key: "home", href: "/", label: "主页" },
    { key: "about", href: "/about", label: "简介" },
    { key: "hall-of-fame", href: "/hall-of-fame", label: "名人堂" },
    { key: "staff", href: "/staff", label: "团队" }
  ];

  let menuOpen = $state(false);
  let toggleEl;
  let linkEls = [];

  $effect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    if (menuOpen) {
      tick().then(() => linkEls[0]?.focus());
    }
    return () => document.body.classList.remove("menu-open");
  });

  $effect(() => {
    const desktopQuery = window.matchMedia("(min-width: 901px)");
    const onMediaChange = (event) => {
      if (event.matches) menuOpen = false;
    };
    desktopQuery.addEventListener("change", onMediaChange);
    return () => desktopQuery.removeEventListener("change", onMediaChange);
  });

  function onWindowKeydown(event) {
    if (menuOpen && event.key === "Escape") {
      menuOpen = false;
      toggleEl?.focus();
    }
  }

  function onBackdropClick(event) {
    if (event.target === event.currentTarget) {
      menuOpen = false;
      toggleEl?.focus();
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<header class="site-header">
  <div class="shell header-inner">
    <a href="/" class="brand" aria-label="AzureDream 首页" onclick={() => (menuOpen = false)}>
      <img src="/images/logo-icon.png" alt="" width="28" height="28" decoding="async" />
      <span class="brand-name">AZUREDREAM</span>
    </a>

    <nav class="nav desktop-nav" aria-label="主导航">
      {#each navItems as item (item.key)}
        <a href={item.href} aria-current={item.key === active ? "page" : undefined}>
          {item.label}
        </a>
      {/each}
      <a href="/join" class="nav-cta" aria-current={active === "join" ? "page" : undefined}>
        加入世界
      </a>
    </nav>

    <button
      bind:this={toggleEl}
      type="button"
      class="menu-toggle"
      class:is-open={menuOpen}
      aria-label={menuOpen ? "关闭导航" : "打开导航"}
      aria-expanded={menuOpen}
      aria-controls="mobile-navigation"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <span></span>
      <span></span>
    </button>
  </div>
</header>

<div
  id="mobile-navigation"
  class="mobile-menu"
  class:is-open={menuOpen}
  role="presentation"
  aria-hidden={!menuOpen}
  inert={!menuOpen || undefined}
  onclick={onBackdropClick}
>
  <nav class="shell" aria-label="移动端导航">
    {#each [...navItems, { key: "join", href: "/join", label: "加入世界" }] as item, index (item.key)}
      <a
        bind:this={linkEls[index]}
        href={item.href}
        aria-current={item.key === active ? "page" : undefined}
        onclick={() => (menuOpen = false)}
        style="--menu-index: {index}"
      >
        <span>0{index + 1}</span>
        {item.label}
      </a>
    {/each}
  </nav>
</div>
