import { Layers, Github, Twitter, Linkedin } from 'lucide-react';

const currentYear = new Date().getFullYear();

const footerLinks = {
  company: [
    { label: 'Our Story', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: 'mailto:bencyubahiro77@gmail.com' },
  ],
  features: [
    { label: 'Loan Tracking', href: '#features' },
    { label: 'AI Insights', href: '#features' },
    { label: 'MoMo Integration', href: '#features' },
  ],
  resources: [
    { label: 'Documentation', href: '#' },
    { label: 'Help Center', href: '#faq' },
    { label: 'Privacy Policy', href: '#' },
  ],
};

const socials = [
  { icon: Github, href: '#', label: 'GitHub' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
];

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/20 dark:bg-card/10 backdrop-blur-sm">
      <div className="container mx-auto px-6 md:px-8 lg:px-12 py-14">
        <div className="grid md:grid-cols-4 gap-10 mb-10">
          {/* Brand column */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="bg-primary p-2 rounded-xl shadow-md shadow-primary/20">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Credora</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Smart loan management for lenders and borrowers. Simple. Secure. Powerful.
            </p>
            {/* Social links */}
            <div className="flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-lg border border-border/60 hover:border-primary/40 hover:bg-primary/10 flex items-center justify-center transition-all duration-200"
                >
                  <s.icon className="h-3.5 w-3.5 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {[
            { title: 'Company', links: footerLinks.company },
            { title: 'Features', links: footerLinks.features },
            { title: 'Resources', links: footerLinks.resources },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="font-semibold text-sm mb-4 tracking-wide">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row text-center items-center justify-center ">
          <p className="text-sm text-muted-foreground">
            © {currentYear} Credora. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
