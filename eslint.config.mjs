import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "**/node_modules/**",
      ".next/**",
      "src/prisma/client/**",
      "prisma/client/**",
      "**/generated/**"
    ]
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-unused-vars": ["warn", {
        "argsIgnorePattern": "^_",
        "varsIgnorePattern": "^_",
        "ignoreRestSiblings": true
      }],
      "@typescript-eslint/no-unused-expressions": "warn",
      "@typescript-eslint/no-this-alias": "warn",
      "@typescript-eslint/no-require-imports": "warn",
      "react/no-unescaped-entities": "off",
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-empty-function": ["error", { allow: ['arrowFunctions'] }],
    }
  },
  {
    files: [
      "**/page.tsx",
      "**/layout.tsx",
      "**/route.ts",
      "**/types/**",
      "**/services/**",
      "**/components/**"
    ],
    rules: {
      "@typescript-eslint/no-unused-vars": "off"
    }
  },
  {
    files: ['src/hooks/useDashboardRefresh.ts'],
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off',
    },
  }
];

export default eslintConfig;
