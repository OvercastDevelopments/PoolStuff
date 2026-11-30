"use client";

import { useCanDial } from "./useCanDial";

const CARD =
  "flex items-start gap-4 bg-white rounded-2xl border border-sky-100 p-6 sm:p-7";

function PhoneIcon() {
  return (
    <span
      aria-hidden="true"
      className="shrink-0 grid place-items-center size-11 rounded-xl bg-sky-50 text-sky-700"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path
          d="M4.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.7 1.5A15.5 15.5 0 0 1 3 6.2 1.5 1.5 0 0 1 4.5 4.5Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * The phone call-to-action on the contact page.
 *
 * On a phone or tablet the whole card is tappable and opens the dialler. On a
 * desktop it is not a link at all — the number is shown as text, with the
 * opening hours instead of a prompt to tap, so nothing invites a click that
 * would do nothing.
 */
export default function PhoneCallout({
  tel,
  display,
}: {
  tel: string;
  display: string;
}) {
  const canDial = useCanDial();

  const inner = (
    <>
      <PhoneIcon />
      <span className="min-w-0">
        <span className="block text-sm font-semibold uppercase tracking-wider text-cyan-700">
          Call us
        </span>
        <span className="block mt-1 text-xl sm:text-2xl font-bold text-slate-900 break-words">
          {display}
        </span>
        <span className="block mt-1 text-sm text-slate-600">
          {canDial ? "Tap to call us now" : "Mon–Fri, 8.30am – 5pm"}
        </span>
      </span>
    </>
  );

  if (!canDial) {
    return <div className={CARD}>{inner}</div>;
  }

  return (
    <a href={`tel:${tel}`} className={`${CARD} hover:border-sky-300 hover:shadow-md transition`}>
      {inner}
    </a>
  );
}
