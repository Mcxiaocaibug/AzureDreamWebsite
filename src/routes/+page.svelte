<script>
  import FeatureShowcase from "$lib/components/FeatureShowcase.svelte";
  import PageShell from "$lib/components/PageShell.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { SITE } from "$lib/site";
</script>

<Seo
  title="AzureDream - AI 驱动的 Minecraft 服务器"
  description="AzureDream - 面向长期生存与红石生电的 Minecraft Java 版服务器，采用 Pumpkin (Rust) 底座与 AI 辅助运维。"
  ogDescription="面向长期生存与红石生电的 Minecraft Java 版服务器。"
  path="/"
/>

<PageShell activeNav="home">
  {#snippet heroTitle()}由 AI 驱动的 <br />Minecraft 服务器{/snippet}

  {#snippet heroSubtitle()}
    面向长期生存与红石生电玩家。采用 <span style="white-space:nowrap">Pumpkin (Rust)</span> 底座，搭配 <span style="white-space:nowrap">AI 自动化运维</span>，<span style="white-space:nowrap">带来稳定、</span><span style="white-space:nowrap">顺滑的游戏体验。</span>
  {/snippet}

  {#snippet heroActions()}
    <div class="hero-actions" data-reveal style="--reveal-delay: 110ms">
      <a href="/join" class="btn">加入服务器 <span class="arrow" aria-hidden="true">↗</span></a>
      <a href="/about" class="btn btn--ghost">服务器简介</a>
    </div>
  {/snippet}

  <section class="section" aria-labelledby="home-features-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">核心特点</span>
          <h2 id="home-features-title" class="section-title">服务端特性与运行架构</h2>
        </div>
        <p class="section-note">从底层服务端核心到日常运维，围绕低延迟、少卡顿和长期留存设计。</p>
      </div>

      <FeatureShowcase />

      <div class="metrics" data-reveal>
        <div class="glass-card glass-card--interactive"><strong>24 / 7</strong><span>全天候稳定在线</span></div>
        <div class="glass-card glass-card--interactive"><strong translate="no">Pumpkin</strong><span>Rust 原生服务端底座</span></div>
        <div class="glass-card glass-card--interactive"><strong>AI 辅助</strong><span>异常识别与巡检</span></div>
        <div class="glass-card glass-card--interactive"><strong>长期存档</strong><span>非必要不清档重置</span></div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="home-start-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">快速上手</span>
          <h2 id="home-start-title" class="section-title">三步开始游戏</h2>
        </div>
        <p class="section-note">无需繁琐表格审核，先加群确认当前版本与公告，再复制地址连接即可。</p>
      </div>

      <ol class="arrival-list">
        <li class="glass-card glass-card--interactive" data-reveal>
          <div>
            <span class="arrival-num" translate="no">STEP 01</span>
            <h3>加入 QQ 群</h3>
            <p>进群打个招呼，查看当前支持的 Minecraft 版本、维护公告与群友分享。</p>
          </div>
          <span class="arrival-state" translate="no">群号 {SITE.qqGroup}</span>
        </li>
        <li class="glass-card glass-card--interactive" data-reveal style="--reveal-delay: 60ms">
          <div>
            <span class="arrival-num" translate="no">STEP 02</span>
            <h3>了解群规</h3>
            <p>遵守基本联机约定：不破坏他人建筑、不恶意卡服，大型工程提前沟通。</p>
          </div>
          <span class="arrival-state">简单好记 · 互相尊重</span>
        </li>
        <li class="glass-card glass-card--interactive" data-reveal style="--reveal-delay: 120ms">
          <div>
            <span class="arrival-num" translate="no">STEP 03</span>
            <h3>添加服务器</h3>
            <p>在 Java 版多人游戏中添加 <span translate="no">{SITE.serverAddress}</span>，进服后按出生点提示开始。</p>
          </div>
          <a href="/join" class="arrival-link"><span>查看详细指引</span><span class="arrow" aria-hidden="true">↗</span></a>
        </li>
      </ol>
    </div>
  </section>

  <section class="section" aria-labelledby="home-hall-title">
    <div class="shell">
      <div class="story-layout glass-panel" data-reveal>
        <div>
          <span class="tag">名人堂</span>
          <h2 id="home-hall-title" class="section-title">记录长期留在这里的玩家</h2>
        </div>
        <div class="story-copy">
          <p>除了正在运转的机器与建筑作品，我们也把从早期一起走过来的老玩家和贡献者记在名人堂里。</p>
          <a href="/hall-of-fame" class="btn btn--ghost">查看名人堂 <span class="arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="cta-final" aria-labelledby="home-cta-title">
    <div class="shell">
      <div class="cta-box glass-panel" data-reveal>
        <div>
          <h2 id="home-cta-title" class="cta-title">准备好上线了吗？</h2>
          <p class="cta-desc">查看完整加服步骤、服务器地址和 QQ 群入口，随时欢迎新朋友。</p>
        </div>
        <div class="hero-actions">
          <a href="/join" class="btn">查看加入方式 <span class="arrow" aria-hidden="true">↗</span></a>
          <a
            href={SITE.qqGroupUrl}
            class="btn btn--ghost"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`加入 QQ 群 ${SITE.qqGroup}（在新标签页打开）`}
          >
            加入 QQ 群
          </a>
        </div>
      </div>
    </div>
  </section>
</PageShell>
