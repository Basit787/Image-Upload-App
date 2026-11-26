import { clsx } from "clsx"
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getValidName = (name: string) => {
  return name
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const pluralize = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

export const groupByMonth = <T extends { createdAt: string }>(items: T[]) => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const month = monthFormat.format(new Date(item.createdAt));
    groups.set(month, [...(groups.get(month) ?? []), item]);
  }
  return [...groups].map(([month, entries]) => ({ month, items: entries }));
};
