export function AdminOnly() {
  return (
    <div className="max-w-md rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="font-display text-2xl text-navy">Accès réservé</h1>
      <p className="mt-2 text-sm text-ink/70">Cette section est réservée aux administrateurs.</p>
    </div>
  );
}
