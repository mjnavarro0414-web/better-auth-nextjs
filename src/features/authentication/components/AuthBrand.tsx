import Link from "next/link";

import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

/** The app's name above every auth form. Swap in your logo. */
export function AuthBrand() {
  return (
    <Link
      href={routes.home}
      className="mx-auto mb-8 block w-fit text-xl font-semibold tracking-tight text-ink"
    >
      {siteConfig.name}
    </Link>
  );
}
