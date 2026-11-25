import { ArrowLeftRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Select } from '../../../components/ui/Select';
import {
  CATEGORIES,
  DEFAULT_UNITS,
  convertInput,
  getCategory,
  type CategoryId,
} from '../lib/converter';
import styles from './ConverterPage.module.css';

const CATEGORY_OPTIONS = CATEGORIES.map((category) => ({
  value: category.id,
  label: category.label,
}));

export function ConverterPage() {
  const [categoryId, setCategoryId] = useState<CategoryId>('length');
  const [valueText, setValueText] = useState('1');
  const [units, setUnits] = useState(DEFAULT_UNITS.length);

  const category = getCategory(categoryId);
  const unitOptions = category.units.map((unit) => ({
    value: unit.id,
    label: `${unit.name} (${unit.symbol})`,
  }));
  const fromSymbol = category.units.find((u) => u.id === units.from)?.symbol;
  const toSymbol = category.units.find((u) => u.id === units.to)?.symbol;
  const outcome = convertInput(categoryId, valueText, units.from, units.to);

  function handleCategoryChange(next: CategoryId) {
    setCategoryId(next);
    setUnits(DEFAULT_UNITS[next]);
  }

  function handleSwap() {
    setUnits((current) => ({ from: current.to, to: current.from }));
  }

  return (
    <>
      <PageHeader
        title="Konverter satuan"
        description="Ubah satuan panjang, massa, suhu, dan volume."
      />
      <Card className={styles.card}>
        <div className={styles.form}>
          <SegmentedControl
            legend="Jenis satuan"
            options={CATEGORY_OPTIONS}
            value={categoryId}
            onChange={handleCategoryChange}
          />

          <Input
            label="Nilai"
            inputMode="decimal"
            autoComplete="off"
            maxLength={30}
            value={valueText}
            onChange={(event) => setValueText(event.target.value)}
            hint="Gunakan koma atau titik sebagai pemisah desimal."
            error={outcome.status === 'invalid' ? outcome.message : undefined}
          />

          <div className={styles.units}>
            <Select
              label="Dari"
              options={unitOptions}
              value={units.from}
              onChange={(event) =>
                setUnits((current) => ({
                  ...current,
                  from: event.target.value,
                }))
              }
            />
            <Button
              variant="secondary"
              className={styles.swap}
              aria-label="Tukar satuan"
              onClick={handleSwap}
            >
              <ArrowLeftRight size={18} aria-hidden="true" />
            </Button>
            <Select
              label="Ke"
              options={unitOptions}
              value={units.to}
              onChange={(event) =>
                setUnits((current) => ({ ...current, to: event.target.value }))
              }
            />
          </div>

          <output className={styles.result} aria-live="polite">
            {outcome.status === 'ok' ? (
              <>
                <span className={styles.resultHint}>
                  {outcome.inputText} {fromSymbol} =
                </span>
                <strong className={styles.resultValue}>
                  {outcome.text} {toSymbol}
                </strong>
              </>
            ) : (
              <span className={styles.resultHint}>
                Masukkan angka untuk melihat hasil.
              </span>
            )}
          </output>
        </div>
      </Card>
    </>
  );
}
