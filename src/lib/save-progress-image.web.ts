import type Svg from 'react-native-svg';

export async function saveProgressImage(
  svg: Svg | null,
): Promise<'saved' | 'denied' | 'development-build-required' | 'failed'> {
  void svg;
  return 'failed';
}
