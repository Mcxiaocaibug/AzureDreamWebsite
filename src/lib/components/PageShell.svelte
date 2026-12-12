<script>
  import { SITE } from "$lib/site";
  import CopyAddressButton from "./CopyAddressButton.svelte";
  import SiteFooter from "./SiteFooter.svelte";
  import SiteHeader from "./SiteHeader.svelte";

  const heroTags = {
    home: "Java Edition · Pumpkin (Rust)",
    about: "关于 AzureDream",
    join: "加入服务器",
    staff: "运营与维护",
    "hall-of-fame": "玩家档案"
  };

  let { activeNav, heroSubtitle, compactHero = false, heroTitle, heroActions, children } = $props();
  let menuOpen = $state(false);
</script>

<div class="site-frame">
  <a href="#main-content" class="skip-link" inert={menuOpen || undefined}>跳到主要内容</a>
  <SiteHeader active={activeNav} bind:menuOpen />

  <main id="main-content" tabindex="-1" inert={menuOpen || undefined}>
    <section class="hero" class:hero--compact={compactHero} aria-labelledby="hero-title">
      <div class="shell">
        <div class="hero-card glass-panel" class:hero-card--split={!compactHero}>
          <div class="hero-main">
            <div class="hero-meta" data-reveal>
              <span class="hero-brand-pill">
                <img src="/images/logo-icon.png" alt="" width="20" height="20" decoding="async" />
                <span translate={activeNav === "home" ? "no" : undefined}>{heroTags[activeNav] || SITE.name}</span>
              </span>
              {#if !compactHero}
                <span class="tag tag--pill" translate="no">QQ 群 {SITE.qqGroup}</span>
              {/if}
            </div>
            <h1 id="hero-title" class="hero-title" data-reveal style="--reveal-delay: 40ms">{@render heroTitle()}</h1>
            <p class="hero-sub" data-reveal style="--reveal-delay: 80ms">
              {#if typeof heroSubtitle === "function"}{@render heroSubtitle()}{:else}{heroSubtitle}{/if}
            </p>
            {#if heroActions}{@render heroActions()}{/if}
          </div>

          {#if !compactHero}
            <section class="hero-connect-card" data-reveal style="--reveal-delay: 120ms" aria-label="服务器连接信息">
              <div class="connect-head">
                <span class="connect-status"><span class="dot" aria-hidden="true"></span><span translate="no">SERVER ONLINE</span></span>
                <span class="connect-core" translate="no">Pumpkin · Rust</span>
              </div>
              <div class="connect-addr">
                <span>服务器地址</span>
                <strong translate="no">{SITE.serverAddress}</strong>
              </div>
              <div class="connect-actions">
                <CopyAddressButton />
              </div>
              <div class="connect-foot">
                <span translate="no">Java Edition</span>
                <span>长期存档 · 24/7</span>
              </div>
            </section>
          {/if}
        </div>
      </div>
    </section>

    {@render children()}
  </main>

  <SiteFooter inert={menuOpen} />
</div>
