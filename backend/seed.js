require("dotenv").config();
const pool = require("./db");
const bcrypt = require("bcrypt");

async function seedData() {
  try {
    console.log("🌱 Seeding database with test data...");

    const passwordHash = await bcrypt.hash("Test@123", 10);

    // 1. Create Store Owners
    console.log("Creating Store Owners...");
    const owner1 = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id",
      ["Alice Store Owner (20+ chars)", "alice@example.com", passwordHash, "101 Apple St", "STORE_OWNER"]
    );
    const owner2 = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id",
      ["Bob Store Owner (min 20 chars)", "bob@example.com", passwordHash, "202 Banana Ave", "STORE_OWNER"]
    );

    // 2. Create Stores
    console.log("Creating Stores...");
    const storesCheck = await pool.query("SELECT * FROM stores");
    let store1Id, store2Id;
    
    if (storesCheck.rows.length === 0) {
        const store1 = await pool.query(
        "INSERT INTO stores (name, address, owner_id) VALUES ($1, $2, $3) RETURNING id",
        ["Alice's Tech Gadgets", "101 Apple St", owner1.rows[0].id]
        );
        const store2 = await pool.query(
        "INSERT INTO stores (name, address, owner_id) VALUES ($1, $2, $3) RETURNING id",
        ["Bob's Fresh Groceries", "202 Banana Ave", owner2.rows[0].id]
        );
        store1Id = store1.rows[0].id;
        store2Id = store2.rows[0].id;
    } else {
        console.log("Stores already exist, skipping store creation.");
        store1Id = storesCheck.rows[0].id;
        store2Id = storesCheck.rows.length > 1 ? storesCheck.rows[1].id : storesCheck.rows[0].id;
    }

    // 3. Create Normal Users
    console.log("Creating Normal Users...");
    const user1 = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id",
      ["Charlie Normal User (20 chars)", "charlie@example.com", passwordHash, "303 Cherry Ln", "USER"]
    );
    const user2 = await pool.query(
      "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id",
      ["Diana Normal User (20+ chars)", "diana@example.com", passwordHash, "404 Date Dr", "USER"]
    );

    // 4. Create Ratings
    console.log("Submitting Ratings...");
    await pool.query("DELETE FROM ratings");
    
    await pool.query("INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)", [user1.rows[0].id, store1Id, 5]);
    await pool.query("INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)", [user1.rows[0].id, store2Id, 4]);
    await pool.query("INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)", [user2.rows[0].id, store1Id, 3]);

    // Update Store average ratings
    await pool.query("UPDATE stores SET avg_rating = (SELECT AVG(rating) FROM ratings WHERE store_id = stores.id) WHERE id IN ($1, $2)", [store1Id, store2Id]);

    console.log("✅ Database seeded successfully!");
    console.log("\n--- TEST ACCOUNTS (Password: Test@123) ---");
    console.log("System Admin: admin@example.com");
    console.log("Store Owner: alice@example.com");
    console.log("Normal User: charlie@example.com");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seedData();
