import { useEffect } from 'react';
import type { Execution, SavedContract } from '../../shared/types';
import { ContractReader } from './ContractReader';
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
  onSave,
  onQuickSave,
  onScenarioCreated,
}: {
  online: boolean;
  contracts: SavedContract[];
  contract?: SavedContract;
  onSelectContract: (id: string) => void;
  onOpenContracts: () => void;
  onLoadSample: () => Promise<void>;
  onGuided: () => void;
  onUpdated: () => Promise<unknown>;
  onSave: (value: Execution) => void;
  onQuickSave?: (value: Execution) => Promise<unknown>;
  onScenarioCreated: (id: string) => void;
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
          <Button onClick={onOpenContracts}>{t('Add contract')}</Button>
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
    <ContractReader
      online={online}
      contracts={contracts}
      contract={contract}
      onSelectContract={onSelectContract}
      savedOnly
      onUpdated={onUpdated}
      onSave={onSave}
      onQuickSave={onQuickSave}
      onScenarioCreated={onScenarioCreated}
    />
  );
}
