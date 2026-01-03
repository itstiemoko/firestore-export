/**
 * Firestore Collection Export Script
 * 
 * This script exports a Firestore collection to a JSON file.
 * It authenticates using a service account key and exports all documents
 * from the specified collection, including their document IDs.
 * 
 * IMPORTANT: This script handles large collections efficiently by processing
 * documents in batches to avoid memory issues and timeouts.
 */

const admin = require("firebase-admin");
const fs = require("fs");

// Load service account credentials for Firebase Admin SDK authentication
const serviceAccount = require("./serviceAccountKey.json");

// Initialize Firebase Admin SDK with service account credentials
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Get Firestore database instance
const db = admin.firestore();

// Batch size for processing large collections (adjust based on document size)
const BATCH_SIZE = 500;

// Output directory for exported JSON files
const OUTPUT_DIR = "exports";

/**
 * Exports a Firestore collection to a JSON file
 * Handles large collections by processing documents in batches and streaming to file
 * This approach uses constant memory regardless of collection size
 * @param {string} collectionName - The name of the Firestore collection to export
 */
async function exportCollection(collectionName) {
  console.log(`Starting export for collection: ${collectionName}`);
  console.log(`Processing in batches of ${BATCH_SIZE} documents...`);

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const outputFile = `${OUTPUT_DIR}/${collectionName}.json`;
  let lastDoc = null;
  let totalExported = 0;
  let batchCount = 0;
  let isFirstItem = true;

  // Create write stream to write data incrementally (avoids loading entire collection in memory)
  const writeStream = fs.createWriteStream(outputFile);
  
  // Write opening bracket of JSON array
  writeStream.write('[\n');

  // Process collection in batches to handle large collections efficiently
  while (true) {
    batchCount++;
    // Order by document ID for consistent ordering and proper pagination
    let query = db.collection(collectionName)
      .orderBy(admin.firestore.FieldPath.documentId())
      .limit(BATCH_SIZE);

    // Use pagination: start after the last document from previous batch
    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }

    const snapshot = await query.get();

    // If no more documents, break the loop
    if (snapshot.empty) {
      break;
    }

    // Process documents in current batch and write directly to file
    snapshot.forEach(doc => {
      const docData = {
        id: doc.id,
        ...doc.data()
      };

      // Add comma before item if it's not the first one
      if (!isFirstItem) {
        writeStream.write(',\n');
      }
      isFirstItem = false;

      // Write formatted JSON for this document (indented with 2 spaces)
      writeStream.write('  ' + JSON.stringify(docData, null, 2).split('\n').join('\n  '));
      
      lastDoc = doc; // Track last document for pagination
      totalExported++;
    });

    // Progress update
    console.log(`Batch ${batchCount}: Exported ${snapshot.size} documents (Total: ${totalExported})`);

    // If we got fewer documents than the batch size, we've reached the end
    if (snapshot.size < BATCH_SIZE) {
      break;
    }
  }

  // Write closing bracket of JSON array
  writeStream.write('\n]');
  writeStream.end();

  // Wait for stream to finish writing
  await new Promise((resolve, reject) => {
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });

  console.log(`✓ Export complete: ${outputFile}`);
  console.log(`  Total documents exported: ${totalExported}`);
  console.log(`  Total batches processed: ${batchCount}`);
}

/**
 * Main execution function
 * Supports exporting single or multiple collections
 * Collections can be specified via command line arguments or as an array
 */
async function main() {
  // Get collection names from command line arguments or use default
  const collections = process.argv.slice(2).length > 0 
    ? process.argv.slice(2) 
    : ["users"]; // Default collection if none specified

  console.log(`\n📦 Starting export for ${collections.length} collection(s): ${collections.join(", ")}`);
  console.log(`📁 Output directory: ${OUTPUT_DIR}\n`);

  // Export each collection sequentially
  for (const collectionName of collections) {
    try {
      await exportCollection(collectionName);
      console.log(""); // Empty line for readability
    } catch (error) {
      console.error(`❌ Error exporting collection "${collectionName}":`, error.message);
      // Continue with next collection even if one fails
    }
  }

  console.log("✅ All exports completed!");
}

// Execute the export
main().catch(console.error);