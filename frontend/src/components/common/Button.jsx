
const styles = {
  primary: "bg-primary text-white hover:shadow-md",
  outline: "border border-line bg-white text-ink hover:border-primary",
};

export default function Button({ children, variant = "primary", className = "", ...props }) {
  return (
    <button
      className={`w-full rounded-lg px-6 py-3 text-center text-sm font-medium transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}