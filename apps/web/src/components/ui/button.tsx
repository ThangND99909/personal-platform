import type { ComponentProps } from "react";

import { SiteLink } from "./site-link";

const VARIANTS = {
  solid: "border-accent bg-accent text-on-accent hover:brightness-105",
  outline: "border-current hover:bg-ink/10",
};

type Variant = { variant?: keyof typeof VARIANTS };

const classes = (variant: keyof typeof VARIANTS, className: string) =>
  `inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] px-6 py-2 text-center font-semibold no-underline disabled:cursor-default disabled:opacity-60 ${VARIANTS[variant]} ${className}`;

export function ButtonLink({
  variant = "solid",
  className = "",
  ...props
}: ComponentProps<typeof SiteLink> & Variant) {
  return <SiteLink className={classes(variant, className)} {...props} />;
}

export function Button({
  variant = "solid",
  className = "",
  ...props
}: ComponentProps<"button"> & Variant) {
  return <button className={classes(variant, className)} {...props} />;
}
