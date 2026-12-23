import {
  BedDouble,
  LampDesk,
  Package,
  Refrigerator,
  Sofa,
  Tv,
  WashingMachine,
} from "lucide-react";

const categoryIconMap = [
  { keywords: ["bed"], icon: BedDouble },
  { keywords: ["sofa", "couch"], icon: Sofa },
  { keywords: ["table", "desk"], icon: LampDesk },
  { keywords: ["fridge", "refrigerator"], icon: Refrigerator },
  { keywords: ["washing-machine", "washer"], icon: WashingMachine },
  { keywords: ["tv", "television"], icon: Tv },
];

export const getCategorySlug = (category) =>
  (category.slug || category.name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const getCategoryIcon = (category, groupType) => {
  const slug = getCategorySlug(category);
  const match = categoryIconMap.find(({ keywords }) =>
    keywords.some((keyword) => slug.includes(keyword)),
  );
  if (match) return match.icon;
  return groupType === "furniture"
    ? Sofa
    : groupType === "appliance"
      ? Refrigerator
      : Package;
};
