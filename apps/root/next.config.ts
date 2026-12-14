/**
 * Nextjs 설정 모듈
 *
 * @author RWB
 * @since 2026.10.29 목 11:25:04
 */

import process from 'node:process';

import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('../../packages/global-service-group/i18n-service-pack/src/func/request/index.ts');

// GitHub Pages는 정적 파일만 제공하므로 배포 빌드는 정적 내보내기를 한다.
// 개발 서버는 public/index.html을 /gis-dev에 띄워 주지 않아 redirects로 대신한다.
const routingConfig: NextConfig =
	process.env.NODE_ENV === 'development'
		? { redirects: async () => [{ destination: '/ko', permanent: false, source: '/' }] }
		: { output: 'export' };

const nextConfig: NextConfig = {
	...routingConfig,
	basePath: '/gis-dev',
	/* config options here */
	experimental: {
		agentUpgrade: 'security'
	},
	images: {
		remotePatterns: [
			{
				hostname: 'www.starbucks.co.kr',
				pathname: '/upload/**',
				port: '',
				protocol: 'https'
			}
		],
		// 정적 내보내기에는 이미지 최적화 서버가 없다.
		unoptimized: true
	},
	reactCompiler: true,
	// GitHub Pages에서 /ko/osm 같은 주소가 그대로 열리도록 ko/osm/index.html 형태로 만든다.
	trailingSlash: true
};

export default withNextIntl(nextConfig);
