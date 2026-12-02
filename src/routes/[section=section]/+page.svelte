<!-- /requests/, /datasets/ and /documents/ -->
<script lang="ts">
	import Chip from '#lib/components/Chip.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';

	let { data } = $props();
</script>

<PageHeader {...data.header} />
<section>
	<div class={data.section}>
		{#each data.items as item (item.href)}
			<Chip href={item.href} title={item.label} summaryHtml={item.titleHtml} />
		{/each}
	</div>
</section>
