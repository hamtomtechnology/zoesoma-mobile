export default function LoadingState({ label = 'Loading your Zoesoma workspace…' }) {
  return <div className="loading-state"><span className="spinner" aria-hidden="true" /><span>{label}</span></div>;
}
