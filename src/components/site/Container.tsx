interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

/** The page column: 1200px wide with 32px sides. */
export function Container({ children, className = "" }: ContainerProps) {
  return (
    <div className={`mx-auto w-full max-w-[1200px] px-8 ${className}`}>
      {children}
    </div>
  );
}
