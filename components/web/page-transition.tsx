"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";

const DURATION = 1000;

export function PageTransition() {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const loaderRef = useRef<HTMLDivElement>(null);
  const logoWrapperRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const prevPathname = useRef(pathname);
  const running = useRef(false);

  const run = () => {
    const loader = loaderRef.current;
    const wrapper = logoWrapperRef.current;
    if (!loader || !wrapper) return;
    if (running.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      loader.classList.remove("hidden");
      loader.style.opacity = "1";
      window.setTimeout(() => {
        loader.classList.add("hidden");
        loader.style.opacity = "";
      }, 180);
      return;
    }
    running.current = true;
    loader.classList.remove("hidden");
    loader.style.opacity = "1";

    const scaleMotion = wrapper.animate(
      [{ transform: "translate3d(0,0,0) scale(.85)" }, { transform: "translate3d(0,0,0) scale(1.55)" }],
      { duration: DURATION, fill: "forwards", easing: "linear" },
    );
    const opacityMotion = wrapper.animate(
      [
        { offset: 0, opacity: 0.55, easing: "cubic-bezier(0.65,0,0.35,1)" },
        { offset: 0.2, opacity: 1, easing: "cubic-bezier(0.65,0,0.35,1)" },
        { offset: 0.8, opacity: 0.08, easing: "cubic-bezier(0.65,0,0.35,1)" },
        { offset: 1, opacity: 0 },
      ],
      { duration: DURATION, fill: "forwards", easing: "linear" },
    );
    const overlayMotion = loader.animate(
      [
        { offset: 0, opacity: 1, easing: "linear" },
        { offset: 0.8, opacity: 1, easing: "cubic-bezier(0.65,0,0.35,1)" },
        { offset: 1, opacity: 0 },
      ],
      { duration: DURATION, fill: "forwards", easing: "linear" },
    );

    Promise.allSettled([scaleMotion.finished, opacityMotion.finished, overlayMotion.finished]).then(() => {
      scaleMotion.cancel();
      opacityMotion.cancel();
      overlayMotion.cancel();
      loader.classList.add("hidden");
      loader.style.opacity = "";
      running.current = false;
    });
  };

  useEffect(() => {
    if (isAdmin) return;
    const loader = loaderRef.current;
    run();
    return () => {
      if (loader) {
        loader.classList.add("hidden");
        loader.style.opacity = "";
      }
      running.current = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
    if (firstRender.current) {
      firstRender.current = false;
      prevPathname.current = pathname;
      return;
    }
    if (pathname === prevPathname.current) return;
    prevPathname.current = pathname;
    run();
  }, [pathname, isAdmin]);

  if (isAdmin) return null;

  return (
    <div
      ref={loaderRef}
      className={cn("page-transition-loader", "hidden")}
      aria-hidden="true"
    >
      <div ref={logoWrapperRef} className="page-transition-logo-wrapper">
        <Image
          className="page-transition-logo page-transition-logo-light"
          src="/ssg-logo-transition-teal.png"
          alt=""
          width={360}
          height={360}
          priority
        />
        <Image
          className="page-transition-logo page-transition-logo-dark"
          src="/tlogo-white.png"
          alt=""
          width={360}
          height={360}
          priority
        />
      </div>
    </div>
  );
}
