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
            <span translate="no">AZUREDREAM</span>
          </div>
          <p>面向长期生存、红石生电与社区联机的 Minecraft Java 版服务器。</p>
        </div>

        <nav class="footer-column" aria-labelledby="footer-nav-site">
          <h2 id="footer-nav-site">站点</h2>
          <a href="/about">服务器简介</a>
          <a href="/hall-of-fame">名人堂</a>
          <a href="/staff">管理团队</a>
        </nav>

        <nav class="footer-column" aria-labelledby="footer-nav-join">
          <h2 id="footer-nav-join">加入</h2>
          <a href="/join">连接指南</a>
          <a
            href={SITE.qqGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            translate="no"
            aria-label={`QQ 群 ${SITE.qqGroup}（在新标签页打开）`}
          >
            QQ 群 {SITE.qqGroup}
          </a>
          <span translate="no">Java Edition</span>
        </nav>

        <div class="footer-meta">
          <span translate="no">© 2026 AZUREDREAM</span>
          <a
            href="https://www.netlify.com"
            target="_blank"
            rel="noopener noreferrer"
            class="netlify"
            aria-label="Powered by Netlify（在新标签页打开）"
          >
            <img src="/images/Netlify_logo_.svg" alt="" width="55" height="14" loading="lazy" decoding="async" />
            <span translate="no">POWERED BY NETLIFY</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</footer>
