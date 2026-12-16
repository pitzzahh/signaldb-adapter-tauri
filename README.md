# signaldb-adapter-tauri

[![npm version](https://img.shields.io/npm/v/@pitzzahh/signaldb-adapter-tauri?logo=npm)](https://www.npmjs.com/package/@pitzzahh/signaldb-adapter-tauri)
[![Test](https://github.com/pitzzahh/signaldb-adapter-tauri/actions/workflows/test.yml/badge.svg)](https://github.com/pitzzahh/signaldb-adapter-tauri/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Filesystem persistence for [SignalDB](https://github.com/maxnowack/signaldb) in [Tauri](https://tauri.app) apps. One file per collection, with optional AES-256-GCM encryption.

6.48 KB minified (adapter only, 2.79 KB for encryption). Zero runtime dependencies.

## Install

```bash
npm install @pitzzahh/signaldb-adapter-tauri
```

Peer dependencies: `@signaldb/core` 2.x and `@tauri-apps/plugin-fs` 2.x.

## Tauri setup: grant filesystem access

Tauri v2 denies fs access by default, so allow it in a capability file such as `src-tauri/capabilities/default.json`:

```json
{
  "identifier": "main-capability",
  "windows": ["main"],
  "permissions": [
    "fs:allow-exists",
    "fs:allow-read-file",
    "fs:allow-write-file",
    "fs:allow-remove",
    "fs:allow-rename",
    "fs:allow-read-dir",
    {
      "identifier": "fs:scope",
      "allow": ["$APPLOCALDATA", "$APPLOCALDATA/*"]
    }
  ]
}
```

Without these, every read and write fails with a permission error. Keep the scope tight so the adapter can only touch its own directory: `$APPLOCALDATA/*` covers the data files, and the bare `$APPLOCALDATA` lets backup pruning list the folder (`readDir` on the folder itself does not match `/*`). Check the [fs plugin docs](https://tauri.app/plugin/file-system/) if permission names changed since this was written.

## Quick start

```typescript
import { Collection, DefaultDataAdapter } from '@signaldb/core';
import { adapter } from '@pitzzahh/signaldb-adapter-tauri';

const dataAdapter = new DefaultDataAdapter({
  storage: () => adapter('users.json')
});

const users = new Collection('users', dataAdapter);
await users.ready();

await users.insert({ name: 'John Doe', email: 'john@example.com' });
```

Writes are awaited through to disk: `insert` resolves after the file lands. That stores plaintext. For anything beyond throwaway local state, encrypt:

```typescript
import { createEncryption } from '@pitzzahh/signaldb-adapter-tauri/encryption';

const { encrypt, decrypt } = createEncryption('user-supplied-passphrase');

const secure = adapter('secure-data.json', {
  encrypt,
  decrypt,
  security: { enforceEncryption: true }
});
```

Do not hardcode the passphrase: prompt the user for it or keep it in the OS keychain.

## Docs

The [guide](https://github.com/pitzzahh/signaldb-adapter-tauri/blob/main/docs/guide.md) covers key rotation, keeping the passphrase in Stronghold, behavior worth knowing (atomic writes, batching, backups, corrupt files), the API, where files live, the security model, and migrating from 3.x.

Found a vulnerability? See [SECURITY.md](SECURITY.md). MIT licensed, see [LICENSE](LICENSE).
