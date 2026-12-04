// Type the browser-only Mammoth bundle used to extract DOCX text on the device.
declare module "mammoth/mammoth.browser.js" {
  type RawTextResult = {
    value: string;
    messages: Array<{ type: string; message: string }>;
  };

  const mammoth: {
    extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<RawTextResult>;
  };

  export default mammoth;
}