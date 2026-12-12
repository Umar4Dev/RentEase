import Reveal from "../../../components/common/Reveal";

export default function SectionHeading({ title, children }) {
  return (
    <Reveal className="flex items-baseline justify-between">
      <h2 className="font-display text-[28px] font-semibold leading-9 tracking-[-0.25px] text-ink md:text-4xl md:leading-[44px]">
        {title}
      </h2>
      {children}
    </Reveal>
  );
}