export function parseTrustProxy(value: string | undefined): string[] | false {
  const list = (value ?? "")
    .split(",")
    .map(entry => entry.trim())
    .filter(entry => entry && entry.toLowerCase() !== "false")

  if (list.length === 0) {
    return false
  } else if (list.some(entry => entry.toLowerCase() === "true")) {
    throw new Error("TRUST_PROXY must be an IP/CIDR list; true would trust every client-supplied hop")
  }

  return list
}
