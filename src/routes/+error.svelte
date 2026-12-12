<script>
  import { page } from "$app/state";

  const status = $derived(page.status || 404);
</script>

<svelte:head>
  <title>{status === 404 ? "页面未找到" : `访问出错 (${status})`} - AzureDream</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main id="main-content" class="error-shell" tabindex="-1">
  <div class="error-card glass-panel">
    <span class="tag tag--pill" translate="no">ERROR · {status}</span>
    <h1>{status === 404 ? "这片区块尚未生成" : "页面加载时遇到问题"}</h1>
    <p>
      {status === 404
        ? "你访问的页面不在这个世界的地图上，可以先回到主页继续浏览。"
        : "当前请求未能正常完成，可以先返回主页再试一次。"}
    </p>
    <a href="/" class="btn">返回主页 <span class="arrow" aria-hidden="true">↗</span></a>
  </div>
</main>
