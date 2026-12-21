import { useState } from 'react';

import { ExcludedEditor } from '@/features/settings/ExcludedEditor';
import { TagsEditor } from '@/features/settings/TagsEditor';
import type { MemberWithId } from '@/features/budget/useMembers';
import { CURRENCIES, CURRENCY_CODES, type CurrencyCode } from '@/shared/currencies';
import { CheckIcon, SpinnerIcon } from '@/shared/icons';
import { formatAmountOnly, parseAmount } from '@/shared/money';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Dropdown } from '@/shared/ui/Dropdown';
import { Modal } from '@/shared/ui/Modal';

type Props = {
  name: string;
  email: string;
  limitMinor: number;
  baseCurrency: CurrencyCode;
  members: MemberWithId[];
  uid: string;
  tagCount: string;
  excludedTitles: string[];
  onLimit: (minor: number) => void;
  onCurrency: (code: CurrencyCode) => void;
  onInvite: () => void;
  inviting: boolean;
  copied: boolean;
  onLeave: () => void;
  canRemove: boolean;
  onRemove: (memberId: string) => void;
};

const rowClass = 'flex flex-wrap items-center gap-20 border-b border-border-soft py-18';
const labelClass = 'basis-240 text-15';
const hintClass = 'min-w-0 flex-1 basis-200 text-13 text-ink-subtle';

