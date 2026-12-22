// Next calls this for links, router navigation and browser history, but not prefetches.
export function onRouterTransitionStart(href: string) {
  window.dispatchEvent(new CustomEvent('cse:navigation', { detail: href }));
}
