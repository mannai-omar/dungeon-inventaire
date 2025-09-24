/** Squelette affiché pendant le rendu serveur d'une page de l'application. */
export default function Loading() {
  return (
    <div className="px-[26px] py-[22px]" aria-busy="true" aria-label="Chargement">
      <div className="h-7 w-64 animate-pulse rounded-md bg-stone-100" />
      <div className="my-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[92px] animate-pulse rounded-[10px] bg-stone-100" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-[10px] bg-stone-100" />
    </div>
  );
}
