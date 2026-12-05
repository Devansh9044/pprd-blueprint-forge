import { describe, it, expect } from "vitest";
import { receivingUpiId } from "./payment-settings";
import { allowedImagePaths } from "./product-images";

describe("real payment setup", () => {
  it("refuses unset payees instead of creating demo payments", () => {
    expect(() => receivingUpiId(undefined)).toThrow();
    expect(() => receivingUpiId("")).toThrow();
  });
  it("refuses the demo payee even when its format is valid", () => {
    expect(() => receivingUpiId("mba.demo@upi")).toThrow();
  });
  it("accepts a configured receiving address", () => {
    expect(receivingUpiId(" merchant@bank ")).toBe("merchant@bank");
    expect(() => receivingUpiId("invalid")).toThrow();
  });
});

describe("private product photo access", () => {
  const catalog = [
    { image_url: "storage:enabled.jpg", enabled: true },
    { image_url: "storage:disabled.jpg", enabled: false },
  ];
  it("members can read only enabled product photos", () => {
    expect(allowedImagePaths(["enabled.jpg", "disabled.jpg"], catalog, false)).toEqual(["enabled.jpg"]);
  });
  it("admins retain access to disabled catalog photos", () => {
    expect(allowedImagePaths(["disabled.jpg"], catalog, true)).toEqual(["disabled.jpg"]);
  });
  it("unlinked uploads are not served to members or admins", () => {
    expect(allowedImagePaths(["unlinked.jpg"], catalog, false)).toEqual([]);
    expect(allowedImagePaths(["unlinked.jpg"], catalog, true)).toEqual([]);
  });
});