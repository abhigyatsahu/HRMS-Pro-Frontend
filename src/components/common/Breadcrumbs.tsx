// src/components/common/Breadcrumbs.tsx

import { ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { Link, useLocation } from "react-router-dom";

import { getBreadcrumbs } from "@/config/navigation/breadcrumbs";

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const items = getBreadcrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <Fragment key={item.path}>
            {index > 0 && (
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
            )}
            {isLast ? (
              <span
                aria-current="page"
                className="truncate font-medium tracking-tight text-foreground"
              >
                {item.label}
              </span>
            ) : (
              <Link
                to={item.path}
                className="hidden truncate text-muted-foreground transition-colors hover:text-foreground sm:inline"
              >
                {item.label}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
