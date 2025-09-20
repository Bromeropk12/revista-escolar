declare module 'qrcode-terminal' {
  interface Options {
    small?: boolean
  }

  interface QRCodeTerminal {
    generate(text: string, options?: Options): void
  }

  const qrcode: QRCodeTerminal
  export = qrcode
}