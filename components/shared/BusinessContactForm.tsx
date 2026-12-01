'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

interface Values { name: string; company: string; email: string; message?: string; website?: string; }
interface BusinessContactFormProps { source?: string; cta?: string; className?: string; }

const labelClass = 'text-[0.9375rem] font-medium text-ink';
const errorClass = 'text-[0.9375rem] text-danger';

export function BusinessContactForm({ source = 'contact', cta, className }: BusinessContactFormProps) {
  const t = useTranslations('common.contactForm');
  const tc = useTranslations('common');
  const v = useTranslations('common.validation');
  const id = useId();
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const schema = z.object({ name: z.string().trim().min(2, v('name')).max(120, v('name')), company: z.string().trim().max(160, v('company')), email: z.string().trim().email(v('email')), message: z.string().max(1200, v('message')).optional(), website: z.string().optional() });
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });
  const submit = async (values: Values) => {
    setStatus('loading');
    try {
      const response = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, source }) });
      if (!response.ok) throw new Error('Request failed');
      setStatus('done');
    } catch { setStatus('error'); }
  };

  if (status === 'done') {
    return (
      <div role="status" className={cn('rounded-[1.75rem] bg-tint p-9 ring-1 ring-tint-line sm:p-11', className)}>
        <span className="grid size-11 place-items-center rounded-full bg-brand text-white">
          <Check aria-hidden className="size-5" strokeWidth={2} />
        </span>
        <p className="t-h3 mt-6">{t('successTitle')}</p>
        <p className="t-body mt-3 max-w-md">{t('successBody')}</p>
      </div>
    );
  }

  const fields = ['name', 'company', 'email'] as const;
  return (
    <form onSubmit={handleSubmit(submit)} noValidate data-clarity-mask="true" aria-busy={status === 'loading'} className={cn('grid gap-6', className)}>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register('website')} />
      <div className="grid gap-6 sm:grid-cols-2">
        {fields.map((name) => (
          <div key={name} className={cn('grid content-start gap-2.5', name === 'email' && 'sm:col-span-2')}>
            <label htmlFor={`${id}-${name}`} className={labelClass}>
              {t(name === 'company' ? 'organization' : name)}
              {name === 'company' && <span className="font-normal text-ink-3"> {t('messageOptional')}</span>}
            </label>
            <input
              id={`${id}-${name}`}
              type={name === 'email' ? 'email' : 'text'}
              autoComplete={name === 'company' ? 'organization' : name}
              placeholder={t(name === 'company' ? 'organizationPlaceholder' : `${name}Placeholder`)}
              disabled={status === 'loading'}
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
              className="field"
              {...register(name)}
            />
            {errors[name] && <p id={`${id}-${name}-error`} role="alert" className={errorClass}>{errors[name]?.message}</p>}
          </div>
        ))}
      </div>
      <div className="grid gap-2.5">
        <label htmlFor={`${id}-message`} className={labelClass}>
          {t('messageLabel')}
          <span className="font-normal text-ink-3"> {t('messageOptional')}</span>
        </label>
        <textarea
          id={`${id}-message`}
          rows={5}
          disabled={status === 'loading'}
          placeholder={t('messagePlaceholder')}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id}-message-error` : undefined}
          className="field resize-y"
          {...register('message')}
        />
        {errors.message && <p id={`${id}-message-error`} role="alert" className={errorClass}>{errors.message.message}</p>}
      </div>
      {status === 'error' && (
        <p role="alert" className={errorClass}>
          {t('error')} <a href="mailto:info@renuir.com" className="underline">info@renuir.com</a>
        </p>
      )}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={status === 'loading'} className="btn btn-brand btn-arrow w-full cursor-pointer justify-between ps-6 disabled:cursor-wait disabled:opacity-70 sm:w-fit">
          {cta ?? t('cta')}
          <span className="disc">
            {status === 'loading' ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />}
          </span>
        </button>
        <p className="t-small max-w-xs sm:text-end">
          {tc('consentText')}{' '}
          <Link href="/privacy" className="link">{tc('consentLink')}</Link>
        </p>
      </div>
    </form>
  );
}
