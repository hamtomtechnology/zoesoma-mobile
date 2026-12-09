export default function BrandMark({ compact = false }) {
  return <div className={`brand-mark ${compact ? 'brand-mark--compact' : ''}`}><img src="/logo1.svg" alt="Zoesoma Integrated Consultancy" /></div>;
}
