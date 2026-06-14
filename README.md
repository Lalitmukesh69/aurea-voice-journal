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

## System Architecture & E2EE Data Flow

Aurea operates on a **Zero-Knowledge Principle**. Your private thoughts are encrypted client-side before being uploaded to Supabase. Below is a detailed map of our data flow, highlighting where End-to-End Encryption (E2EE) occurs and where trust boundaries are enforced.

```mermaid
graph TD
    %% Styling classes
    classDef client fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px;
    classDef backend fill:#ecfdf5,stroke:#10b981,stroke-width:2px;
    classDef ai fill:#fff7ed,stroke:#f97316,stroke-width:2px;
    classDef secure fill:#fef2f2,stroke:#ef4444,stroke-width:2px,stroke-dasharray: 5 5;

    subgraph Client ["Client Trust Boundary (User Browser)"]
        UI["1. React Client UI<br>(Plaintext in Memory)"]:::client
        Crypto["6. Web Crypto API<br>(SubtleCrypto Encryption)"]:::client
        Context["7. Encryption Context<br>(Master Key in Memory ONLY)"]:::client
    end

    subgraph Supabase ["Supabase Cloud Boundary (Untrusted)"]
        subgraph EdgeFunctions ["Serverless Edge Functions"]
            Transcribe["2. transcribe-audio<br>(In-Memory Processing)"]:::backend
            Process["4. process-entry<br>(In-Memory Processing)"]:::backend
        end
        DB[("8. Supabase PostgreSQL DB<br>(Stores ONLY Ciphertext & IVs)")]:::secure
    end

    subgraph External ["External AI Boundary"]
        Gemini["3 & 5. Gemini 2.5 Flash API<br>(Zero Data Retention)"]:::ai
    end

    %% Audio Capture & Transcription Flow
    UI -- "Raw Audio File" --> Transcribe
    Transcribe -- "Base64 Audio" --> Gemini
    Gemini -- "Plaintext Transcript" --> Transcribe
    Transcribe -- "Plaintext Transcription" --> UI
    
    %% AI Formatting & Enrichment Flow
    UI -- "Plaintext Transcription" --> Process
    Process -- "Persona & Formatting Prompt" --> Gemini
    Gemini -- "Structured Plaintext Analysis" --> Process
    Process -- "Return: Title, Rewritten Text, Insight" --> UI
    
    %% Client-Side E2EE Execution
    UI -- "Plaintext fields for Encryption" --> Crypto
    Context -- "AES-GCM 256-bit Master Key" --> Crypto
    Crypto -- "Output JSON: { iv: '...', ciphertext: '...' }" --> UI
    
    %% Storage Flow
    UI -- "1. Write Ciphertext to DB<br>2. Write Unencrypted Metadata<br>(mood_score, mood_emoji, tags)" --> DB

    %% Apply Styles
    class UI,Crypto,Context client;
    class Transcribe,Process backend;
    class Gemini ai;
    class DB secure;
```

### Encryption Milestones in the Flow:
1. **Audio Transcription & AI Enrichment (Plaintext, Client & Edge memory only)**: Plaintext contents are generated dynamically via Edge Functions using Gemini. Plaintext exists only in-memory during execution; it is never written to disk or logs.
2. **Client Encryption (The E2EE Lock)**: Once the AI output returns, the React client intercepts the payload. It encrypts the `title`, `raw_content`, `rewritten_content`, and `auri_insight` fields client-side via the Web Crypto API using the PIN-derived Master Key.
3. **Database Insertion (The Safe Storage)**: Only ciphertext arrays and their corresponding individual IVs (`title_encrypted`, `raw_content_encrypted`, etc.) are pushed to the Supabase database. Plaintext columns contain the dummy placeholder string `[encrypted]`. Non-identifiable metadata (e.g. `mood_score`, `tags`) is stored in plaintext to support dashboard filtering.
4. **Client Decryption (The E2EE Unlock)**: When loading the journal, ciphertext blobs are fetched from Supabase. Decryption is performed entirely client-side. If the user session is locked, only `[Vault locked]` is rendered in the UI.

---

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
