# Aurea Security Architecture: End-to-End Encryption (E2EE)

**Version:** 2.0  
**Last Updated:** January 2026  
**Encryption Standard:** AES-GCM (256-bit)  
**Key Derivation:** PBKDF2-SHA256  

---

## Table of Contents

1. [Core Security Philosophy](#1-core-security-philosophy)
2. [Encryption Architecture](#2-encryption-architecture)
3. [Key Management](#3-key-management)
4. [Data Classification](#4-data-classification)
5. [Technical Implementation](#5-technical-implementation)
6. [Security Controls](#6-security-controls)
7. [Database Schema](#7-database-schema)
8. [User Experience Flows](#8-user-experience-flows)
9. [Threat Model](#9-threat-model)
10. [Recovery & Edge Cases](#10-recovery--edge-cases)

---

## 1. Core Security Philosophy

### The "Zero Knowledge" Principle

Aurea implements a Zero Knowledge architecture where:

| Component | Can Read User Data? | Purpose |
|-----------|---------------------|---------|
| User's Browser | ✅ Yes | The only place where data exists in plaintext |
| Aurea Servers | ❌ No | Stores encrypted blobs (ciphertext) |
| Database (Supabase) | ❌ No | Contains only encrypted data |
| AI Processing (Gemini) | ⚠️ Temporarily | Processes raw text, never stores it |

**Key Guarantees:**

1. **Browser is the Vault** — Encryption/decryption happens exclusively client-side
2. **Server is Blind** — Backend receives and stores only ciphertext
3. **Key is Private** — Master encryption key never leaves the user's device unencrypted

---

## 2. Encryption Architecture

### 2.1 Encryption Algorithm

```
Algorithm:     AES-GCM (Galois/Counter Mode)
Key Length:    256 bits
IV Length:     96 bits (12 bytes)
Tag Length:    128 bits (built into GCM)
```

**Why AES-GCM?**
- Provides both confidentiality and authenticity (AEAD)
- Hardware-accelerated on modern CPUs
- Native Web Crypto API support
- Industry standard for secure communications

### 2.2 Per-Field IV Strategy

**Critical Security Requirement:** Each encrypted field uses its own unique IV.

```json
// Each encrypted field is stored as:
{
  "iv": "base64-encoded-12-byte-iv",
  "ciphertext": "base64-encoded-encrypted-data"
}
```

**Why per-field IVs?**
- AES-GCM MUST never reuse (key, IV) pairs
- Multiple fields encrypted with same IV = catastrophic security failure
- Enables independent field updates without re-encrypting everything

### 2.3 Encryption Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        ENCRYPTION FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  User Input          Master Key           Random IV             │
│      │                   │                    │                 │
│      ▼                   ▼                    ▼                 │
│  ┌───────┐         ┌──────────┐         ┌─────────┐            │
│  │ Plain │         │ AES-GCM  │         │ Crypto  │            │
│  │ Text  │────────▶│ Encrypt  │◀────────│ Random  │            │
│  └───────┘         └────┬─────┘         └─────────┘            │
│                         │                                       │
│                         ▼                                       │
│                  ┌─────────────┐                                │
│                  │ Ciphertext  │                                │
│                  │ + IV (JSON) │                                │
│                  └──────┬──────┘                                │
│                         │                                       │
│                         ▼                                       │
│                  ┌─────────────┐                                │
│                  │  Supabase   │                                │
│                  │  Database   │                                │
│                  └─────────────┘                                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.4 Decryption Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        DECRYPTION FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Supabase             Master Key           Extracted IV         │
│      │                    │                     │               │
│      ▼                    ▼                     ▼               │
│  ┌───────────┐      ┌──────────┐          ┌─────────┐          │
│  │ Encrypted │      │ AES-GCM  │          │ Parse   │          │
│  │   JSON    │─────▶│ Decrypt  │◀─────────│  JSON   │          │
│  └───────────┘      └────┬─────┘          └─────────┘          │
│                          │                                      │
│                          ▼                                      │
│                   ┌─────────────┐                               │
│                   │  Plaintext  │                               │
│                   │   Content   │                               │
│                   └──────┬──────┘                               │
│                          │                                      │
│                          ▼                                      │
│                   ┌─────────────┐                               │
│                   │   Render    │                               │
│                   │   in UI     │                               │
│                   └─────────────┘                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Key Management

### 3.1 Key Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                       KEY HIERARCHY                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                    ┌──────────────┐                             │
│                    │  User's PIN  │  (6 digits, user memory)    │
│                    └──────┬───────┘                             │
│                           │                                     │
│                           ▼ PBKDF2                              │
│                    ┌──────────────┐                             │
│                    │ Wrapping Key │  (256-bit, derived)         │
│                    └──────┬───────┘                             │
│                           │                                     │
│                           ▼ AES-KW                              │
│                    ┌──────────────┐                             │
│                    │  Master Key  │  (256-bit, random)          │
│                    └──────┬───────┘                             │
│                           │                                     │
│                           ▼ AES-GCM                             │
│                    ┌──────────────┐                             │
│                    │ Journal Data │  (title, content, etc.)     │
│                    └──────────────┘                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 PBKDF2 Parameters (Hardened)

```javascript
const PBKDF2_CONFIG = {
  hash: 'SHA-256',
  iterations: 310000,    // OWASP 2023 recommendation
  saltLength: 16,        // 128 bits
  derivedKeyLength: 256  // bits
};
```

**Why these parameters?**

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Hash | SHA-256 | Standard, well-audited |
| Iterations | 310,000 | OWASP minimum for SHA-256 in 2023+ |
| Salt | 16 bytes | Prevents rainbow table attacks |
| Key Length | 256 bits | Matches AES-256 requirement |

### 3.3 Master Key Generation

```javascript
// Generated once during onboarding ceremony
const masterKey = await crypto.subtle.generateKey(
  { name: 'AES-GCM', length: 256 },
  true,  // extractable for wrapping
  ['encrypt', 'decrypt']
);
```

### 3.4 Key Wrapping (Storage)

The Master Key is wrapped (encrypted) using the PIN-derived key:

```javascript
// Wrap the master key for storage
const wrappedKey = await crypto.subtle.wrapKey(
  'raw',
  masterKey,
  wrappingKey,  // derived from PIN via PBKDF2
  { name: 'AES-KW' }
);
```

### 3.5 Key Storage Locations

| Key | Storage Location | Encrypted? |
|-----|------------------|------------|
| User PIN | User's memory | N/A |
| Salt | Supabase `profiles.encryption_salt` | No (public) |
| Wrapped Master Key | Supabase `profiles.encrypted_master_key` | Yes |
| Key Check | Supabase `profiles.encryption_key_check` | Yes |
| Raw Master Key | Browser memory (session) | No |

---

## 4. Data Classification

### 4.1 Encrypted Fields (Sensitive)

These fields contain personal journal content and are **always encrypted**:

| Table | Field | Description |
|-------|-------|-------------|
| `entries` | `title_encrypted` | Entry title |
| `entries` | `raw_content_encrypted` | Original user input |
| `entries` | `rewritten_content_encrypted` | AI-enhanced content |
| `entries` | `auri_insight_encrypted` | AI-generated insights |

### 4.2 Unencrypted Fields (Metadata)

These fields are stored in plaintext to enable server-side queries:

| Table | Field | Rationale |
|-------|-------|-----------|
| `entries` | `mood_score` | Required for mood graphs/analytics |
| `entries` | `mood_label` | Required for filtering |
| `entries` | `mood_emoji` | UI display |
| `entries` | `tags` | Required for search/filtering |
| `entries` | `created_at` | Timeline ordering |
| `entries` | `favorite` | Quick access filtering |

### 4.3 Storage Format

```json
// Example encrypted entry in database
{
  "id": "uuid-here",
  "user_id": "user-uuid",
  "title_encrypted": "{\"iv\":\"abc123...\",\"ciphertext\":\"xyz789...\"}",
  "raw_content_encrypted": "{\"iv\":\"def456...\",\"ciphertext\":\"uvw321...\"}",
  "rewritten_content_encrypted": "{\"iv\":\"ghi789...\",\"ciphertext\":\"rst654...\"}",
  "auri_insight_encrypted": "{\"iv\":\"jkl012...\",\"ciphertext\":\"opq987...\"}",
  "mood_score": 7,
  "mood_label": "content",
  "mood_emoji": "😊",
  "tags": ["gratitude", "morning"],
  "created_at": "2026-01-06T10:00:00Z"
}
```

---

## 5. Technical Implementation

### 5.1 File Structure

```
src/
├── lib/
│   └── crypto.ts              # Core encryption utilities
├── contexts/
│   └── EncryptionContext.tsx  # React context for key management
├── components/
│   ├── UnlockVaultModal.tsx   # PIN entry with throttling
│   └── ProtectedVault.tsx     # Route protection wrapper
└── hooks/
    └── useEntries.tsx         # Integrates encryption with data layer
```

### 5.2 Core Crypto Functions

#### `generateMasterKey()`
```typescript
export async function generateMasterKey(): Promise<CryptoKey> {
  return await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}
```

#### `deriveKeyFromPin(pin, salt)`
```typescript
export async function deriveKeyFromPin(
  pin: string, 
  salt: Uint8Array
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const pinBuffer = encoder.encode(pin);
  
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    pinBuffer,
    'PBKDF2',
    false,
    ['deriveKey']
  );
  
  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 310000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-KW', length: 256 },
    false,
    ['wrapKey', 'unwrapKey']
  );
}
```

#### `encryptField(text, masterKey)`
```typescript
export async function encryptField(
  text: string, 
  masterKey: CryptoKey
): Promise<EncryptedData> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    masterKey,
    data
  );
  
  return {
    iv: arrayBufferToBase64(iv),
    ciphertext: arrayBufferToBase64(ciphertext)
  };
}
```

#### `decryptField(encryptedData, masterKey)`
```typescript
export async function decryptField(
  encryptedData: EncryptedData, 
  masterKey: CryptoKey
): Promise<string> {
  const iv = base64ToArrayBuffer(encryptedData.iv);
  const ciphertext = base64ToArrayBuffer(encryptedData.ciphertext);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    masterKey,
    ciphertext
  );
  
  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}
```

### 5.3 React Integration

#### Encryption Context
```typescript
interface EncryptionContextType {
  masterKey: CryptoKey | null;
  isUnlocked: boolean;
  isLoading: boolean;
  setupEncryption: (pin: string) => Promise<void>;
  unlockVault: (pin: string) => Promise<boolean>;
  lockVault: () => void;
  encryptText: (text: string) => Promise<string>;
  decryptText: (encryptedJson: string) => Promise<string>;
}
```

#### Protected Route Wrapper
```tsx
<ProtectedVault>
  <YourProtectedComponent />
</ProtectedVault>
```

---

## 6. Security Controls

### 6.1 PIN Attempt Throttling

**Implementation:** Client-side throttling with exponential backoff

```typescript
const MAX_ATTEMPTS = 5;

// Backoff calculation
const getBackoffTime = (attempts: number): number => {
  if (attempts < 3) return 0;
  return Math.pow(2, attempts - 2) * 1000; // 2s, 4s, 8s...
};
```

| Attempt | Backoff | Cumulative Wait |
|---------|---------|-----------------|
| 1-2 | 0s | 0s |
| 3 | 2s | 2s |
| 4 | 4s | 6s |
| 5 | 8s | 14s |
| 6+ | Locked | ∞ |

**After 5 failures:**
- Master key cleared from memory
- User must refresh page
- Counter resets on page reload

### 6.2 Session Security (Web)

**Critical Design Choice:** On web, the master key is ONLY stored in React state (memory). 
It is never persisted to IndexedDB or localStorage. This is intentional per the PRD.

| Event | Action |
|-------|--------|
| Login | Ask for PIN |
| PIN Correct | Unlock vault (key in memory) |
| PIN Wrong | Deny access |
| Tab close | Key automatically cleared |
| Manual lock | Key cleared, redirect to unlock |
| Browser refresh | Key cleared, must re-enter PIN |
| Logout | Clear key, sign out |
| 5 wrong attempts | Backoff (30s, 60s, 120s...) + reset |

**Why no persistence on web?**
- IndexedDB/localStorage can be inspected by malicious scripts
- Web has no secure enclave like iOS Keychain or Android Keystore
- Per-session unlock provides strongest security for browser environment

**Mobile (Planned):**
- Store wrapped master key in iOS Keychain / Android Keystore
- Optional biometric unlock with PIN fallback
- Same crypto, better UX (device has secure storage)

### 6.3 Key Verification

Before accepting a PIN, we verify it can correctly unwrap the master key:

```typescript
// Stored during setup
const keyCheck = await encryptField('aurea-key-check', masterKey);

// Verified during unlock
const decrypted = await decryptField(keyCheck, unwrappedKey);
if (decrypted !== 'aurea-key-check') {
  throw new Error('Invalid PIN');
}
```

---

## 7. Database Schema

### 7.1 Profiles Table (Encryption Fields)

```sql
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS 
  encrypted_master_key TEXT;
  -- Base64 encoded AES-KW wrapped master key

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS 
  encryption_salt TEXT;
  -- Base64 encoded 16-byte PBKDF2 salt

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS 
  encryption_key_check TEXT;
  -- JSON with IV + ciphertext for PIN verification
```

### 7.2 Entries Table (Encrypted Fields)

```sql
ALTER TABLE public.entries ADD COLUMN IF NOT EXISTS 
  title_encrypted TEXT;
  -- JSON: {"iv": "...", "ciphertext": "..."}

ALTER TABLE public.entries ADD COLUMN IF NOT EXISTS 
  raw_content_encrypted TEXT;
  -- JSON: {"iv": "...", "ciphertext": "..."}

ALTER TABLE public.entries ADD COLUMN IF NOT EXISTS 
  rewritten_content_encrypted TEXT;
  -- JSON: {"iv": "...", "ciphertext": "..."}

ALTER TABLE public.entries ADD COLUMN IF NOT EXISTS 
  auri_insight_encrypted TEXT;
  -- JSON: {"iv": "...", "ciphertext": "..."}
```

---

## 8. User Experience Flows

### 8.1 New User Onboarding ("Ceremony")

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENCRYPTION CEREMONY                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User signs in with Google                                   │
│                    │                                            │
│                    ▼                                            │
│  2. Complete onboarding questionnaire                           │
│     (intentions, writing style, etc.)                           │
│                    │                                            │
│                    ▼                                            │
│  3. "Secure Your Journal" screen appears                        │
│     - Explains encryption                                       │
│     - Shows 6-digit PIN input                                   │
│                    │                                            │
│                    ▼                                            │
│  4. User creates 6-digit PIN                                    │
│                    │                                            │
│                    ▼                                            │
│  5. Behind the scenes:                                          │
│     a) Generate random Master Key                               │
│     b) Generate random Salt                                     │
│     c) Derive Wrapping Key from PIN + Salt                      │
│     d) Wrap Master Key                                          │
│     e) Create key check value                                   │
│     f) Store to Supabase                                        │
│                    │                                            │
│                    ▼                                            │
│  6. Redirect to main app (vault unlocked)                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 Returning User Unlock

```
┌─────────────────────────────────────────────────────────────────┐
│                    VAULT UNLOCK FLOW                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User signs in with Google                                   │
│                    │                                            │
│                    ▼                                            │
│  2. App checks: Is vault unlocked?                              │
│     - Check React state for Master Key                          │
│                    │                                            │
│          ┌────────┴────────┐                                    │
│          │                 │                                    │
│        Yes                No                                    │
│          │                 │                                    │
│          ▼                 ▼                                    │
│     Show app         Show UnlockVaultModal                      │
│                            │                                    │
│                            ▼                                    │
│                      User enters PIN                            │
│                            │                                    │
│                            ▼                                    │
│                      Verify & Unwrap Key                        │
│                            │                                    │
│                  ┌─────────┴─────────┐                          │
│                  │                   │                          │
│               Success              Fail                         │
│                  │                   │                          │
│                  ▼                   ▼                          │
│             Show app            Show error                      │
│                                 Increment counter               │
│                                 Apply backoff                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 8.3 Creating an Entry

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENTRY CREATION FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User writes/records journal entry                           │
│                    │                                            │
│                    ▼                                            │
│  2. (Optional) Send to AI for rewriting                         │
│     - Raw text sent to Gemini API                               │
│     - Response received                                         │
│                    │                                            │
│                    ▼                                            │
│  3. User clicks "Save"                                          │
│                    │                                            │
│                    ▼                                            │
│  4. Client-side encryption:                                     │
│     - encryptField(title)     → title_encrypted                 │
│     - encryptField(rawContent) → raw_content_encrypted          │
│     - encryptField(rewritten) → rewritten_content_encrypted     │
│     - encryptField(insight)   → auri_insight_encrypted          │
│                    │                                            │
│                    ▼                                            │
│  5. Send encrypted JSON to Supabase                             │
│     (along with plaintext metadata)                             │
│                    │                                            │
│                    ▼                                            │
│  6. Database stores ciphertext                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Threat Model

### 9.1 Threats Mitigated

| Threat | Mitigation | Status |
|--------|------------|--------|
| Database breach | All sensitive data encrypted | ✅ Protected |
| Supabase admin access | Server has no plaintext | ✅ Protected |
| Network interception | HTTPS + encrypted payloads | ✅ Protected |
| Brute force PIN (online) | No server-side PIN verification | ✅ Protected |
| Brute force PIN (offline) | 310k PBKDF2 iterations | ⚠️ Slowed |
| Session hijacking | Keys in memory only | ✅ Protected |
| XSS attacks | Standard React protections | ⚠️ Depends on app |

### 9.2 Residual Risks

| Risk | Severity | Notes |
|------|----------|-------|
| Weak 6-digit PIN | Medium | Users may choose predictable PINs |
| Device compromise | High | Malware can extract keys from memory |
| Lost PIN | High | No recovery possible by design |
| AI processing | Low | Temporary exposure during rewriting |

### 9.3 Trust Boundaries

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   TRUSTED ZONE (User's Device)                                  │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │  Browser                                                 │  │
│   │  ├── React App                                          │  │
│   │  ├── Master Key (in memory)                             │  │
│   │  └── Plaintext content (in memory)                      │  │
│   └─────────────────────────────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                    ▲ HTTPS (encrypted) ▲                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   UNTRUSTED ZONE (External)                                     │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │  Supabase                                                │  │
│   │  └── Stores only ciphertext                             │  │
│   └─────────────────────────────────────────────────────────┘  │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │  Gemini AI                                               │  │
│   │  └── Temporary plaintext processing (no storage)        │  │
│   └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Recovery & Edge Cases

### 10.1 Forgotten PIN

**By Design:** There is no PIN recovery mechanism.

If a user forgets their PIN:
1. All existing encrypted entries become permanently inaccessible
2. User can reset encryption (loses all data)
3. Start fresh with new PIN

**Rationale:** Recovery mechanisms would compromise zero-knowledge guarantee.

### 10.2 Multiple Devices

Each device/session must:
1. Authenticate with Google
2. Enter PIN to unlock vault
3. Master key derived locally

No key synchronization needed — wrapped key is fetched from Supabase.

### 10.3 Browser Compatibility

**Required:** Web Crypto API support

| Browser | Support |
|---------|---------|
| Chrome 37+ | ✅ |
| Firefox 34+ | ✅ |
| Safari 11+ | ✅ |
| Edge 12+ | ✅ |
| IE | ❌ Not supported |

### 10.4 Error Handling

| Error | User Message | Action |
|-------|--------------|--------|
| Decryption failure | "Unable to decrypt entry" | Log error, show placeholder |
| Key verification fail | "Incorrect PIN" | Increment attempt counter |
| Crypto API unavailable | "Browser not supported" | Block app access |

---

## Appendix A: Security Checklist

- [x] AES-GCM with 256-bit keys
- [x] Unique IV per encrypted field
- [x] PBKDF2 with 310,000 iterations
- [x] 16-byte cryptographic salt
- [x] Key verification before use
- [x] PIN attempt throttling (max 5)
- [x] Exponential backoff on failures
- [x] Keys cleared on session end
- [x] No server-side plaintext storage
- [x] Encrypted fields as JSON with embedded IV

---

## Appendix B: Cryptographic Constants

```typescript
export const CRYPTO_CONFIG = {
  // AES-GCM
  ALGORITHM: 'AES-GCM',
  KEY_LENGTH: 256,
  IV_LENGTH: 12,  // bytes
  
  // PBKDF2
  PBKDF2_HASH: 'SHA-256',
  PBKDF2_ITERATIONS: 310000,
  SALT_LENGTH: 16,  // bytes
  
  // Key Wrapping
  WRAP_ALGORITHM: 'AES-KW',
  
  // Verification
  KEY_CHECK_PHRASE: 'aurea-key-check'
} as const;
```

---

## Appendix C: Related Files

| File | Purpose |
|------|---------|
| `src/lib/crypto.ts` | Core encryption/decryption functions |
| `src/contexts/EncryptionContext.tsx` | React context for key management |
| `src/components/UnlockVaultModal.tsx` | PIN entry UI with throttling |
| `src/components/ProtectedVault.tsx` | Route protection wrapper |
| `src/hooks/useEntries.tsx` | Data layer encryption integration |
| `src/pages/Onboarding.tsx` | Encryption ceremony setup |

---

*This document represents the security architecture as of January 2026. For questions or security concerns, contact the development team.*
