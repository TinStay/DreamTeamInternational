import type Stripe from "stripe";
import type { BankDetails } from "@/lib/invoice-profiles";
import { formatDateDisplay } from "@/lib/dates";
import { renderBrandEmail } from "@/lib/email/layout";
import { sendEmail, teamInbox, type SendResult } from "@/lib/email/send";
import { adminPath, myProjectsPath } from "@/lib/routes";
import { SITE_URL } from "@/lib/seo";

const money = (cents: number, currency: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

const whenPaid = (type: string | undefined) =>
  type === "project_request"
    ? "As soon as the payment arrives, our team starts on your request."
    : type === "subscription"
      ? "As soon as the payment arrives, your plan starts, its video time is added to your account and you can start your project."
      : "As soon as the payment arrives, we add your video time to your account and you can start your project.";

/** The email an order's invoice goes out in when it is paid by bank transfer: what to pay, where, and what happens then. */
export function invoiceEmail(invoice: Stripe.Invoice, bank: BankDetails): { subject: string; html: string; text: string } {
  const number = invoice.number ?? "";
  const total = money(invoice.total ?? 0, invoice.currency);
  const due = invoice.due_date ? formatDateDisplay(new Date(invoice.due_date * 1000).toISOString().slice(0, 10)) : null;
  return {
    subject: `Your Keplerbay invoice ${number}`.trim(),
    ...renderBrandEmail({
      preheader: `${total}, by bank transfer${due ? `, by ${due}` : ""}`,
      eyebrow: "Your invoice",
      title: "Thank you for your order",
      ...(invoice.customer_name ? { greeting: `Hi ${invoice.customer_name},` } : {}),
      paragraphs: [
        "Your invoice is attached. Please pay it by bank transfer to the account below, and write the invoice number as the payment reference so we can match it to your order.",
        whenPaid(invoice.metadata?.purchase_type),
      ],
      facts: [
        { label: "Invoice", value: number },
        { label: "Amount", value: total },
        ...(due ? [{ label: "Pay by", value: due }] : []),
        { label: "Account holder", value: "DT A I Ltd." },
        { label: "Bank", value: bank.name },
        { label: "IBAN", value: bank.iban },
        { label: "BIC / SWIFT", value: bank.bic },
        { label: "Reference", value: number },
      ],
      buttons: [],
      signoff: "The Keplerbay team",
      footnotes: ["You received this email because you placed an order on keplerbay.com. Reply to it if anything on the invoice needs changing."],
    }),
  };
}

/** Emails the invoice with its PDF. Without the PDF nothing is sent - the caller then lets Stripe send its own email. */
export async function emailInvoice(invoice: Stripe.Invoice, bank: BankDetails): Promise<SendResult> {
  if (!invoice.customer_email || !invoice.invoice_pdf || !process.env.RESEND_API_KEY) return { ok: false, reason: "not_configured" };
  try {
    const res = await fetch(invoice.invoice_pdf, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return { ok: false, reason: "failed" };
    const pdf = Buffer.from(await res.arrayBuffer());
    if (pdf.subarray(0, 4).toString() !== "%PDF") return { ok: false, reason: "failed" };
    return await sendEmail({
      to: invoice.customer_email,
      ...invoiceEmail(invoice, bank),
      attachments: [{ filename: `Keplerbay-invoice-${invoice.number ?? invoice.id}.pdf`, content: pdf }],
      idempotencyKey: `invoice-${invoice.id}`,
      tags: [{ name: "type", value: "invoice" }],
    });
  } catch {
    return { ok: false, reason: "failed" };
  }
}

/** Tells the team an order is waiting for its transfer - they match it by the invoice number and press "Mark as paid". */
export async function emailTeamNewOrder(invoice: Stripe.Invoice, line: string): Promise<SendResult> {
  const number = invoice.number ?? "";
  const total = money(invoice.total ?? 0, invoice.currency);
  const client = invoice.customer_name || invoice.customer_email || "A client";
  return sendEmail({
    to: teamInbox(),
    subject: `New order: ${client}, ${total}, invoice ${number}`,
    ...renderBrandEmail({
      preheader: `${client} ordered. Look for a transfer with reference ${number}.`,
      eyebrow: "New order",
      title: `${client} placed an order`,
      paragraphs: [`The invoice was emailed to the client. When the transfer arrives in the bank, open Clients, the client, Invoices, and press "Mark as paid". An order still unpaid three days after its due date is cancelled.`],
      facts: [
        { label: "Order", value: line },
        { label: "Invoice", value: number },
        { label: "Amount", value: total },
        { label: "Email", value: invoice.customer_email ?? "-" },
        ...(invoice.due_date ? [{ label: "Pay by", value: formatDateDisplay(new Date(invoice.due_date * 1000).toISOString().slice(0, 10)) }] : []),
      ],
      buttons: [{ label: "Open the clients", href: `${SITE_URL}${adminPath("en")}?view=clients` }],
      footnotes: ["Sent to the Keplerbay team."],
    }),
    ...(invoice.customer_email ? { replyTo: invoice.customer_email } : {}),
    idempotencyKey: `team-order-${invoice.id}`,
    tags: [{ name: "type", value: "team_order" }],
  });
}

/** Tells the client their one-time order is paid and they can start (a plan has its own "subscription started" email). */
export async function emailPaymentReceived(invoice: Stripe.Invoice): Promise<SendResult> {
  if (!invoice.customer_email) return { ok: false, reason: "not_configured" };
  const seconds = invoice.metadata?.seconds;
  return sendEmail({
    to: invoice.customer_email,
    subject: "Payment received - you can start your project",
    ...renderBrandEmail({
      preheader: "Your video time is in your account.",
      eyebrow: "Payment received",
      title: "You can start your project",
      ...(invoice.customer_name ? { greeting: `Hi ${invoice.customer_name},` } : {}),
      paragraphs: [`Your payment for invoice ${invoice.number ?? ""} has arrived. ${seconds ? `${seconds} seconds of video time are in your account.` : "Your video time is in your account."}`, "Send us your brief and we start on your video."],
      buttons: [{ label: "Start a project", href: `${SITE_URL}${myProjectsPath("en")}` }],
      signoff: "The Keplerbay team",
      footnotes: ["You received this email because you placed an order on keplerbay.com."],
    }),
    idempotencyKey: `invoice-paid-${invoice.id}`,
    tags: [{ name: "type", value: "payment_received" }],
  });
}
