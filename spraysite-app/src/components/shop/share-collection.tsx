"use client";

import { useState } from "react";
import { quietButton } from "@/lib/styles";

export function ShareCollection({ title, url }: { title: string; url: string }) {
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");

  async function share() {
    setNote("");
    setLink("");
    const payload = {
      title,
      text: `Shop ${title}`,
      url,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied. Paste it into WhatsApp Status.");
    } catch {
      setLink(url);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={share} className={quietButton}>
        Share the collection
      </button>
      {note ? (
        <p className="text-sm text-muted" role="status">
          {note}
        </p>
      ) : null}
      {link ? (
        <a href={link} className="break-all text-sm underline underline-offset-4">
          Open the shop link
        </a>
      ) : null}
    </div>
  );
}
