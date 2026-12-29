import React, { useEffect, useRef } from 'react';
import { AD_CONFIG, isAdSlotActive, type AdSlotId } from '../lib/adConfig.ts';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slotId: AdSlotId;
  className?: string;
}

/**
 * Modular Google AdSense placeholder container.
 * - While `AD_CONFIG.enabled` is false or IDs are empty, this component renders nothing
 *   so there are zero fake ads, zero unapproved scripts, and zero awkward empty gaps.
 * - Once approved, enable `AD_CONFIG.enabled`, enter your `clientId` and slot IDs in
 *   `src/lib/adConfig.ts`, and include your official AdSense script tag in `index.html`.
 */
export function AdSlot({ slotId, className = '' }: AdSlotProps) {
  const slot = AD_CONFIG.slots[slotId];
  const active = isAdSlotActive(slotId);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!active || pushedRef.current) return;
    if (typeof window === 'undefined') return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script not loaded or blocked by visitor browser
    }
  }, [active]);

  if (!slot) return null;

  const visClass =
    slot.visibility === 'desktop'
      ? 'hidden lg:block'
      : slot.visibility === 'mobile'
        ? 'block lg:hidden'
        : 'block';

  if (!active) {
    if (!AD_CONFIG.reserveEmptySpaceWhenDisabled) return null;
    return (
      <div
        data-ad-slot={slot.id}
        aria-hidden="true"
        className={`${visClass} rounded-xl border border-dashed border-[var(--ws-border-subtle)] bg-[var(--ws-surface)]/40 text-center text-[11px] ws-muted py-4 px-3 ${className}`}
      >
        Reserved ad placement: {slot.id}
      </div>
    );
  }

  return (
    <aside
      data-ad-slot={slot.id}
      aria-label="Advertisement"
      className={`${visClass} overflow-hidden rounded-xl ${className}`}
    >
      <div className="text-[10px] uppercase tracking-wider ws-muted text-center mb-1">
        Advertisement
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={AD_CONFIG.clientId}
        data-ad-slot={slot.slotId}
        data-ad-format={slot.format}
        data-full-width-responsive={slot.responsive ? 'true' : 'false'}
      />
    </aside>
  );
}
