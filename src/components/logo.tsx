import Image from "next/image";
import Link from "next/link";
import logo from "../../public/images/brand/laamin-logo-white.png";
import { site } from "@/data/site";

// The PNG is 1000x700 with empty space around the artwork. These styles crop
// that space in CSS, so the file itself stays untouched.
const CROP = { width: "126.74%", left: "-13.81%", top: "-97.32%" };
// Hides only the tagline, for the header.
const HIDE_TAGLINE = "polygon(0 0, 100% 0, 100% 58.6%, 29.8% 58.6%, 29.8% 100%, 0 100%)";

/**
 * Official LAAMIN logo (white, for dark backgrounds).
 * header: symbol + name. full: with tagline, used in the footer.
 */
export function Logo({ variant = "header" }: { variant?: "header" | "full" }) {
  const isHeader = variant === "header";

  return (
    <Link
      href="/"
      aria-label={`${site.legalName} — home`}
      className={`relative block aspect-[789/224] shrink-0 origin-left overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
        isHeader ? "w-40 sm:w-48" : "w-80 max-w-full"
      }`}
      // header logo shrinks slightly as the navbar floats (--p comes from Header)
      style={isHeader ? { scale: "calc(1 - var(--p, 0) * 0.08)" } : undefined}
    >
      <Image
        src={logo}
        alt=""
        priority={isHeader}
        className="absolute h-auto max-w-none"
        style={{ ...CROP, clipPath: isHeader ? HIDE_TAGLINE : undefined }}
        sizes={isHeader ? "(min-width: 640px) 244px, 203px" : "406px"}
      />
    </Link>
  );
}