<script>
  import { SITE } from "$lib/site";

  const features = [
    {
      key: "ai",
      tab: "AI 辅助管理",
      title: "把日常巡检交给自动化",
      description: "用 AI 辅助识别异常行为、观察服务器经济波动并整理运维日志，减少人工繁琐干预，让管理过程更客观清晰。",
      status: "辅助风控与运维",
      lines: ["异常行为辅助识别", "游戏内经济均衡观察", "常规运维与日志自动汇总"]
    },
    {
      key: "redstone",
      tab: "工业与生电",
      title: "Pumpkin 底座支撑大型工程",
      description: "服务端基于 Rust 从零编写的 Pumpkin 核心运行，摆脱传统 JVM 内存开销与 GC 停顿，适合多人生存与红石生电机器稳定运转。",
      status: "Pumpkin · Rust 驱动",
      lines: ["无 JVM GC 卡顿抖动", "多核并发与更低内存占用", "适配长期生电与多人联机"]
    },
    {
      key: "community",
      tab: "长期存档",
      title: "不急着清档的生存社区",
      description: "重视玩家的建筑心血与合作工程。无论是自己养老造景，还是和朋友联合修建大型设施，作品都会长久保留。",
      status: "稳定持续在线",
      lines: ["非必要不重置存档", `QQ 群 ${SITE.qqGroup} 日常交流`, "大型工程与邻里提前协商"]
    }
  ];

  const totalCount = String(features.length).padStart(2, "0");

  let activeKey = $state(features[0].key);
  let tabEls = [];

  const activeIndex = $derived(
    Math.max(0, features.findIndex((feature) => feature.key === activeKey))
  );
  const active = $derived(features[activeIndex] || features[0]);
  const activeStep = $derived(String(activeIndex + 1).padStart(2, "0"));

  function onTabKeydown(event, index) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    let next;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % features.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + features.length) % features.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = features.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    activeKey = features[next].key;
    tabEls[next]?.focus();
  }
</script>

<div class="showcase glass-panel" data-reveal>
  <div class="showcase-tabs" role="tablist" aria-label="服务器特色">
    {#each features as feature, index (feature.key)}
      <button
        bind:this={tabEls[index]}
        type="button"
        role="tab"
        id="feature-tab-{feature.key}"
        aria-selected={feature.key === activeKey}
        aria-controls="feature-panel"
        tabindex={feature.key === activeKey ? 0 : -1}
        onclick={() => (activeKey = feature.key)}
        onkeydown={(event) => onTabKeydown(event, index)}
      >
        {feature.tab}
      </button>
    {/each}
  </div>

  {#key active.key}
    <div
      class="showcase-body"
      role="tabpanel"
      id="feature-panel"
      aria-labelledby="feature-tab-{active.key}"
      tabindex="0"
    >
      <div class="showcase-copy">
        <span class="showcase-index" aria-hidden="true">{activeStep} / {totalCount}</span>
        <h3>{active.title}</h3>
        <p>{active.description}</p>
      </div>

      <div class="showcase-panel">
        <span class="panel-status"><span class="dot" aria-hidden="true"></span><span>{active.status}</span></span>
        {#each active.lines as line (line)}
          <span class="panel-line">{line}</span>
        {/each}
      </div>
    </div>
  {/key}
</div>
