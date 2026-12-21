export function AuthHeading({
  title,
  description,
}: {
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <h1 className="text-lg leading-tight font-semibold tracking-tight text-center">
        {title}
      </h1>
      {description ? (
        <p className="mt-2 text-xs leading-relaxed text-ink-muted text-center">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function AuthFooter({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-8 border-t border-line pt-6 text-center text-xs text-ink-muted">
      {children}
    </p>
  );
}

export const textLink =
  "font-medium text-accent underline-offset-4 hover:underline text-xs";
