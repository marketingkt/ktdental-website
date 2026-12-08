import type { Doctor } from "@/sanity/types";

// Names from the home page "Our doctors" block. Roles, photos and bios come from
// the profile popups on the old site and are filled by the content import.
export const doctors: (Doctor & { order?: number })[] = [
  { _id: "doctor-nguyen-minh-hieu", name: "Dr Nguyen Minh Hieu", slug: "nguyen-minh-hieu", order: 1 },
  { _id: "doctor-hoang-minh-tri", name: "Dr Hoang Minh Tri", slug: "hoang-minh-tri", order: 2 },
  { _id: "doctor-bui-nhu-ngoc", name: "Dr Bui Nhu Ngoc", slug: "bui-nhu-ngoc", order: 3 },
  { _id: "doctor-pham-dang-kha", name: "Dr Pham Dang Kha", slug: "pham-dang-kha", order: 4 },
];
