<script>
  import ShaderBackground from "$lib/components/ShaderBackground.svelte";
  import "@fontsource/jetbrains-mono/400.css";
  import "@fontsource/jetbrains-mono/500.css";
  import "../app.css";

  let { children } = $props();
</script>

<ShaderBackground />
{@render children()}
