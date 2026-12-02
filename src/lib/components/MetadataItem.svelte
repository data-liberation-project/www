<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="metadata-item">
	<div class="metadata-label">{label}</div>
	<div class="metadata-value">{@render children()}</div>
</div>
