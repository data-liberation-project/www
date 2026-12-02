<script lang="ts">
	import type { HeaderProps } from '#lib/types.ts';
	import Chip from './Chip.svelte';

	let props: HeaderProps = $props();
</script>

<section class="page-header">
	<Chip title="The Data Liberation Project" {...props} />
</section>
