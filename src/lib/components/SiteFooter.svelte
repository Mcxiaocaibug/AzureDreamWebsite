<script>
  import { SITE } from "$lib/site";
</script>

<footer class="site-footer">
  <div class="shell">
    <div class="footer-panel glass-panel">
      <div class="footer-grid">
        <div class="footer-intro">
          <div class="footer-brand">
            <img src="/images/logo-icon.png" alt="" width="24" height="24" loading="lazy" decoding="async" />
            AZUREDREAM
          </div>
          <p>面向长期生存、红石生电与社区联机的 Minecraft Java 版服务器。</p>
        </div>

        <nav class="footer-column" aria-label="站点导航">
          <h2>站点</h2>
          <a href="/about">服务器简介</a>
          <a href="/hall-of-fame">名人堂</a>
          <a href="/staff">管理团队</a>
        </nav>

        <nav class="footer-column" aria-label="加入与交流">
          <h2>加入</h2>
          <a href="/join">连接指南</a>
          <a href={SITE.qqGroupUrl} target="_blank" rel="noopener noreferrer">QQ 群 {SITE.qqGroup}</a>
          <span>Java Edition</span>
        </nav>

        <div class="footer-meta">
          <span>© 2026 AZUREDREAM</span>
          <a href="https://www.netlify.com" target="_blank" rel="noopener noreferrer" class="netlify">
            <img src="/images/Netlify_logo_.svg" alt="Netlify" width="55" height="14" />
            POWERED BY NETLIFY
          </a>
        </div>
      </div>
    </div>
  </div>
</footer>
