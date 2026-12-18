import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../hooks/useTheme';
export function Illustration({ name, size = 96 }) {
    const { colors } = useTheme();
    const primary = colors.primary;
    const accent = colors.accent;
    const soft = colors.primarySoft;
    return (<Svg width={size} height={size} viewBox="0 0 96 96">
      <Defs>
        <LinearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={primary} stopOpacity="0.95"/>
          <Stop offset="1" stopColor={accent} stopOpacity="0.85"/>
        </LinearGradient>
      </Defs>
      <Circle cx={48} cy={48} r={44} fill={soft}/>
      {name === 'welcome' && (<>
          <Path d="M22 48L48 24l26 24v22H22V48z" fill="url(#brandGrad)"/>
          <Rect x={41} y={52} width={14} height={18} rx={3} fill={colors.surface}/>
        </>)}
      {name === 'empty-properties' && (<>
          <Rect x={26} y={26} width={44} height={46} rx={8} fill="url(#brandGrad)"/>
          <Rect x={34} y={36} width={10} height={10} rx={2} fill={colors.surface}/>
          <Rect x={52} y={36} width={10} height={10} rx={2} fill={colors.surface}/>
        </>)}
      {name === 'empty-tenants' && (<>
          <Circle cx={48} cy={36} r={12} fill="url(#brandGrad)"/>
          <Path d="M26 70c0-11 10-18 22-18s22 7 22 18" fill="url(#brandGrad)"/>
        </>)}
      {name === 'empty-payments' && (<>
          <Rect x={22} y={32} width={52} height={34} rx={8} fill="url(#brandGrad)"/>
          <Circle cx={60} cy={49} r={6} fill={accent}/>
        </>)}
      {name === 'empty-maintenance' && (<Path d="M34 62l28-28M30 34l10 10M56 56l10 10" stroke={primary} strokeWidth={6} strokeLinecap="round"/>)}
      {name === 'empty-notifications' && (<>
          <Path d="M32 54c0-10 7-18 16-18s16 8 16 18l4 6H28l4-6z" fill="url(#brandGrad)"/>
          <Circle cx={48} cy={66} r={4} fill={accent}/>
        </>)}
      {name === 'success' && (<>
          <Circle cx={48} cy={48} r={26} fill={colors.success}/>
          <Path d="M36 49l8 8 16-16" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"/>
        </>)}
      {name === 'error' && (<>
          <Circle cx={48} cy={48} r={26} fill={colors.danger}/>
          <Path d="M38 38l20 20M58 38L38 58" stroke="#fff" strokeWidth={4.5} strokeLinecap="round"/>
        </>)}
    </Svg>);
}
