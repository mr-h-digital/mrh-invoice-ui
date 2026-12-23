interface PageBackgroundProps {
  image: string;
  position?: string;
  children: React.ReactNode;
}

export function PageBackground({ children }: PageBackgroundProps) {
  return (
    <div className="flex-1 relative flex flex-col bg-brand-dark print:bg-transparent print:block">
      <div className="relative z-10 flex flex-col flex-1 min-h-0 print:block print:min-h-0">
        {children}
      </div>
    </div>
  );
}
