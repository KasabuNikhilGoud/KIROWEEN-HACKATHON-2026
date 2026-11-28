import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

// Base primitives in the shadcn/21st.dev style. Swap in 21st.dev components with:
//   npx shadcn@latest add "https://21st.dev/r/<author>/<component>"
export function Button({ className, variant = "primary", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  return (
    <button
      className={clsx(
        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-ecto disabled:opacity-50",
        variant === "primary" && "bg-ecto text-void hover:brightness-110",
        variant === "ghost" && "border border-mist text-zinc-200 hover:bg-mist/60",
        variant === "danger" && "border border-blood/50 text-blood hover:bg-blood/10",
        className,
      )}
      {...p}
    />
  );
}
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("rounded-2xl border border-mist bg-crypt/80 p-5 backdrop-blur", className)}>{children}</div>;
}
export function Badge({ children, tone = "ecto" }: { children: ReactNode; tone?: "ecto" | "candle" | "blood" | "mist" }) {
  const map = { ecto: "bg-ecto/15 text-ecto", candle: "bg-candle/15 text-candle", blood: "bg-blood/15 text-blood", mist: "bg-mist text-zinc-300" };
  return <span className={clsx("rounded-full px-2.5 py-0.5 text-xs font-medium", map[tone])}>{children}</span>;
}
