export type AdSlotId =
  | 'AD_TOP_BANNER'
  | 'AD_CONTENT'
  | 'AD_SIDEBAR'
  | 'AD_FOOTER'
  | 'AD_MOBILE';

export interface AdSlotConfig {
  id: AdSlotId;
  label: string;
  slotId: string;
  format: 'auto' | 'horizontal' | 'rectangle' | 'vertical';
  responsive: boolean;
  /** Desktop vs mobile visibility helper so layouts stay balanced. */
  visibility: 'all' | 'desktop' | 'mobile';
}

export interface AdGlobalConfig {
  /**
   * Keep false until your site is approved by Google AdSense and you have
   * pasted your real publisher ID (`ca-pub-...`) and ad slot IDs below.
   * No external ad scripts or fake ads are loaded while this is false.
   */
  enabled: boolean;
  /**
   * Optional layout preview mode for developers verifying spacing before approval.
   * Always keep false in production so visitors never see empty boxes.
   */
  reserveEmptySpaceWhenDisabled: boolean;
  /** Google AdSense publisher ID, e.g. 'ca-pub-0000000000000000'. */
  clientId: string;
  slots: Record<AdSlotId, AdSlotConfig>;
}

export const AD_CONFIG: AdGlobalConfig = {
  enabled: false,
  reserveEmptySpaceWhenDisabled: false,
  clientId: '',
  slots: {
    AD_TOP_BANNER: {
      id: 'AD_TOP_BANNER',
      label: 'Top banner ad unit',
      slotId: '',
      format: 'horizontal',
      responsive: true,
      visibility: 'desktop',
    },
    AD_CONTENT: {
      id: 'AD_CONTENT',
      label: 'In-content ad unit',
      slotId: '',
      format: 'auto',
      responsive: true,
      visibility: 'all',
    },
    AD_SIDEBAR: {
      id: 'AD_SIDEBAR',
      label: 'Sidebar ad unit',
      slotId: '',
      format: 'vertical',
      responsive: true,
      visibility: 'desktop',
    },
    AD_FOOTER: {
      id: 'AD_FOOTER',
      label: 'Footer ad unit',
      slotId: '',
      format: 'horizontal',
      responsive: true,
      visibility: 'all',
    },
    AD_MOBILE: {
      id: 'AD_MOBILE',
      label: 'Mobile banner ad unit',
      slotId: '',
      format: 'horizontal',
      responsive: true,
      visibility: 'mobile',
    },
  },
};

export function isAdSlotActive(slotId: AdSlotId): boolean {
  const slot = AD_CONFIG.slots[slotId];
  return Boolean(
    AD_CONFIG.enabled &&
      AD_CONFIG.clientId.trim().startsWith('ca-pub-') &&
      slot &&
      slot.slotId.trim().length > 0
  );
}
