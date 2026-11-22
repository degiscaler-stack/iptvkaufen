"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import AggregateRatingLine from "@/components/AggregateRatingLine";
import PurchaseIntentButton from "@/components/PurchaseIntentButton";
import TrackedLink, { TrackedAnchor } from "@/components/TrackedLink";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import {
  PACKAGE_SELECTION_ID,
  scrollToPackages,
} from "@/lib/scroll-to-pricing";
import {
  PHONE_TEL_HREF,
  WHATSAPP_MESSAGES,
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_SUPPORT_LABEL,
  buildWhatsAppUrl,
} from "@/lib/contact";
import {
  COMPARISON_PRICE_LABEL,
  DEFAULT_DEVICE_COUNT,
  DEVICE_SELECTOR_HEADING,
  DEVICE_USAGE_NOTE,
  DEVICE_COUNTS,
  type DeviceCount,
  getDeviceCountLabel,
  getMultiDeviceSavingsPercent,
  getPackagesForDevices,
  IPTV_PACKAGE_FEATURES,
  ORDER_PROCESS_HEADING,
  ORDER_PROCESS_STEPS,
  PAYMENT_METHODS_HEADING,
  PAYMENT_METHODS_NO_DATA_ON_SITE,
  PAYMENT_PRIVACY_HEADING,
  PAYMENT_PRIVACY_TEXT,
  PAYMENT_METHODS_PRIMARY,
  PAYMENT_METHODS_SUPPORTING,
  PRICE_COMPARISON_NOTE,
  PRICING_TRUST_LINE,
  TRIAL_PRICE_NUMERIC,
  TRIAL_REASSURANCE_TEXT,
  TRIAL_SUPPORTING_TEXT,
} from "@/lib/pricing";
import {
  CTA_MOTION_DELAYS,
  ctaMotionFeaturedClass,
  ctaMotionStandardClass,
  ctaSolidGreenClass,
} from "@/lib/cta-motion";

