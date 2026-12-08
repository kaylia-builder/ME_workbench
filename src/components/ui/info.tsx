import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '../../i18n';

/**
 * Small ⓘ affordance for rules that would otherwise become paragraphs on the
 * main surface. It opens on click/focus and works on touch, unlike title-only
 * tooltips.
 */
export function InfoTip({ children, label }: { children: ReactNode; label?: string }) {
  const { t } = useI18n();
  const name = label ?? t('Details');
  return (
    <details className="info-tip">
      <summary aria-label={name} title={name}>
        <Info size={13} />
      </summary>
      <div className="info-tip-body">{children}</div>
    </details>
  );
}
