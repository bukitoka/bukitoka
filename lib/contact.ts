// Reversed and base64 encoded so that address and number harvesters, which match
// text in pages and scripts, find nothing. This is not secrecy: a browser that
// runs the page can read both.
const hidden = {
  email: "bW9jLmxpYW1nQDIxNTFheWFqLmFtdXN1aw==",
  whatsapp: "MDExNDc0MDY3NzgyNg==",
}

export function reveal(key: keyof typeof hidden) {
  return atob(hidden[key]).split("").reverse().join("")
}
