# Spraysite

A mobile-first shop showcase. Visitors browse products and order on WhatsApp. There is no checkout and no customer accounts. Shops can sell perfume, bags, shoes, and any other category the platform admin adds.

Each shop has its own page at `/s/[businessSlug]`. The home page `/` shows the shop named by `HOME_BUSINESS_SLUG`. Owners manage only their own shop at `/admin`. A super admin creates shops and owner logins at `/super`.

Prices are stored as integers in the smallest currency unit and always shown in the new Sierra Leonean leone. `4500` is `NLe 45.00`. The ISO code used for product data is `SLE`.

## Local setup

1. Install [Node.js](https://nodejs.org/) 20 or newer and PostgreSQL 14 or newer.
2. Create a database:

```bash
createdb spraysite
```

3. Install dependencies and copy the environment file:

```bash
npm install
cp .env.example .env
```

4. Fill in `.env`. The running site reads shop names, WhatsApp numbers, and social links from the database.

5. Create the tables and load the sample shop:

```bash
npx prisma migrate dev
npx prisma db seed
```

6. Start the site:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The platform admin signs in at `/super/login`. Change that email and password at `/super/account`. Each business signs in at `/admin/login` with the email and password you set on that shop.

Run the tenant tests (they use `DATABASE_URL` and remove their own rows):

```bash
npm test
```

## Environment variables

See `.env.example` for the full list.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Signs the session cookie. At least 32 characters |
| `NEXT_PUBLIC_SITE_URL` | Public URL used in WhatsApp messages, the sitemap, and Open Graph |
| `HOME_BUSINESS_SLUG` | Which shop the home page shows |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads |

Shop name, place, WhatsApp number, and social links are stored on the business and edited in the admin. They are not environment variables. Prices always use the new leone (`NLe`), including shops created later.

## Database

Prisma uses PostgreSQL in development and production. Point `DATABASE_URL` at any Postgres host.

Apply migrations on a new database:

```bash
npx prisma migrate deploy
```

`migrate dev` is for local development. It creates a migration when `prisma/schema.prisma` changes. `migrate deploy` applies the existing migrations and is the command to run against production.

The seed creates:

- one business, using `HOME_BUSINESS_SLUG`
- six sample products
- a hero headline and an announcement banner

Running the seed again updates that sample shop. It does not delete products you added later, and it does not create logins. Create the platform login in the database, then set each shop login from `/super`.

## Image storage

Uploads go through `ImageStorage` in `src/lib/storage.ts`. The current driver is Cloudinary (`src/lib/cloudinary.ts`). Each business gets its own folder: `businesses/<businessId>/`.

Photos must be JPG, PNG, or WebP, and 5 MB or smaller. The check uses the file bytes, not only the browser’s file type.

To use S3 or another provider:

1. Add a file that implements `ImageStorage` (`upload` and `delete`).
2. Change `getImageStorage()` in `src/lib/storage.ts` to return it.
3. Add the new host to `images.remotePatterns` in `next.config.ts` so `next/image` can optimize the photos.

Do not call Cloudinary from pages or forms. Keep that inside the storage helper.

## Admin

- `/admin` is the owner’s product list, with stock, visibility, most popular, and best seller toggles.
- `/admin/settings` edits the shop name, place, tagline, WhatsApp number, logo, social links, headline, and announcement.
- `/admin/account` changes the shop owner’s password. The current password is required.
- The shop page has **Share the collection**, which sends the shop name and link to the phone share sheet, or copies the link.
- The public shop shows New arrivals, Most popular, and Best selling above the full collection. Most popular and best selling are chosen by the owner. New arrivals are the newest products.
- `/super` creates, edits, and deactivates shops. Each shop edit page sets that business email and password.
- `/super/categories` is where the platform admin adds, renames, and removes categories. Shop owners pick from that list. A category used by a product cannot be removed.
- `/super/account` changes the platform admin email and password. The current password is required.

There is no public sign-up. An owner session only carries that owner’s `businessId`. Product, setting, and upload queries use that id from the session. A business id sent by the browser is ignored. Another owner’s product comes back as not found.

Failed sign-ins are limited to 5 attempts per email in 15 minutes. The attempts are stored in Postgres so the limit still works on Vercel.

Route protection lives in `src/proxy.ts`. Next.js 16 uses that file instead of `middleware.ts`. The signed-in role comes from the session cookie, and every database query checks it again.

## Deploy

The app is a Next.js App Router project and can deploy to Vercel or Netlify.

1. Create a Postgres database and a Cloudinary account.
2. Set every variable from `.env.example` in the host’s environment settings. Use the production `NEXT_PUBLIC_SITE_URL`.
3. Set the build command to:

```bash
prisma generate && prisma migrate deploy && next build
```

4. Deploy. The start command stays `next start` (Vercel sets this for Next.js).

On Vercel, the framework preset is Next.js. Add the build command above if migrations should run during deploy. You can also run `npx prisma migrate deploy` once from your machine against the production `DATABASE_URL` and leave the build as `prisma generate && next build`.

After the first deploy, run the seed once against production if you want the sample shop:

```bash
npx prisma db seed
```

## Scripts

```bash
npm run dev            # local site
npm run build          # production build
npm test               # tenant isolation tests
npm run hash-password -- "password"
npx prisma migrate dev
npx prisma db seed
```
