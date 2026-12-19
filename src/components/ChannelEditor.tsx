"use client";

import { formatMoney } from "@/lib/format";
import { parseNumberInput } from "@/lib/format";
import type { Channel } from "@/lib/types";

function NumberField({
  id,
  label,
  value,
  step = "any",
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  step?: string;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : ""}
        onChange={(event) => {
          const next = parseNumberInput(event.target.value);
          if (next !== null) {
            onChange(next);
          }
        }}
      />
    </label>
  );
}

export function ChannelEditor({
  channel,
  errors,
  onChange,
  onRemove,
}: {
  channel: Channel;
  errors: string[];
  onChange: (patch: Partial<Channel>) => void;
  onRemove: () => void;
}) {
  const sliderMax = Math.max(channel.maxSpend, channel.spend, 1);

  return (
    <article
      className={`panel channel-sheet p-4${channel.enabled ? "" : " is-off"}`}
      aria-labelledby={`${channel.id}-title`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`${channel.id}-title`} className="text-lg">
            {channel.name || "Untitled channel"}
          </h3>
          <p className="text-sm text-muted">
            {channel.costModel.toUpperCase()} · spend {formatMoney(channel.spend)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="choice">
            <input
              type="checkbox"
              checked={channel.enabled}
              onChange={(event) => onChange({ enabled: event.target.checked })}
            />
            Enabled
          </label>
          <label className="choice">
            <input
              type="checkbox"
              checked={channel.locked}
              onChange={(event) => onChange({ locked: event.target.checked })}
            />
            Lock spend
          </label>
          <button type="button" className="btn btn-ghost" onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="field" htmlFor={`${channel.id}-name`}>
          <span>Name</span>
          <input
            id={`${channel.id}-name`}
            value={channel.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        </label>
        <label className="field" htmlFor={`${channel.id}-model`}>
          <span>Cost model</span>
          <select
            id={`${channel.id}-model`}
            value={channel.costModel}
            onChange={(event) =>
              onChange({
                costModel: event.target.value === "cpm" ? "cpm" : "cpc",
              })
            }
          >
            <option value="cpc">CPC</option>
            <option value="cpm">CPM</option>
          </select>
        </label>
        {channel.costModel === "cpm" ? (
          <>
            <NumberField
              id={`${channel.id}-cpm`}
              label="CPM ($)"
              value={channel.cpm}
              min={0}
              onChange={(cpm) => onChange({ cpm })}
            />
            <NumberField
              id={`${channel.id}-ctr`}
              label="CTR (0-1)"
              value={channel.ctr}
              min={0}
              max={1}
              step="0.001"
              onChange={(ctr) => onChange({ ctr })}
            />
          </>
        ) : (
          <NumberField
            id={`${channel.id}-cpc`}
            label="CPC ($)"
            value={channel.cpc}
            min={0}
            onChange={(cpc) => onChange({ cpc })}
          />
        )}
        <NumberField
          id={`${channel.id}-cvr`}
          label="Conversion rate (0-1)"
          value={channel.conversionRate}
          min={0}
          max={1}
          step="0.001"
          onChange={(conversionRate) => onChange({ conversionRate })}
        />
        <NumberField
          id={`${channel.id}-value`}
          label="Value / conversion ($)"
          value={channel.valuePerConversion}
          min={0}
          onChange={(valuePerConversion) => onChange({ valuePerConversion })}
        />
        <NumberField
          id={`${channel.id}-k`}
          label="Saturation k ($)"
          value={channel.saturationScale}
          min={0}
          onChange={(saturationScale) => onChange({ saturationScale })}
        />
        <NumberField
          id={`${channel.id}-min`}
          label="Min spend ($)"
          value={channel.minSpend}
          min={0}
          onChange={(minSpend) => onChange({ minSpend })}
        />
        <NumberField
          id={`${channel.id}-max`}
          label="Max spend ($)"
          value={channel.maxSpend}
          min={0}
          onChange={(maxSpend) => onChange({ maxSpend })}
        />
      </div>

      <div className="mt-4 grid gap-2">
        <label className="field" htmlFor={`${channel.id}-spend`}>
          <span>Spend {formatMoney(channel.spend)}</span>
          <input
            id={`${channel.id}-spend`}
            type="range"
            min={0}
            max={sliderMax}
            step={10}
            disabled={!channel.enabled || channel.locked}
            value={Math.min(channel.spend, sliderMax)}
            onChange={(event) => onChange({ spend: Number(event.target.value) })}
          />
        </label>
        <NumberField
          id={`${channel.id}-spend-num`}
          label="Spend amount ($)"
          value={channel.spend}
          min={0}
          onChange={(spend) => onChange({ spend })}
        />
      </div>

      {errors.length ? (
        <ul className="mt-3 list-disc pl-5 text-sm text-danger">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
