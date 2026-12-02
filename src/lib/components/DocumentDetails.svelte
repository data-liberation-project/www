<!-- Body of a /documents/<slug>/ page. -->
<script lang="ts">
	import { updatesFormUrl } from '#lib/site.ts';
	import type { DetailView } from '#lib/types.ts';
	import MetadataItem from './MetadataItem.svelte';
	import Updates from './Updates.svelte';

	let { page }: { page: DetailView } = $props();
</script>

<div class="metadata">
	<MetadataItem label="First published">{page.date}</MetadataItem>
	{#if page.lastUpdated}
		<MetadataItem label="Last updated">{page.lastUpdated}</MetadataItem>
	{/if}
	<MetadataItem label="Records through">{page.dataThrough}</MetadataItem>
	<MetadataItem label="Update frequency">{page.updateFreq}</MetadataItem>
</div>
<article>
	<div class="post">
		{@html page.contentHtml}
	</div>
	<Updates updates={page.updates} />
	<div class="newsletter-callout">
		<!-- prettier-ignore -->
		<p><small><i>To receive further updates on these documents, <a href={updatesFormUrl(page.path)} target="_blank">please register your interest here</a> and/or <a href="./rss.xml">follow this RSS feed</a></i></small>.</p>
	</div>
</article>
