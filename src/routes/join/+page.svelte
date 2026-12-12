<script>
  import CopyAddressButton from "$lib/components/CopyAddressButton.svelte";
  import PageShell from "$lib/components/PageShell.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { SITE } from "$lib/site";
</script>

<Seo
  title="加入我们 - AzureDream"
  description="加入 AzureDream 社区，获取服务器地址、QQ 群入口与完整连接步骤。"
  ogDescription="获取 AzureDream 服务器地址与加群入口。"
  path="/join"
  breadcrumbName="加入我们"
/>

<PageShell
  activeNav="join"
  heroSubtitle="按下面三步准备，即可连接到服务器开始游玩。"
  compactHero
>
  {#snippet heroTitle()}三步完成连接{/snippet}

  <section class="section" aria-labelledby="join-steps-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">连接步骤</span>
          <h2 id="join-steps-title" class="section-title">进服前需要做的事</h2>
        </div>
        <p class="section-note">面向 Minecraft Java 版开放，具体版本<span style="white-space:nowrap">请以群公告为准。</span></p>
      </div>

      <ol class="steps">
        <li class="step glass-card glass-card--interactive" data-reveal>
          <span class="step-num" translate="no">STEP 01</span>
          <div>
            <span class="tag tag--muted">QQ 群入口</span>
            <h3>加入 QQ 社区</h3>
            <p>先加群打个招呼，群内会同步客户端版本要求、停机维护通知和日常交流信息，遇到问题也能更快找到管理。</p>
            <div class="step-actions">
              <kbd translate="no">{SITE.qqGroup}</kbd>
              <a
                href={SITE.qqGroupUrl}
                class="btn"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`打开群聊 ${SITE.qqGroup}（在新标签页打开）`}
              >
                打开群聊 <span class="arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </li>
        <li class="step glass-card glass-card--interactive" data-reveal style="--reveal-delay: 40ms">
          <span class="step-num" translate="no">STEP 02</span>
          <div>
            <span class="tag tag--muted">联机约定</span>
            <h3>阅读群内规则</h3>
            <p>规则不多，核心是尊重他人的存档成果：不偷窃、不破坏建筑、不故意建造恶意卡服机器，大型工程提前和附近玩家沟通。</p>
            <div class="step-actions">
              <span class="step-check"><i aria-hidden="true"></i><span>用清晰的共识维护联机秩序</span></span>
            </div>
          </div>
        </li>
        <li class="step glass-card glass-card--interactive" data-reveal style="--reveal-delay: 80ms">
          <span class="step-num" translate="no">STEP 03</span>
          <div>
            <span class="tag tag--muted">服务器地址</span>
            <h3>在客户端中添加服务器</h3>
            <p>打开 Minecraft Java 版，进入「多人游戏」→「添加服务器」，填入下方地址即可连接。</p>
            <div class="step-actions">
              <kbd translate="no">{SITE.serverAddress}</kbd>
              <CopyAddressButton />
            </div>
          </div>
        </li>
      </ol>
    </div>
  </section>

  <section class="join-status" aria-label="当前服务器状态">
    <div class="shell">
      <div class="join-status-card glass-panel" data-reveal>
        <span class="join-status-badge"><i aria-hidden="true"></i><span translate="no">SERVER ONLINE</span></span>
        <strong translate="no">{SITE.serverAddress}</strong>
        <span class="join-status-meta" translate="no">Java Edition · Pumpkin (Rust)</span>
      </div>
    </div>
  </section>
</PageShell>
