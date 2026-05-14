import {
  fetchAlumni,
  createAlum,
  updateAlum,
  deleteAlum,
} from "../alumni-directory";

describe("alumni directory helpers", () => {
  afterEach(() => {
    // @ts-ignore
    global.fetch = undefined;
    jest.restoreAllMocks();
  });

  it("fetchAlumni returns json when ok", async () => {
    const mockData = [{ id: "1", name: "Alice" }];
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(mockData) })
    );

    const res = await fetchAlumni("1");
    expect(res).toEqual(mockData);
  });

  it("fetchAlumni throws when not ok", async () => {
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(fetchAlumni("1")).rejects.toThrow("Failed to fetch alumni");
  });

  it("createAlum returns json when ok and throws when not ok", async () => {
    const newAlum = { id: "2", name: "Bob" };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(newAlum) })
    );
    const res = await createAlum({ club_id: "1", newAlum: newAlum as any });
    expect(res).toEqual(newAlum);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(
      createAlum({ club_id: "1", newAlum: newAlum as any })
    ).rejects.toThrow("Failed to create alum");
  });

  it("updateAlum returns json when ok and throws when not ok", async () => {
    const updated = { id: "1", name: "Alice" };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(updated) })
    );
    const res = await updateAlum({ club_id: "1", updatedAlum: updated as any });
    expect(res).toEqual(updated);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(
      updateAlum({ club_id: "1", updatedAlum: updated as any })
    ).rejects.toThrow("Failed to update alumni");
  });

  it("deleteAlum returns json when ok and throws when not ok", async () => {
    const resp = { success: true };
    // success
    // @ts-ignore
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(resp) })
    );
    const res = await deleteAlum({ club_id: "1", alum_id: "1" });
    expect(res).toEqual(resp);

    // failure
    // @ts-ignore
    global.fetch = jest.fn(() => Promise.resolve({ ok: false }));
    await expect(deleteAlum({ club_id: "1", alum_id: "1" })).rejects.toThrow(
      "Failed to delete alumni"
    );
  });
});
