import posthog from "posthog-js";

export const initPostHog = () => {
  if (typeof window !== "undefined") {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host =
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "/ingest";
    if (key && !posthog.__loaded) {
      posthog.init(key, {
        api_host: host,
        ui_host: "https://eu.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: true,
      });
    }
  }
};

export const captureEvent = (
  eventName: string,
  properties?: Record<string, unknown>,
) => {
  if (typeof window !== "undefined") {
    initPostHog();
    try {
      if (posthog.__loaded) {
        posthog.capture(eventName, properties);
      }
      console.log(`[PostHog] Captured "${eventName}":`, properties);
    } catch (err) {
      console.warn("[PostHog] capture error:", err);
    }
  }
};

export const getDistinctId = (): string | null => {
  try {
    return typeof window !== "undefined" && posthog.__loaded
      ? posthog.get_distinct_id()
      : null;
  } catch {
    return null;
  }
};
