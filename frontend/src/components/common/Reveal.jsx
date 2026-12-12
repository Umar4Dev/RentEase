import { useEffect, useRef, useState } from "react";

export default function Reveal({
    children,
    delay = 0,
    from = "translate-y-4",
    className = "",
    as: Tag = "div",
}) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === "undefined") {
            setShown(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.12 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <Tag
            ref={ref}
            style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
            className={`transition duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${shown ? "translate-y-0 scale-100 opacity-100" : `opacity-0 ${from}`
                } ${className}`}
        >
            {children}
        </Tag>
    );
}