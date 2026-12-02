<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';

	let { data } = $props();
</script>

<PageHeader {...data.header} />
<section>
	<article>
		{@html data.contentHtml}
	</article>
</section>
