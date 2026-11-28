<script>
  import { SITE } from "$lib/site";
</script>

<footer class="site-footer">
  <div class="shell footer-grid">
    <div class="footer-intro">
      <div class="footer-brand">
        <img src="/images/logo.png" alt="" />
        AZUREDREAM
      </div>
      <p>一座由玩家、自动化与想象力共同维护的长期 Minecraft 世界。</p>
    </div>

    <nav class="footer-column" aria-label="探索">
      <h2>探索</h2>
      <a href="/about">服务器简介</a>
      <a href="/hall-of-fame">名人堂</a>
      <a href="/staff">管理团队</a>
    </nav>

    <nav class="footer-column" aria-label="开始">
      <h2>开始</h2>
      <a href="/join">加入服务器</a>
      <a href={SITE.qqGroupUrl} target="_blank" rel="noopener noreferrer">QQ 社区</a>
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
</footer>
