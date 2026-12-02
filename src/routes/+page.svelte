<script lang="ts">
	import Chip from '#lib/components/Chip.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';

	let { data } = $props();

	const links = [
		{ href: '/about/', title: 'About', summary: 'Learn more about the project.' },
		{ href: '/newsletter/', title: 'Newsletter', summary: 'Subscribe to the project’s updates.' },
		{ href: '/datasets/', title: 'Datasets', summary: 'Explore the data we’ve liberated.' },
		{ href: '/documents/', title: 'Documents', summary: 'Explore the documents we’ve liberated.' },
		{
			href: '/requests/',
			title: 'Records Requests',
			summary: 'See what we’re requesting from the government.'
		},
		{
			href: '/get-involved/',
			title: 'Get Involved',
			summary: 'Learn how you can contribute to the project.'
		}
	];
</script>

<PageHeader {...data.header} />
<section>
	{#each links as link (link.href)}
		<Chip href={link.href} title={link.title} summaryHtml={link.summary} />
	{/each}
</section>
