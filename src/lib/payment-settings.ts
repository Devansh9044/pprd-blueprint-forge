export function receivingUpiId(value: string | undefined): string {
  const id = value?.trim() ?? "";
  if (!/^[A-Za-z0-9_.-]{2,255}@[a-zA-Z][A-Za-z0-9_.-]{1,64}$/.test(id) || id === "mba.demo@upi") {
    throw new Error("Payments are not available yet. The owner needs to set a receiving UPI ID.");
  }
  return id;
}