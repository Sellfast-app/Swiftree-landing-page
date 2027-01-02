/**
 * "No open roles right now." (frame 83), before the footer. The hero's
 * "See open positions" button jumps here.
 */

const EMAIL = "careers@swiftree.app";

const OpenRolesSection = () => (
  <section
    id="open-positions"
    data-dark-section
    data-header-tone="orange"
    className="flex min-h-[72svh] flex-col items-center justify-center bg-[#352000] px-5 py-24 text-center sm:px-8 lg:min-h-screen lg:[--u:min(calc(100vw/1728),calc(100vh/780))]"
  >
    <h2 className="text-balance text-[clamp(34px,10.4vw,58px)] font-semibold leading-[1.14] tracking-[-0.01em] text-white lg:text-[calc(58*var(--u))] lg:leading-[calc(80*var(--u))]">
      No open roles right now.
    </h2>
    <div className="mt-5 max-w-[600px] space-y-6 text-[clamp(16px,4.5vw,22px)] leading-[1.45] text-[#C9BFB0] lg:mt-[calc(21*var(--u))] lg:max-w-[calc(1030*var(--u))] lg:space-y-[calc(29*var(--u))] lg:text-[calc(24*var(--u))] lg:leading-[calc(29*var(--u))] lg:tracking-[0.018em] lg:text-[#989085]">
      <p className="max-lg:text-balance">
        We&rsquo;re not hiring for a specific role at the moment, but we&rsquo;re always interested in meeting
        thoughtful people who believe in what we&rsquo;re building.
      </p>
      <p className="max-lg:text-balance">
        Send us a little about yourself and what you&rsquo;d love to contribute{" "}
        <a
          href={`mailto:${EMAIL}`}
          className="whitespace-nowrap rounded-sm py-3 text-[#EB9214] underline-offset-4 hover:underline focus-visible:underline"
        >
          {EMAIL}
        </a>
      </p>
    </div>
  </section>
);

export default OpenRolesSection;
