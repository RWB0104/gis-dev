/**
 * 설정 popover organism 컴포넌트
 *
 * @author RWB
 * @since 2026.12.15 화 01:20:44
 */

'use client';

import { SettingsIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type MouseEventHandler, useCallback, useEffect } from 'react';

import { Button, buttonVariants } from '@gis-dev/shadcn-ui-pack/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@gis-dev/shadcn-ui-pack/components/ui/popover';
// React Compiler는 use로 시작하는 이름만 훅으로 인식한다.
import { themeStore as useThemeStore } from '@gis-dev/store-pack/theme';
import { LOCALES } from '@gis-dev/util-pack/const';

const THEMES = [
	{ key: 'system', value: undefined },
	{ key: 'light', value: 'light' },
	{ key: 'dark', value: 'dark' }
] as const;

// 언어 이름은 현재 언어와 상관없이 그 언어로 표기한다.
const LANGUAGE_NAMES: Record<(typeof LOCALES)[number], string> = { en: 'English', ko: '한국어' };

const LEADING_SEGMENT_REGEX = /^\/[^/]*/u;

export interface SettingsPopoverProps {
	/**
	 * 트리거 버튼 클래스명
	 */
	className?: string;
}

/**
 * 설정 popover organism 컴포넌트 반환 메서드
 *
 * 테마를 html 요소에 반영하는 책임도 가지므로, 모든 화면에 하나씩 둔다.
 *
 * @param {SettingsPopoverProps} param0 SettingsPopoverProps
 *
 * @returns {React.JSX.Element} JSX
 */
export default function SettingsPopover({ className }: SettingsPopoverProps): React.JSX.Element {
	const t = useTranslations('settings');
	const locale = useLocale();
	const pathname = usePathname();
	const themeState = useThemeStore((state) => state.themeState);

	const handleThemeClick = useCallback<MouseEventHandler<HTMLElement>>((e) => {
		const { theme } = e.currentTarget.dataset;

		useThemeStore.getState().setThemeState(THEMES.find(({ key }) => key === theme)?.value);
	}, []);

	useEffect(() => {
		const media = window.matchMedia('(prefers-color-scheme: dark)');

		const applyTheme = (): void => {
			const theme = useThemeStore.getState().themeState;

			document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === undefined && media.matches));
		};

		useThemeStore.getState().syncThemeState();
		applyTheme();

		const unsubscribe = useThemeStore.subscribe(applyTheme);

		media.addEventListener('change', applyTheme);

		return () => {
			unsubscribe();
			media.removeEventListener('change', applyTheme);
		};
	}, []);

	return (
		<Popover>
			<PopoverTrigger render={<Button aria-label={t('title')} className={className} size="icon" variant="secondary" />}>
				<SettingsIcon />
			</PopoverTrigger>

			<PopoverContent align="end" className="w-[min(17rem,calc(100vw-1rem))]" side="bottom">
				<PopoverTitle>{t('title')}</PopoverTitle>

				<fieldset className="flex flex-col gap-1.5">
					<legend className="mb-1.5 text-muted-foreground text-xs">{t('theme')}</legend>

					<div className="grid grid-cols-3 gap-1">
						{THEMES.map(({ key, value }) => (
							<Button
								aria-pressed={themeState === value}
								data-theme={key}
								key={key}
								onClick={handleThemeClick}
								size="sm"
								variant={themeState === value ? 'default' : 'outline'}
							>
								{t(key)}
							</Button>
						))}
					</div>
				</fieldset>

				<fieldset className="flex flex-col gap-1.5">
					<legend className="mb-1.5 text-muted-foreground text-xs">{t('language')}</legend>

					<div className="grid grid-cols-2 gap-1">
						{LOCALES.map((target) => (
							<Link
								aria-current={target === locale ? 'true' : undefined}
								className={buttonVariants({ size: 'sm', variant: target === locale ? 'default' : 'outline' })}
								href={pathname.replace(LEADING_SEGMENT_REGEX, `/${target}`)}
								key={target}
								lang={target}
							>
								{LANGUAGE_NAMES[target]}
							</Link>
						))}
					</div>
				</fieldset>
			</PopoverContent>
		</Popover>
	);
}
