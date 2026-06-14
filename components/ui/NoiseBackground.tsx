
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
// If skia is not available, we can use react-native-svg or a simple looped image. 
// However, skia is not in package.json. Let's check package.json again.
// Ah, package.json has "react-native-svg".

// Let's use react-native-svg instead.
import { COLORS } from '@/constants/AureaTheme';
import Svg, { Defs, FeTurbulence, Filter as SvgFilter, Rect as SvgRect } from 'react-native-svg';

interface NoiseBackgroundProps {
    children?: React.ReactNode;
    style?: ViewStyle;
}

export const NoiseBackground: React.FC<NoiseBackgroundProps> = ({ children, style }) => {
    return (
        <View style={[styles.container, style]}>
            <View style={StyleSheet.absoluteFill}>
                <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
                    <Defs>
                        <SvgFilter id="noiseFilter">
                            <FeTurbulence
                                type="fractalNoise"
                                baseFrequency="0.80"
                                numOctaves="3"
                                stitchTiles="stitch"
                            />
                        </SvgFilter>
                    </Defs>
                    <SvgRect
                        x="0"
                        y="0"
                        width="100%"
                        height="100%"
                        filter="url(#noiseFilter)"
                        fill="transparent"
                        opacity={0.05}
                    />
                </Svg>
            </View>
            <View style={[styles.content]}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.Bone,
    },
    content: {
        flex: 1,
        zIndex: 1,
    }
});
