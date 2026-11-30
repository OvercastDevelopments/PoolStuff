import type { Metadata } from "next";
import PhoneLink from "@/app/components/PhoneLink";
import PhoneCallout from "@/app/components/PhoneCallout";

export const metadata: Metadata = {
  title: "Contact — PoolStuff",
  description: "Contact PoolStuff for equipment quotes, new and retrofit commercial aquatic fit outs, equipment service and repairs, and compliance support.",
};

const ENQUIRY_EMAIL = "info@poolstuff.co.nz";
// Pre-fills the subject so enquiries are identifiable in the inbox and can be
// filtered on. The space is percent-encoded because a raw space breaks the
// mailto in some mail clients.
const ENQUIRY_MAILTO = `mailto:${ENQUIRY_EMAIL}?subject=PoolStuff%20Enquiry`;

const CARD =
  "flex items-start gap-4 bg-white rounded-2xl border border-sky-100 p-6 sm:p-7";

export default function ContactPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-sky-600 to-cyan-600 text-white">
        <div className="max-w-6xl mx-auto px-6 pt-32 pb-20">
          <h1 className="text-4xl md:text-5xl font-extrabold">Contact Us</h1>
          <p className="mt-4 text-sky-50 text-lg max-w-2xl">
            Equipment quotes, new and retrofit aquatic fit outs, service and repairs, or compliance support — we typically respond within one business day. For urgent equipment issues, call directly.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-10">
        <div className="md:col-span-1 space-y-6">
          <div>
            <h3 className="font-bold text-slate-900">Visit us</h3>
            <address className="not-italic text-slate-600 mt-1">
              <div className="font-medium text-slate-900">PoolStuff Limited</div>
              <div>Unit 17, 40 Andromeda Crescent</div>
              <div>East Tamaki, Manukau 2013</div>
            </address>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Postal address</h3>
            <p className="text-slate-600 mt-1">
              PO Box 64-354<br />
              Botany, Manukau 2163
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Call us</h3>
            <p className="text-slate-600 mt-1">
              Ph:{" "}
              <PhoneLink tel="+6492747406" linkClassName="hover:text-sky-600">
                09 274-7406
              </PhoneLink>
              <br />
              Mob:{" "}
              <PhoneLink tel="+64275012513" linkClassName="hover:text-sky-600">
                027 501-2513
              </PhoneLink>
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Hours</h3>
            <ul className="text-slate-600 mt-1 text-sm space-y-0.5">
              <li>Mon–Fri: 8.30am – 5pm</li>
              <li>Sat &amp; Sun: Closed</li>
            </ul>
          </div>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold text-slate-900">Get in touch</h2>
          <p className="mt-2 text-slate-600">
            Email us your enquiry or give us a call — whichever suits you.
          </p>

          <div className="mt-6 space-y-4">
            <a
              href={ENQUIRY_MAILTO}
              className={`${CARD} hover:border-sky-300 hover:shadow-md transition`}
            >
              <span
                aria-hidden="true"
                className="shrink-0 grid place-items-center size-11 rounded-xl bg-sky-50 text-sky-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3.5 6.5 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold uppercase tracking-wider text-cyan-700">
                  Email us
                </span>
                <span className="block mt-1 text-xl sm:text-2xl font-bold text-slate-900 break-words">
                  {ENQUIRY_EMAIL}
                </span>
                <span className="block mt-1 text-sm text-slate-600">
                  Opens your email app with the subject already filled in
                </span>
              </span>
            </a>

            <PhoneCallout tel="+6492747406" display="09 274-7406" />
          </div>
        </div>
      </section>
    </>
  );
}
