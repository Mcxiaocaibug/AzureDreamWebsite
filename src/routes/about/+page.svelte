<script>
  import PageShell from "$lib/components/PageShell.svelte";
  import Seo from "$lib/components/Seo.svelte";
</script>

<Seo
  title="服务器简介 - AzureDream"
  description="了解 AzureDream 的定位、Pumpkin (Rust) 服务端底座选择，以及长期生存和生电社区的基本原则。"
  ogDescription="了解 AzureDream 的定位、Pumpkin 底座与社区原则。"
  path="/about"
  pageType="AboutPage"
  breadcrumbName="服务器简介"
/>

<PageShell
  activeNav="about"
  heroSubtitle="技术负责让服务器跑得稳，群规和氛围负责让大家玩得舒服。"
  compactHero
>
  {#snippet heroTitle()}做一座能安心<br />长期玩下去的服务器{/snippet}

  <section class="section" aria-label="定位与技术选型">
    <div class="shell">
      <div class="prose glass-panel">
        <div class="prose-side" data-reveal>
          <span class="tag tag--pill">定位与技术选型</span>
        </div>
        <div class="prose-body" data-reveal style="--reveal-delay: 60ms">
          <p class="lede">AzureDream 希望成为一个不催促玩家的地方——不管是慢慢盖房子的养老玩家，还是折腾复杂机器的生电玩家，都能按自己的节奏玩下去。</p>
          <p>在服务端技术上，我们选用基于 Rust 从零编写的 Pumpkin 作为底座，摆脱了传统 JVM 内存开销与 GC 停顿带来的卡顿问题，为红石工程、区块加载与多人协作提供更轻快稳定的支撑。</p>
          <p>AI 在这里不是摆设，而是用来协助巡检服务器状态、识别异常行为、观察经济平衡，把重复性的后台杂活自动化，让管理团队把时间留给真正需要沟通和判断的问题。</p>
          <p>比起华而不实的玩法堆叠，我们更看重存档能不能长久保存、老玩家回来看看时东西还在不在、新朋友进服能不能顺畅找到伙伴。</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="about-values-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">运行原则</span>
          <h2 id="about-values-title" class="section-title">我们看重的四件事</h2>
        </div>
        <p class="section-note">版本与功能会随时间持续迭代，但以下这几条<span style="white-space:nowrap">核心原则</span><span style="white-space:nowrap">不会轻易改变。</span></p>
      </div>
      <div class="values">
        <article class="value glass-card glass-card--interactive" data-reveal>
          <i aria-hidden="true">01</i>
          <h3>长期存档</h3>
          <p>珍惜大家花时间做出来的建筑与工程，尽量避免无意义的清档重置。</p>
        </article>
        <article class="value glass-card glass-card--interactive" data-reveal style="--reveal-delay: 40ms">
          <i aria-hidden="true">02</i>
          <h3>性能优先</h3>
          <p>依托 Pumpkin Rust 底座与合理调度，尽量减少卡顿对红石和联机的干扰。</p>
        </article>
        <article class="value glass-card glass-card--interactive" data-reveal style="--reveal-delay: 80ms">
          <i aria-hidden="true">03</i>
          <h3>规则克制</h3>
          <p>只保留必要的共识规则，重要调整前在群内说明并接受大家讨论。</p>
        </article>
        <article class="value glass-card glass-card--interactive" data-reveal style="--reveal-delay: 120ms">
          <i aria-hidden="true">04</i>
          <h3>务实运维</h3>
          <p>AI 与脚本负责巡检预警，涉及玩家的实际处理始终由真人团队沟通决定。</p>
        </article>
      </div>
    </div>
  </section>

  <section class="cta-final" aria-labelledby="about-cta-title">
    <div class="shell">
      <div class="cta-box glass-panel" data-reveal>
        <div>
          <h2 id="about-cta-title" class="cta-title">想来服务器看看？</h2>
          <p class="cta-desc">查看 QQ 群与客户端地址信息，几分钟就能上线体验。</p>
        </div>
        <div class="hero-actions">
          <a href="/join" class="btn">查看加入方式 <span class="arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>
</PageShell>
