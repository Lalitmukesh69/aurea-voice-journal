<p align="center">
  <img src="banner.png" alt="Aurea Banner" width="100%">
</p>

# Aurea — End-to-End Encrypted AI Voice Journal

Aurea is a secure, emotionally intelligent voice journal that translates raw, unfiltered thoughts into clarity, structure, and a lasting personal legacy. It combines high-end client-side cryptography, real-time voice capturing, and state-of-the-art generative AI to construct an "Operating System for the Soul."

---

## Key Features

- 🎙️ **Voice-First Journaling** — Speak your mind freely. Real-time transcription maps natural speech to text using Gemini 2.5 Flash.
- 🔒 **Zero-Knowledge E2EE** — Plaintext text never touches the cloud. Data is encrypted client-side using native Web Crypto API standards (AES-GCM 256-bit) before storage.
- 🧠 **AI-Powered Clarity** — Thoughts are formatted into clean, beautiful narrative prose. Auri, the built-in companion, offers deep reflections tailored to stoic, therapeutic, or minimal styles.
- 📊 **Emotional Architecture** — View trends and emotional analysis. Plaintext metadata (moods, tags) remains private via safe server-side indexes.
- 📖 **Life Book & Chapters** — Entries are automatically bound into narrative "Life Chapters" based on structural life changes. Once you reach 365 entries, your thoughts can be exported or printed into a premium physical book.

---

## Technical Stack

- **Frontend**: Vite + React, TypeScript, Tailwind CSS, shadcn-ui, Framer Motion
- **Backend**: Supabase (PostgreSQL, Row Level Security, Storage Buckets, Deno Edge Functions)
- **AI Gateway**: Deno Edge Runtime running Gemini 2.5 Flash via AI Gateway
- **Crypto Engine**: Web Crypto API (SubtleCrypto)

---

## Security & E2EE Architecture

Aurea operates on the **Zero-Knowledge Principle**. Plaintext logs never touch our servers.

```
                  ┌─────────────────────────────────────┐
                  │          USER'S BROWSER             │
                  │                                     │
                  │  Plaintext Entry -> client-side     │
                  │  AES-GCM encryption using           │
                  │  PIN-derived Master Key             │
                  └──────────────────┬──────────────────┘
                                     │
                             Secure HTTPS Upload
                                     │
                                     ▼
                  ┌─────────────────────────────────────┐
                  │          SUPABASE DATABASE          │
                  │                                     │
                  │  Stores ONLY ciphertext & IVs       │
                  │  {"iv": "...", "ciphertext": "..."} │
                  └─────────────────────────────────────┘
```

### Key Parameters:
1. **Master Key**: Generated client-side (AES-GCM 256-bit) during onboarding.
2. **Key Wrapping**: The Master Key is encrypted with the user's PIN using PBKDF2 (SHA-256, **310,000 iterations** per OWASP guidelines) + AES-KW.
3. **Session Behavior**: The Master Key lives only in temporary browser memory (`React Context`). Refreshing or logging out immediately locks the vault.
4. **Data Isolation**: Database columns for `title`, `raw_content`, and `rewritten_content` store only `[encrypted]` string indicators, while the actual ciphertext and unique field IVs are saved in JSON columns.

For a detailed review of the security threat model, please check the [Security Architecture Document](./docs/SECURITY_E2EE.md).

---

## Local Development Setup

To run Aurea locally on your machine, follow these steps:

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/aurea-legacy-journal.git
cd aurea-legacy-journal
```

### 2. Configure Local Environment Variables
Create a `.env` file in the root directory by copying the example template:
```bash
cp .env.example .env
```
Fill in your own Supabase configuration keys:
- `VITE_SUPABASE_URL`: Your Supabase URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase publishable API key.

### 3. Install Dependencies & Start Client
```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
Open your browser to `http://localhost:5173`.

---

## Database & Edge Functions Setup

Aurea relies on Supabase Database Schemas and Serverless Edge Functions to transcribe and process entries.

### 1. Setup Database Schemas
If you are deploying to your own Supabase project:
1. Install the [Supabase CLI](https://supabase.com/docs/guides/cli).
2. Initialize and login:
   ```bash
   supabase init
   supabase login
   ```
3. Link your project:
   ```bash
   supabase link --project-ref your-project-id
   ```
4. Push migrations located in `./supabase/migrations` directly to your remote instance:
   ```bash
   supabase db push
   ```

### 2. Set Up Edge Function Secrets
Our AI processing functions (`process-entry`, `transcribe-audio`, and `generate-chapter-summary`) require a Lovable/Gemini Gateway API key to request inference:
```bash
supabase secrets set LOVABLE_API_KEY=your-lovable-api-key
```

### 3. Deploy Edge Functions
Deploy the Edge Functions to your Supabase project using the CLI:
```bash
supabase functions deploy transcribe-audio
supabase functions deploy process-entry
supabase functions deploy generate-chapter-summary
```

---

## Contributing & Collaboration

We welcome contributions from developers, security auditors, designers, and writers! 

For guidelines on coding style, branch management, pull requests, and security policies, please read our [Contributing Guide](./CONTRIBUTING.md).

---

## License

This project is open-source and released under the [MIT License](LICENSE).
