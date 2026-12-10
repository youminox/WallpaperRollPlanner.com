"use client";

import { useEffect, useState } from "react";
import { buildAmazonUrl, detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

export default function AmazonButton({
  queryUS,
  queryES,
  asinUS,
  asinES,
  label = "Check Current Price on Amazon",
}: {
  queryUS: string;
  queryES: string;
  asinUS?: string;
  asinES?: string;
  label?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl({ queryUS, queryES, asinUS, asinES }, region);

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-[#c55d2d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a84b20] transition-colors"
    >
      <span>{label}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}
