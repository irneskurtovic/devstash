import Link from "next/link";

import { Button } from "@/components/ui/button";

// Unknown demo pages and ids, and every demo page while the showcase isn't seeded.
export default function DemoNotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <p className="text-muted-foreground">This page isn&apos;t part of the demo, or the demo isn&apos;t available right now.</p>
      <Button variant="outline" render={<Link href="/demo" />} nativeButton={false}>
        Back to the demo
      </Button>
    </div>
  );
}
