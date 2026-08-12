<script lang="ts">
	// The current theme is read from the DOM at click time rather than held in
	// state: app.html stamps data-theme before first paint, and the label below
	// is driven by CSS, so there is nothing for a component-level copy to do.
	const STORAGE_KEY = 'threatniks-theme';

	function toggle() {
		const root = document.documentElement;
		const next = root.dataset.theme === 'light' ? 'dark' : 'light';

		// Suppress transitions across the swap, then force a reflow so the new
		// tokens are committed before they are switched back on. Without this,
		// anything with `transition-colors` keeps its old colour until reload.
		root.classList.add('theme-switching');
		root.dataset.theme = next;
		void root.offsetHeight;
		requestAnimationFrame(() => root.classList.remove('theme-switching'));

		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Storage blocked (private mode). The choice just will not survive a reload.
		}
	}
</script>

<!-- Both labels are rendered and toggled with CSS. Deriving the label from
     component state would render the wrong one during SSR and flip it on
     hydration, since the server cannot know the visitor's theme. -->
<button
	type="button"
	onclick={toggle}
	aria-label="Toggle colour theme"
	class="border border-border px-2 py-1 font-mono text-[10px] tracking-widest text-text-secondary transition-colors hover:border-text-muted hover:text-text"
>
	<span class="light:hidden">LIGHT MODE</span>
	<span class="hidden light:inline">DARK MODE</span>
</button>
