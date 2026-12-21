import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import type { MemberWithId } from '@/features/budget/useMembers';
import { CURRENCIES, CURRENCY_CODES, type CurrencyCode } from '@/shared/currencies';
import { CheckIcon, ChevronRightIcon, SpinnerIcon } from '@/shared/icons';
import { formatMinor, parseAmount } from '@/shared/money';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Dropdown } from '@/shared/ui/Dropdown';

type Props = {
  name: string;
  email: string;
  limitMinor: number;
  baseCurrency: CurrencyCode;
  members: MemberWithId[];
  uid: string;
  tagCount: string;
  excludedCount: number;
  onLimit: (minor: number) => void;
  onCurrency: (code: CurrencyCode) => void;
  onInvite: () => void;
  inviting: boolean;
  copied: boolean;
  onLeave: () => void;
  canRemove: boolean;
  onRemove: (memberId: string) => void;
};

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="pb-18">
    <div className="pb-6 text-12 text-ink-subtle">{title}</div>
    {children}
  </div>
);

const Row = ({
  title,
  value,
  chevron = false,
  to,
  onClick,
  trailing,
}: {
  title: string;
  value?: string;
  chevron?: boolean;
  to?: string;
  onClick?: () => void;
  trailing?: ReactNode;
}) => {
  const body = (
    <>
      <span className="truncate text-15">{title}</span>
      <span className="flex shrink-0 items-center gap-8 text-15 text-ink-subtle">
        {value}
        {trailing}
        {chevron ? <ChevronRightIcon className="text-ink-faint" /> : null}
      </span>
    </>
  );

  const shape = 'flex h-48 items-center justify-between gap-12 border-t border-border-soft';

  if (to) {
    return (
      <Link to={to} className={shape}>
        {body}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${shape} w-full text-left`}>
        {body}
      </button>
    );
  }

  return <div className={shape}>{body}</div>;
};

export const SettingsMobile = ({
  name,
  email,
  limitMinor,
  baseCurrency,
  members,
  uid,
  tagCount,
  excludedCount,
  onLimit,
  onCurrency,
  onInvite,
  inviting,
  copied,
  onLeave,
  canRemove,
  onRemove,
}: Props) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<MemberWithId | null>(null);

  const saveLimit = () => {
    const parsed = parseAmount(draft, baseCurrency);

    if (parsed !== null) {
      onLimit(parsed);
    }

    setEditing(false);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-20 pt-safe">
        <div className="flex h-36 items-center">
          <div className="text-20 font-semibold tracking-tight">Настройки</div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-20 pt-22">
        <Group title="Бюджет">
          {editing ? (
            <div className="flex h-48 items-center justify-between gap-12 border-t border-border-soft">
              <span className="text-15">Лимит на месяц</span>
              <span className="flex items-center gap-8">
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={saveLimit}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.currentTarget.blur();
                    }
                  }}
                  inputMode="decimal"
                  placeholder="0,00"
                  aria-label="Лимит на месяц"
                  autoFocus
                  className="tabular w-110 text-right text-16 outline-none"
                />
                <button type="button" onClick={saveLimit} className="text-15 text-ink-subtle">
                  Готово
                </button>
              </span>
            </div>
          ) : (
            <Row
              title="Лимит на месяц"
              value={formatMinor(limitMinor, baseCurrency)}
              chevron
              onClick={() => {
                setDraft('');
                setEditing(true);
              }}
            />
          )}

          <Row
            title="Основная валюта"
            trailing={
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
                align="right"
              />
            }
          />
        </Group>

        <Group title="Приложение">
          <Row
            title="Категории и теги"
            value={`7 категорий, ${tagCount}`}
            chevron
            to="/settings/tags"
          />
          <Row
            title="Не учитывать в статистике"
            value={excludedCount === 0 ? 'ничего' : String(excludedCount)}
            chevron
            to="/settings/excluded"
          />
        </Group>

        <Group title="Общий бюджет">
          {members.map((member) =>
            canRemove && member.id !== uid ? (
              <Row
                key={member.id}
                title={member.name}
                value="участник"
                chevron
                onClick={() => setPending(member)}
              />
            ) : (
              <Row
                key={member.id}
                title={member.name}
                value={`${member.role === 'owner' ? 'владелец' : 'участник'}${
                  member.id === uid ? ' · вы' : ''
                }`}
              />
            ),
          )}
          <Row
            title="Пригласить по ссылке"
            value={copied ? 'ссылка скопирована' : undefined}
            trailing={
              inviting ? (
                <SpinnerIcon />
              ) : copied ? (
                <CheckIcon className="text-positive" />
              ) : undefined
            }
            onClick={onInvite}
          />
        </Group>

        <Group title="Аккаунт">
          <div className="flex items-center gap-14 border-t border-border-soft py-14">
            <div className="flex size-48 items-center justify-center rounded-2xl border border-border text-16 font-medium text-ink-subtle">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-16 font-medium">{name}</div>
              <div className="mt-2 truncate text-13 text-ink-subtle">{email}</div>
            </div>
            <button type="button" onClick={onLeave} className="shrink-0 text-15 text-ink-subtle">
              Выйти
            </button>
          </div>
        </Group>

        <div className="pb-18 text-12 text-ink-faint">Finora {__APP_VERSION__}</div>
      </div>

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
