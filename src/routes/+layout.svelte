<script>
  import MotionEffects from "$lib/components/MotionEffects.svelte";
  import ShaderBackground from "$lib/components/ShaderBackground.svelte";
  import "@fontsource/jetbrains-mono/400.css";
  import "@fontsource/jetbrains-mono/500.css";
  import "@fontsource/jetbrains-mono/600.css";
  import "../app.css";

  let { children } = $props();
</script>

<ShaderBackground />
<MotionEffects />
{@render children()}
