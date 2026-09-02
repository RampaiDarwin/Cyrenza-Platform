import { ArrowUpRight } from "lucide-react";

const founders = [
  {
    name: "Darwin Rampai",
    href: "https://www.linkedin.com/in/darwinrampai",
  },
  {
    name: "Kaelo Jabosigo",
    href: "https://www.linkedin.com/in/kaelo-jabosigo-6b636b36b/",
  },
] as const;

interface FounderContactLinksProps {
  description: string;
}

export function FounderContactLinks({
  description,
}: FounderContactLinksProps) {
  return (
    <div className="w-full max-w-2xl">
      <p className="text-sm font-medium tracking-[-0.025em] text-gray-400">
        Contact the founders
      </p>
      <p className="mt-4 max-w-lg text-base font-normal leading-relaxed tracking-[-0.025em] text-gray-600">
        {description}
      </p>

      <div className="mt-8 border-t border-gray-200">
        {founders.map((founder) => (
          <a
            key={founder.href}
            href={founder.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contact ${founder.name}, opens in a new tab`}
            className="group flex min-h-20 items-center justify-between border-b border-gray-200 text-xl font-normal tracking-[-0.025em] text-black transition-colors hover:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4"
          >
            <span>{founder.name}</span>
            <ArrowUpRight
              className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
