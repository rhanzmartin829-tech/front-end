interface Props {
  type: "success" | "error";
  text: string;
}

export default function Toast({ type, text }: Props) {
  const color =
    type === "success"
      ? "bg-emerald-600 text-white"
      : "bg-red-600 text-white";
  return (
    <div
      role="status"
      className={`fixed right-4 top-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${color}`}
    >
      {text}
    </div>
  );
}
