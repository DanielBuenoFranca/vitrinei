// @resumo: Helper cn(): combina classes CSS/Tailwind com clsx e tailwind-merge (padrao shadcn/ui).
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
