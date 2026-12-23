"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/language-context";
import { SCRIPT_OPTIONS } from "@/lib/quote-form/constants";
import { OptionCard } from "@/components/quote-form/option-card";
import { FileUploadField } from "@/components/quote-form/file-upload";
import { QUOTE_FIELD_CLASS, RevealOnEnter, GroupLabel, StepHeading, type QuoteStepProps } from "./shared";

export type ScriptStepProps = QuoteStepProps & {
  scriptFiles: File[];
  onScriptFiles: (files: File[]) => void;
  /** Bytes used by the reference uploads (shared budget). */
  otherBytes: number;
  /** The client's plan includes scriptwriting (Brand, Enterprise), so no price is shown. */
  scriptIncluded?: boolean;
};

export function ScriptStep({
  data,
  update,
  scriptFiles,
  onScriptFiles,
  otherBytes,
  scriptIncluded = false,
}: ScriptStepProps) {
  const { t } = useLanguage();
  const s = t.quoteForm.script;
  const showDetails = data.script !== "";
  const weWrite = data.script === "none";

  return (
    <div>
      <StepHeading title={s.title} />

      <div role="radiogroup" aria-label={s.title} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SCRIPT_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.key}
            icon={opt.icon}
            label={s.options[opt.key].label}
            hint={s.options[opt.key].hint}
            selected={data.script === opt.key}
            onSelect={() => update("script", opt.key)}
          />
        ))}
      </div>

      {showDetails ? (
        <RevealOnEnter>
          {weWrite ? (
            <p className="mt-5 rounded-xl border border-[#ff8a1f]/30 bg-[#ff7a1a]/[0.07] px-4 py-3 text-sm leading-relaxed text-foreground/85">
              {scriptIncluded ? s.priceIncluded : s.price}
            </p>
          ) : null}
          <div className="grid grid-cols-1 gap-8 pt-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="quote-script-text" className="mb-2.5 font-semibold">
                {weWrite ? s.ideaLabel : s.textLabel}
              </Label>
              <Textarea
                id="quote-script-text"
                value={data.scriptText}
                onChange={(e) => update("scriptText", e.target.value)}
                placeholder={weWrite ? s.ideaPh : s.textPh}
                className={cn("min-h-[140px]", QUOTE_FIELD_CLASS)}
                maxLength={5000}
              />
            </div>
            <div>
              <GroupLabel>{weWrite ? s.ideaUploadLabel : s.uploadLabel}</GroupLabel>
              <FileUploadField
                id="quote-script-upload"
                files={scriptFiles}
                onChange={onScriptFiles}
                otherBytes={otherBytes}
                link={data.scriptLinks}
                onLink={(link) => update("scriptLinks", link)}
              />
            </div>
          </div>
          <p className="mt-4 text-[13px] text-muted-foreground">{s.needOne}</p>
        </RevealOnEnter>
      ) : null}
    </div>
  );
}
