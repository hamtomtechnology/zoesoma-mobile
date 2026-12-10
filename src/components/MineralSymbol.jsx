const normalizeRank = (rank = '') => {
  const value = String(rank).toLowerCase().replace(/[^a-z0-9]+/g, '_');
  if (value === 'normal_member' || value === 'entry_level' || value === 'member') return 'normal_member';
  if (value === 'agent' || value === 'sapphire_agent') return 'agent';
  if (value === 'zoelite_agent' || value === 'amethyst_zoelite_agent') return 'zoelite_agent';
  if (value === 'diamond_manager') return 'diamond_manager';
  return 'normal_member';
};

/** The same faceted mineral language used by the existing web Member Portal. */
export default function MineralSymbol({ rank, className = '' }) {
  const safeRank = normalizeRank(rank);
  const common = { className: `mineral-symbol mineral-${safeRank} ${className}`.trim(), viewBox: '0 0 64 64', 'aria-hidden': true, focusable: 'false' };
  if (safeRank === 'zoelite_agent') return <svg {...common}><g><path className="gem-main" d="M5 27h20v20H5Z" /><path className="gem-light" d="m5 27 7-9h20l-7 9Z" /><path className="gem-deep" d="m25 27 7-9v20l-7 9Z" /><path className="gem-shine" d="M10 34h10m-10 5h7" /><path className="gem-line" d="M5 27 12 18h20v20l-7 9H5Zm0 0h20l7-9M25 27v20" /></g><g><path className="gem-main" d="M39 27h20v20H39Z" /><path className="gem-light" d="m39 27-7-9h20l7 9Z" /><path className="gem-deep" d="m39 27-7-9v20l7 9Z" /><path className="gem-shine" d="M54 34H44m10 5h-7" /><path className="gem-line" d="M59 27 52 18H32v20l7 9h20Zm0 0H39l-7-9M39 27v20" /></g></svg>;
  return <svg {...common}><path className="gem-main" d="m6 24 11-15h30l11 15-26 33Z" /><path className="gem-light" d="m17 9 7 15H6Zm30 0-7 15h18ZM24 24l8 33 8-33Z" /><path className="gem-deep" d="m17 9 7 15h16l7-15-15 6Z" /><path className="gem-line" d="m6 24 11-15h30l11 15-26 33Zm0 0h52M17 9l15 48L47 9M17 9l15 6 15-6" /></svg>;
}
