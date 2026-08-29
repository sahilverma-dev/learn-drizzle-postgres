import { describe, expect, it } from "vitest";
import { createUser, getUsers, getUserById, updateUser, deleteUser } from "../src/01-basic-drizzle";

describe("01 Basic Drizzle CRUD Operations", () => {
  let createdUserId: number;
  const testEmail = `test_${Date.now()}@example.com`;

  it("should create / insert a new user", async () => {
    const newUser = await createUser({
      firstName: "Test",
      lastName: "User",
      email: testEmail,
    });

    expect(newUser).toBeDefined();
    expect(newUser.id).toBeDefined();
    expect(newUser.firstName).toBe("Test");
    expect(newUser.lastName).toBe("User");
    expect(newUser.email).toBe(testEmail);

    createdUserId = newUser.id;
  });

  it("should select / query all users", async () => {
    const users = await getUsers();
    expect(Array.isArray(users)).toBe(true);

    const foundUser = users.find((u) => u.id === createdUserId);
    expect(foundUser).toBeDefined();
    expect(foundUser?.firstName).toBe("Test");
  });

  it("should select a specific user by id", async () => {
    const user = await getUserById(createdUserId);
    expect(user).not.toBeNull();
    expect(user?.id).toBe(createdUserId);
    expect(user?.email).toBe(testEmail);
  });

  it("should update user information", async () => {
    const updated = await updateUser(createdUserId, {
      firstName: "UpdatedName",
    });

    expect(updated).not.toBeNull();
    expect(updated?.id).toBe(createdUserId);
    expect(updated?.firstName).toBe("UpdatedName");
  });

  it("should delete existing user successfully", async () => {
    const deletedUser = await deleteUser(createdUserId);
    expect(deletedUser).toBeDefined();
    expect(deletedUser.id).toBe(createdUserId);

    const checkUser = await getUserById(createdUserId);
    expect(checkUser).toBeNull();
  });

  it("should throw error when attempting to delete non-existent user", async () => {
    const nonExistentId = 99999999;
    await expect(deleteUser(nonExistentId)).rejects.toThrow("User doesn't exists");
  });
});
