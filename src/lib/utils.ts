import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateReferenceCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `NC-${num}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const sanitized = phoneDigits.replace(/[^0-9]/g, "");
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}
