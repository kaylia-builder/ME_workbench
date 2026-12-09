import { useEffect } from 'react';
import type { Execution, SavedContract } from '../../shared/types';
import { SavedConsole } from './SavedConsole';
import { Button } from './ui/button';
import { useI18n } from '../i18n';

export function Console({
  online,
  contracts,
  contract,
  onSelectContract,
  onOpenContracts,
  onLoadSample,
  onGuided,
  onUpdated,
  onQuickSave,
}: {
  online: boolean;
  contracts: SavedContract[];
  contract?: SavedContract;
  onSelectContract: (id: string) => void;
  onOpenContracts: () => void;
  onLoadSample: () => Promise<void>;
  onGuided: () => void;
  onUpdated: () => Promise<unknown>;
  onQuickSave?: (value: Execution) => Promise<unknown>;
}) {
  const { t } = useI18n();
  useEffect(() => {
    if (!contract && contracts[0]) onSelectContract(contracts[0].id);
  }, [contract, contracts, onSelectContract]);

  if (!contracts.length)
    return (
      <section className="panel console-empty" aria-label={t('Console')}>
        <h2>{t('No contracts')}</h2>
        <div className="transfer-actions">
          <Button onClick={onOpenContracts}>{t('Import contract')}</Button>
          <Button variant="secondary" onClick={() => void onLoadSample()}>
            {t('Use sample Counter')}
          </Button>
          <Button variant="secondary" onClick={onGuided}>
            {t('Guided check')}
          </Button>
        </div>
      </section>
    );

  return (
    <SavedConsole
      online={online}
      contracts={contracts}
      contract={contract}
      onSelectContract={onSelectContract}
      onUpdated={onUpdated}
      onQuickSave={onQuickSave}
    />
  );
}
