import { Input, Textarea } from "../../../components/ui/FormFields";

export const emptyDelivery = (user) => ({
  name: user?.name || "", phone: user?.phone || "", address: user?.address?.line1 || "", city: user?.address?.city || "", note: "",
});

export function validateDelivery(d) {
  const e = {};
  if (d.name.trim().length < 2) e.name = "Enter the receiver's name.";
  if (!/^[0-9+\-\s]{10,15}$/.test(d.phone.trim())) e.phone = "Enter a valid phone number.";
  if (d.address.trim().length < 5) e.address = "Enter the full delivery address.";
  if (!d.city.trim()) e.city = "Enter the city.";
  return e;
}

// Shared by the "Place order" dialog (crop details) and the Checkout page.
export default function DeliveryFields({ value, onChange, errors = {} }) {
  const set = (e) => onChange({ ...value, [e.target.name]: e.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Receiver name" name="name" value={value.name} onChange={set} error={errors.name} />
      <Input label="Phone" name="phone" value={value.phone} onChange={set} error={errors.phone} placeholder="03XX-XXXXXXX" />
      <div className="sm:col-span-2"><Input label="Delivery address" name="address" value={value.address} onChange={set} error={errors.address} /></div>
      <Input label="City" name="city" value={value.city} onChange={set} error={errors.city} />
      <div className="sm:col-span-2"><Textarea label="Note for the farmer (optional)" name="note" rows={2} value={value.note} onChange={set} /></div>
    </div>
  );
}
