import { SHAPES } from "../laaminLogoPaths";
import styles from "./LaaminBrandRibbon.module.css";

/**
 * Items per group. Group width = COUNT * item width (see CSS).
 */
const COUNT = 16;

const items = Array.from({ length: COUNT }, (_, i) => i);

const WHITE = ["symbol", "lline", "a1", "a2", "m", "i", "n"] as const;
const CYAN = ["fold", "diamond", "j"] as const;

/** The logo (without the small company line) is defined once and reused. */
function LogoDefinition() {
  return (
    <svg width="0" height="0" className={styles.defs}>
      <symbol id="laamin-ribbon-logo" viewBox="111 221 785 214">
        {WHITE.map((name) => (
          <path key={name} d={SHAPES[name]} fill="#fff" fillRule="evenodd" />
        ))}
        {CYAN.map((name) => (
          <path key={name} d={SHAPES[name]} fill="#29a3d2" fillRule="evenodd" />
        ))}
      </symbol>
    </svg>
  );
}

function RibbonGroup() {
  return (
    <div className={styles.group}>
      {items.map((i) => (
        <div key={i} className={styles.item}>
          <svg className={styles.logo} viewBox="0 0 785 214">
            <use href="#laamin-ribbon-logo" width="785" height="214" />
          </svg>
          <span className={`${styles.sep} bg-brand-400`} />
        </div>
      ))}
    </div>
  );
}

export function LaaminBrandRibbon() {
  return (
    <div
      aria-hidden="true"
      className={`${styles.divider} -my-px bg-gradient-to-b from-[#eaf4fb] to-white`}
    >
      <LogoDefinition />
      <div className={`${styles.band} bg-navy-900`}>
        <div className={styles.track}>
          <RibbonGroup />
          <RibbonGroup />
        </div>
      </div>
    </div>
  );
}