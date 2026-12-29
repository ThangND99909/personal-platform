import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export default function NotFound() {
  return (
    <PageHeader title="Không tìm thấy trang này">
      <p>Đường dẫn có thể đã đổi hoặc gõ nhầm.</p>
      <ButtonLink href="/">Về trang chủ</ButtonLink>
    </PageHeader>
  );
}
