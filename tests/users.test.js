const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

let testEmail;

describe("POST /users Integration Test", () => {

  afterEach(async () => {
    // Clean up test data
    if (testEmail) {
      await pool.query(
        "DELETE FROM users WHERE email = $1",
        [testEmail]
      );

      testEmail = undefined;
    }
  });

  afterAll(async () => {
    // Close database connection
    await pool.end();
  });

  test("Should create a user and store it in PostgreSQL", async () => {

    testEmail = `ali${Date.now()}@test.com`;

    // Send POST request
    const response = await request(app)
      .post("/users")
      .send({
        name: "Ali",
        email: testEmail,
        password: "123456"
      });

    // Check API response
    expect(response.status).toBe(201);

    expect(response.body.message)
      .toBe("User registered successfully");

    expect(response.body.user.name).toBe("Ali");

    expect(response.body.user.email).toBe(testEmail);

    // Verify actual database record
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [testEmail]
    );

    expect(result.rows.length).toBe(1);

    expect(result.rows[0].name).toBe("Ali");

    expect(result.rows[0].email).toBe(testEmail);

    expect(result.rows[0].password_hash)
      .not.toBe("123456");

  });

});