<script lang="ts">
	import { permalink, site } from '#lib/site.ts';
	import type { PageMeta } from '#lib/types.ts';

	let { meta }: { meta: PageMeta } = $props();

	const title = $derived(
		meta.title === undefined
			? site.title
			: meta.noPrependTitle
				? meta.title
				: `The Data Liberation Project — ${meta.title}`
	);
	const url = $derived(permalink(meta.path));
	const image = permalink(site.socialImage);
</script>

<svelte:head>
	<title>{title}</title>
	{#if meta.noindex}
		<meta name="robots" content="noindex" />
	{/if}
	<meta name="author" content={site.author} />
	<meta name="description" content={meta.description} />
	<link rel="canonical" href={url} />
	{#if meta.feed}
		<link
			rel="alternate"
			type="application/rss+xml"
			href={permalink(meta.feed.path)}
			title={meta.feed.title}
		/>
	{/if}
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:type" content={meta.type} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:locale" content={site.language} />
	<meta property="og:image" content={image} />
	<meta property="twitter:image" content={image} />
</svelte:head>
