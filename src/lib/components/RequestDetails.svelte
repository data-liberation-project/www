<!-- Body of a /requests/<slug>/ page. -->
<script lang="ts">
	import { localHref } from '#lib/paths.ts';
	import { updatesFormUrl } from '#lib/site.ts';
	import type { DetailView } from '#lib/types.ts';
	import MetadataItem from './MetadataItem.svelte';
	import Updates from './Updates.svelte';

	let { page }: { page: DetailView } = $props();
</script>

<div class="metadata">
	<MetadataItem label="Submitted">
		{page.date}{page.dateResubmitted ? ` (resubmitted ${page.dateResubmitted})` : ''}
	</MetadataItem>
	<MetadataItem label="Agency">{page.agency}</MetadataItem>
	<MetadataItem label="Status">
		{#if page.statusHref}
			<a href={page.statusHref}>{page.status}</a>
		{:else}
			{page.status}
		{/if}
	</MetadataItem>
	<MetadataItem label="Last updated">{page.lastUpdated}</MetadataItem>
</div>
<article>
	<div class="post">
		{@html page.contentHtml}
	</div>
	<a class="button full-width" href={updatesFormUrl(page.path)} target="_blank">
		🔔 Click here to receive updates about this request
	</a>
	<div class="newsletter-callout">
		<!-- prettier-ignore -->
		<p><small><i>You can also <a href={localHref('/newsletter/')}>sign up for the Data Liberation Project's newsletter</a> and/or <a href="./rss.xml">follow this request's RSS feed</a></i></small>.</p>
	</div>
	<Updates updates={page.updates} />
</article>
