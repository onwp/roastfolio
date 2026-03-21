import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center">
        <div className="max-w-md text-center px-4">
          <h1 className="text-3xl font-bold mb-4">Go Pro</h1>
          <p className="text-muted-foreground mb-8">
            Get detailed design reports, priority roast requests, and more.
          </p>

          <div className="rounded-lg border border-border bg-card p-8 mb-6">
            <div className="text-4xl font-bold font-mono mb-2">$9<span className="text-lg text-muted-foreground">/mo</span></div>
            <p className="text-sm text-muted-foreground mb-6">Pro Plan</p>

            <ul className="space-y-3 text-sm text-left mb-8">
              {[
                "Detailed design reports",
                "Priority 'Roast My Site' requests",
                "Early access to new roasts",
                "Newsletter with weekly top roasts",
              ].map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span className="text-success shrink-0">✓</span>
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <a
              href="#"
              className="block w-full rounded-md bg-accent py-3 text-sm font-medium text-accent-foreground hover:bg-accent/90 transition-colors"
            >
              Subscribe to Pro
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              Powered by Lemon Squeezy. Cancel anytime.
            </p>
          </div>

          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Gallery
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
