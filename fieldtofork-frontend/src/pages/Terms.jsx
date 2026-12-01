import { FileText } from "lucide-react";
import LegalLayout from "../components/layout/LegalLayout";

// NOTE: plain-language template for the FieldToFork project. Review before a real launch.
const sections = [
  { id: "acceptance", title: "Accepting these terms", body: [
    "By creating an account or using FieldToFork you agree to these terms and to our Privacy Policy. If you do not agree, please do not use the platform.",
  ] },
  { id: "the-service", title: "What FieldToFork is", body: [
    "FieldToFork is a marketplace that helps farmers and buyers find each other and trade directly. We provide the platform, tools and information. Unless we say otherwise, the sale is between the farmer and the buyer, and we are not a party to it.",
  ] },
  { id: "accounts", title: "Your account", body: [
    { list: [
      "You must be at least 18 and give accurate information when you sign up.",
      "Choose a farmer or buyer role that matches how you use the platform.",
      "Keep your password private. You are responsible for activity on your account.",
      "Tell us straight away if you think someone has accessed your account without permission.",
    ] },
  ] },
  { id: "listings-and-orders", title: "Listings, prices and orders", body: [
    { list: [
      "Farmers are responsible for the accuracy of their listings: crop, quality, quantity, price, location and photos.",
      "Farmers set their own prices. Mandi prices shown on the platform are for reference only.",
      "An order is a request from the buyer. It becomes a confirmed order when the farmer accepts it.",
      "Buyers should provide a correct delivery address and be available to receive the order.",
      "At launch, payment is made as Cash on Delivery unless the order says otherwise.",
    ] },
  ] },
  { id: "cancellations", title: "Cancellations and disputes", body: [
    "Buyers can cancel an order before it is shipped by giving a reason. Farmers can reject an order they cannot fulfil. If something goes wrong, contact us from the Contact page and we will help both sides reach a fair outcome.",
  ] },
  { id: "acceptable-use", title: "Acceptable use", body: [
    "Please do not:",
    { list: [
      "post false, misleading or illegal listings, or sell items that are not agricultural produce;",
      "harass, threaten or deceive other users, or use chat for spam;",
      "attempt to access other accounts, disrupt the platform or upload harmful files;",
      "copy or scrape the platform without permission.",
    ] },
    "We may remove content or suspend accounts that break these rules.",
  ] },
  { id: "ai-and-information", title: "AI results and market information", body: [
    "The AI crop doctor, mandi prices and weather information are provided to help you decide, but they can be incomplete or wrong. They are not professional agronomic, financial or legal advice. For serious crop problems, consult an agriculture extension officer or expert.",
  ] },
  { id: "your-content", title: "Your content", body: [
    "You keep ownership of the photos, text and listings you post. You give FieldToFork permission to display them on the platform so that the service works, for example showing your listing to buyers.",
  ] },
  { id: "liability", title: "Our responsibility", body: [
    "We work hard to keep FieldToFork available and accurate, but we provide it as is. To the extent allowed by law, we are not liable for losses that come from a trade between users, from inaccurate information, or from temporary interruptions of the service.",
  ] },
  { id: "ending", title: "Ending your account", body: [
    "You can stop using FieldToFork or ask us to delete your account at any time. We may suspend or close accounts that break these terms or put other users at risk.",
  ] },
  { id: "changes", title: "Changes to these terms", body: [
    "We may update these terms as the platform grows. We will update the date on this page and let you know about important changes in the app. Continuing to use FieldToFork means you accept the updated terms.",
  ] },
  { id: "law", title: "Governing law and contact", body: [
    "These terms are governed by the laws of Pakistan. Questions? Email support@fieldtofork.pk or use the Contact page.",
  ] },
];

export default function Terms() {
  return (
    <LegalLayout
      icon={FileText}
      label="Terms"
      title="Terms and Conditions"
      subtitle="The simple rules that keep FieldToFork fair and safe for everyone."
      updated="24 November 2026"
      summary="Be honest in your listings and orders, respect other users, and remember that AI results and market data are guidance, not guarantees."
      sections={sections}
    />
  );
}
