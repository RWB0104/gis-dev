/**
 * 설정 popover organism 컴포넌트 테스트
 *
 * @author RWB
 * @since 2026.12.15 화 01:20:44
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

import { themeStore } from '@gis-dev/store-pack/theme';

import SettingsPopover from '.';

vi.mock('next/navigation', () => ({
	usePathname: vi.fn()
}));

vi.mock('next-intl', () => ({
	useLocale: vi.fn(),
	useTranslations: () => (key: string) => key
}));

const media = { addEventListener: vi.fn(), matches: false, removeEventListener: vi.fn() };

/**
 * 팝오버를 열어 렌더링하는 메서드
 */
function renderOpened(): void {
	render(<SettingsPopover />);

	fireEvent.click(screen.getByRole('button', { name: 'title' }));
}

/**
 * OS 테마 변경을 흉내내는 메서드
 */
function changeSystemTheme(matches: boolean): void {
	media.matches = matches;

	const [, listener] = media.addEventListener.mock.lastCall as [string, () => void];

	act(() => listener());
}

describe('[@gis-dev/root-ui-pack] SettingsPopover', () => {
	beforeEach(() => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => media)
		);
		vi.mocked(useLocale).mockReturnValue('ko');
		vi.mocked(usePathname).mockReturnValue('/ko/osm');
	});

	afterEach(() => {
		vi.clearAllMocks();
		vi.unstubAllGlobals();
		media.matches = false;
		themeStore.setState({ themeState: undefined });
		localStorage.clear();
		document.documentElement.classList.remove('dark');
	});

	it('설정 버튼을 렌더링하고 className을 전달한다', () => {
		render(<SettingsPopover className="custom-class" />);

		expect(screen.getByRole('button', { name: 'title' })).toHaveClass('custom-class');
	});

	it('저장된 테마를 html 요소에 반영한다', () => {
		localStorage.setItem('theme', 'dark');

		render(<SettingsPopover />);

		expect(document.documentElement).toHaveClass('dark');
	});

	it('저장된 테마가 없으면 OS 테마를 따른다', () => {
		media.matches = true;

		render(<SettingsPopover />);

		expect(document.documentElement).toHaveClass('dark');
	});

	it('시스템 테마일 때 OS 테마가 바뀌면 바로 반영한다', () => {
		render(<SettingsPopover />);

		changeSystemTheme(true);

		expect(document.documentElement).toHaveClass('dark');
	});

	it('테마를 직접 고른 상태에서는 OS 테마 변경을 무시한다', () => {
		localStorage.setItem('theme', 'light');

		render(<SettingsPopover />);

		changeSystemTheme(true);

		expect(document.documentElement).not.toHaveClass('dark');
	});

	it('다크를 고르면 적용하고 저장한다', () => {
		renderOpened();

		fireEvent.click(screen.getByRole('button', { name: 'dark' }));

		expect(document.documentElement).toHaveClass('dark');
		expect(localStorage.getItem('theme')).toBe('dark');
		expect(screen.getByRole('button', { name: 'dark' })).toHaveAttribute('aria-pressed', 'true');
	});

	it('시스템을 고르면 저장값을 지우고 OS 테마를 따른다', () => {
		localStorage.setItem('theme', 'dark');

		renderOpened();

		fireEvent.click(screen.getByRole('button', { name: 'system' }));

		expect(document.documentElement).not.toHaveClass('dark');
		expect(localStorage.getItem('theme')).toBeNull();
	});

	it('언어 링크는 보던 페이지를 유지한다', () => {
		renderOpened();

		expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/osm');
		expect(screen.getByRole('link', { name: '한국어' })).toHaveAttribute('href', '/ko/osm');
	});

	it('현재 언어를 표시한다', () => {
		renderOpened();

		expect(screen.getByRole('link', { name: '한국어' })).toHaveAttribute('aria-current', 'true');
		expect(screen.getByRole('link', { name: 'English' })).not.toHaveAttribute('aria-current');
	});

	it('언마운트하면 OS 테마 구독을 해제한다', () => {
		const { unmount } = render(<SettingsPopover />);

		unmount();

		expect(media.removeEventListener).toHaveBeenCalledOnce();

		act(() => themeStore.getState().setThemeState('dark'));

		expect(document.documentElement).not.toHaveClass('dark');
	});
});
