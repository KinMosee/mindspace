import { Link } from "react-router-dom";
import { Heart, Mail, Phone } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const footerLinks = {
  platform: [
    { name: "Find a Therapist", href: "/book", authRequired: true },
    { name: "Book a Session", href: "/book" },
    { name: "Community", href: "/community" },
  ],
  resources: [
    { name: "Blog", href: "/blog" },
    { name: "Mental Health Tips", href: "/blog" },
    { name: "Support", href: "/blog" },
  ],
  company: [{ name: "About Us", href: "/about" }],
};

export function Footer() {
  const { user } = useAuth();

  const getPlatformHref = (link: {
    name: string;
    href: string;
    authRequired?: boolean;
  }) => {
    if (link.authRequired && !user) {
      return "/auth";
    }
    return link.href;
  };

  return (
    <footer className="bg-muted/30 border-t border-border">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold text-foreground">
                MindSpace
              </span>
            </Link>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm">
              Professional therapy and mental health support, accessible to
              everyone. Start your journey to better mental wellness today.
            </p>
            <div className="space-y-2">
              <a
                href="mailto:hello@mindspace.com"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="w-4 h-4" />
                hello@mindspace.com
              </a>
              <a
                href="tel:+254114600690"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Phone className="w-4 h-4" />
                +254 114 600690
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Platform</h3>
            <ul className="space-y-3">
              {footerLinks.platform.map((link) => (
                <li key={link.name}>
                  <Link
                    to={getPlatformHref(link)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-center items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © 2026 MindSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
