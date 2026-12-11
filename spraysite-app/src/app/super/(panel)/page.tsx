import Link from "next/link";
import { setBusinessActiveAction } from "@/lib/actions/businesses";
import { listBusinesses } from "@/lib/businesses";
import { shopPath } from "@/lib/site";
import { primaryButton, quietButton } from "@/lib/styles";

export default async function SuperHomePage() {
  const businesses = await listBusinesses();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Shops</h1>
          <p className="mt-2 text-muted">
            Create a shop and an owner login. Add Bags, Shoes, and other categories from the button beside Add shop.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/super/categories" className={quietButton}>
            Categories
          </Link>
          <Link href="/super/businesses/new" className={primaryButton}>
            Add shop
          </Link>
        </div>
      </div>
      {businesses.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-line px-6 py-16 text-center text-muted">
          No shops yet.
        </p>
      ) : (
        <ul className="grid gap-4">
          {businesses.map((business) => {
            const owner = business.users[0];
            return (
              <li key={business.id} className="rounded-3xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl">{business.name}</h2>
                    <Link
                      href={shopPath(business.slug)}
                      className="mt-1 inline-block text-sm underline underline-offset-4"
                    >
                      Open shop
                    </Link>
                    <p className="mt-1 text-sm">{owner ? owner.email : "No owner login yet"}</p>
                    <p className="mt-2 text-sm">{business.isActive ? "Active" : "Inactive"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/s/${business.slug}`} className={quietButton}>
                      View
                    </Link>
                    <Link href={`/super/businesses/${business.id}`} className={quietButton}>
                      Edit
                    </Link>
                    <form action={setBusinessActiveAction}>
                      <input type="hidden" name="id" value={business.id} />
                      <input type="hidden" name="isActive" value={business.isActive ? "false" : "true"} />
                      <button type="submit" className={quietButton}>
                        {business.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
