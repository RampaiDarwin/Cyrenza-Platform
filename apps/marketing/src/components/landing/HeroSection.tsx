import Image from "next/image";
import { Link } from "@/lib/navigation";

function HeroSection() {
  return (
    <section className="relative h-[100dvh] min-h-[42rem] w-full overflow-hidden bg-black">
      <Image
        src="/images/creshots/matthew-henry-VviFtDJakYk-unsplash.jpg"
        alt="Office towers rising into a foggy sky"
        fill
        priority
        quality={88}
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/5 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex h-full max-w-[76rem] items-end px-4 pb-12 pt-28 sm:pb-16 md:px-6 lg:pb-20 lg:pt-32">
        <div className="flex max-w-[62rem] flex-col items-start">
          <h1 className="max-w-[61rem] text-left text-[2.125rem] font-normal leading-[0.97] text-white sm:text-[2.75rem] lg:text-[3rem]">
            Commercial real estate work, connected from evidence to decision.
          </h1>
          <p className="mt-5 max-w-[39rem] text-left text-[15px] font-normal leading-[1.5] tracking-[-0.03em] text-white sm:mt-6 sm:text-[17px]">
            Cyrenza is building a professional work system for commercial real estate firms.
          </p>
          <Link
            to="/contact-sales"
            className="mt-7 inline-flex min-h-11 items-center whitespace-nowrap bg-white px-5 py-2.5 text-[14px] font-medium tracking-[-0.03em] text-black transition-opacity hover:opacity-80 sm:mt-8"
          >
            Request access
          </Link>
        </div>
      </div>
    </section>
  );
}

export { HeroSection };
