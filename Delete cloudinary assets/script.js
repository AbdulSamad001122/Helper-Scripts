import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: "dubngcmbl",
  api_key: "768316423295213",
  api_secret: "BtNOqZSfZNNVlL_YOAAErWXvcwY",
});

const folderName = "processed-pdfs";

async function deleteAllAssetsInFolder() {
  try {
    console.log(`🧹 Deleting all assets in folder: ${folderName} ...`);

    // We’ll handle images, videos, and raw files (like PDFs)
    for (const type of ["image", "video", "raw"]) {
      console.log(`Checking for ${type} files...`);
      let nextCursor = null;
      let totalDeleted = 0;

      do {
        // Fetch up to 500 resources
        const result = await cloudinary.api.resources({
          type: "upload",
          resource_type: type,
          prefix: `${folderName}/`,
          max_results: 500,
          next_cursor: nextCursor,
        });

        const resources = result.resources;
        const publicIds = resources.map((r) => r.public_id);

        if (publicIds.length > 0) {
          console.log(`Found ${publicIds.length} ${type} files.`);

          // Split into batches of 100 each
          for (let i = 0; i < publicIds.length; i += 100) {
            const batch = publicIds.slice(i, i + 100);
            console.log(`🧾 Deleting batch ${i / 100 + 1} (${batch.length} files)...`);

            await cloudinary.api.delete_resources(batch, { resource_type: type });
            totalDeleted += batch.length;
          }
        } else {
          console.log(`No ${type} assets found in this batch.`);
        }

        nextCursor = result.next_cursor;
      } while (nextCursor);

      if (totalDeleted > 0) {
        console.log(`✅ Deleted ${totalDeleted} ${type} files from ${folderName}`);
      }
    }

    console.log(`🎉 Finished deleting all files in folder: ${folderName}`);
  } catch (error) {
    console.error("❌ Error deleting assets:", error);
  }
}

deleteAllAssetsInFolder();
