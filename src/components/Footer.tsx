import { Link } from "react-router-dom";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

export const Footer = () => (
  <footer className="bg-primary text-primary-foreground mt-24">
    <div className="container-x py-16 grid gap-10 md:grid-cols-4">
      <div className="md:col-span-2">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid place-items-center size-9 rounded-lg bg-secondary text-primary">
            <GraduationCap className="size-5" />
          </span>
          <span className="font-display text-2xl font-semibold text-primary-foreground">Scholarfy</span>
        </Link>
        <p className="mt-4 max-w-md text-primary-foreground/70 leading-relaxed">
          A modern educational platform for tutoring, research, scholarships, therapy, and lifelong skill building.
        </p>
      </div>
      <div>
        <h4 className="text-primary-foreground font-display text-lg mb-4">Explore</h4>
        <ul className="space-y-2 text-primary-foreground/70">
          <li><Link to="/about" className="hover:text-secondary transition-smooth">About</Link></li>
          <li><Link to="/services" className="hover:text-secondary transition-smooth">Services</Link></li>
          <li><Link to="/therapists" className="hover:text-secondary transition-smooth">Therapists</Link></li>
          <li><Link to="/research" className="hover:text-secondary transition-smooth">Research Journal</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-primary-foreground font-display text-lg mb-4">Get in touch</h4>
        <ul className="space-y-3 text-primary-foreground/70 text-sm">
          <li className="flex items-center gap-2">
            <Mail className="size-4 text-secondary" />
            <a href={`mailto:${siteConfig.email}`} className="hover:text-secondary transition-smooth">
              {siteConfig.email}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <Phone className="size-4 text-secondary" />
            <a href={siteConfig.phoneLink} className="hover:text-secondary transition-smooth">
              {siteConfig.phoneDisplay}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 text-secondary" />
            {siteConfig.location}
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-primary-foreground/10">
      <div className="container-x py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-primary-foreground/60">
        <p>© {new Date().getFullYear()} Scholarfy. All rights reserved.</p>
        <p>Crafted with care for ambitious learners.</p>
      </div>
    </div>
  </footer>
);
