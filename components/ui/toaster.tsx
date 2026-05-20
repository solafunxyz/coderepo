"use client";

import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    theme="dark"
    className="toaster group"
    toastOptions={{
      classNames: {
        toast:
          "group toast border border-cyan-400/40 bg-[#081430] text-white shadow-[0_0_24px_rgba(0,255,255,0.08)]",
        title: "text-sm font-semibold text-white",
        description: "text-xs text-gray-300",
        actionButton: "bg-[#FFF000] text-black",
        cancelButton: "bg-white/10 text-white",
        closeButton: "border-white/15 bg-[#081430] text-cyan-300",
      },
    }}
    {...props}
  />
);

export { Toaster };
