// .prettierrc.mjs
/** @type {import("prettier").Config} */
export default {
	plugins: ["prettier-plugin-astro", "@ianvs/prettier-plugin-sort-imports"],
	"semi": true,
	"tabWidth": 2,
	"singleQuote": true,
	"jsxSingleQuote": true,
	overrides: [
		{
			files: "*.astro",
			options: {
				parser: "astro",
			},
		},
		{
			"files": ["*.ts", "*.tsx"],
			"options": {
				"parser": "typescript"
			}
		},
		{
			"files": ["*.js", "*.jsx"],
			"options": {
				"parser": "babel"
			}
		}
	],
	"importOrder": [
		"^(astro:(.*)$)|^(astro$)",
		"<THIRD_PARTY_MODULES>",
		"",
		"^@/app/(.*)$",
		"^@/widgets/(.*)$",
		"^@/features/(.*)$",
		"^@/entities/(.*)$",
		"^@/shared/(.*)$",
		"",
		"^~/(.*)$",
		"^[../]",
		"^[./]"
	],
	"importOrderParserPlugins": ["typescript", "jsx", "decorators-legacy"],
};
