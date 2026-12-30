import { useId } from "react";

import { SiteLink } from "@/components/ui/site-link";
import { useUi } from "@/i18n/client";

/** Agreement to be contacted, plus a trap field that only bots fill in. */
export function ConsentField({ error }: { error?: string }) {
  const { form: t } = useUi();
  const errorId = useId();

  return (
    <div>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          aria-describedby={error && errorId}
          className="mt-1 size-5 shrink-0 accent-accent"
        />
        <span>
          {t.consent}{" "}
          <SiteLink href="/chinh-sach-bao-mat" className="underline">
            {t.consentPolicy}
          </SiteLink>
          .
        </span>
      </label>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium">
          {error}
        </p>
      )}

      {/* Hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </div>
  );
}
