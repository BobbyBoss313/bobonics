# BOBONICS Store — Launch Checklist

## Current site
- Homepage: https://bobonics.com/
- Store: https://bobonics.com/store.html
- Ebook listing: https://bobonics.com/make-money-with-ai.html
- Courses section: https://bobonics.com/store.html#courses
- Source repository: BobbyBoss313/bobonics (Cloudflare Workers static assets)
- Public checkout is deliberately NOT active.
- Do not commit private paid book PDFs or payment secrets to this public repository.

## First paid product

**Make Money with AI — A Beginner's Business Guide (2026)**

- Product type: digital download (PDF)
- One-time price: **USD $9.99**, before any applicable tax
- Deliverable: finished PDF named `Make_Money_With_AI_BOBONICS.pdf` in the owner's ChatGPT file Library (not yet hosted by store)
- Content: seven AI-assisted service/product models, prompts, worksheets, 30-day action plan.
- No claim of earnings, income guarantees or tax/legal advice.

## Recommended fulfillment approach (pending owner setup)

Use an external digital-product checkout and delivery service, e.g. Payhip, instead of exposing a static PDF or implementing custom payment handling.

1. Owner creates/signs in to Payhip account using BOBONICS business identity.
2. Connect the business's selected **Stripe** payment account within Payhip; confirm it is the intended account and business/legal details are correct. Do NOT change the Floot HERBOT/FITBOT checkout or Stripe keys.
3. Upload `Make_Money_With_AI_BOBONICS.pdf` as a **Digital Product**, set title and description, choose price **$9.99 USD**. Configure taxes, refund terms, receipt branding and download access according to account settings.
4. Keep product **unlisted/unpublished** until the actual PDF, checkout receipt and automatic download have been tested.
5. Make a controlled test purchase using Payhip's supported testing process; verify purchaser sees or receives working PDF download; check delivery email, transaction record, refund flow and charge/fees.
6. Copy the actual product/checkout URL (do not invent it). Replace temporary availability CTA on `make-money-with-ai.html` with an outbound secure checkout link; update the store listing to include purchase CTA.
7. Verify on mobile, desktop, and after real Cloudflare deployment. Then make the product public.

## Pricing and fees
- List price = $9.99 one-time, not $9.99/month.
- Payhip's published Free plan currently charges a 5% platform transaction fee on top of Stripe or PayPal processing; verify current fees and payment account details before launch.
- No paid membership or paid course is presently offered by this store.

## Courses (future)
- Courses appear as **planned**, not purchasable.
- Complete one course before accepting enrollments. Define lessons, access method, support, refund policies and price before publishing course checkout.
- If hosted on Payhip, reuse its course-capable checkout/fulfillment rather than building a duplicate course platform until customer demand is proved.

## Deployment
- GitHub repository includes `wrangler.jsonc` custom-domain routes for bobonics.com and www.bobonics.com.
- Commits do not themselves guarantee a live deployment. Confirm the live site independently after each update.
