export function Button({ className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400 disabled:opacity-50 disabled:pointer-events-none liquid-glass liquid-glass-btn hover:shadow-[0_12px_40px_rgb(2_132_199_/_0.25)] hover:scale-[1.03] active:scale-[0.99] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}


