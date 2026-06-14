# 🤝 Contributing to Aurea

First off, thank you for considering contributing to Aurea! It's people like you who make open-source software a wonderful place to learn, inspire, and create.

To ensure a smooth, professional, and friendly collaboration environment, please review the guidelines outlined below.

---

## 📖 Table of Contents
1. [Code of Conduct](#-code-of-conduct)
2. [How Can I Contribute?](#-how-can-i-contribute)
3. [Branching Strategy](#-branching-strategy)
4. [Commit Message Guidelines](#-commit-message-guidelines)
5. [Coding & Design Guidelines](#-coding--design-guidelines)
6. [Pull Request Checklist](#-pull-request-checklist)

---

## 🛡️ Code of Conduct

By participating in this project, you agree to abide by our [CODE_OF_CONDUCT.md](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/CODE_OF_CONDUCT.md). Please report any unacceptable behavior to the project maintainers.

---

## 💡 How Can I Contribute?

### Reporting Bugs
*   Check if the bug is already reported in the Issues section.
*   If not, open a new issue using our **Bug Report** template.
*   Provide clear steps to reproduce, environment information, and screenshots if applicable.

### Requesting Features
*   Open a new issue using our **Feature Request** template.
*   Explain the problem it solves and detail how you envision the feature working.

### Submitting Code Changes
1.  Fork the repository and clone it locally.
2.  Create a branch named after your feature/bugfix (see branching guide below).
3.  Implement your changes, keeping in mind our coding guidelines.
4.  Ensure that TypeScript compiles without errors by running `npx tsc --noEmit`.
5.  Submit a Pull Request targeting the `main` branch.

---

## 🌿 Branching Strategy

To keep the repository history clean and manageable, we follow a simple branching model:

*   **`main`**: The stable production branch. Do not commit directly to `main`.
*   **`feature/your-feature-name`**: For new features, page layouts, or component additions.
*   **`bugfix/your-bugfix-name`**: For addressing bugs, crashes, or visual defects.
*   **`docs/your-doc-update`**: For editing guides, README updates, or inline comments.

---

## 💬 Commit Message Guidelines

We use the [Conventional Commits](https://www.conventionalcommits.org/) specification for clear, readable project histories. Commit messages must follow this structure:

```
<type>(<scope>): <short summary>

[optional body]

[optional footer(s)]
```

### Types
*   `feat`: A new user-facing feature.
*   `fix`: A bug fix.
*   `docs`: Documentation changes.
*   `style`: Code style changes (formatting, missing semi-colons) that do not affect functionality.
*   `refactor`: Code restructuring that neither fixes a bug nor adds a feature.
*   `test`: Adding or correcting tests.
*   `chore`: Build configurations, dependencies, package scripts, or internal settings updates.

### Examples
*   `feat(audio): add pause and resume support during recording`
*   `fix(vault): prevent crash on vault initialization failure`
*   `docs(readme): update environment setup instructions`

---

## 🎨 Coding & Design Guidelines

To maintain visual consistency and high code quality:

### 1. Visual Consistency & Style Tokens
*   **No Hardcoded Styles**: Always use the defined style tokens in [constants/AureaTheme.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/constants/AureaTheme.ts) for styling parameters:
    *   Colors: Use `COLORS.Bone`, `COLORS.Ink`, `COLORS.Gold`, etc.
    *   Fonts: Use `FONTS.Serif`, `FONTS.Sans`, `FONTS.Mono`, etc.
    *   Spacing: Use `SPACING.xs`, `SPACING.sm`, `SPACING.md`, etc.
    *   Radii: Use `RADII.sm`, `RADII.md`, `RADII.lg`, etc.
*   Follow our premium design guidelines: keep components sleek, use micro-animations with `react-native-reanimated`, and align text margins elegantly.

### 2. TypeScript Best Practices
*   **Strict Typing**: Avoid using the `any` type. Define explicit interfaces or types for all components, helpers, and state variables.
*   **Database Types**: When interacting with Supabase tables, use the database typings in [lib/types.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/lib/types.ts). For example, `type Entry = Tables<'entries'>`.

### 3. File & Component Structure
*   Place screens and routing modules inside the `app/` folder (using Expo Router convention).
*   Save reusable layout components in `components/` and style variables/assets in `constants/` or `assets/`.
*   Maintain single-responsibility modules: isolate business logic into custom hooks in `hooks/` or services in `services/`.

---

## ✅ Pull Request Checklist

Before submitting your PR, ensure it meets the following criteria:

*   [ ] The PR title follows the Conventional Commits structure.
*   [ ] TypeScript compiles cleanly with no errors (`npx tsc --noEmit`).
*   [ ] Standard code style is maintained, and there are no unused imports/variables.
*   [ ] Any new features are fully documented in code comments and architecture guidelines.
*   [ ] Visual UI modifications are accompanied by screenshots or screen recording demonstrations.
