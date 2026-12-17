import { Link } from "../lib/router";
import { useSeo } from "../lib/seo";

export default function NotFound({ machine = false }: { machine?: boolean }) {
  useSeo({ title: "Page not found | Icon Conveyors", description: "This page does not exist.", path: "/" });
  return (
    <section className="bg-steel-50">
      <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pb-20 pt-32">
        <h1 className="display text-4xl text-brand-900 sm:text-5xl">
          {machine ? "That machine is no longer listed" : "This page does not exist"}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-steel-700">
          The link may be old or mistyped. The full catalogue is a good place to pick up again.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/conveyors" className="btn-solid">
            Open the catalogue
          </Link>
          <Link href="/" className="btn-line">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}
