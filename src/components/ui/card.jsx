export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl liquid-glass ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardContent({ className = '', children, ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}


