"use client";

import { useCanDial } from "./useCanDial";

/**
 * An inline phone number. A `tel:` link on a phone or tablet, plain text
 * everywhere else — see useCanDial for why.
 */
export default function PhoneLink({
  tel,
  children,
  linkClassName,
  textClassName,
}: {
  /** E.164 number for the tel: href, e.g. "+6492747406". */
  tel: string;
  /** What the reader sees, e.g. "09 274-7406". */
  children: React.ReactNode;
  linkClassName?: string;
  textClassName?: string;
}) {
  const canDial = useCanDial();

  if (!canDial) {
    return <span className={textClassName}>{children}</span>;
  }

  return (
    <a href={`tel:${tel}`} className={linkClassName}>
      {children}
    </a>
  );
}
