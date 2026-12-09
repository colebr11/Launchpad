import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export async function compressPickedLogo(asset) {
  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > 256) {
    context.resize(asset.width >= asset.height ? { width: 256 } : { height: 256 });
  }
  const image = await context.renderAsync();
  const { base64 } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
  if (!base64) throw new Error('Could not prepare the logo. Choose another photo and try again.');
  return 'data:image/jpeg;base64,' + base64;
}
