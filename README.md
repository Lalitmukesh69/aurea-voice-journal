# ✨ Aurea — AI-Powered Voice Journal & Personal Life Ledger

<p align="center">
  <img src="https://api.dicebear.com/7.x/initials/svg?seed=Aurea&backgroundColor=d4a373&fontFamily=Georgia" alt="Aurea Logo" width="120" height="120" style="border-radius: 30px; margin-bottom: 20px;" />
</p>

<h3 align="center">Aurea</h3>

<p align="center">
  <strong>An elegant, private, AI-augmented voice journal designed to help you synthesize your thoughts, analyze your mood, and write the chapters of your life.</strong>
</p>

<p align="center">
  <a href="https://github.com/aurea-app/aurea-android/actions/workflows/ci.yml">
    <img src="https://img.shields.io/badge/CI-passing-success?style=flat-square&color=6366F1" alt="Build Status" />
  </a>
  <a href="https://reactnative.dev/">
    <img src="https://img.shields.io/badge/React%20Native-0.81-blue?style=flat-square&logo=react" alt="React Native" />
  </a>
  <a href="https://expo.dev/">
    <img src="https://img.shields.io/badge/Expo-54-black?style=flat-square&logo=expo" alt="Expo" />
  </a>
  <a href="https://supabase.com/">
    <img src="https://img.shields.io/badge/Supabase-Database%20%26%20Auth-emerald?style=flat-square&logo=supabase" alt="Supabase Backend" />
  </a>
  <a href="https://opensource.org/licenses/MIT">
    <img src="https://img.shields.io/badge/License-MIT-gold?style=flat-square" alt="License MIT" />
  </a>
</p>

---

