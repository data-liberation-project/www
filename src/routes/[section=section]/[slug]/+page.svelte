<!-- A single request, dataset, or document. -->
<script lang="ts">
	import DatasetDetails from '#lib/components/DatasetDetails.svelte';
	import DocumentDetails from '#lib/components/DocumentDetails.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import RequestDetails from '#lib/components/RequestDetails.svelte';

	let { data } = $props();
</script>

<PageHeader {...data.header} />
{#if data.section === 'requests'}
	<RequestDetails page={data.page} />
{:else if data.section === 'datasets'}
	<DatasetDetails page={data.page} />
{:else}
	<DocumentDetails page={data.page} />
{/if}
