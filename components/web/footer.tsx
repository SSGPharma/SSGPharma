import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Headset, Thermometer, Truck } from "lucide-react";
import {
  defaultPublicContactConfig,
  formatBusinessDays,
  formatBusinessHours,
  formatMailtoHref,
  formatPhoneHref,
  type ContactConfigRecord,
} from "@/lib/contact-config";
import { getCachedConditions } from "@/lib/conditions-data";
import { productDivisions, serviceLines } from "@/lib/divisions";

const policyLinks = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms & conditions", href: "/terms-and-conditions" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Return policy", href: "/return-policy" },
  { label: "Shipping policy", href: "/shipping-policy" },
];

const trustPoints = [
  { label: "Authentic sourcing", Icon: BadgeCheck },
  { label: "Responsive support", Icon: Headset },
  { label: "Delivery across India", Icon: Truck },
  { label: "Cold-chain aware handling", Icon: Thermometer },
];

function FooterLinks({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-white/70 transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function SiteFooter({ contactConfig = defaultPublicContactConfig }: { contactConfig?: ContactConfigRecord }) {
  const conditions = await getCachedConditions().catch((error) => {
    console.error("Failed to load footer conditions", error);
    return [];
  });
  const uniqueEmails = contactConfig.emails.filter(
    (email, index, emails) => emails.findIndex((candidate) => candidate.value === email.value) === index,
  );
  const address = [
    contactConfig.officeAddress,
    [contactConfig.officeCity, contactConfig.officeState, contactConfig.officeZipCode].filter(Boolean).join(", "),
  ].filter(Boolean);

  const companyLinks = [
    { label: "About SSG Pharma", href: "/about-us" },
    { label: "Contact us", href: "/contact-us" },
    { label: "Patient assistance", href: "/patient-assistance-programs" },
    { label: "Request a quote", href: "/quote" },
  ];
  const divisionLinks = productDivisions.map((division) => ({
    label: division.title,
    href: `/divisions/${division.slug}`,
  }));
  const conditionLinks = [
    ...conditions.slice(0, 8).map((condition) => ({
      label: condition.name,
      href: `/conditions/${condition.slug}`,
    })),
    { label: "View all conditions", href: "/conditions" },
  ];

  return (
    <footer className="site-footer mt-auto w-full">
      <div className="border-b border-white/15 bg-foreground/10">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-y-2 px-4 py-5 sm:grid-cols-4 md:px-8">
          {trustPoints.map(({ label, Icon }, index) => (
            <div
              key={label}
              className={`flex items-center justify-center gap-2 px-2 py-2 text-center text-xs font-semibold text-white sm:justify-start sm:text-sm ${
                index > 0 ? "sm:border-l sm:border-white/15 sm:pl-5" : ""
              }`}
            >
              <Icon className="size-4 shrink-0 text-white/85" strokeWidth={1.7} aria-hidden />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:grid-cols-3 md:px-8 lg:grid-cols-8 lg:gap-x-5 lg:py-14">
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/tlogo-white.png" alt="SSG Pharma" width={52} height={52} className="size-12 object-contain" />
            <span className="text-lg font-bold tracking-tight text-white">{contactConfig.companyName}</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
            Specialty pharmaceutical sourcing and distribution for hospitals, clinics, and pharmacies.
          </p>
          <div className="mt-5 space-y-2 text-sm leading-relaxed text-white/70">
            {address.map((line) => <p key={line}>{line}</p>)}
            <p>{formatBusinessDays(contactConfig)} · {formatBusinessHours(contactConfig)}</p>
          </div>
        </div>

        <FooterLinks title="Company" links={companyLinks} />
        <FooterLinks title="Divisions" links={divisionLinks} />
        <FooterLinks title="Conditions" links={conditionLinks} />
        <FooterLinks
          title="Services"
          links={serviceLines.map((service) => ({ label: service.title, href: service.href }))}
        />
        <FooterLinks title="Support & policies" links={policyLinks} />

        <div>
          <h2 className="text-sm font-bold text-white">Contact</h2>
          <ul className="mt-4 space-y-3">
            {contactConfig.phones.map((phone) => (
              <li key={phone.id}>
                <a href={formatPhoneHref(phone.value)} className="block text-sm font-medium text-white transition-colors hover:text-white/75">
                  {phone.value}
                </a>
                {phone.description ? <span className="mt-0.5 block text-xs text-white/60">{phone.description}</span> : null}
              </li>
            ))}
            {uniqueEmails.map((email) => (
              <li key={email.id}>
                <a href={formatMailtoHref(email.value)} className="break-all text-sm text-white/75 transition-colors hover:text-white">
                  {email.value}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 pb-10 md:px-8">
        <div className="flex flex-col gap-5 rounded-2xl border border-white/15 bg-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="text-xl font-bold text-white">Need help finding a medicine?</h2>
            <p className="mt-1 text-sm text-white/75">Share the product, quantity, and destination with our team.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/quote" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-primary transition-colors hover:bg-white/90">
              Request a quote <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/contact-us" className="inline-flex h-11 items-center rounded-full border border-white/35 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              Contact us
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-5 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {contactConfig.companyName}. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {policyLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
          <a href="https://bhajamaach.dev" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            Made with care by ByteTwo Studios
          </a>
        </div>
      </div>
    </footer>
  );
}
