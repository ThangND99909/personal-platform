import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";

export default async function NotFound() {
  const { notFound: t } = PAGES[await getLang()];

  return (
    <PageHeader title={t.title}>
      <p>{t.text}</p>
      <ButtonLink href="/">{t.home}</ButtonLink>
    </PageHeader>
  );
}
