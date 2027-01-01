import { Overpass } from "next/font/google";

const overpass = Overpass({ subsets: ["latin"] });

/** Plain name, in the same font as the page headlines. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`${overpass.className} whitespace-nowrap font-bold tracking-[-0.03em] text-secondary ${className}`}>
      Albert Dugba
    </span>
  );
}
