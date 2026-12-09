import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import Reveal from "./effects/Reveal";

const SectionHeader = ({ title, to, linkLabel, onLinkIntent }) => (
  <Reveal className="section-heading">
    <h2 className="section-title">{title}</h2>
    {to && (
      <Link
        to={to}
        onMouseEnter={onLinkIntent}
        onFocus={onLinkIntent}
        className="link-quiet group shrink-0 text-sm"
      >
        {linkLabel}
        <FiArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
      </Link>
    )}
  </Reveal>
);

export default SectionHeader;
