# Firestore Collection Export Script

A Node.js script to export Firestore collections to JSON files. Designed to handle large collections efficiently with constant memory usage, regardless of collection size.

## Features

- ✅ **Memory Efficient**: Streams data directly to files, avoiding memory issues
- ✅ **Handles Large Collections**: Can export millions of documents without crashing
- ✅ **Batch Processing**: Processes documents in configurable batches (default: 500)
- ✅ **Multiple Collections**: Export one or multiple collections in a single run
- ✅ **Ordered Export**: Exports documents ordered by document ID for consistency
- ✅ **Progress Tracking**: Shows real-time progress for each batch

## Prerequisites

- Node.js (v12 or higher)
- Firebase Admin SDK credentials (service account key)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your Firebase service account key:**
   - Download your Firebase service account key JSON file
   - Place it in this directory as `serviceAccountKey.json`
   - **Important**: Add `serviceAccountKey.json` to `.gitignore` to avoid committing credentials

## Usage

### Export a Single Collection

Export the default collection (`users`):
```bash
node export.js
```

Export a specific collection:
```bash
node export.js collectionName
```

### Export Multiple Collections

Export multiple collections by providing them as arguments:
```bash
node export.js users products orders
```

Example:
```bash
node export.js users products orders reviews
```

This will create separate JSON files for each collection:
- `users.json`
- `products.json`
- `orders.json`
- `reviews.json`

## Output

The script generates JSON files with the following structure:

```json
[
  {
    "id": "document-id-1",
    "field1": "value1",
    "field2": "value2"
  },
  {
    "id": "document-id-2",
    "field1": "value3",
    "field2": "value4"
  }
]
```

Each document includes:
- `id`: The Firestore document ID
- All other fields from the document data

## Configuration

### Batch Size

You can adjust the batch size by modifying the `BATCH_SIZE` constant in `export.js`:

```javascript
const BATCH_SIZE = 500; // Adjust based on document size
```

**Recommendations:**
- Small documents (< 1KB): 500-1000
- Medium documents (1-10KB): 200-500
- Large documents (> 10KB): 50-200

## How It Works

1. **Authentication**: Uses Firebase Admin SDK with service account credentials
2. **Batch Processing**: Fetches documents in batches to avoid timeouts
3. **Streaming**: Writes data directly to file as it processes, not loading everything into memory
4. **Pagination**: Uses Firestore's `startAfter()` for efficient pagination
5. **Ordering**: Orders by document ID for consistent, reproducible exports

## Memory Usage

- **Old approach**: O(n) - Memory usage grows with collection size
- **This script**: O(1) - Constant memory usage regardless of collection size

The script can handle:
- ✅ 10k-50k documents: Works perfectly
- ✅ 100k+ documents: No memory pressure
- ✅ Millions of documents: Constant memory usage

## Example Output

```
📦 Starting export for 2 collection(s): users, products

Starting export for collection: users
Processing in batches of 500 documents...
Batch 1: Exported 500 documents (Total: 500)
Batch 2: Exported 500 documents (Total: 1000)
Batch 3: Exported 250 documents (Total: 1250)
✓ Export complete: users.json
  Total documents exported: 1250
  Total batches processed: 3

Starting export for collection: products
Processing in batches of 500 documents...
Batch 1: Exported 500 documents (Total: 500)
✓ Export complete: products.json
  Total documents exported: 500
  Total batches processed: 1

✅ All exports completed!
```

## Error Handling

- If one collection fails to export, the script continues with the remaining collections
- Errors are logged with clear messages
- The script will not crash if a collection doesn't exist (Firestore will return an empty result)

## Troubleshooting

### "Cannot find module 'firebase-admin'"
Run `npm install` to install dependencies.

### "Cannot find module './serviceAccountKey.json'"
Make sure you've placed your Firebase service account key file in the same directory as `export.js`.

### "Permission denied" errors
Verify that your service account key has the necessary Firestore read permissions.

### Memory issues (shouldn't happen with this script)
If you still experience memory issues:
- Reduce `BATCH_SIZE` in the script
- Check for very large individual documents
- Ensure you're using the latest version of the script with streaming

## Security Notes

- ⚠️ **Never commit** `serviceAccountKey.json` to version control
- ⚠️ Keep your service account keys secure
- ⚠️ Use environment-specific service accounts when possible
- ⚠️ Rotate keys regularly

## License

ISC (Internet Systems Consortium License)

This is a permissive open-source license similar to MIT and BSD. It allows:
- ✅ Commercial and private use
- ✅ Modification and distribution
- ✅ Patent use

Copyright 2026 Tiemoko

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED “AS IS” AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.