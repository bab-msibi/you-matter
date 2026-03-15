import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card-bg mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm">
                💙
              </div>
              <span className="font-display font-bold text-lg">You Matter</span>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              A safe space to share, listen, and support each other.
              You don&apos;t have to walk this path alone.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-muted mb-4">Navigate</h4>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Home" },
                { href: "/community", label: "Community" },
                { href: "/kindness", label: "Kindness Feed" },
                { href: "/profile", label: "Profile" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Crisis Resources */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-muted mb-4">Crisis Resources</h4>
            <ul className="space-y-2 text-sm text-foreground/60">
              <li>🇿🇦 SADAG: <a href="tel:0800212223" className="text-primary hover:underline">0800 21 22 23</a></li>
              <li>🇿🇦 Crisis Line: <a href="tel:0800567567" className="text-primary hover:underline">0800 567 567</a></li>
              <li>🇺🇸 Lifeline: <a href="tel:988" className="text-primary hover:underline">988</a></li>
              <li>💬 Crisis Text: Text HOME to 741741</li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-muted mb-4">Legal</h4>
            <ul className="space-y-2">
              {["Privacy Policy", "Terms of Service", "Resources", "Contact"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-foreground/60 hover:text-primary transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} You Matter Organization. All rights reserved.
          </p>
          <p className="text-xs text-muted/60">
            Built with 💙 for those who need it most
          </p>
        </div>
      </div>
    </footer>
  );
}
