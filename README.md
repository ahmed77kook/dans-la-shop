# Dans La shop

Next.js shop with a Postgres database, cash on delivery, card payment through Paymob, and an admin dashboard at `/admin`.

## Set up (once)

1. Create the project on Vercel from this folder (or a Git repo containing it).
2. In Vercel > Storage, add a **Neon Postgres** database. It adds `DATABASE_URL` for you.
3. Open the database's SQL editor and run everything in `schema.sql`. It creates the tables and four starter products.
4. In Vercel > Storage, add a **Blob** store (product photo uploads). It adds `BLOB_READ_WRITE_TOKEN`.
5. In Vercel > Settings > Environment Variables, add the values from `.env.example`:
   - `ADMIN_PASSWORD`: the password the client signs in with at `/admin`.
   - `ADMIN_SECRET`: any long random text (used to sign the admin login cookie).
   - `SITE_URL`: the final address, for example `https://dansla.com`.
   - `PAYMOB_*`: from the client's Paymob account (leave empty to run on cash on delivery only; card orders then show an error and ask for cash on delivery).
6. Deploy.

## New order emails

Every new order (cash on delivery right away, card once Paymob confirms the payment) is emailed through Resend.
Set `RESEND_API_KEY` (from resend.com) and `ORDER_EMAIL` (where to send it; on Resend's free plan it must be the email the Resend account was made with). Several addresses can be separated by commas.

## Day to day

- `/admin` > Products: add, edit, hide or delete bags, upload photos, set stock.
- `/admin` > Orders: see new orders with phone and address, set the order status and mark cash on delivery orders as paid.
- Shipping fee and the free shipping limit are in `lib/config.js`.

## Paymob

In the Paymob dashboard create a card payment method, copy its integration id, the secret and public keys, and the HMAC secret into the variables above. Add `SITE_URL/api/paymob/webhook` as the callback address. After paying, Paymob sends the customer to `/thanks?order=ID`; a failed payment shows a "Payment not completed" page and keeps the bag. Test with Paymob's test mode before going live.

## Known limits

- Paymob code was written from Paymob's public docs and has not been run against a live account.
- No customer accounts, customer emails or discount codes yet.
- Product photos must be under 4 MB (Vercel's upload limit).
- Cancelling an order in the admin does not put the stock back; adjust it in Products.
