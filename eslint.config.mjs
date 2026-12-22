import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    // Browser scripts loaded by index.html.
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: {
        ...globals.browser
      }
    },
    rules: {
      // Several catch blocks ignore the error object on purpose.
      "no-unused-vars": ["error", { caughtErrors: "none" }]
    }
  },
  {
    // Local preview server (Node, CommonJS).
    files: ["server.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: {
        ...globals.node
      }
    }
  },
  {
    // Build and validation scripts (Node, ES modules).
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node
      }
    }
  },
  {
    // Generated / third-party folders.
    ignores: ["node_modules/**"]
  }
];
