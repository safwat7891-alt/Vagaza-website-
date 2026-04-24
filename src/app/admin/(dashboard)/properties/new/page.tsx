import { PropertyForm } from "../property-form";

export default function NewPropertyPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="eyebrow">New property</div>
      <h1 className="mt-1 font-serif text-3xl">Add a new rental</h1>
      <p className="mt-1 text-sm text-charcoal-900/60">
        Pricing entered in EGP. Values are stored in piastres (minor units).
      </p>
      <div className="mt-8">
        <PropertyForm />
      </div>
    </div>
  );
}
