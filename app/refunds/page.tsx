import Legal from "@/components/Legal";
export const metadata = { title: "Refund Policy" };
export default function P() { return <Legal title="Refund Policy" items={[
  ["Digital products", "Because resources are delivered instantly as downloadable files, purchases are generally final once the file has been downloaded."],
  ["When we refund", "We will refund you if the file is corrupted or cannot be opened, if the resource is materially different from its description or preview, or if you were charged twice for the same item."],
  ["How to ask", "Email us within 7 days of purchase with your order number and a short description of the problem. We aim to reply within two business days."],
  ["After a refund", "Refunds go back to the original card through Paystack and may take 5-10 business days to appear. Access to a fully refunded resource is removed."],
]} />; }
