import { getClosure } from "@/adapters/parks";

const labels = {
  none: { text: "No closure listed as of today", colour: "bg-emerald-100 text-emerald-900" },
  partial: { text: "Check first: part of it is closed", colour: "bg-amber-100 text-amber-900" },
  coming: { text: "Check first: a closure is coming", colour: "bg-amber-100 text-amber-900" },
  unknown: { text: "Check first: we couldn’t check closures", colour: "bg-amber-100 text-amber-900" },
  closed: { text: "Closed today", colour: "bg-red-100 text-red-900" },
};

export async function ClosureLabel({ parksId }: { parksId: string }) {
  const label = labels[await getClosure(parksId)];
  return (
    <p className={`mb-3 inline-block rounded-full px-3 py-1 font-medium ${label.colour}`}>
      {label.text}
    </p>
  );
}