function CheckIcon({ className = "h-3.5 w-3.5 shrink-0 text-[#AFFF00]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m4.5 10.3 3.3 3.2 7.7-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MultiDeviceIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="13" height="9" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
      <rect x="17" y="9" width="4" height="8" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7 18h6M10 14v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon({
  number,
  highlighted,
}: {
  number: string;
  highlighted: boolean;
}) {
  return (
    <div
      className={
        highlighted
          ? "flex h-[58px] w-[58px] items-center justify-center rounded-full border border-[#AFFF00]/85 bg-[#AFFF00]/8 shadow-[0_0_6px_rgba(175,255,0,0.09)]"
          : "flex h-[58px] w-[58px] items-center justify-center rounded-full border border-[#AFFF00]/68 bg-[#AFFF00]/5 shadow-[0_0_4px_rgba(175,255,0,0.06)]"
      }
    >
      <svg className="h-9 w-9 text-[#AFFF00] sm:h-8 sm:w-8" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="8.5" y="9.5" width="23" height="22" rx="4" stroke="currentColor" strokeWidth="2" />
        <path d="M8.5 16.5h23M14.5 7.5v5M25.5 7.5v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <text
          x="20"
          y="26.5"
          textAnchor="middle"
          className="fill-[#AFFF00] text-[10px] font-semibold tracking-[-0.08em]"
        >
          {number}
        </text>
      </svg>
    </div>
  );
}

const reassurancePoints = [
  "Sichere Bestellung",
  "Zugangsdaten per E-Mail oder WhatsApp",
  "Schnelle Aktivierung nach Zahlungseingang",
  "Hilfe bei der Einrichtung",
  "Deutschsprachiger Support",
  "Geld-zurück-Garantie während der gesamten Laufzeit",
] as const;

const packageCtaBaseClass =
  `pricing-cta ${ctaSolidGreenClass} ${ctaMotionStandardClass} mx-auto mt-auto inline-flex min-h-9 w-full max-w-[270px] items-center justify-center rounded-full bg-[#AFFF00] px-3 py-2 text-center text-[10.5px] uppercase hover:bg-[#B8FF4D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6FF00] sm:min-h-11 sm:max-w-none sm:px-4 sm:text-[11px]`;

const packageCtaFeaturedClass =
  `pricing-cta ${ctaSolidGreenClass} ${ctaMotionFeaturedClass} mx-auto mt-auto inline-flex min-h-9 w-full max-w-[270px] items-center justify-center rounded-full bg-[#AFFF00] px-3 py-2 text-center text-[10.5px] uppercase hover:bg-[#B8FF4D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6FF00] sm:min-h-11 sm:max-w-none sm:px-4 sm:text-[11px]`;

const trialCtaClass =
  `pricing-cta ${ctaSolidGreenClass} ${ctaMotionFeaturedClass} inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#A6FF00] px-5 py-2.5 text-[11px] uppercase hover:bg-[#B8FF4D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6FF00] sm:w-auto sm:px-6 sm:text-[12px]`;

export default function IptvPricing() {
  const sectionRef = useRef<HTMLElement>(null);
  const [deviceCount, setDeviceCount] = useState<DeviceCount>(DEFAULT_DEVICE_COUNT);
  const packages = useMemo(() => getPackagesForDevices(deviceCount), [deviceCount]);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");

    if (hash !== PACKAGE_SELECTION_ID && hash !== "preise") {
      return;
    }

    const alignToPackages = () => {
      scrollToPackages();
    };

    requestAnimationFrame(alignToPackages);
    const timer = window.setTimeout(alignToPackages, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;

        if (entry?.isIntersecting) {
          trackEvent(
            ANALYTICS_EVENTS.viewItemList,
            {
              item_list_name: "iptv_packages",
              page_path: "/",
            },
            { onceKey: "view_item_list_pricing" },
          );
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="preise"
      aria-labelledby="iptv-pricing-heading"
      className="relative isolate overflow-hidden bg-[#000000] px-5 pb-12 pt-4 sm:px-8 sm:pb-14 sm:pt-5 lg:px-0 lg:pb-16 lg:pt-6"
    >
      <div className="mx-auto max-w-[1360px] lg:px-12">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="mb-3 inline-flex rounded-full border border-[#A6FF00]/25 bg-[#111111]/55 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#A6FF00] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:mb-4 sm:text-[11px]">
            IPTV KAUFEN PAKETE
          </p>
          <h2
            id="iptv-pricing-heading"
            className="text-balance text-[2.05rem] font-black leading-[1.02] tracking-[-0.06em] text-[#F5F5F5] [text-shadow:0_2px_14px_rgba(0,0,0,0.42)] sm:text-[2.65rem] lg:text-[3rem]"
          >
            Wählen Sie Ihr{" "}
            <span className="bg-gradient-to-r from-[#F5F5F5] via-[#A6FF00] to-[#F5F5F5] bg-clip-text text-transparent [text-shadow:none]">
              IPTV Paket
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-[720px] text-[14px] leading-6 text-[#E6E6E6]/88 sm:text-[15px] sm:leading-7">
            Flexible IPTV Pakete für jeden Bedarf – sofort aktiv und stabil. Wählen Sie zwischen 1 und 4
            Geräten.
          </p>
        </div>

        <div className="mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-full border border-[#A6FF00]/20 bg-[#0A0F0A]/82 px-3 py-1.5 text-center text-[11px] font-medium leading-5 text-[#F5F5F5]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] sm:mt-7 sm:px-3.5 sm:text-[12px]">
          <span>Schnelle Aktivierung · Persönlicher Support · Sicher bestellen</span>
        </div>

        <div
          id="pakete-start"
          className="package-scroll-anchor scroll-mt-[90px] max-md:scroll-mt-[72px]"
          aria-hidden="true"
        />

        <div className="mx-auto mt-8 max-w-[1240px] overflow-hidden rounded-[22px] border border-[#A6FF00]/22 bg-[radial-gradient(circle_at_18%_0%,rgba(166,255,0,0.07),transparent_42%),linear-gradient(160deg,rgba(10,15,10,0.98)_0%,rgba(5,8,5,1)_100%)] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.28)] sm:mt-10 sm:p-5 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A6FF00] sm:text-[11px]">
              24-STUNDEN-TEST
            </p>
            <p className="mt-2 text-[16px] font-bold text-[#F5F5F5] sm:text-[17px]">Noch unsicher?</p>
            <p className="mt-1.5 text-[14px] leading-6 text-[#E6E6E6]/88 sm:text-[15px]">
              {TRIAL_SUPPORTING_TEXT}
            </p>
            <p className="mt-2 max-w-[640px] text-[12px] leading-5 text-[#F5F5F5]/62 sm:text-[13px] sm:leading-6">
              {TRIAL_REASSURANCE_TEXT}
            </p>
          </div>
          <PurchaseIntentButton
            intent={{ kind: "TRIAL" }}
            analyticsEvent={ANALYTICS_EVENTS.trial3EuroClick}
            analyticsParams={{
              price: TRIAL_PRICE_NUMERIC,
              currency: "EUR",
              page_path: "/",
              button_location: "pricing_trial_banner",
            }}
            alsoTrackTrial
            data-analytics="trial_3_euro_click"
            className={`${trialCtaClass} mt-4 shrink-0 lg:mt-0`}
            style={{ "--cta-motion-delay": CTA_MOTION_DELAYS.trialBanner } as CSSProperties}
          >
            24H-TEST FÜR 3€ STARTEN
          </PurchaseIntentButton>
        </div>

        <AggregateRatingLine />

        <div className="mx-auto mt-6 max-w-[720px] sm:mt-8">
          <p className="mb-3 text-center text-[12px] font-medium text-[#F5F5F5]/75 sm:text-[13px]">
            {DEVICE_SELECTOR_HEADING}
          </p>
          <div
            role="group"
            aria-label="Geräteanzahl auswählen"
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
          >
            {DEVICE_COUNTS.map((count) => {
              const selected = deviceCount === count;
              const savingsPercent = getMultiDeviceSavingsPercent(count);

              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDeviceCount(count)}
                  className={
                    selected
                      ? "flex min-h-[64px] flex-col items-center justify-center rounded-[14px] border border-[#A6FF00] bg-[#A6FF00] px-2 py-2.5 text-center shadow-[0_0_12px_rgba(166,255,0,0.18)] transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6FF00] sm:min-h-[72px]"
                      : "flex min-h-[64px] flex-col items-center justify-center rounded-[14px] border border-[#A6FF00]/28 bg-[#0A0F0A]/90 px-2 py-2.5 text-center transition duration-300 hover:border-[#A6FF00]/55 hover:bg-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6FF00] sm:min-h-[72px]"
                  }
                >
                  <span
                    className={
                      selected
                        ? "text-[13px] font-bold leading-tight text-[#050505] sm:text-[14px]"
                        : "text-[13px] font-bold leading-tight text-[#F5F5F5] sm:text-[14px]"
                    }
                  >
                    {getDeviceCountLabel(count)}
                  </span>
                  {savingsPercent !== null ? (
                    <span
                      className={
                        selected
                          ? "mt-1 text-[10px] font-semibold tracking-[0.04em] text-[#050505]/80 sm:text-[11px]"
                          : "mt-1 text-[10px] font-semibold tracking-[0.04em] text-[#A6FF00] sm:text-[11px]"
                      }
                    >
                      -{savingsPercent} %
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="mx-auto mt-3 max-w-[640px] text-center text-[12px] leading-5 text-[#F5F5F5]/72 sm:text-[13px] sm:leading-6">
            {DEVICE_USAGE_NOTE}
          </p>
        </div>

        <div className="mx-auto mt-6 grid max-w-[1240px] gap-7 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:items-stretch lg:gap-5">
          {packages.map((item) => (
            <article
              key={`${item.id}-${item.deviceCount}`}
              data-package={item.id}
              data-devices={item.deviceCount}
              className={
                item.highlighted
                  ? "group relative mx-auto h-full w-[calc(100vw-48px)] max-w-[340px] rounded-[22px] bg-[linear-gradient(135deg,#AFFF00_0%,#7DFF00_100%)] p-[0.75px] shadow-[0_0_3px_rgba(175,255,0,0.05),0_14px_32px_rgba(0,0,0,0.36)] transition duration-500 ease-out hover:shadow-[0_0_5px_rgba(175,255,0,0.08),0_18px_38px_rgba(0,0,0,0.4)] sm:w-full sm:max-w-none sm:p-px sm:shadow-[0_0_5px_rgba(175,255,0,0.08),0_18px_42px_rgba(0,0,0,0.4)] sm:hover:shadow-[0_0_8px_rgba(175,255,0,0.11),0_22px_52px_rgba(0,0,0,0.44)]"
                  : "group relative mx-auto h-full w-[calc(100vw-48px)] max-w-[340px] rounded-[22px] bg-[linear-gradient(135deg,#AFFF00_0%,#7DFF00_100%)] p-[0.75px] shadow-[0_0_2px_rgba(175,255,0,0.025),0_12px_30px_rgba(0,0,0,0.3)] transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_3px_rgba(175,255,0,0.04),0_16px_36px_rgba(0,0,0,0.34)] sm:w-full sm:max-w-none sm:p-px sm:shadow-[0_0_3px_rgba(175,255,0,0.04),0_16px_38px_rgba(0,0,0,0.34)] sm:hover:-translate-y-1 sm:hover:shadow-[0_0_5px_rgba(175,255,0,0.07),0_20px_48px_rgba(0,0,0,0.38)]"
              }
            >
              <div
                className={
                  item.highlighted
                    ? "relative flex h-full min-h-[580px] flex-col overflow-hidden rounded-[21px] bg-[radial-gradient(circle_at_50%_0%,rgba(175,255,0,0.11),transparent_40%),linear-gradient(160deg,rgba(15,26,11,0.98)_0%,rgba(8,13,8,1)_54%,rgba(3,7,5,1)_100%)] px-4 py-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:min-h-[600px] sm:px-5 sm:py-6 lg:px-6"
                    : "relative flex h-full min-h-[580px] flex-col overflow-hidden rounded-[21px] bg-[radial-gradient(circle_at_50%_0%,rgba(175,255,0,0.045),transparent_40%),linear-gradient(160deg,rgba(13,19,10,0.98)_0%,rgba(7,11,8,1)_56%,rgba(3,6,5,1)_100%)] px-4 py-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.065)] sm:min-h-[600px] sm:px-5 sm:py-6 lg:px-6"
                }
              >
                <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#AFFF00]/45 to-transparent" />

                {item.badge ? (
                  <div className="mb-3 flex h-[24px] items-center justify-center sm:mb-2.5">
                    <span className="inline-flex whitespace-nowrap rounded-full bg-[#AFFF00] px-3.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#050505] shadow-[0_0_6px_rgba(175,255,0,0.12)]">
                      {item.badge}
                    </span>
                  </div>
                ) : null}

                <div className="flex justify-center">
                  <CalendarIcon number={item.iconNumber} highlighted={item.highlighted} />
                </div>

                <h3 className="mt-2.5 text-center text-[1.18rem] font-semibold leading-tight tracking-[-0.025em] text-[#F5F5F5] sm:mt-3 sm:text-[1.3rem]">
                  {item.duration}
                </h3>

                <div className="mx-auto mt-2.5 h-px w-16 rounded-full bg-[#AFFF00]/90 shadow-[0_0_4px_rgba(175,255,0,0.1)] sm:mt-3" />

                <div className="mt-3 flex min-h-[7.5rem] flex-col items-center justify-end sm:mt-4 sm:min-h-[8rem]">
                  {item.comparisonPrice ? (
                    <>
                      <p className="text-[10px] font-medium leading-tight text-[#F5F5F5]/55 sm:text-[11px]">
                        {COMPARISON_PRICE_LABEL}
                      </p>
                      <p className="mt-1 text-[1.15rem] font-medium leading-none tracking-[-0.02em] text-[#888888] line-through decoration-[#888888]/80 sm:text-[1.25rem]">
                        {item.comparisonPrice}
                      </p>
                    </>
                  ) : (
                    <span className="block h-[2.35rem]" aria-hidden="true" />
                  )}

                  <p className="mt-2 flex items-end justify-center">
                    <span
                      className={
                        item.highlighted
                          ? "text-[2.65rem] font-semibold leading-none tracking-[-0.055em] text-[#AFFF00] [text-shadow:0_0_4px_rgba(175,255,0,0.1)] sm:text-[2.88rem]"
                          : "text-[2.35rem] font-semibold leading-none tracking-[-0.045em] text-[#F5F5F5] sm:text-[2.55rem]"
                      }
                    >
                      {item.priceLabel}
                    </span>
                  </p>

                  <p className="mt-1.5 text-[13px] font-medium leading-snug text-[#F5F5F5]/82 sm:text-[14px]">
                    {item.monthlyEquivalent}
                  </p>

                  {item.savingsAmount ? (
                    <div className="mt-2.5 flex flex-col items-center gap-1.5">
                      <p className="text-[12px] font-medium text-[#F5F5F5]/75 sm:text-[13px]">{item.savingsAmount}</p>
                      {item.savingsBadge ? (
                        <span className="inline-flex rounded-full border border-[#A6FF00]/35 bg-[#A6FF00]/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A6FF00] sm:text-[9.5px]">
                          {item.savingsBadge}
                        </span>
                      ) : null}
                      {item.savingsPercentage ? (
                        <p className="text-[11px] font-semibold text-[#A6FF00]/90 sm:text-[12px]">
                          {item.savingsPercentage}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="mx-auto mt-3 w-full max-w-[250px] sm:mt-4 sm:max-w-[215px] lg:-mx-4 lg:w-auto lg:max-w-none">
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#AFFF00] px-2.5 py-1.5 text-[10px] font-extrabold uppercase leading-tight tracking-[0.04em] text-[#050505] sm:px-3 sm:text-[10.5px] lg:gap-1 lg:px-2 lg:text-[9px] lg:tracking-[0.01em] min-[1100px]:text-[10px] min-[1100px]:tracking-[0.04em]">
                    <MultiDeviceIcon className="h-3.5 w-3.5 shrink-0 text-[#050505]" />
                    <span>{item.deviceBadgeText}</span>
                  </div>
                  <p className="mt-1.5 text-center text-[11px] font-medium leading-snug text-[#E6E6E6]/82 sm:text-[11.5px]">
                    {item.deviceSupportText}
                  </p>
                </div>

                <ul className="mx-auto mb-5 mt-3 w-full max-w-[250px] space-y-1.5 text-left text-[13px] font-normal leading-snug text-[#F5F5F5]/88 sm:mb-6 sm:mt-3.5 sm:max-w-[215px] sm:space-y-2.5">
                  {IPTV_PACKAGE_FEATURES.map((feature) => (
                    <li key={feature} className="grid grid-cols-[15px_1fr] items-center gap-2.5 sm:gap-3">
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <PurchaseIntentButton
                  intent={{
                    kind: "PACKAGE",
                    durationMonths: item.durationMonths,
                    devices: item.deviceCount,
                  }}
                  analyticsEvent={item.analyticsEvent}
                  analyticsParams={{
                    item_name: item.duration,
                    package_duration: item.duration,
                    price: item.priceNumeric,
                    currency: "EUR",
                    page_path: "/",
                    button_location: "pricing_card",
                    device_count: item.deviceCount,
                  }}
                  alsoTrackSelectItem
                  data-analytics={item.analyticsEvent}
                  data-package={item.id}
                  data-devices={item.deviceCount}
                  className={item.highlighted ? packageCtaFeaturedClass : packageCtaBaseClass}
                  style={{ "--cta-motion-delay": CTA_MOTION_DELAYS[item.id] } as CSSProperties}
                >
                  {item.buttonLabel}
                </PurchaseIntentButton>
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-5 max-w-[920px] text-center text-[11px] font-medium leading-5 text-[#F5F5F5]/82 sm:mt-6 sm:text-[12px] sm:leading-6">
          {PRICING_TRUST_LINE}
        </p>

        <p className="mx-auto mt-4 max-w-[820px] text-center text-[12px] leading-5 text-[#F5F5F5]/58 sm:text-[13px] sm:leading-6">
          {PRICE_COMPARISON_NOTE}
        </p>

        <p className="mx-auto mt-4 max-w-[820px] text-center text-[12px] font-medium leading-5 text-[#F5F5F5]/72 sm:text-[13px]">
          Sichere Zahlung · Schnelle Aktivierung · Support auf Deutsch
        </p>

        <div className="mx-auto mt-6 max-w-[920px] rounded-[20px] border border-[#A6FF00]/18 bg-[#0A0F0A]/78 p-4 text-center sm:mt-8 sm:p-5">
          <h3 className="text-[14px] font-bold uppercase tracking-[0.14em] text-[#A6FF00] sm:text-[15px]">
            {PAYMENT_METHODS_HEADING}
          </h3>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {["PayPal", "Visa", "Mastercard"].map((method) => (
              <span
                key={method}
                aria-label={method}
                className="inline-flex items-center justify-center rounded-full border border-[#A6FF00]/28 bg-[#050806] px-3.5 py-1.5 text-[12px] font-semibold tracking-[0.04em] text-[#F5F5F5] sm:text-[13px]"
              >
                {method}
              </span>
            ))}
            <span className="inline-flex items-center justify-center rounded-full border border-[#A6FF00]/18 bg-[#050806]/80 px-3.5 py-1.5 text-[12px] font-medium text-[#F5F5F5]/82 sm:text-[13px]">
              Weitere gängige Zahlungsarten
            </span>
          </div>
          <p className="mt-3 text-[13px] font-medium leading-6 text-[#F5F5F5]/88 sm:text-[14px]">
            {PAYMENT_METHODS_PRIMARY}
          </p>
          <p className="mt-2 text-[12px] leading-5 text-[#E6E6E6]/78 sm:text-[13px] sm:leading-6">
            {PAYMENT_METHODS_SUPPORTING}
          </p>
          <p className="mt-2 text-[12px] leading-5 text-[#F5F5F5]/62 sm:text-[13px]">
            {PAYMENT_METHODS_NO_DATA_ON_SITE}
          </p>
          <div className="mx-auto mt-3 max-w-[640px] border-t border-[#A6FF00]/15 pt-3">
            <p className="text-[13px] font-semibold leading-5 text-[#F5F5F5]/92 sm:text-[14px]">
              {PAYMENT_PRIVACY_HEADING}
            </p>
            <p className="mt-1 text-[12px] leading-5 text-[#F5F5F5]/78 sm:text-[13px] sm:leading-6">
              {PAYMENT_PRIVACY_TEXT}
            </p>
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-[920px] rounded-[20px] border border-[#1F1F1F]/90 bg-[#090909]/55 p-4 sm:mt-8 sm:p-5">
          <h3 className="text-center text-[14px] font-bold uppercase tracking-[0.14em] text-[#A6FF00] sm:text-[15px]">
            {ORDER_PROCESS_HEADING}
          </h3>
          <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {ORDER_PROCESS_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-[14px] border border-[#1F1F1F]/80 bg-[#080808]/70 px-3 py-2.5 text-left sm:px-3.5 sm:py-3"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A6FF00]/90">
                  Schritt {index + 1}
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[#F5F5F5] sm:text-[14px]">{step.title}</p>
                <p className="mt-1 text-[12px] leading-5 text-[#E6E6E6]/82 sm:text-[13px]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mx-auto mt-6 max-w-[920px] rounded-[20px] border border-[#1F1F1F]/90 bg-[#090909]/55 p-4 sm:mt-8 sm:p-5">
          <h3 className="text-center text-[14px] font-bold uppercase tracking-[0.14em] text-[#A6FF00] sm:text-[15px]">
            So geht es nach der Bestellung weiter
          </h3>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {reassurancePoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 rounded-[14px] border border-[#1F1F1F]/80 bg-[#080808]/70 px-3 py-2.5 text-left text-[13px] leading-5 text-[#F5F5F5]/88 sm:text-[14px]"
              >
                <CheckIcon />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-6 max-w-[820px] rounded-[20px] border border-[#A6FF00]/16 bg-[#0A0F0A]/78 p-4 text-center sm:mt-8 sm:p-5">
          <h3 className="text-[15px] font-bold text-[#F5F5F5] sm:text-[16px]">
            Digitale Lieferung per E-Mail
          </h3>
          <p className="mt-2 text-[14px] leading-6 text-[#E6E6E6]/86 sm:text-[15px]">
            Die Zugangsdaten und Aktivierungsinformationen werden nach erfolgreicher Bestellung per E-Mail
            bereitgestellt. Es erfolgt kein physischer Versand.
          </p>
        </div>

        <div className="mx-auto mt-6 max-w-[820px] rounded-[20px] border border-[#A6FF00]/16 bg-[#0A0F0A]/78 p-4 text-center sm:mt-8 sm:p-5">
          <h3 className="text-[15px] font-bold text-[#F5F5F5] sm:text-[16px]">Geld-zurück-Garantie während der gesamten Abonnementlaufzeit</h3>
          <p className="mt-2 text-[14px] leading-6 text-[#E6E6E6]/86 sm:text-[15px]">
            Nicht zufrieden oder ein Problem mit Ihrem Kauf? Sie können während der gesamten Laufzeit Ihres Abonnements
            jederzeit eine vollständige Rückerstattung beantragen.
          </p>
          <TrackedLink
            href="/rueckerstattung"
            analyticsEvent={ANALYTICS_EVENTS.refundPolicyClick}
            analyticsParams={{ source: "pricing_section", page_path: "/" }}
            data-analytics="refund_policy_click"
            className="mt-3 inline-flex text-[13px] font-semibold text-[#A6FF00] underline decoration-[#A6FF00]/35 underline-offset-4 transition duration-300 hover:text-[#B8FF4D] sm:text-[14px]"
          >
            Details zur Rückerstattungsrichtlinie
          </TrackedLink>
        </div>

        <div className="mx-auto mt-6 max-w-[820px] rounded-[20px] border border-[#1F1F1F]/90 bg-[#090909]/55 p-4 text-center sm:mt-8 sm:p-5">
          <p className="text-[14px] font-semibold text-[#F5F5F5] sm:text-[15px]">Fragen vor dem Kauf?</p>
          <p className="mt-1 text-[12px] text-[#F5F5F5]/62 sm:text-[13px]">
            <a href={PHONE_TEL_HREF} className="transition duration-300 hover:text-[#A6FF00]">
              {WHATSAPP_PHONE_DISPLAY}
            </a>{" "}
            · {WHATSAPP_SUPPORT_LABEL}
          </p>
          <TrackedAnchor
            href={buildWhatsAppUrl(WHATSAPP_MESSAGES.packageHelp)}
            target="_blank"
            rel="noopener noreferrer"
            analyticsEvent={ANALYTICS_EVENTS.whatsappClick}
            analyticsParams={{ source: "pricing_support_cta", page_path: "/" }}
            data-analytics="whatsapp_click"
            data-analytics-source="pricing_support_cta"
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#0A0F0A] px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#F5F5F5] transition duration-300 hover:border-[#25D366] hover:text-[#25D366] sm:text-[13px]"
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            AUF WHATSAPP SCHREIBEN
          </TrackedAnchor>
        </div>
      </div>
    </section>
  );
}
