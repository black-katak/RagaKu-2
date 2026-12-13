import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import type Svg from 'react-native-svg';

function decodeBase64(value: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array(Math.floor((value.length * 3) / 4) - padding);
  let offset = 0;
  for (let i = 0; i < value.length; i += 4) {
    const a = alphabet.indexOf(value[i]);
    const b = alphabet.indexOf(value[i + 1]);
    const c = value[i + 2] === '=' ? 0 : alphabet.indexOf(value[i + 2]);
    const d = value[i + 3] === '=' ? 0 : alphabet.indexOf(value[i + 3]);
    const chunk = (a << 18) | (b << 12) | (c << 6) | d;
    if (offset < bytes.length) bytes[offset++] = (chunk >> 16) & 255;
    if (offset < bytes.length) bytes[offset++] = (chunk >> 8) & 255;
    if (offset < bytes.length) bytes[offset++] = chunk & 255;
  }
  return bytes;
}

export async function saveProgressImage(
  svg: Svg | null,
): Promise<'saved' | 'denied' | 'development-build-required' | 'failed'> {
  if (!svg) return 'failed';
  try {
    const permission = await requestPermissionsAsync(true, ['photo']);
    if (!permission.granted) return 'denied';
    const base64 = await new Promise<string>((resolve, reject) => {
      try {
        svg.toDataURL(resolve, { width: 1080, height: 1350 });
      } catch (error) {
        reject(error);
      }
    });
    const file = new File(Paths.cache, `ragaku-progres-${Date.now()}.png`);
    file.create();
    await file.write(decodeBase64(base64));
    await Asset.create(file.uri);
    return 'saved';
  } catch (error) {
    console.warn('Gambar progres gagal disimpan:', error);
    if (String(error).includes('Expo Go can no longer provide full access to the media library')) {
      return 'development-build-required';
    }
    return 'failed';
  }
}
