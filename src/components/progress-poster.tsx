import { forwardRef } from 'react';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';

export interface ProgressPosterData {
  date: string;
  heightCm: number | null;
  weightKg: number | null;
  waistCm: number | null;
  hipCm: number | null;
  chestCm: number | null;
}

const ProgressPoster = forwardRef<Svg, { data: ProgressPosterData }>(function ProgressPoster({ data }, ref) {
  const measurements = [
    ['Pinggang', data.waistCm],
    ['Pinggul', data.hipCm],
    ['Dada', data.chestCm],
  ].filter((entry): entry is [string, number] => entry[1] != null);

  return (
    <Svg ref={ref} width="100%" height={450} viewBox="0 0 360 450" accessibilityLabel="Kartu progres tubuh">
      <Rect width="360" height="450" rx="28" fill="#102E2B" />
      <Circle cx="318" cy="44" r="66" fill="#1D5149" />
      <Circle cx="28" cy="427" r="92" fill="#173D38" />
      <SvgText x="28" y="55" fill="#B6D8C8" fontSize="13" fontWeight="700" letterSpacing="2">
        RAGAKU  ·  PROGRES
      </SvgText>
      <SvgText x="28" y="105" fill="#FFFFFF" fontSize="30" fontWeight="700">
        Catatan tubuh
      </SvgText>
      <SvgText x="28" y="132" fill="#B6D8C8" fontSize="14">
        {data.date}
      </SvgText>
      <Line x1="28" y1="158" x2="332" y2="158" stroke="#47766C" strokeWidth="1" />
      {[
        { label: 'TINGGI', value: data.heightCm == null ? '—' : `${data.heightCm.toLocaleString('id-ID')} cm` },
        { label: 'BERAT', value: data.weightKg == null ? '—' : `${data.weightKg.toLocaleString('id-ID')} kg` },
      ].map((item, index) => (
        <G key={item.label}>
          <SvgText key={`${item.label}-label`} x={28 + index * 158} y="195" fill="#B6D8C8" fontSize="11" fontWeight="700" letterSpacing="1.5">
            {item.label}
          </SvgText>
          <SvgText key={`${item.label}-value`} x={28 + index * 158} y="232" fill="#FFFFFF" fontSize="25" fontWeight="700">
            {item.value}
          </SvgText>
        </G>
      ))}
      <SvgText x="28" y="286" fill="#B6D8C8" fontSize="11" fontWeight="700" letterSpacing="1.5">
        LINGKAR TUBUH
      </SvgText>
      {measurements.length ? measurements.map(([label, value], index) => (
        <G key={label}>
          <SvgText x={28 + index * 104} y="310" fill="#B6D8C8" fontSize="11" fontWeight="600">
            {label}
          </SvgText>
          <SvgText x={28 + index * 104} y="334" fill="#FFFFFF" fontSize="14" fontWeight="700">
            {value.toLocaleString('id-ID')} cm
          </SvgText>
        </G>
      )) : (
        <SvgText x="28" y="322" fill="#FFFFFF" fontSize="14">Belum ada catatan lingkar</SvgText>
      )}
      <Line x1="28" y1="370" x2="332" y2="370" stroke="#47766C" strokeWidth="1" />
      <SvgText x="28" y="402" fill="#B6D8C8" fontSize="12">
        Catatan pribadi; hasil perkiraan foto bisa saja keliru.
      </SvgText>
    </Svg>
  );
});

export default ProgressPoster;
