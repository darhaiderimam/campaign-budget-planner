import type { Channel, Plan } from "@/lib/types";
import { createId } from "@/lib/ids";

export interface ChannelPreset {
  key: string;
  name: string;
  blurb: string;
  channel: Omit<Channel, "id" | "name" | "enabled" | "locked" | "spend">;
}

export const PRESET_DISCLAIMER =
  "Example values, replace with your own data. These are not industry benchmarks.";

export const CHANNEL_PRESETS: ChannelPreset[] = [
  {
    key: "google-search",
    name: "Google Search Ads",
    blurb: "CPC example for high-intent search traffic.",
    channel: {
      costModel: "cpc",
      cpm: 18,
      cpc: 2.4,
      ctr: 0.045,
      conversionRate: 0.08,
      valuePerConversion: 85,
      saturationScale: 4500,
      minSpend: 200,
      maxSpend: 12000,
    },
  },
  {
    key: "meta-ads",
    name: "Meta Ads",
    blurb: "CPM example for paid social prospecting.",
    channel: {
      costModel: "cpm",
      cpm: 11,
      cpc: 1.2,
      ctr: 0.012,
      conversionRate: 0.035,
      valuePerConversion: 70,
      saturationScale: 6000,
      minSpend: 150,
      maxSpend: 10000,
    },
  },
  {
    key: "tiktok-ads",
    name: "TikTok Ads",
    blurb: "CPM example for short-form video reach.",
    channel: {
      costModel: "cpm",
      cpm: 8,
      cpc: 0.9,
      ctr: 0.009,
      conversionRate: 0.025,
      valuePerConversion: 55,
      saturationScale: 5000,
      minSpend: 150,
      maxSpend: 8000,
    },
  },
  {
    key: "email",
    name: "Email",
    blurb: "CPC-style example for owned-list sends.",
    channel: {
      costModel: "cpc",
      cpm: 4,
      cpc: 0.18,
      ctr: 0.08,
      conversionRate: 0.06,
      valuePerConversion: 48,
      saturationScale: 1800,
      minSpend: 50,
      maxSpend: 2500,
    },
  },
  {
    key: "influencer",
    name: "Influencer",
    blurb: "CPM example for creator partnerships.",
    channel: {
      costModel: "cpm",
      cpm: 22,
      cpc: 2.8,
      ctr: 0.018,
      conversionRate: 0.03,
      valuePerConversion: 90,
      saturationScale: 3500,
      minSpend: 500,
      maxSpend: 9000,
    },
  },
  {
    key: "seo-content",
    name: "SEO/Content",
    blurb: "CPC-style example for content production cost.",
    channel: {
      costModel: "cpc",
      cpm: 6,
      cpc: 0.55,
      ctr: 0.03,
      conversionRate: 0.04,
      valuePerConversion: 75,
      saturationScale: 7000,
      minSpend: 300,
      maxSpend: 8000,
    },
  },
];

export function channelFromPreset(
  preset: ChannelPreset,
  spend = 0,
  id = createId("ch"),
): Channel {
  return {
    id,
    name: preset.name,
    enabled: true,
    locked: false,
    spend,
    ...preset.channel,
  };
}

export function defaultPlan(): Plan {
  const search = CHANNEL_PRESETS[0]!;
  const meta = CHANNEL_PRESETS[1]!;
  return {
    version: 1,
    name: "Untitled plan",
    budget: 10000,
    objective: "profit",
    scenario: "expected",
    channels: [
      channelFromPreset(search, 5500, "ch_search"),
      channelFromPreset(meta, 4500, "ch_meta"),
    ],
  };
}
