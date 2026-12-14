export default function BarraProgreso({ valor }) {
  return (
    <div className="barra" role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${valor}%` }} />
    </div>
  );
}