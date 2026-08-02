export function AuthBrand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-8 w-8 overflow-hidden rounded-md bg-black">
        <img
          src="/cyrenza-logo.svg"
          alt=""
          className="h-full w-full object-contain brightness-0 invert"
        />
      </div>
      <span className="text-lg text-foreground tracking-[-0.07em]">Cyrenza</span>
    </div>
  );
}
