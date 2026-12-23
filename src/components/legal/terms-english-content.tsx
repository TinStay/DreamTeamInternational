import Link from "next/link";
import { EMAIL_PRIMARY, emailHref } from "@/lib/contact-info";
import { pricingPath, privacyPath, refundsPath } from "@/lib/routes";

/**
 * The English terms. DT A I is the seller of every order; orders are paid by bank transfer to an
 * invoice (since 22-12-2026), and Stripe is the tool the invoices are written with. Refunds live in the Refund Policy (`refunds-english-content.tsx`). The site sells to the US
 * first, so the terms carry what US law and practice expect: the automatic-renewal disclosure (ROSCA, California's ARL -
 * clause 2.5), the warranty disclaimer and liability cap in capitals (section 7), the note that fully AI-generated work may
 * not be copyrightable in the US (6.1), the AI-performer disclosure and the FTC rules on testimonials (3.6), a DMCA route
 * (3.7) and the governing law (7.4).
 */

export function TermsEnglishContent() {
  return (
    <>
      <p className="not-prose text-[0.9375rem] leading-relaxed text-muted-foreground">
        These Terms and Conditions govern the relationship between DT A I Ltd., a company registered in Bulgaria (UIC 208668338,
        VAT number BG208668338) with its office at 27-29 Nikolay Kopernik Street, floor 2, office 17, Sofia 1574, and trading as
        &ldquo;Keplerbay&rdquo;
        (hereinafter referred to as the &ldquo;Contractor&rdquo;) and clients (hereinafter referred
        to as the &ldquo;Client&rdquo;), in connection with the provision of services for generating
        and editing video content using artificial intelligence (AI). The Client contracts with DT A I for these services. By
        creating an account, placing an order or continuing to use the website and the service, the Client agrees to these
        Terms.
      </p>

      <h2>1. Work Process and Approvals</h2>
      <p>
        <strong>1.1. Orders:</strong>{" "}The Client orders a one-time video or a subscription at the prices published on the{" "}
        <Link href={pricingPath("en")}>pricing page</Link>, or agrees an Enterprise plan with the Contractor.
      </p>
      <p>
        <strong>1.2. Script and visualization:</strong>{" "}Scriptwriting is included in the plans that list it and is otherwise
        an add-on at the price on the pricing page, billed on a separate invoice when the Client asks for it. Without it, the
        Client provides the script or voiceover text.
      </p>
      <p>
        <strong>1.3. Providing images:</strong>{" "}At their discretion, the Contractor may send initial
        static images for style confirmation. The Contractor is not obliged to send intermediate
        images for approval unless this has been explicitly agreed upon in writing before the start
        of the work.
      </p>
      <p>
        <strong>1.4. Revisions:</strong>{" "}Each plan includes the number of revisions shown on the pricing page. One revision is
        one round of changes per video, covering up to 30% of the video&apos;s length. Fixes for mistakes on the
        Contractor&apos;s side are free and do not count as revisions. Any additional changes are charged separately due to
        the direct technological costs of a new AI generation.
      </p>
      <p>
        <strong>1.5. How the work is done:</strong>{" "}The Contractor produces the videos with AI agents (software the
        Contractor has set up, working with third-party AI models and tools) together with the Contractor&apos;s team.
        The Client&apos;s brief and files may be processed by these agents and tools for the purpose of the project, as
        described in the Privacy Policy. The Contractor decides how the work is divided between its team and its AI
        agents, and remains responsible to the Client for the delivered video.
      </p>

      <h2>2. Prices, Payment and Subscriptions</h2>
      <p>
        <strong>2.1. Online orders:</strong>{" "}The Contractor is the seller of every order placed through the website: one-time
        videos, subscriptions, paid project changes and add-ons. An order is accepted when the Contractor emails the
        invoice for it, and it takes effect once that invoice is paid.
      </p>
      <p>
        <strong>2.2. Prices and tax:</strong>{" "}Prices are in US dollars, or in euro for clients billed in the European
        Union, and are shown before tax. Any sales tax or VAT due is added on the invoice.
      </p>
      <p>
        <strong>2.3. Payment:</strong>{" "}Orders are paid by bank transfer. The Contractor emails the Client an invoice
        with the bank details, payable within 7 days or by the date shown on it. The Client writes the invoice number as the
        payment reference and covers the fees of their own bank. An order still unpaid three days after that date is
        cancelled, and the Client can order again.
      </p>
      <p>
        <strong>2.4. Video time:</strong>{" "}Seconds of video are added to the Client&apos;s account once the payment
        arrives, and a project&apos;s length is taken from that balance when the project is submitted. A video ordered in more
        than one format uses its length once for each format. Unused video time
        ends when the account is deleted.
      </p>
      <p>
        <strong>2.5. Subscriptions and automatic renewal:</strong>{" "}A subscription is billed monthly or annually, as
        chosen in the order. It renews automatically at the end of each billing period, until the Client cancels: an invoice
        for the next period, at the plan&apos;s regular price shown in the order, is emailed to the Client. The price, the
        billing period and the renewal are shown before the Client sends the order, and the invoice confirms them by email. The
        Client can cancel at any time online, from their account, or by writing to{" "}
        <a href={emailHref("Cancel my subscription")}>{EMAIL_PRIMARY.label}</a>; cancelling takes effect at the end of the
        paid period, the plan and its video time stay available until then, and no further invoice is sent. A reminder is
        emailed before an annual plan renews. Price changes are announced by email at least 30 days before they
        apply to a renewal.
      </p>
      <p>
        <strong>2.6. Discount codes:</strong>{" "}A first-order code takes its percentage off one order, before tax: a single
        video, or the first invoice of a plan. It works once per client, on their first paid order, and is not exchanged for
        cash. The plan renews at its regular price.
      </p>
      <p>
        <strong>2.7. Refunds:</strong>{" "}Refunds are covered by our <Link href={refundsPath("en")}>Refund Policy</Link>.
      </p>

      <h2>3. Acceptable Use and AI Content</h2>
      <p>
        <strong>3.1. Prohibited use:</strong>{" "}The Client must not use the website or the service:
      </p>
      <ul>
        <li>for anything unlawful, or for fraud, spam or deceiving other people;</li>
        <li>to infringe copyright, trademarks or any other right of a third party;</li>
        <li>to interfere with the security of the service, including malware, probing for weaknesses or scraping.</li>
      </ul>
      <p>
        <strong>3.2. Prohibited content:</strong>{" "}The Contractor does not create, and the Client must not request:
      </p>
      <ul>
        <li>deepfakes, face swaps or voice impersonation;</li>
        <li>content using a real person&apos;s face, voice or likeness without that person&apos;s explicit consent;</li>
        <li>illegal, hateful, sexual or otherwise harmful content;</li>
      </ul>
      <p>
        <strong>3.3. The Client&apos;s materials:</strong>{" "}The Client is responsible for their briefs, scripts, images, logos,
        voices and other materials, and confirms that they hold the rights and consents needed to use them.
      </p>
      <p>
        <strong>3.4. Review of content:</strong>{" "}The Contractor may review briefs, materials and outputs, and may refuse or
        remove content that breaks these Terms.
      </p>
      <p>
        <strong>3.5. Accuracy and publishing:</strong>{" "}AI output can contain errors. The Client checks each video before
        publishing it and is responsible for how it is used, including the claims it makes. Videos are not professional,
        legal, medical or financial advice.
      </p>
      <p>
        <strong>3.6. AI disclosures and advertising rules:</strong>{" "}Some laws and platforms require advertisements to
        disclose AI-generated people, voices or scenes - for example New York requires a conspicuous disclosure when an
        advertisement uses a synthetic performer. The Client is responsible for those disclosures where their videos are
        shown, and for complying with advertising law, including the rules of the US Federal Trade Commission. In
        particular, a creator-style (UGC) video with an AI-generated person must not be presented as the genuine experience or
        opinion of a real customer.
      </p>
      <p>
        <strong>3.7. Infringement reports (DMCA):</strong>{" "}Anyone who believes a video made by the Contractor infringes their rights
        can write to <a href={emailHref("Infringement report")}>{EMAIL_PRIMARY.label}</a> with the video, the right concerned and their
        contact details - a notice under the US Digital Millennium Copyright Act goes to the same address. The Contractor
        reviews each report and removes content where it is justified. Accounts that infringe repeatedly are closed.
      </p>

      <h2>4. Right of Refusal and Termination</h2>
      <p>
        <strong>4.1. Unilateral termination:</strong>{" "}The Contractor reserves the right to refuse to
        execute an order, suspend an account or terminate an ongoing project at any time in case of:
      </p>
      <ul>
        <li>A material breach of these Terms, or repeated or serious violations of them;</li>
        <li>Non-payment;</li>
        <li>A security or fraud risk;</li>
        <li>Unclear or systematically difficult communication from the Client;</li>
        <li>Manifestations of malicious intent, offensive behavior, or lack of professional ethics;</li>
        <li>Attempts to generate illegal, unethical, or harmful content using AI.</li>
      </ul>
      <p>
        <strong>4.2. Refunds on termination:</strong>{" "}Any refund in these cases follows our{" "}
        <Link href={refundsPath("en")}>Refund Policy</Link>.
      </p>

      <h2>5. Specifics of AI Technology and Deadlines</h2>
      <p>
        <strong>5.1. Technological limitations:</strong>{" "}AI technology is in an early stage. The
        Contractor aims for the highest possible quality but is not responsible for technical
        limitations of the models (bugs, artifacts). The Contractor (video engineer) has the right
        to modify scenes during the process to ensure the optimal visual result.
      </p>
      <p>
        <strong>5.2. Deadlines:</strong>{" "}Videos are usually delivered in 3 to 10 days, depending on complexity and length. A
        deadline sooner than 10 days after the order is express delivery: the Client requests it on the project&apos;s page and pays
        an extra price for each day sooner, shown before the request is sent. The Contractor confirms or declines each request,
        and a declined request is refunded. The
        Contractor is not responsible for delays caused by technical problems with external AI
        servers.
      </p>
      <p>
        <strong>5.3. Availability:</strong>{" "}The Contractor does not guarantee that the website and the service will be
        uninterrupted or error-free.
      </p>

      <h2>6. Copyright and Portfolio</h2>
      <p>
        <strong>6.1. The Client&apos;s videos:</strong>{" "}After full payment, the Contractor assigns to the Client all rights
        it holds in the delivered videos and source files, and the Client may use them for any lawful purpose, including
        advertising a business, on every plan. The Client should know that copyright law in the
        United States and some other countries protects only what a person created: parts of a video generated entirely by
        AI may not be protected by copyright, and the Contractor does not promise that a video can be registered or
        enforced against others. Elements of the video may use AI models, stock material or fonts under their own licences,
        which the Contractor chooses so that the Client&apos;s commercial use is allowed.
      </p>
      <p>
        <strong>6.2. The service:</strong>{" "}The Contractor keeps all rights in the website, the software and the service.
      </p>
      <p>
        <strong>6.3. Portfolio:</strong>{" "}The Contractor reserves the right to use parts of the final video or
        working materials in their portfolio unless explicit confidentiality has been agreed upon.
      </p>

      <h2>7. Warranties, Liability and Governing Law</h2>
      <p>
        <strong>7.1. No other warranties:</strong>{" "}EXCEPT AS STATED IN THESE TERMS, THE SERVICE AND THE VIDEOS ARE PROVIDED
        &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo;, AND THE CONTRACTOR DISCLAIMS ALL OTHER WARRANTIES, EXPRESS OR IMPLIED,
        INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT, AND ANY WARRANTY THAT A VIDEO WILL
        ACHIEVE PARTICULAR VIEWS, SALES OR OTHER RESULTS.
      </p>
      <p>
        <strong>7.2. Limitation of liability:</strong>{" "}TO THE FULLEST EXTENT THE LAW ALLOWS, THE CONTRACTOR IS NOT LIABLE
        FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR FOR LOST PROFITS, REVENUE OR DATA, ARISING OUT
        OF THESE TERMS OR THE SERVICE, AND ITS TOTAL LIABILITY FOR ALL CLAIMS IS LIMITED TO THE AMOUNT THE CLIENT PAID FOR
        THE SERVICE IN THE TWELVE MONTHS BEFORE THE CLAIM. Nothing in these Terms limits liability that cannot be limited by
        law, or the rights a consumer has under the law of their state or country.
      </p>
      <p>
        <strong>7.3. The Client&apos;s responsibility:</strong>{" "}The Client will defend and compensate the Contractor for
        claims by others that arise from the Client&apos;s materials, from instructions the Client gave, or from the
        Client&apos;s use of a video in breach of these Terms or the law.
      </p>
      <p>
        <strong>7.4. Governing law and disputes:</strong>{" "}These Terms are governed by the law of Bulgaria, and disputes are
        heard by the courts of Sofia, Bulgaria. If the Client is a consumer, they keep the protection of the mandatory
        consumer law of the place where they live, and may bring a claim there. The Client and the Contractor will first try
        to settle any dispute by writing to each other.
      </p>
      <p>
        <strong>7.5. Age and accounts:</strong>{" "}The Client must be at least 18 years old to create an account or place an
        order, and is responsible for keeping their sign-in details safe and for what is done through their account.
      </p>

      <h2>8. Changes and Contact</h2>
      <p>
        <strong>8.1. Changes:</strong>{" "}When these Terms change, the &ldquo;Last updated&rdquo; date above changes too.
        Account holders are told by email about material changes before they take effect.
      </p>
      <p>
        <strong>8.2. Contact:</strong>{" "}Questions about these Terms: <a href={emailHref()}>{EMAIL_PRIMARY.label}</a>. See also our{" "}
        <Link href={privacyPath("en")}>Privacy Policy</Link>.
      </p>
    </>
  );
}
