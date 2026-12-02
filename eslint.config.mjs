import { defineConfig } from 'eslint/config'
import tseslint from '@electron-toolkit/eslint-config-ts'
import eslintConfigPrettier from '@electron-toolkit/eslint-config-prettier'
import eslintReact from '@eslint-react/eslint-plugin'
import eslintPluginReactHooks from 'eslint-plugin-react-hooks'
import eslintPluginReactRefresh from 'eslint-plugin-react-refresh'

// Keep the official react-hooks rules; turn off @eslint-react's copies of them to avoid double reports.
const duplicateHooksRulesOff = Object.fromEntries(
	Object.keys(eslintReact.configs['disable-conflict-eslint-plugin-react-hooks'].rules).map(
		(rule) => [rule.replace('react-hooks/', '@eslint-react/'), 'off']
	)
)

export default defineConfig(
	{ ignores: ['**/node_modules', '**/dist', '**/out', '.agents/**', '.codex/**'] },
	tseslint.configs.recommended,
	{
		files: ['**/*.{ts,tsx}'],
		extends: [eslintReact.configs['recommended-typescript'], eslintPluginReactRefresh.configs.vite],
		plugins: {
			'react-hooks': eslintPluginReactHooks
		},
		rules: {
			...eslintPluginReactHooks.configs.recommended.rules,
			...duplicateHooksRulesOff,
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/explicit-function-return-type': 'off'
		}
	},
	{
		files: ['src/renderer/src/components/ui/**/*.{ts,tsx}'],
		rules: {
			'@typescript-eslint/explicit-function-return-type': 'off',
			'react-refresh/only-export-components': 'off',
			'@typescript-eslint/no-explicit-any': 'off'
		}
	},
	eslintConfigPrettier
)
