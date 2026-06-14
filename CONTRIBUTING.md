# Contributing to Aurea Voice Journal

Thank you for your interest in contributing to **Aurea Voice Journal**! We are building a secure, emotionally intelligent space for people to preserve their memories and life stories. As an open-source project, we value contributions of all types: bug fixes, feature enhancements, security audits, and documentation improvements.

This guide outlines our standards, workflows, and rules to make collaborating with us a seamless experience.

---

## Table of Contents
1. [Code of Conduct](#1-code-of-conduct)
2. [Development Setup](#2-development-setup)
3. [Git Workflow & Branching Strategy](#3-git-workflow--branching-strategy)
4. [Commit Message Guidelines](#4-commit-message-guidelines)
5. [Coding Standards](#5-coding-standards)
6. [E2EE Security Safeguards](#6-e2ee-security-safeguards)
7. [Submitting a Pull Request](#7-submitting-a-pull-request)

---

## 1. Code of Conduct

By participating in this project, you agree to uphold our values of respect, inclusivity, and empathy. Be kind, constructive, and supportive of all contributors.

---

## 2. Development Setup

Aurea is a monorepo consisting of:
- A client-side React single-page application built with **Vite**, **TypeScript**, and **Tailwind CSS**.
- A serverless backend built on **Supabase** (PostgreSQL, Row Level Security, and Deno Edge Functions).

### Prerequisites
- **Node.js**: v18 or later (recommended v20+)
- **Bun** or **npm**
- **Supabase CLI**: Required for local database migrations and edge functions development.

### Step-by-Step Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/aurea-legacy-journal.git
   cd aurea-legacy-journal
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Update the values with your local or staging Supabase credentials.

4. **Initialize Supabase Local Development**
   - Start the local Supabase environment (Docker required):
     ```bash
     supabase start
     ```
   - Run migrations to align your local schema:
     ```bash
     supabase db reset
     ```

5. **Serve the project locally**
   ```bash
   npm run dev
   ```
   Open your browser to the local server port displayed in the terminal (usually `http://localhost:5173`).

---

## 3. Git Workflow & Branching Strategy

To keep our commit history clean and manageable, we follow a simple branching workflow:

- **`main`**: Production-ready code. Direct commits are blocked.
- **`develop`**: Integration branch for upcoming features.
- **Feature / Bugfix Branches**: Always branch off of `develop`.
  - Prefix branch names: `feature/short-desc` or `bugfix/short-desc`.
  - For example: `feature/audio-wave-styles` or `bugfix/vault-pin-backoff`.

---

## 4. Commit Message Guidelines

We enforce a semi-structured commit style inspired by Conventional Commits to make changelogs readable:

`type(scope): subject`

- **`feat`**: A new feature (e.g., `feat(editor): add pause/resume to voice recorder`)
- **`fix`**: A bug fix (e.g., `fix(crypto): clear IndexedDB key correctly on lock`)
- **`docs`**: Documentation changes (e.g., `docs(readme): add deploy steps`)
- **`style`**: Formatting, missing semi-colons, etc.; no production code change
- **`refactor`**: Refactoring production code (e.g., `refactor(insights): simplify emotion extraction`)
- **`perf`**: Performance improvements
- **`chore`**: Updating build tasks, dependencies, etc.

---

## 5. Coding Standards

### TypeScript & React
- **Component Design**: Focus on single-responsibility components. Keep logic clean and modular using React hooks where possible.
- **Strict Types**: Avoid using `any`. Ensure all props and data models are typed.
- **Folder Structure**:
  - Components: `src/components/`
  - React Hooks: `src/hooks/`
  - React Contexts: `src/contexts/`
  - Integrations: `src/integrations/` (Supabase auto-generated models)
  - Crypto & Utilities: `src/lib/`

### Linting & Formatting
Before committing your code, please run:
```bash
# Run ESLint to catch syntax/styling warnings
npm run lint
```
Ensure there are no errors. For formatting, we align to Standard rules.

---

## 6. E2EE Security Safeguards

Aurea is a **Zero-Knowledge** application. If you make modifications to the data pipeline, you **MUST** strictly adhere to the following rules:

1. **Client-Side Encryption Only**: Plaintext journal titles, entries, and insights must **never** be saved directly to the database. They must be encrypted using the utilities in `src/lib/crypto.ts` before reaching the network boundary.
2. **Key Protection**: The master `CryptoKey` must live **only** in temporary React memory (`EncryptionContext`). Never write it to `localStorage` or send it to server logs.
3. **Metadata Leakage**: Check that any metadata stored in plaintext (e.g., tags, mood labels) does not leak personal information or context about the entry.

Please consult our [Security Architecture Document](file:///c:/Users/testadmin/Desktop/aurea-legacy-journal-main/docs/SECURITY_E2EE.md) before modifying any files in:
- `src/lib/crypto.ts`
- `src/contexts/EncryptionContext.tsx`
- `src/components/UnlockVaultModal.tsx`
- `src/components/ProtectedVault.tsx`

---

## 7. Submitting a Pull Request

1. **Verify Your Changes**:
   - Ensure the application builds: `npm run build`.
   - Ensure linting passes: `npm run lint`.
   - Verify that your local migrations match the latest schema.
2. **Push to GitHub**: Push your branch to your fork or origin.
3. **Open a PR**: Open a PR pointing to the `develop` branch.
4. **Fill the PR Template**: Explain *what* was changed, *why* it was changed, and *how* you verified it (attach screenshots/videos for UI adjustments).
5. **Request Review**: Assign appropriate maintainers for review.

We look forward to merging your contributions! 🚀
