/**
 * 맵 프로바이더 organism 컴포넌트
 *
 * @author RWB
 * @since 2026.10.20 화 14:19:18
 */

'use client';

import 'ol/ol.css';

import { ChevronLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import type { MapOptions } from 'ol/Map';
import { type DetailedHTMLProps, type HTMLAttributes, useEffect, useRef } from 'react';

import { MapContext } from '@gis-dev/openlayers-service-pack/context/map';
import { useMap } from '@gis-dev/openlayers-service-pack/hooks/map';
import { Button } from '@gis-dev/shadcn-ui-pack/components/ui/button';
import { cn } from '@gis-dev/shadcn-ui-pack/lib/utils';

import SettingsPopover from '#/organism/global/SettingsPopover';

const CROSS_HAIR_CLS = cn('-translate-1/2 pointer-events-none absolute top-1/2 left-1/2 z-10 bg-neutral-500/70');

export interface MapProviderProps extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
	/**
	 * 옵션
	 */
	options?: MapOptions;
}

/**
 * 맵 프로바이더 organism 컴포넌트 반환 메서드
 *
 * @param {MapProviderProps} param0 MapProviderProps
 *
 * @returns {React.JSX.Element} JSX
 */
export default function MapProvider({ options, className, children, ...props }: MapProviderProps): React.JSX.Element {
	const map = useMap(options);
	const locale = useLocale();

	const ref = useRef<HTMLElement>(null);

	useEffect(() => {
		/* v8 ignore next 3 -- useMap은 마운트 후 항상 Map을 반환하므로 도달 불가능한 방어 분기 */
		if (map === undefined) {
			return;
		}

		map.setTarget(ref.current);

		return () => map.setTarget(undefined);
	}, [map]);

	return (
		<MapContext
			value={{
				map
			}}
		>
			<section
				className={cn('relative h-dvh w-full', className)}
				data-testid="MapProvider"
				ref={ref}
				suppressHydrationWarning
				{...props}
			>
				<Button
					className="absolute top-2 left-2 z-10 size-9"
					nativeButton={false}
					render={
						<Link href={`/${locale}`}>
							<ChevronLeftIcon />
						</Link>
					}
					variant="secondary"
				/>

				<SettingsPopover className="absolute top-12 left-2 z-10" />

				<div className={cn(CROSS_HAIR_CLS, 'h-0.5 w-4')} />
				<div className={cn(CROSS_HAIR_CLS, 'h-4 w-0.5')} />

				{children}
			</section>
		</MapContext>
	);
}
