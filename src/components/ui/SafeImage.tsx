import Image, { type ImageProps } from "next/image";

/**
 * Wraps next/image for hydration safety when browser extensions
 * inject inline styles (e.g. filter: invert(0)) before React hydrates.
 * Defaults to a lean quality so pages paint images quickly.
 */
export function SafeImage({ quality = 60, ...props }: ImageProps) {
  return (
    <Image
      {...props}
      quality={quality}
      suppressHydrationWarning
    />
  );
}
