# Specification: Product categories

## Goal
Each product can belong to a category (Chairs, Tables, Sofas, Storage...).
The catalog can be filtered by category.

## Model
- New model `Category` (models/categories.js): `name` (String, required, unique, trim). With timestamps.
- `Product` adds `categoryId`: ObjectId with `ref: 'Category'`. It is optional
  (old products don't have it).

## API contract (source of truth)
| Method | Route | What it does | Success | Errors |
|---|---|---|---|---|
| GET | /api/categories | Lists the categories, by name | 200 | — |
| POST | /api/categories | Creates a category | 201 | 400 without name · 409 if it already exists |
| GET | /api/products | Lists products with the category populated (`{ _id, name }`) | 200 | — |
| GET | /api/products?categoryId=:id | Only the products of that category | 200 | 400 if the id is malformed |
| GET | /api/products/:id | Detail with the category populated | 200 | 400 · 404 |
| POST / PUT | /api/products(/:id) | Accept `categoryId` (an _id) | 201 / 200 | 400 if the category does not exist |

## Rules
- If the body of a product POST or PUT carries `categoryId`, verify that it exists BEFORE saving.
  If it does not: 400 `{ "error": "The category does not exist" }`.
- `populate('categoryId', 'name')`: the front only needs the name.
- Duplicates (MongoDB unique index, code 11000) → 409 from the central handler.

## Negative limits
- DO NOT put the categories as an array inside Product nor duplicate the category name in each product: it is a reference.
- DO NOT create a route `/api/products/category/:id`: the filter is with the query string `?categoryId=`.
- DO NOT break the endpoints that already exist nor their responses.

## Phases (one per request to the agent, reviewing between phases)
1. **Data:** models/categories.js + `categoryId` field on Product.
2. **Category routes:** routes/categories.js (GET, POST) + mount it in app.js + 409 in the handler.
3. **Products:** populate on the GETs, `?categoryId=` filter, category validation on POST and PUT.
4. **Seed:** create categories and assign them to the products in the array.

## How it is evaluated
`tests/contrato.test.js`. With the server up: `npm test`. It has to give 8 of 8.
