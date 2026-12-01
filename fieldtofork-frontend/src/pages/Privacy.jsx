import { ShieldCheck } from "lucide-react";
import LegalLayout from "../components/layout/LegalLayout";

// NOTE: this is a plain-language template written for the FieldToFork project.
// Replace the contact details and have it reviewed before a real public launch.
const sections = [
  { id: "who-we-are", title: "Who we are", body: [
    "FieldToFork is an online marketplace that connects farmers and buyers in Pakistan, and offers tools such as crop disease detection, mandi prices, weather forecasts and chat.",
    "This policy explains what personal information we collect, why we collect it and the choices you have. If you have questions, contact us at support@fieldtofork.pk.",
  ] },
  { id: "information-we-collect", title: "Information we collect", body: [
    "We collect only what we need to run the platform:",
    { list: [
      "Account details: name, email address, phone number, password (stored in a protected, hashed form) and role (farmer, buyer or admin).",
      "Profile and location details: province, city, farm information and delivery address.",
      "Marketplace activity: crop listings, prices, stock, cart, orders, ratings and wishlist.",
      "Messages you send to other users or to us through chat and the contact form.",
      "Images you upload to the AI crop doctor and the result of each scan.",
      "Technical data: device and browser type, language preference and basic usage logs for security.",
    ] },
  ] },
  { id: "how-we-use-it", title: "How we use your information", body: [
    { list: [
      "To create and secure your account and let you log in.",
      "To show your listings to buyers, process orders and share delivery details between the buyer and the farmer.",
      "To deliver chat messages and send notifications about orders, stock and messages.",
      "To analyse the leaf images you upload and show you a likely diagnosis.",
      "To prevent fraud, abuse and misuse, and to improve the platform.",
      "To reply to your questions and support requests.",
    ] },
    "We do not sell your personal information.",
  ] },
  { id: "sharing", title: "Who we share it with", body: [
    "Your information is shared only when it is needed to provide the service:",
    { list: [
      "Other users: farmers and buyers see the name, location and contact details needed to complete an order.",
      "Service providers: for example hosting, email delivery and weather or price data providers, who process data on our behalf.",
      "Authorities: when the law requires us to, or to protect the rights and safety of our users.",
    ] },
  ] },
  { id: "images-and-ai", title: "Images and the AI crop doctor", body: [
    "Photos you upload are used to produce a diagnosis and are kept in your scan history so you can review them. The AI result is guidance only and is not a substitute for expert advice.",
    "You can delete your scans from your history at any time. We do not use your photos for advertising.",
  ] },
  { id: "cookies", title: "Cookies and local storage", body: [
    "We use cookies and browser storage to keep you signed in, remember your language and keep your preferences. We do not use them to track you across other websites.",
  ] },
  { id: "security", title: "How we keep your data safe", body: [
    "Passwords are hashed, connections use HTTPS, and access to personal data is limited to people who need it. No online service is completely risk free, so please choose a strong password and keep it private.",
  ] },
  { id: "retention", title: "How long we keep it", body: [
    "We keep your information while your account is active. If you delete your account, we remove or anonymise your personal information, except where we must keep records (for example completed orders) for legal or fraud-prevention reasons.",
  ] },
  { id: "your-rights", title: "Your choices and rights", body: [
    { list: [
      "Access and update your information from your profile and account settings.",
      "Ask us to delete your account and personal data.",
      "Turn notification types on or off in your settings.",
      "Ask us questions about how your data is handled.",
    ] },
    "To make a request, contact us using the details below.",
  ] },
  { id: "children", title: "Children", body: [
    "FieldToFork is intended for adults who buy or sell agricultural produce. It is not directed to children under 18.",
  ] },
  { id: "changes", title: "Changes to this policy", body: [
    "We may update this policy as the platform grows. When we make important changes we will update the date at the top of this page and notify you in the app.",
  ] },
  { id: "contact", title: "Contact us", body: [
    "Questions about this policy? Email support@fieldtofork.pk or use the Contact page.",
  ] },
];

export default function Privacy() {
  return (
    <LegalLayout
      icon={ShieldCheck}
      label="Privacy"
      title="Privacy Policy"
      subtitle="What we collect, why we collect it and how you stay in control."
      updated="24 November 2026"
      summary="We collect only what we need to run FieldToFork, we never sell your personal data, and you can access, update or delete your information at any time."
      sections={sections}
    />
  );
}
