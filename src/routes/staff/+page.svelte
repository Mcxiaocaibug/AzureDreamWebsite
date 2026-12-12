<script>
  import PageShell from "$lib/components/PageShell.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { SITE } from "$lib/site";

  const people = [
    {
      name: "RManagarmr",
      role: "创始人 / 服主",
      image: "/images/staff/rmanagarmr.png",
      description: "负责服务器日常运营、版本规划与整体秩序维护。"
    },
    {
      name: "Mcxiaocai666",
      role: "技术支持",
      image: "/images/staff/mcxiaocai666.png",
      description: "负责服务器部署、Pumpkin 底座维护、性能调优与故障排查。"
    },
    {
      name: "Tanzeus",
      role: "社区协调",
      image: "/images/staff/tanzeus.png",
      description: "负责群内交流、社区活动组织与收集处理玩家反馈。"
    }
  ];
</script>

<Seo
  title="管理团队 - AzureDream"
  description="认识负责 AzureDream 运营、技术维护与社区协调的管理团队成员。"
  ogDescription="认识 AzureDream 的运营与技术维护团队。"
  path="/staff"
  pageType="AboutPage"
  breadcrumbName="管理团队"
/>

<PageShell
  activeNav="staff"
  heroSubtitle="平时也是普通玩家，遇到问题或有建议随时可以在群里直接 @ 我们。"
  compactHero
>
  {#snippet heroTitle()}管理团队{/snippet}

  <section class="section" aria-labelledby="staff-team-title">
    <div class="shell">
      <div class="section-head section-head--split glass-card" data-reveal>
        <div>
          <span class="tag">核心成员</span>
          <h2 id="staff-team-title" class="section-title">分工与职责</h2>
        </div>
        <p class="section-note">各自负责一块事务，尽量把故障和杂事消化在后台。</p>
      </div>
      <div class="people">
        {#each people as person, index (person.name)}
          <article class="person glass-card glass-card--interactive" data-reveal style="--reveal-delay: {index * 50}ms">
            <div class="avatar-frame">
              <img
                src={person.image}
                alt={`${person.name} 的头像`}
                width="72"
                height="72"
                decoding="async"
              />
            </div>
            <p class="role">{person.role}</p>
            <h3 translate="no">{person.name}</h3>
            <p>{person.description}</p>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="staff-principles-title">
    <div class="shell">
      <div class="section-head glass-card" data-reveal>
        <span class="tag">工作方式</span>
        <h2 id="staff-principles-title" class="section-title">日常管理原则</h2>
      </div>
      <ol class="index-list">
        <li class="index-item glass-card glass-card--interactive" data-reveal>
          <span class="index-num" aria-hidden="true">01</span>
          <div class="index-body">
            <h3>先沟通再处理</h3>
            <p>涉及玩法或规则改动前先听取群内意见，减少拍脑袋决定。</p>
          </div>
        </li>
        <li class="index-item glass-card glass-card--interactive" data-reveal style="--reveal-delay: 40ms">
          <span class="index-num" aria-hidden="true">02</span>
          <div class="index-body">
            <h3>处理过程透明</h3>
            <p>封禁、回档或停机维护都会在群内说明具体原因，避免信息黑箱。</p>
          </div>
        </li>
        <li class="index-item glass-card glass-card--interactive" data-reveal style="--reveal-delay: 80ms">
          <span class="index-num" aria-hidden="true">03</span>
          <div class="index-body">
            <h3>权限克制使用</h3>
            <p>管理权限只用来排查故障和维护秩序，不干涉正常的生存游戏体验。</p>
          </div>
        </li>
      </ol>
    </div>
  </section>

  <section class="cta-final" aria-labelledby="staff-cta-title">
    <div class="shell">
      <div class="cta-box glass-panel" data-reveal>
        <div>
          <h2 id="staff-cta-title" class="cta-title">有建议或想参与社区维护？</h2>
          <p class="cta-desc">欢迎直接进群和我们聊一聊你的想法。</p>
        </div>
        <div class="hero-actions">
          <a
            href={SITE.qqGroupUrl}
            class="btn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`加入 QQ 群 ${SITE.qqGroup}（在新标签页打开）`}
          >
            加入 QQ 群 <span class="arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</PageShell>
