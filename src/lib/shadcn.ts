/**
 * Parity resets: classes that undo bejamas/ui (juno) defaults so components
 * render like the Next.js site's shadcn/ui (new-york v4) originals.
 * Apply them at the call site; leave the copied `src/components/ui` files alone.
 */
export const shadcnSelect = {
	/** bejamas: `rounded-lg gap-1.5`, icon `-mr-0.75` at full opacity. shadcn: `rounded-md gap-2`, icon `opacity-50`. */
	trigger:
		'gap-2 rounded-md px-3 [&>[data-slot=select-icon]]:mr-0 [&>[data-slot=select-icon]]:opacity-50',
	/**
	 * bejamas: `ring-1 rounded-lg min-w-36`, width = trigger, no viewport padding.
	 * shadcn: `border rounded-md`, at least 8rem wide, `p-1` viewport. The primitive
	 * sets an inline min-width (trigger width) on the content, so the 8rem floor goes
	 * on the viewport (minus the 2px border). Pair with `sideOffset={5}` (Radix popper gap).
	 */
	content:
		'w-auto rounded-md border ring-0 [&>[data-slot=select-viewport]]:p-1 [&>[data-slot=select-viewport]]:min-w-[calc(8rem-2px)]',
	/**
	 * Radix focuses the highlighted option; bejamas only marks it `data-highlighted`
	 * (e.g. the selected option on keyboard open). shadcn's check is a `size-3.5` box in muted-foreground.
	 */
	item: 'data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_[data-slot=select-item-indicator]]:size-3.5 [&_[data-slot=select-item-indicator]]:text-muted-foreground',
};