export const SettingsDesktop = ({
  name,
  email,
  limitMinor,
  baseCurrency,
  members,
  uid,
  tagCount,
  excludedTitles,
  onLimit,
  onCurrency,
  onInvite,
  inviting,
  copied,
  onLeave,
  canRemove,
  onRemove,
}: Props) => {
  const [draft, setDraft] = useState(formatAmountOnly(limitMinor, baseCurrency));
  const [pending, setPending] = useState<MemberWithId | null>(null);
  const [editor, setEditor] = useState<'tags' | 'excluded' | ''>('');

  const saveLimit = () => {
    const parsed = parseAmount(draft, baseCurrency);

    if (parsed === null) {
      setDraft(formatAmountOnly(limitMinor, baseCurrency));
      return;
    }

    onLimit(parsed);
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-1400 flex-col px-40 pt-28 pb-40">
      <div>
        <div className="flex h-36 items-center">
          <div className="text-28 leading-36 font-semibold tracking-tight">Настройки</div>
        </div>

        <div className="mt-36 text-15 font-medium">Бюджет</div>
        <div className="mt-14 border-t border-border">
          <div className={rowClass}>
            <label htmlFor="limit" className={labelClass}>
              Лимит на месяц
            </label>
            <div className="flex h-44 w-180 shrink-0 items-center gap-8 rounded-md border border-border px-14 focus-within:border-ink-faint">
              <input
                id="limit"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={saveLimit}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    saveLimit();
                  }
                }}
                inputMode="decimal"
                className="tabular min-w-0 flex-1 text-15 font-medium outline-none"
              />
              <span className="shrink-0 text-15 text-ink-faint">
                {CURRENCIES[baseCurrency].sign}
              </span>
            </div>
            <div className={hintClass}>Остаток считается от этой суммы</div>
          </div>

          <div className={rowClass}>
            <div className={labelClass}>Основная валюта</div>
            <Dropdown
              label={baseCurrency}
              value={baseCurrency}
              options={CURRENCY_CODES.map((code) => ({
                value: code,
                title: code,
                hint: CURRENCIES[code].name,
              }))}
              onPick={(code) => onCurrency(code as CurrencyCode)}
              clearable={false}
              size="field"
            />
            <div className={hintClass}>Остальные валюты доступны в каждой трате</div>
          </div>
        </div>

        <div className="mt-36 text-15 font-medium">Приложение</div>
        <div className="mt-14 border-t border-border">
          <div className={rowClass}>
            <div className={labelClass}>Категории и теги</div>
            <div className={hintClass}>7 категорий, {tagCount}</div>
            <button
              type="button"
              onClick={() => setEditor('tags')}
              className="shrink-0 text-14 text-ink-subtle hover:text-foreground"
            >
              Настроить
            </button>
          </div>

          <div className="flex flex-wrap items-start gap-20 border-b border-border-soft py-18">
            <div className={labelClass}>Не учитывать в статистике</div>
            <div className="min-w-0 flex-1 basis-200">
              <div className="text-14 text-ink-subtle">
                {excludedTitles.length === 0
                  ? 'Сейчас учитываются все категории и теги'
                  : `Исключено: ${excludedTitles.join(', ')}`}
              </div>
              <div className="mt-6 text-13 text-ink-subtle">
                Исключённые траты остаются в истории и в остатке месяца, но не попадают в графики и
                доли
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditor('excluded')}
              className="shrink-0 text-14 text-ink-subtle hover:text-foreground"
            >
              Настроить
            </button>
          </div>
        </div>

        <div className="mt-36 flex items-baseline justify-between gap-20">
          <div className="text-15 font-medium">Общий бюджет</div>
          <button
            type="button"
            onClick={onInvite}
            disabled={inviting}
            title={copied ? 'Ссылка скопирована' : undefined}
            className="flex h-36 w-190 items-center justify-center gap-8 rounded-md border border-border text-14 hover:border-ink-faint disabled:text-ink-faint"
          >
            {inviting ? (
              <SpinnerIcon />
            ) : copied ? (
              <>
                <CheckIcon />
                Ссылка скопирована
              </>
            ) : (
              'Пригласить по ссылке'
            )}
          </button>
        </div>
        <div className="mt-14 border-t border-border">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center gap-20 border-b border-border-soft py-14"
            >
              <div className="flex basis-240 items-center gap-12">
                <div className="flex size-32 items-center justify-center rounded-2xl border border-border text-13 text-ink-subtle">
                  {member.name.slice(0, 1).toUpperCase()}
                </div>
                <span className="truncate text-15 font-medium">{member.name}</span>
              </div>
              <div className="min-w-0 flex-1 basis-160 text-14 text-ink-subtle">
                {member.role === 'owner' ? 'владелец' : 'участник'}
                {member.id === uid ? ' · это вы' : ''}
              </div>
              {canRemove && member.id !== uid ? (
                <button
                  type="button"
                  onClick={() => setPending(member)}
                  className="shrink-0 text-14 text-ink-subtle hover:text-foreground"
                >
                  Убрать
                </button>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-36 text-15 font-medium">Аккаунт</div>
        <div className="mt-14 border-t border-border">
          <div className={rowClass}>
            <div className={labelClass}>{name}</div>
            <div className="min-w-0 flex-1 basis-200 text-14 text-ink-subtle">{email}</div>
            <button
              type="button"
              onClick={onLeave}
              className="shrink-0 text-14 text-ink-subtle hover:text-foreground"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-36 text-12 text-ink-faint">Finora {__APP_VERSION__}</div>

      {editor === 'tags' ? (
        <Modal
          title="Категории и теги"
          note="Теги уточняют трату внутри категории. У каждой категории свои — добавляйте и удаляйте что угодно."
          onClose={() => setEditor('')}
        >
          <TagsEditor />
        </Modal>
      ) : null}

      {editor === 'excluded' ? (
        <Modal
          title="Не учитывать в статистике"
          note="Исключённые траты остаются в истории и в остатке месяца, но не попадают в графики и доли."
          onClose={() => setEditor('')}
        >
          <ExcludedEditor />
        </Modal>
      ) : null}

      {pending ? (
        <ConfirmDialog
          title={`Убрать ${pending.name} из бюджета?`}
          note="Записи участника останутся в истории и в статистике, но он потеряет доступ к бюджету. Вернуть его можно новым приглашением."
          confirmLabel="Убрать"
          onConfirm={() => {
            onRemove(pending.id);
            setPending(null);
          }}
          onCancel={() => setPending(null)}
        />
      ) : null}
    </div>
  );
};
