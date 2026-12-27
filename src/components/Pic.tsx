import Image from "next/image";
import type { Kind } from "@/lib/menus";
import sizes from "@/lib/pictures.json";

/** A real photo of the kind of thing. `small` is the square crop for lists. Credits are in lib/credits.ts. */
export function Pic({ of, alt = "", className, small }: { of: Kind; alt?: string; className?: string; small?: boolean }) {
  const [width, height] = small ? [256, 256] : sizes[of];
  return <Image className={className} data-pic={of} src={`/items/${of}${small ? "-s" : ""}.webp`} alt={alt} width={width} height={height} />;
}
