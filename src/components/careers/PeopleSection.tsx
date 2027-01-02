import { useRef } from "react";
import { BG, FOOD_UNIT, FoodRow, TypedMessage } from "./FoodScreen";
import { clamp01, usePinnedProgress } from "./usePinnedProgress";
import { useTypewriter } from "./useTypewriter";

/**
 * "We value people who care..." (frame 82), after the values cards. The section
 * is pinned while the message is typed from light orange to white.
 */

const HEADING = "We value people who care about what they\u2019re building and the people they\u2019re building it for.";
const TEXT =
  "Whether your strength is technology, design, business, operations, marketing, or customer experience, we\u2019d love to hear from people who think deeply and enjoy making things happen.";

/** Share of the scroll where typing starts and ends. */
const TYPE: [number, number] = [0.04, 0.88];

const PeopleSection = () => {
  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const type = useTypewriter(messageRef);

  usePinnedProgress(outerRef, stickyRef, (progress) => type(clamp01((progress - TYPE[0]) / (TYPE[1] - TYPE[0]))));

  return (
    <section
      ref={outerRef}
      data-dark-section
      data-header-tone="white-brown"
      className={`relative h-[calc(100vh+170vh)] lg:h-[calc(100vh+215vh)] ${FOOD_UNIT}`}
      style={{ background: BG }}
    >
      <div ref={stickyRef} className="sticky top-0 h-screen w-full overflow-hidden max-lg:h-dvh" style={{ background: BG }}>
        <TypedMessage ref={messageRef} heading={HEADING} text={TEXT} />
        <FoodRow />
      </div>
    </section>
  );
};

export default PeopleSection;
