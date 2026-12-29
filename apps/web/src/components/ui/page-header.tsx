type Props = { title: string; children: React.ReactNode };

export function PageHeader({ title, children }: Props) {
  return (
    <div className="wrap pt-10 pb-20">
      <h1 className="title-1">{title}</h1>
      <div className="mt-4 max-w-[58ch] space-y-4">{children}</div>
    </div>
  );
}
