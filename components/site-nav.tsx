"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const groups = [
  {
    title: "Communication",
    links: [
      ["Email", "/docs/email/", "Addresses, mail flow, and metadata"],
      ["IRC", "/docs/communication/irc/", "Networks, channels, and identity"],
      ["Cancer", "/docs/communication/cancer/", "Independent LAN chat project"],
    ],
  },
  {
    title: "Encryption",
    links: [
      [
        "File encryption",
        "/docs/encryption/file-encryption/",
        "Proposed file protection",
      ],
      ["PGP", "/docs/email/pgp/", "Interoperable message cryptography"],
      [
        "Key management",
        "/docs/encryption/key-management/",
        "Key lifecycle and custody",
      ],
    ],
  },
  {
    title: "Identity & privacy",
    links: [
      [
        "Email aliasing",
        "/docs/email/aliases/",
        "Separate disclosed addresses",
      ],
      [
        "Parent rotation",
        "/docs/email/parent-rotation/",
        "Replace the destination inbox",
      ],
      ["Metadata", "/docs/email/metadata/", "Reduce unnecessary exposure"],
    ],
  },
  {
    title: "Security",
    links: [
      ["Hashing", "/docs/hashing/", "Integrity, checksums, and passwords"],
      [
        "Breach monitoring",
        "/docs/security/breach-monitoring/",
        "Exposure signals and limits",
      ],
      [
        "Scarf",
        "/docs/communication/scarf/",
        "Independent C11 crypto framework",
      ],
    ],
  },
];

function ToolGroups({ mobile = false }: { mobile?: boolean }) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3>{group.title}</h3>
          {group.links.map(([label, href, description]) => (
            <Link key={href} href={href}>
              <strong>{label}</strong>
              {!mobile && <span>{description}</span>}
            </Link>
          ))}
        </section>
      ))}
    </>
  );
}

export function SiteNav() {
  const navRef = useRef<HTMLElement>(null);
  const toolsRef = useRef<HTMLDetailsElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    function clearCloseTimer() {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    }

    function scheduleClose() {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        if (toolsRef.current) toolsRef.current.open = false;
        closeTimerRef.current = null;
      }, 180);
    }

    function closeOnOutsideClick(event: MouseEvent) {
      const target = event.target as Node;

      if (toolsRef.current && !toolsRef.current.contains(target)) {
        clearCloseTimer();
        toolsRef.current.open = false;
      }

      if (!navRef.current?.contains(target)) {
        clearCloseTimer();
        navRef.current
          ?.querySelectorAll<HTMLDetailsElement>("details[open]")
          .forEach((details) => {
            details.open = false;
          });
      }
    }

    function closeOnMouseExit(event: MouseEvent) {
      const tools = toolsRef.current;
      if (!tools?.open) return;

      const trigger = tools.querySelector("summary");
      const panel = tools.querySelector(".mega-panel");
      const isOver = [trigger, panel].some((element) => {
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        );
      });

      if (isOver) clearCloseTimer();
      else scheduleClose();
    }

    document.addEventListener("click", closeOnOutsideClick);
    document.addEventListener("mousemove", closeOnMouseExit);
    return () => {
      clearCloseTimer();
      document.removeEventListener("click", closeOnOutsideClick);
      document.removeEventListener("mousemove", closeOnMouseExit);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className="site-nav"
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("a")) {
          navRef.current
            ?.querySelectorAll<HTMLDetailsElement>("details[open]")
            .forEach((details) => {
              details.open = false;
            });
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          navRef.current
            ?.querySelectorAll<HTMLDetailsElement>("details[open]")
            .forEach((details) => {
              details.open = false;
            });
        }
      }}
    >
      <div className="desktop-links">
        <Link href="/">Home</Link>
        <details ref={toolsRef} className="tools-disclosure">
          <summary aria-controls="tools-panel">
            Tools <span aria-hidden="true">+</span>
          </summary>
          <div id="tools-panel" className="mega-panel">
            <div className="mega-inner">
              <div className="mega-intro">
                <h2>One ecosystem, separate responsibilities.</h2>
                <Link href="/docs/architecture/components/">
                  Explore component boundaries <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <ToolGroups />
            </div>
          </div>
        </details>
        <Link href="/docs/">Docs</Link>
        <Link href="/docs/architecture/">Architecture</Link>
        <Link href="/docs/overview/">Project</Link>
      </div>
      <details className="mobile-menu-disclosure">
        <summary>Menu</summary>
        <div className="mobile-panel">
          <Link href="/">Home</Link>
          <Link href="/docs/">Docs</Link>
          <ToolGroups mobile />
          <Link href="/docs/architecture/">Architecture</Link>
          <Link href="/docs/overview/">Project</Link>
        </div>
      </details>
    </nav>
  );
}
