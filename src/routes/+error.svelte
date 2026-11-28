<script>
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status === 404 ? "页面未找到" : `访问出错 (${page.status})`} - AzureDream</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="error-shell">
  <div class="error-card glass-panel">
    <span class="tag tag--pill" translate="no">ERROR · {page.status}</span>
    <h1>{page.status === 404 ? "这片区块尚未生成" : "页面加载时遇到问题"}</h1>
    <p>
      {page.status === 404
        ? "你访问的页面不在这个世界的地图上，可以先回到主页继续浏览。"
        : "当前请求未能正常完成，可以先返回主页再试一次。"}
    </p>
    <a href="/" class="btn">返回主页 <span class="arrow" aria-hidden="true">↗</span></a>
  </div>
</main>
