<!--
	The site's signature two-column "chip". With an `href`, the whole chip is a
	link and the left column shows `title`. Without one, the left column shows
	the logo (linking home, except on the home page itself).
-->
<script lang="ts">
	import { asset } from '$app/paths';
	import { localHref } from '#lib/paths.ts';

	interface Props {
		/** Root-relative or absolute URL. */
		href?: string;
		/** HTML for the left column, or the logo's tooltip when there's no href. */
		title: string;
		subtitleHtml?: string;
		category?: string;
		summaryHtml?: string;
		isHome?: boolean;
	}

	let { href, title, subtitleHtml, category, summaryHtml = '', isHome = false }: Props = $props();
</script>

{#snippet logo()}
	<div class="chip-item logo-chip">
		<img
			class="dlp-logo"
			src={asset('dlp-logo.svg')}
			{title}
			alt="An illustration of a hand holding up a folder. The folder is decorated with wings."
		/>
	</div>
{/snippet}

{#snippet inner()}
	<div class="chip-inner">
		<div class="chip-left">
			{#if href}
				<div class="chip-item">{@html title}</div>
			{:else if isHome}
				<div class="chip-home">{@render logo()}</div>
			{:else}
				<a href={localHref('/')}>{@render logo()}</a>
			{/if}
		</div>
		<div class="chip-right">
			{#if subtitleHtml}
				<div class="chip-item chip-item-subtitle">
					<h2>{@html subtitleHtml}</h2>
					{#if category}
						<div class="chip-category">{category}</div>
					{/if}
				</div>
			{/if}
			<div class="chip-item chip-summary">{@html summaryHtml}</div>
		</div>
	</div>
{/snippet}

<div class="chip-container">
	{#if href}
		<a href={localHref(href)}>{@render inner()}</a>
	{:else}
		{@render inner()}
	{/if}
</div>
