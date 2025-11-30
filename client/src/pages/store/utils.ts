import type { StoreConfig } from "./types";

export function getStoreCustomStyles(storeConfig: StoreConfig | undefined): React.CSSProperties {
  if (!storeConfig) return {};
  return {
    "--store-primary": storeConfig.primaryColor,
    "--store-secondary": storeConfig.secondaryColor,
  } as React.CSSProperties;
}

export function parseUrlStatusParams(searchParams: string) {
  const params = new URLSearchParams(searchParams);
  return {
    status: params.get("status"),
    message: params.get("message"),
    reference: params.get("ref"),
  };
}

export function formatPhoneForWhatsApp(phone: string): string {
  return phone.replace(/\D/g, "");
}
