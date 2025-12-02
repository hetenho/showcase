type Props = { label?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>;

export default function Button({ label = "Click me!", ...rest }: Props) {
  return (
    <button
      {...rest}
      style={{
        padding: "6px 10px",
        borderRadius: 6,
        border: "1px solid #e5e7eb",
        background: "white",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}


