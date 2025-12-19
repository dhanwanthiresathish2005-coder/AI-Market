declare module "browser-image-compression" {
  interface Options {
    maxSizeMB?: number;
    maxWidthOrHeight?: number;
    useWebWorker?: boolean;
    onProgress?: (progress: number) => void;
    fileType?: string;
  }

  function imageCompression(file: File, options?: Options): Promise<File>;

  export default imageCompression;
}
