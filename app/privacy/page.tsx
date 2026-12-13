import Legal from "@/components/Legal";
export const metadata = { title: "Privacy Policy" };
export default function P() { return <Legal title="Privacy Policy" items={[
  ["What we collect", "Your email address, account identifier, order history and the resources you purchase. Technical data such as your browser type may be processed by our hosting providers."],
  ["Payments", "Payments (M-Pesa and cards) are handled by Paystack. Your card and M-Pesa details never reach our servers. Paystack's privacy policy applies to payment data."],
  ["How we use data", "To run your account, deliver purchases, prevent fraud, provide support and meet legal obligations. We do not sell your personal data."],
  ["Service providers", "We use Google Firebase (accounts and database), Paystack (payments), Cloudinary (images) and Vercel (hosting). They process data on our behalf."],
  ["Your rights", "You can ask us to access, correct or delete your data by emailing us. Some records, such as payment records, may need to be kept by law."],
  ["Cookies and storage", "We store your cart and sign-in session in your browser. We do not use advertising cookies."],
]} />; }
