import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { addAmountInWords, amountInBulgarian, amountInEnglish, numberInBulgarian, numberInEnglish } from "@/lib/amount-in-words";

describe("an invoice's total in words", () => {
  it("writes numbers in English", () => {
    expect(numberInEnglish(0)).toBe("zero");
    expect(numberInEnglish(13)).toBe("thirteen");
    expect(numberInEnglish(223)).toBe("two hundred twenty-three");
    expect(numberInEnglish(1068)).toBe("one thousand sixty-eight");
    expect(numberInEnglish(9900)).toBe("nine thousand nine hundred");
    expect(numberInEnglish(41880)).toBe("forty-one thousand eight hundred eighty");
  });

  it("writes numbers in Bulgarian, with the \"и\" before the last part", () => {
    expect(numberInBulgarian(5)).toBe("пет");
    expect(numberInBulgarian(54)).toBe("петдесет и четири");
    expect(numberInBulgarian(106)).toBe("сто и шест");
    expect(numberInBulgarian(120)).toBe("сто и двадесет");
    expect(numberInBulgarian(125)).toBe("сто двадесет и пет");
    expect(numberInBulgarian(389)).toBe("триста осемдесет и девет");
    expect(numberInBulgarian(430)).toBe("четиристотин и тридесет");
    expect(numberInBulgarian(1000)).toBe("хиляда");
    expect(numberInBulgarian(1068)).toBe("хиляда шестдесет и осем");
    expect(numberInBulgarian(1100)).toBe("хиляда и сто");
    expect(numberInBulgarian(2500)).toBe("две хиляди и петстотин");
    expect(numberInBulgarian(3190)).toBe("три хиляди сто и деветдесет");
    expect(numberInBulgarian(9900)).toBe("девет хиляди и деветстотин");
    expect(numberInBulgarian(21000)).toBe("двадесет и една хиляди");
    expect(numberInBulgarian(21525)).toBe("двадесет и една хиляди петстотин двадесет и пет");
    expect(numberInBulgarian(2, "n")).toBe("две");
    expect(numberInBulgarian(1, "n")).toBe("едно");
    expect(numberInBulgarian(22, "m")).toBe("двадесет и два");
  });

  it("adds the currency, and the cents as digits", () => {
    expect(amountInEnglish(22300, "usd")).toBe("Two hundred twenty-three USD");
    expect(amountInEnglish(43080, "eur")).toBe("Four hundred thirty EUR and 80 cents");
    expect(amountInBulgarian(106800, "eur")).toBe("Хиляда шестдесет и осем евро");
    expect(amountInBulgarian(59640, "eur")).toBe("Петстотин деветдесет и шест евро и 40 евроцента");
    expect(amountInBulgarian(38900, "usd")).toBe("Триста осемдесет и девет щатски долара");
    expect(amountInBulgarian(5405, "eur")).toBe("Петдесет и четири евро и 05 евроцента");
  });

  it("goes on a draft's footer once, in the invoice's own language", async () => {
    const stripeWith = (invoice: object) => {
      const update = vi.fn(async () => ({}));
      return { stripe: { invoices: { retrieve: vi.fn(async () => invoice), update } } as unknown as Stripe, update };
    };
    const draft = { id: "in_1", status: "draft", currency: "eur", total: 106800, footer: "ДТ Ей Ай ООД", metadata: {}, customer: { id: "cus_1", metadata: { invoice_profile: "bg" }, invoice_settings: {} } };
    const bg = stripeWith(draft);
    expect(await addAmountInWords(bg.stripe, "in_1")).toBe(true);
    expect(bg.update).toHaveBeenCalledWith("in_1", { footer: "ДТ Ей Ай ООД\nСловом: Хиляда шестдесет и осем евро", metadata: { amount_words: "1" } });
    const en = stripeWith({ ...draft, currency: "usd", total: 38900, footer: null, customer: { id: "cus_1", metadata: { invoice_profile: "third_person" }, invoice_settings: { footer: "DT A I Ltd." } } });
    await addAmountInWords(en.stripe, "in_1");
    expect(en.update).toHaveBeenCalledWith("in_1", { footer: "DT A I Ltd.\nAmount in words: Three hundred eighty-nine USD", metadata: { amount_words: "1" } });
    const done = stripeWith({ ...draft, metadata: { amount_words: "1" } });
    expect(await addAmountInWords(done.stripe, "in_1")).toBe(true);
    const open = stripeWith({ ...draft, status: "open" });
    expect(await addAmountInWords(open.stripe, "in_1")).toBe(false);
    expect(done.update).not.toHaveBeenCalled();
    expect(open.update).not.toHaveBeenCalled();
  });
});
