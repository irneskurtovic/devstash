interface ItemDrawerSectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function ItemDrawerSection({ title, icon, children }: ItemDrawerSectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}
