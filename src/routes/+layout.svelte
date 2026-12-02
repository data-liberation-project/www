<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Footer from '#lib/components/Footer.svelte';
	import Head from '#lib/components/Head.svelte';

	let { children } = $props();
</script>

{#if page.data.meta}
	<Head meta={page.data.meta} />
{/if}

{@render children()}

<Footer />
