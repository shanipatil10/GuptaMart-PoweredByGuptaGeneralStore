const db = require("../config/db");

const getAllProducts = async () => {
    const [rows] = await db.query("SELECT * FROM products");
    return rows;
};


 // SEARCH & FILTER PRODUCTS
const searchAndFilterProducts = async (filters) => {
    const {
        search,
        category_id,
        minPrice,
        maxPrice,
        inStock,
        sort
    } = filters;

    let query = `
        SELECT *
        FROM products
        WHERE is_active = 1
    `;

    const values = [];

    // Search by product name
    if (search) {
        query += ` AND name LIKE ?`;
        values.push(`%${search}%`);
    }

    // Filter by category
    if (category_id) {
        query += ` AND category_id = ?`;
        values.push(category_id);
    }

    // Minimum price
    if (minPrice !== undefined) {
        query += ` AND price >= ?`;
        values.push(minPrice);
    }

    // Maximum price
    if (maxPrice !== undefined) {
        query += ` AND price <= ?`;
        values.push(maxPrice);
    }

    // In-stock products
    if (inStock === "true") {
        query += ` AND stock > 0`;
    }

    // Sorting
    if (sort === "price_asc") {
        query += ` ORDER BY price ASC`;
    } else if (sort === "price_desc") {
        query += ` ORDER BY price DESC`;
    } else if (sort === "name_asc") {
        query += ` ORDER BY name ASC`;
    } else {
        query += ` ORDER BY id DESC`;
    }

    const [rows] = await db.query(query, values);

    return rows;
};


// GET LOW STOCK PRODUCTS
const getLowStockProducts = async () => {
    const [rows] = await db.query(`
        SELECT
            id,
            name,
            price,
            stock,
            unit,
            image_url
        FROM products
        WHERE stock <= 10
        AND is_active = 1
        ORDER BY stock ASC
    `);

    return rows;
};

// RESTOCK PRODUCT
const restockProduct = async (id, quantity) => {
    const [result] = await db.query(
        `UPDATE products
         SET stock = stock + ?
         WHERE id = ?`,
        [quantity, id]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return await getProductById(id);
};

const getProductById = async (id) => {
    const [rows] = await db.query(
        `SELECT * FROM products
         WHERE (id = ? OR slug = ?) AND is_active = 1
         LIMIT 1`,
        [id, id]
    );

    return rows[0];
};

const createProduct = async (productData) => {
    const {
        category_id,
        name,
        description,
        price,
        stock,
        unit,
        image_url
    } = productData;

    // Generate slug automatically from product name
    let finalSlug = String(name || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    // Prevent duplicate slugs
    let uniqueSlug = finalSlug;
    let counter = 2;

    while (true) {
        const [existing] = await db.query(
            "SELECT id FROM products WHERE slug = ? LIMIT 1",
            [uniqueSlug]
        );

        if (existing.length === 0) {
            break;
        }

        uniqueSlug = `${finalSlug}-${counter}`;
        counter++;
    }

    // Insert product
    const [result] = await db.query(
        `INSERT INTO products
        (category_id, name, slug, description, price, stock, unit, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            category_id,
            name,
            uniqueSlug,
            description || null,
            price,
            stock,
            unit,
            image_url || null
        ]
    );

    return await getProductById(result.insertId);
};



const updateProduct = async (id, productData) => {
    const {
        name,
        slug,
        description,
        price,
        stock,
        unit,
        category_id,
        image_url
    } = productData;

    // Generate slug automatically if frontend doesn't send it
    const finalSlug = String(slug || name || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const [result] = await db.query(
        `UPDATE products
         SET category_id = ?,
             name = ?,
             slug = ?,
             description = ?,
             price = ?,
             stock = ?,
             unit = ?,
             image_url = ?
         WHERE id = ?`,
        [
            category_id,
            name,
            finalSlug,
            description || null,
            price,
            stock,
            unit,
            image_url || null,
            id
        ]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return await getProductById(id);
};


const deleteProduct = async (id) => {
    const [result] = await db.query(
        "DELETE FROM products WHERE id = ?",
        [id]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return true;
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
    restockProduct,
    searchAndFilterProducts,
};