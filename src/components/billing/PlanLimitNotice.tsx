import Link from "next/link";

interface PlanLimitNoticeProps {
  message: string;
  // Closes the surrounding dialog: it lives in the layout, so it would stay open across the navigation.
  onNavigate?: () => void;
}

// Inline note in the create dialogs when the Free plan blocks something, with a link to upgrade.
export function PlanLimitNotice({ message, onNavigate }: PlanLimitNoticeProps) {
  return (
    <p role="status" className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
      {message}{" "}
      <Link href="/settings" onClick={onNavigate} className="font-medium text-foreground underline underline-offset-4">
        Upgrade in Settings
      </Link>
    </p>
  );
}
