/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  extends: ['next/core-web-vitals', 'next/typescript'],
  rules: {
    // packages/core 격리 규칙: next/react-dom/@supabase/ssr 임포트 금지
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'next',
            importNames: ['default'],
            message:
              'packages/core 는 Next.js에 의존할 수 없습니다. 앱 코드를 src/app, src/server 로 이동하세요.',
          },
          {
            name: 'react-dom',
            message:
              'packages/core 는 react-dom에 의존할 수 없습니다.',
          },
          {
            name: '@supabase/ssr',
            message:
              'packages/core 는 @supabase/ssr에 의존할 수 없습니다. src/server/auth 를 사용하세요.',
          },
        ],
        patterns: [
          {
            group: ['next/*'],
            message:
              'packages/core 에서는 next/* 를 임포트할 수 없습니다.',
          },
        ],
      },
    ],
    // 한국어 개발환경 친화적 규칙 완화
    '@typescript-eslint/no-explicit-any': 'warn',
  },
  overrides: [
    {
      // packages/core 이외의 코드는 next/* 허용
      files: ['src/**/*', 'prisma/**/*', 'scripts/**/*'],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
  ],
}
