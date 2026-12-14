"use client";

import { MapPinIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const FAILED = "We couldn't get your location. Please type your address.";

/** The browser asks permission, then sends the coordinates straight to BigDataCloud. Nothing is stored. */
export function LocationButton({ onResult }: { onResult: (place: { city?: string; pincode?: string }) => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const fail = () => {
    setBusy(false);
    setMessage(FAILED);
  };

  const locate = () => {
    if (!navigator.geolocation) return fail();
    setBusy(true);
    setMessage("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=en`,
          );
          if (!response.ok) return fail();
          const data = await response.json();
          const city: string | undefined = data.city || data.locality || undefined;
          const pincode = /^[0-9]{6}$/.test(data.postcode) ? (data.postcode as string) : undefined;
          if (!city && !pincode) return fail();
          onResult({ city, pincode });
          setBusy(false);
          setMessage(city && pincode ? "Filled in your city and pincode. Please check them." : `Please type your ${city ? "pincode" : "city"} too.`);
        } catch {
          fail();
        }
      },
      fail,
      { timeout: 10_000 },
    );
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <Button type="button" variant="outline" disabled={busy} onClick={locate}>
        <MapPinIcon />
        {busy ? "Finding you..." : "Use my location"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
