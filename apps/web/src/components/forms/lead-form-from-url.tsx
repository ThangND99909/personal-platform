"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

import { findService } from "@/lib/services";

import { LeadForm } from "./lead-form";

type Props = Pick<ComponentProps<typeof LeadForm>, "courses" | "services">;

/** Fills in the service and item from links built by contactUrl(). */
export function LeadFormFromUrl(props: Props) {
  const params = useSearchParams();
  const about = params.get("ve")?.slice(0, 100);

  return (
    <LeadForm
      // A new link means a new form, even when Next.js has kept the old page alive.
      key={params.toString()}
      service={findService(params.get("dich-vu"))?.id}
      about={about}
      {...props}
    />
  );
}
