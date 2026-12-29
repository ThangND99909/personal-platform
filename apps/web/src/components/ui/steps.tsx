type Props = { steps: { title: string; text: string }[] };

export function Steps({ steps }: Props) {
  return (
    <ol className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(({ title, text }, index) => (
        <li key={title}>
          <span aria-hidden="true" className="title-2 block leading-none">
            {index + 1}
          </span>
          <h3 className="title-3 mt-2">{title}</h3>
          <p className="text-ink-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}
