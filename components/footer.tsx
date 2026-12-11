export async function Footer() {
  "use cache";
  // `new Date()` is only allowed in a cached scope under Cache Components.
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-neutral-200">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-neutral-500 sm:px-6">
        © {year} Vercel Daily. All rights reserved. A fictional publication.
      </div>
    </footer>
  );
}
