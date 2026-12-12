<script>
  import PageShell from "$lib/components/PageShell.svelte";
  import Seo from "$lib/components/Seo.svelte";
</script>

<Seo
  title="名人堂 - AzureDream"
  description="AzureDream 名人堂：记录长期陪伴服务器并作出重要贡献的玩家。"
  ogDescription="记录长期陪伴 AzureDream 并作出贡献的玩家。"
  path="/hall-of-fame"
  pageType="CollectionPage"
  breadcrumbName="名人堂"
/>

<PageShell
  activeNav="hall-of-fame"
  heroSubtitle="记录长期陪伴服务器、为世界建设留下重要印记的玩家。"
  compactHero
>
  {#snippet heroTitle()}名人堂{/snippet}

  <section class="section" aria-labelledby="hall-archive-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">贡献记录</span>
          <h2 id="hall-archive-title" class="section-title">服务器档案</h2>
        </div>
        <p class="section-note">这里记录的荣誉不会随版本迁移或更新而清零。</p>
      </div>

      <article class="legend glass-panel" data-reveal>
        <div class="avatar-frame avatar-frame--gold">
          <img
            src="/images/staff/rmanagarmr.png"
            alt="RManagarmr 的头像"
            width="112"
            height="112"
            decoding="async"
          />
        </div>
        <div>
          <span class="crown">
            <img src="/images/crown.svg" alt="" width="14" height="14" decoding="async" />
            <span>创始人 · 1000 天在线</span>
          </span>
          <h3 translate="no">RManagarmr</h3>
          <p class="honor" translate="no">FIRST · 1000 DAYS ONLINE</p>
          <p>AzureDream 的创始人之一，也是服务器首位累计在线达到 1000 天的玩家。从最初的落脚点开始，一直陪伴并维护着这个长期存档。</p>
        </div>
      </article>

      <p class="hall-note glass-card" data-reveal>档案还会随着服务器的发展继续补充，欢迎更多伙伴在这里留下自己的作品与故事。</p>
    </div>
  </section>

  <section class="cta-final" aria-labelledby="hall-cta-title">
    <div class="shell">
      <div class="cta-box glass-panel" data-reveal>
        <div>
          <h2 id="hall-cta-title" class="cta-title">想加入我们一起玩？</h2>
          <p class="cta-desc">获取服务器地址与 QQ 群入口，开启你的长期生存档案。</p>
        </div>
        <div class="hero-actions">
          <a href="/join" class="btn">进入服务器 <span class="arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>
</PageShell>
