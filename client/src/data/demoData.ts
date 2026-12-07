import type { AssistanceRequest, Donation } from "../types/etulong";

export const donationSeed: Donation[] = [
  { id: 1, donor: "Maria Santos", type: "CASH", value: "₱2,500", status: "RECEIVED", date: "Dec 4, 2026" },
  { id: 2, donor: "Joel Ramos", type: "FOOD", value: "25 food packs", status: "PENDING", date: "Dec 6, 2026" },
];

export const requestSeed: AssistanceRequest[] = [
  { id: 1, name: "Rina dela Cruz", type: "FOOD", detail: "Family food support", status: "APPROVED", date: "Dec 3, 2026" },
  { id: 2, name: "Leo Garcia", type: "SCHOOL SUPPLIES", detail: "School materials", status: "PENDING", date: "Dec 6, 2026" },
];

export const navigation = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Impact", href: "#impact" },
  { label: "Privacy", href: "#privacy" },
];
