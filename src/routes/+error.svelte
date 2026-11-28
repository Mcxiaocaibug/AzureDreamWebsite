<script>
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>页面未找到 - AzureDream</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="error-shell">
  <div class="error-card glass-panel">
    <span class="tag tag--pill">ERROR · {page.status}</span>
    <h1>这片区块尚未生成</h1>
    <p>你访问的页面不在这个世界的地图上，可以先回到主页继续浏览。</p>
    <a href="/" class="btn">返回主页 <span class="arrow" aria-hidden="true">↗</span></a>
  </div>
</div>
