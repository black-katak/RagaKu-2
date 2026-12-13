import { forwardRef } from 'react';
import Svg, { Circle, Image as SvgImage, Line, Rect, Text as SvgText } from 'react-native-svg';

import type { ProgressPosterData } from './progress-poster';

const ProgressPhotoPoster = forwardRef<Svg, { data: ProgressPosterData; photoUri: string; onImageLoaded: () => void }>(
  function ProgressPhotoPoster({ data, photoUri, onImageLoaded }, ref) {
    const measures = [
      ['PINGGANG', data.waistCm],
      ['PINGGUL', data.hipCm],
      ['DADA', data.chestCm],
    ].filter((entry): entry is [string, number] => entry[1] != null);

    return (
      <Svg ref={ref} width="100%" height={450} viewBox="0 0 360 450" accessibilityLabel="Foto progres dengan data tubuh">
        <SvgImage
          href={{ uri: photoUri }}
          x="0"
          y="0"
          width="360"
          height="450"
          preserveAspectRatio="xMidYMid slice"
          onLoad={onImageLoaded}
        />
        <Rect width="360" height="450" fill="#071A18" opacity="0.2" />
        <Circle cx="36" cy="38" r="4" fill="#A8E5C1" />
        <SvgText x="49" y="43" fill="#FFFFFF" fontSize="13" fontWeight="700" letterSpacing="1.4">
          RAGAKU  ·  PROGRES
        </SvgText>
        <Rect x="16" y="254" width="328" height="180" rx="22" fill="#102E2B" opacity="0.94" />
        <SvgText x="32" y="282" fill="#B6D8C8" fontSize="11" fontWeight="700" letterSpacing="1.2">
          {data.date}
        </SvgText>
        <SvgText x="32" y="322" fill="#FFFFFF" fontSize="27" fontWeight="700">
          {data.heightCm == null ? '—' : `${data.heightCm.toLocaleString('id-ID')} cm`}
        </SvgText>
        <SvgText x="32" y="342" fill="#B6D8C8" fontSize="10" fontWeight="700" letterSpacing="1.1">
          TINGGI BADAN
        </SvgText>
        <SvgText x="190" y="322" fill="#FFFFFF" fontSize="27" fontWeight="700">
          {data.weightKg == null ? '—' : `${data.weightKg.toLocaleString('id-ID')} kg`}
        </SvgText>
        <SvgText x="190" y="342" fill="#B6D8C8" fontSize="10" fontWeight="700" letterSpacing="1.1">
          BERAT BADAN
        </SvgText>
        <Line x1="32" y1="358" x2="328" y2="358" stroke="#47766C" strokeWidth="1" />
        {measures.length ? measures.map(([label, value], index) => (
          <SvgText key={label} x={32 + index * 98} y="386" fill="#FFFFFF" fontSize="11" fontWeight="600">
            {label}  {value.toLocaleString('id-ID')} cm
          </SvgText>
        )) : (
          <SvgText x="32" y="386" fill="#FFFFFF" fontSize="11">Data lingkar belum tersedia</SvgText>
        )}
        <SvgText x="32" y="412" fill="#B6D8C8" fontSize="9">
          Estimasi foto • periksa hasil sebelum membagikan
        </SvgText>
      </Svg>
    );
  },
);

export default ProgressPhotoPoster;
