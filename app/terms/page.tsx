import Legal from "@/components/Legal";
export const metadata = { title: "Terms of Service" };
export default function P() { return <Legal title="Terms of Service" items={[
  ["Using PassGridExam", "PassGridExam sells digital academic study resources. By creating an account or buying, you agree to these terms. You must be old enough to form a binding contract or have a parent or guardian's permission."],
  ["Your licence", "A purchase gives you a personal, non-transferable licence to view and download the resource for your own study. You may not resell, share publicly, upload elsewhere or copy it for others."],
  ["Acceptable use", "Resources are study aids and examples. You must follow your school's or institution's academic integrity rules and must not submit our material as your own work."],
  ["Accounts", "Keep your password safe. You are responsible for activity on your account. We may suspend accounts that break these terms."],
  ["Content owners and copyright", "We only publish material we own or are permitted to distribute. If you believe something infringes your rights, email us with the page address and proof of ownership and we will review it promptly."],
  ["Payments", "Payments are processed by Paystack. Prices are shown before checkout. We never see or store your full card details."],
  ["Liability", "Resources are provided as is for learning purposes and do not guarantee any exam result. To the extent allowed by law, our liability is limited to the amount you paid for the resource."],
]} />; }
