import {
  fetchAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
} from "../accounts-database";

describe("accounts database helpers", () => {
  afterEach(() => {
    // @ts-ignore
    global.fetch = undefined;
    jest.restoreAllMocks();
  });

  it("fetchAccounts returns json when ok", async () => {
    const mockData = [{ id: "1", platform: "Instagram" }];
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(mockData) })
    );

    const res = await fetchAccounts("1");
    expect(res).toEqual(mockData);
  });

  it("fetchAccounts throws when not ok", async () => {
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(fetchAccounts("1")).rejects.toThrow(
      "Failed to fetch accounts"
    );
  });

  it("createAccount returns json when ok and throws when not ok", async () => {
    const newAcc = { id: "2", platform: "Gmail" };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(newAcc) })
    );
    const res = await createAccount({
      club_id: "1",
      newAccount: newAcc as any,
    });
    expect(res).toEqual(newAcc);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(
      createAccount({ club_id: "1", newAccount: newAcc as any })
    ).rejects.toThrow("Failed to create account");
  });

  it("updateAccount returns json when ok and throws when not ok", async () => {
    const updated = { id: "1", platform: "Instagram" };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(updated) })
    );
    const res = await updateAccount({
      club_id: "1",
      updatedAccount: updated as any,
    });
    expect(res).toEqual(updated);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(
      updateAccount({ club_id: "1", updatedAccount: updated as any })
    ).rejects.toThrow("Failed to update account");
  });

  it("deleteAccount returns json when ok and throws when not ok", async () => {
    const resp = { success: true };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(resp) })
    );
    const res = await deleteAccount({ club_id: "1", account_id: "1" });
    expect(res).toEqual(resp);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(
      deleteAccount({ club_id: "1", account_id: "1" })
    ).rejects.toThrow("Failed to delete account");
  });
});
