<script>
  import MotionEffects from "$lib/components/MotionEffects.svelte";
  import ShaderBackground from "$lib/components/ShaderBackground.svelte";
  import "$lib/styles/maple-mono.css";
  import "../app.css";

  let { children } = $props();
</script>

<ShaderBackground />
<MotionEffects />
{@render children()}
