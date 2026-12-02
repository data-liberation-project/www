<script lang="ts">
	import type { UpdateView } from '#lib/types.ts';

	let { updates }: { updates: UpdateView[] } = $props();
</script>

{#if updates.length > 0}
	<div class="updates">
		<h3>Updates</h3>
		<ul class="updates-list">
			{#each updates as update, i (i)}
				<li class="update-item" id={update.id}>
					<b>{@html update.titleHtml}</b> • {@html update.bodyHtml}
				</li>
			{/each}
		</ul>
	</div>
{/if}
