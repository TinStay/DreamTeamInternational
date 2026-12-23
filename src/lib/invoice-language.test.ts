import { describe, expect, it } from "vitest";
import { toBulgarianLine, toBulgarianMemo } from "@/lib/invoice-language";
import { invoiceSettingsFor } from "@/lib/invoice-profiles";

describe("one language per invoice", () => {
  it("writes the site's invoice lines in Bulgarian", () => {
    expect(toBulgarianLine("Keplerbay - Personal (40 seconds) of AI video")).toBe("Keplerbay - Personal (40 секунди AI видео)");
    expect(toBulgarianLine("Keplerbay - Personal (40 seconds of AI video)")).toBe("Keplerbay - Personal (40 секунди AI видео)");
    expect(toBulgarianMemo("Your plan starts as soon as this invoice is paid. It then renews every year by invoice at this price until you cancel, which you can do at any time from your account.")).toContain("подновява всяка година");
    expect(toBulgarianLine("Keplerbay - Local, monthly plan - first month (90 seconds of AI video)")).toBe("Keplerbay - Local, месечен план - първи месец (90 секунди AI видео)");
    expect(toBulgarianLine("Keplerbay - Brand, annual plan - first year (180 seconds of AI video)")).toBe("Keplerbay - Brand, годишен план - първа година (180 секунди AI видео)");
    expect(toBulgarianLine('Keplerbay - Extra revision - "Spring campaign"')).toBe("Keplerbay - Допълнителна редакция - „Spring campaign“");
    expect(toBulgarianLine("Keplerbay - Earlier deadline")).toBe("Keplerbay - По-ранен срок");
    expect(toBulgarianLine("1 × Keplerbay - Local (at €890.00 / month)")).toBe("1 × Keplerbay - Local (по €890.00 на месец)");
    expect(toBulgarianLine("Keplerbay - Local, monthly plan - first month (90 seconds of AI video) - 20% first order discount (list price €890.00)")).toBe("Keplerbay - Local, месечен план - първи месец (90 секунди AI видео) - отстъпка 20% за първа поръчка (цена без отстъпка €890.00)");
    expect(toBulgarianLine("Custom brand film, 90 seconds")).toBe("Custom brand film, 90 seconds");
  });

  it("writes the notes in Bulgarian", () => {
    expect(toBulgarianMemo("Your video time is added to your account as soon as this invoice is paid.")).toMatch(/^Видео времето/);
    expect(toBulgarianMemo("Your plan starts as soon as this invoice is paid. It then renews every month by invoice at this price until you cancel, which you can do at any time from your account.")).toContain("всеки месец");
    expect(toBulgarianMemo("Your plan starts as soon as this invoice is paid. It then renews every month by invoice at the list price of €890.00 before tax until you cancel, which you can do at any time from your account.")).toContain("пълната цена от €890.00 без ДДС");
    expect(toBulgarianMemo("Your request goes to our team as soon as this invoice is paid.")).toMatch(/^Заявката/);
    expect(toBulgarianMemo("Something else")).toBe("Something else");
  });

  it("keeps Cyrillic off the English invoices and Latin legal wording off the Bulgarian one", () => {
    for (const key of ["intl_zero", "intl_vat", "third_person"] as const) {
      for (const country of ["DE", "US"]) {
        const s = invoiceSettingsFor(key, country, null, "12-3456789");
        expect(`${s.footer} ${s.customFields.map((f) => `${f.name} ${f.value}`).join(" ")}`).not.toMatch(/[\u0400-\u04FF]/);
      }
    }
    const bg = invoiceSettingsFor("bg", "BG", null);
    expect(bg.customFields.every((f) => /[\u0400-\u04FF]/.test(f.name))).toBe(true);
  });
});
