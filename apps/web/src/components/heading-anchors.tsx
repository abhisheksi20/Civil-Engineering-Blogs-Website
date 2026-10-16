"use client";

import { useEffect } from "react";
import { notifySuccess } from "@/lib/notify";
import { stampReadingHeadings } from "@/lib/reading";

type HeadingAnchorsProps = {
  rootRef: React.RefObject<HTMLElement | null>;
  active: boolean;
};

export function HeadingAnchors({ rootRef, active }: HeadingAnchorsProps) {
  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    if (!root) return;

    function apply() {
      const current = rootRef.current;
      if (!current) return;
      stampReadingHeadings(current);
      current.querySelectorAll("h2, h3").forEach((node) => {
        if (node.querySelector(":scope > .heading-anchor")) return;
        const anchor = document.createElement("a");
        anchor.className = "heading-anchor";
        anchor.href = `#${node.id}`;
        anchor.textContent = "#";
        const label = node.textContent?.trim() || "section";
        anchor.setAttribute("aria-label", `Copy link to ${label}`);
        anchor.addEventListener("click", (event) => {
          event.preventDefault();
          const url = `${window.location.origin}${window.location.pathname}#${node.id}`;
          window.history.replaceState(null, "", `#${node.id}`);
          void navigator.clipboard.writeText(url).then(
            () => notifySuccess("Link copied"),
            () => notifySuccess("Link ready in the address bar"),
          );
        });
        node.prepend(anchor);
      });
    }

    apply();
    const observer = new MutationObserver(() => {
      const current = rootRef.current;
      if (!current) return;
      const missing = [...current.querySelectorAll("h2, h3")].some(
        (heading) => !heading.querySelector(":scope > .heading-anchor"),
      );
      if (missing) apply();
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [active, rootRef]);

  return null;
}
