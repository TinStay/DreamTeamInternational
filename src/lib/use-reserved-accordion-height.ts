"use client";

import { useEffect, useRef } from "react";

/**
 * Reserves the height of the tallest state of the accordions inside an element, so opening a question never changes the
 * height of the block and whatever follows it (the footer) stays where it is.
 *
 * For lists that keep one answer open at a time. Each list is measured on a hidden copy placed in the same box (a list
 * in an inactive tab is `display: none` and measures nothing in place): closed, then with each answer open in turn. The
 * tallest result across the lists becomes the element's `min-height`; it is measured again when the width changes.
 */
export function useReservedAccordionHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;

    const measure = () => {
      const holder = document.createElement("div");
      holder.setAttribute("aria-hidden", "true");
      holder.inert = true;
      holder.style.cssText = "position:absolute;left:0;right:0;top:0;visibility:hidden;pointer-events:none;";
      box.appendChild(holder);

      let tallest = 0;
      box.querySelectorAll<HTMLElement>('[data-slot="accordion"]').forEach((list) => {
        if (holder.contains(list)) return;
        const copy = list.cloneNode(true) as HTMLElement;
        copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
        holder.replaceChildren(copy);

        const panels = Array.from(copy.querySelectorAll<HTMLElement>('[data-slot="accordion-content"]'));
        for (const panel of panels) {
          panel.removeAttribute("hidden");
          panel.style.cssText = "display:none;animation:none;height:auto;content-visibility:visible;";
          const inner = panel.firstElementChild as HTMLElement | null;
          if (inner) inner.style.height = "auto";
        }
        tallest = Math.max(tallest, copy.offsetHeight);
        for (const panel of panels) {
          panel.style.display = "block";
          tallest = Math.max(tallest, copy.offsetHeight);
          panel.style.display = "none";
        }
      });

      holder.remove();
      box.style.minHeight = tallest > 0 ? `${Math.ceil(tallest)}px` : "";
    };

    let width = -1;
    const observer = new ResizeObserver(() => {
      const next = box.clientWidth;
      if (next === width) return;
      width = next;
      measure();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return ref;
}