## 📖 Table of Contents
1. [Introduction](#-introduction)
2. [Core Features](#-core-features)
3. [System Architecture](#-system-architecture)
4. [Visual Design System](#-visual-design-system)
5. [Getting Started](#-getting-started)
6. [Environment Configuration](#-environment-configuration)
7. [Database Schema & Types](#-database-schema--types)
8. [Security & Vault Encryption](#-security--vault-encryption)
9. [Contributing](#-contributing)
10. [License](#-license)

---

## 🌟 Introduction

**Aurea** is more than a journal; it is a **living biography**. In today's fast-paced world, sitting down to write can feel like a chore. Aurea makes journaling seamless by capturing your spoken words, transcribing them with high accuracy, and using AI to rewrite them into beautifully structured prose while extracting deep life insights, tracking your mood, and automatically grouping your days into thematic "life chapters."

Built with **privacy first** in mind, Aurea integrates a secure on-device cryptographic vault to keep your raw text and emotional analyses confidential, ensuring that your inner thoughts remain entirely yours.

---

## 🎨 Core Features

*   🎙️ **Voice Recording & Transcription**: Record your thoughts on-the-go. Real-time audio levels visualization (metering) and pause/resume capabilities powered by `expo-av`, with serverless transcription.
*   🧠 **AI Re-writing & Insights**: Auto-rewrites raw speech into elegant journal entries, generating custom titles, mood scores (with emoji & descriptive labels), relevant tags, and a philosophical assistant response (*Auri Insight*).
*   🔒 **Secure Cryptographic Vault**: Local security system using SHA-256 hashed PIN codes and salt storage in Android/iOS Secure Store keys (`expo-secure-store`) to manage local encryption layers.
*   📚 **Life Chapters**: Dynamically groups entries into chapters using a PostgreSQL procedure (`get_or_create_current_chapter`). Chapters summarize user periods, tracking start/end dates, total entries, and progress.
*   💳 **Tiered Memberships**: Integrates a plan tier system (Free, Reflect, Legacy, Sprint) supporting subscription status tracking, billing cycle records, and history.

---

## 🏗️ System Architecture

Aurea is split into a frontend client (React Native & Expo Router) and a serverless backend powered by Supabase.

```mermaid
graph TD
    A[React Native / Expo Client] -->|1. Record Audio| B[expo-av Audio Recorder]
    B -->|2. Send Audio File| C[transcribe-audio Edge Function]
    C -->|3. Return Transcription| A
    A -->|4. Save Raw Entry| D[(Supabase Database)]
    D -->|5. Trigger Trigger/Hook| E[process-entry Edge Function]
    E -->|6. Run AI Analysis & Summary| F[OpenAI / Gemini API]
    F -->|7. Return Structured Analysis| E
    E -->|8. Update Entry Fields| D
    D -->|9. Sync Realtime| A
```

### Key Services
*   [supabase.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/lib/supabase.ts): Client wrapper implementing a chunked SecureStore adapter to support large Supabase JWT session strings exceeding standard mobile platform buffer sizes.
*   [EntryService.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/services/EntryService.ts): Handles CRUD operations, audio uploads, and triggering background AI edge functions.
*   [VaultService.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/services/VaultService.ts): Controls security PIN authorization, cryptographic hashing of vault keys, and local encryption/decryption layers.

---

## 🎨 Visual Design System

Aurea utilizes the custom **Aurea 2.0 Design System** for a premium, tactile, and warm user experience:

*   **Bone Palette**: `#F2F0E9` background resembling authentic book paper, paired with deep `#1A1A1A` (Ink) typography.
*   **Aura Colors**: Rich functional accents including `#D4A373` (Gold) for premium elements, `#6366F1` (Indigo) for AI interactions, and `#E07A5F` (Human) for warming errors.
*   **Typography**:
    *   *Headlines*: `InstrumentSerif_400Regular` (and italic variant) for a literary aesthetic.
    *   *UI/Body*: `Inter` (Regular, Medium, SemiBold, Bold) for maximum legibility.
    *   *System Data*: `JetBrainsMono` (Regular, Medium) for metadata lines.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed:
*   [Node.js](https://nodejs.org/) (v18+ recommended)
*   [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
*   [Expo CLI](https://docs.expo.dev/more/expo-cli/) (`npm install -g expo-cli`)
*   Android Studio (for Android emulator) or Xcode (for iOS simulator, macOS only)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/aurea-app/aurea-android.git
   cd aurea-android
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the development server:
   ```bash
   npx expo start
   ```

To run specifically on the Android emulator or connected device:
```bash
npm run android
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the root directory and configure the following variables:

```ini
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google Authentication Client ID
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=929150339356-...apps.googleusercontent.com
```

---

## 📊 Database Schema & Types

Aurea integrates seamlessly with a PostgreSQL database via Supabase. Schema definitions are statically typed under [lib/types.ts](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/lib/types.ts).

### Core Tables
1.  `profiles`: Extends user records with onboarding info, preferences, and vault security keys (`encryption_salt`, `encryption_pin`, `encrypted_master_key`).
2.  `entries`: Holds the text and AI analytics (`mood_score`, `mood_label`, `mood_emoji`, `auri_insight`, `rewritten_content`, `tags`, and encrypted column matches).
3.  `chapters`: Segments user records into milestones by calculating entry totals and building markdown summaries.
4.  `subscriptions` & `plan_tiers`: Handles client monetization status tracking.

---

## 🔒 Security & Vault Encryption

Aurea values user privacy above all. The secure vault mechanism follows this layout:

1.  **PIN Setup**: The client generates a random cryptographically secure salt and hashes the user's PIN code using SHA-256 (`VaultService.initializeVault`).
2.  **Key Storage**: The salt and key hash are saved locally using `SecureStore` (relying on Android Keystore / iOS Keychain under the hood).
3.  **In-Memory Unlocking**: Upon entering the correct PIN, the active hash is loaded into volatile memory, allowing text encryption and decryption. Locking or closing the app wipes the active keys.
4.  **Local Cryptography**: Text fields are encrypted using standard encoding algorithms on the client side before synchronized databases store them, preventing access to raw inputs on public servers.

---

## 🤝 Contributing

We welcome contributions from developers, designers, and writers! To make collaboration smooth and professional:
1.  Read our [CONTRIBUTING.md](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/CONTRIBUTING.md) for style rules and Git guidelines.
2.  Familiarize yourself with the [CODE_OF_CONDUCT.md](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/CODE_OF_CONDUCT.md).
3.  Choose or create an issue, fork the repository, and submit a Pull Request!

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](file:///c:/Users/testadmin/Desktop/aurea%20android%20app/LICENSE) file for details.
