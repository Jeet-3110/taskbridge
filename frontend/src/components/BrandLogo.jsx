const BrandLogo = ({ compact = false }) => (
  <span className={`brand-lockup${compact ? ' brand-lockup-compact' : ''}`}>
    <img
      className="brand-mark brand-logo-light"
      src="/images/tb-mark.png"
      alt="TaskBridge"
    />
    <img
      className="brand-mark brand-logo-dark"
      src="/images/tb-mark-dark.png"
      alt="TaskBridge"
    />
  </span>
);

export default BrandLogo;
