<script>
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import { tick } from "svelte";

  let { active = "", menuOpen = $bindable(false) } = $props();

  const navItems = [
    { key: "home", href: "/", label: "主页" },
    { key: "about", href: "/about", label: "简介" },
    { key: "hall-of-fame", href: "/hall-of-fame", label: "名人堂" },
    { key: "staff", href: "/staff", label: "团队" }
  ];

  const routeKeyMap = {
    "/": "home",
    "/about": "about",
    "/hall-of-fame": "hall-of-fame",
    "/staff": "staff",
    "/join": "join"
  };

  const mobileNavItems = [...navItems, { key: "join", href: "/join", label: "加入世界" }];

  const currentKey = $derived(active || routeKeyMap[page.url.pathname] || "");

  let brandEl;
  let toggleEl;
  let mobileMenuEl;
  let linkEls = [];

  afterNavigate(() => {
    menuOpen = false;
  });

  $effect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    if (menuOpen) {
      tick().then(() => {
        if (menuOpen) linkEls[0]?.focus();
      });
    }
    return () => document.body.classList.remove("menu-open");
  });

  $effect(() => {
    const desktopQuery = window.matchMedia("(min-width: 901px)");
    const onMediaChange = (event) => {
      if (event.matches && menuOpen) {
        const activeEl = document.activeElement;
        const wasInDrawerOrToggle = mobileMenuEl?.contains(activeEl) || activeEl === toggleEl;
        menuOpen = false;
        if (wasInDrawerOrToggle) {
          tick().then(() => {
            if (!menuOpen) brandEl?.focus();
          });
        }
      }
    };
    desktopQuery.addEventListener("change", onMediaChange);
    return () => desktopQuery.removeEventListener("change", onMediaChange);
  });

  function onWindowKeydown(event) {
    if (!menuOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      menuOpen = false;
      toggleEl?.focus();
      return;
    }

    if (event.key === "Tab") {
      const lastLink = linkEls[linkEls.length - 1];
      const activeEl = document.activeElement;
      const insideDrawer =
        activeEl === brandEl || activeEl === toggleEl || mobileMenuEl?.contains(activeEl);
      if (!insideDrawer) {
        event.preventDefault();
        (event.shiftKey ? lastLink : linkEls[0])?.focus();
        return;
      }
      if (!event.shiftKey && activeEl === lastLink) {
        event.preventDefault();
        (brandEl || toggleEl)?.focus();
      } else if (event.shiftKey && activeEl === brandEl) {
        event.preventDefault();
        lastLink?.focus();
      }
    }
  }

  function onBackdropClick(event) {
    if (event.target === event.currentTarget) {
      menuOpen = false;
      toggleEl?.focus();
    }
  }

  function onMobileLinkClick(key) {
    menuOpen = false;
    if (key === currentKey) {
      toggleEl?.focus();
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<header class="site-header">
  <div class="shell header-inner">
    <a bind:this={brandEl} href="/" class="brand" aria-label="AzureDream 首页" onclick={() => (menuOpen = false)}>
      <img src="/images/logo-icon.png" alt="" width="28" height="28" decoding="async" />
      <span class="brand-name" translate="no">AZUREDREAM</span>
    </a>

    <nav class="nav desktop-nav" aria-label="主导航">
      {#each navItems as item (item.key)}
        <a href={item.href} aria-current={item.key === currentKey ? "page" : undefined}>
          {item.label}
        </a>
      {/each}
      <a href="/join" class="nav-cta" aria-current={currentKey === "join" ? "page" : undefined}>
        加入世界
      </a>
    </nav>

    <button
      bind:this={toggleEl}
      type="button"
      class="menu-toggle"
      class:is-open={menuOpen}
      aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
      aria-expanded={menuOpen}
      aria-controls="mobile-navigation"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
    </button>
  </div>
</header>

<div
  bind:this={mobileMenuEl}
  id="mobile-navigation"
  class="mobile-menu"
  class:is-open={menuOpen}
  aria-hidden={!menuOpen ? "true" : undefined}
  inert={!menuOpen || undefined}
  onclick={onBackdropClick}
>
  <nav aria-label="移动端导航">
    {#each mobileNavItems as item, index (item.key)}
      <a
        bind:this={linkEls[index]}
        href={item.href}
        aria-current={item.key === currentKey ? "page" : undefined}
        onclick={() => onMobileLinkClick(item.key)}
      >
        <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        {item.label}
      </a>
    {/each}
  </nav>
</div>
