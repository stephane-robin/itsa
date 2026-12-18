/** Affiche le toast fourni par useToast() (vert = ok, rouge = error). */
export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
      {toast.text}
    </div>
  );
}