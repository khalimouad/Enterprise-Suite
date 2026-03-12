import React from "react";
import { Link } from "wouter";
import { ChevronRight, Home } from "lucide-react";

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: React.ReactNode;
  icon?: React.ElementType;
}

export function PageHeader({ title, subtitle, breadcrumbs }: PageHeaderProps) {
  return (
    <div className="shrink-0 min-w-0">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 text-[12px] text-muted-foreground/70 mb-1.5">
          <Link href="/" className="hover:text-foreground transition-colors">
            <Home className="w-3 h-3" />
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="w-2.5 h-2.5 opacity-40" />
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-foreground transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-foreground/60">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <h1 className="text-[18px] font-semibold text-foreground tracking-tight leading-none">{title}</h1>
      {subtitle && (
        <p className="text-[13px] text-muted-foreground mt-0.5">{subtitle}</p>
      )}
    </div>
  );
}
