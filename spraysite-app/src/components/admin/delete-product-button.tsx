"use client";

import { useFormStatus } from "react-dom";
import { quietButton } from "@/lib/styles";

function PendingLabel({ idle, pending }: { idle: string; pending: string }) {
  const status = useFormStatus();
  return <>{status.pending ? pending : idle}</>;
}

export function DeleteProductButton({
  action,
  productId,
}: {
  action: (formData: FormData) => Promise<void>;
  productId: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Delete this product? This cannot be undone.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={productId} />
      <button type="submit" className={`${quietButton} text-danger`}>
        <PendingLabel idle="Delete" pending="Deleting…" />
      </button>
    </form>
  );
}
