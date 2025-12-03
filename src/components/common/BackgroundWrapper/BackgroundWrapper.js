
import React from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import useTheme from '../../../hooks/useTheme';
import fundo from '../../../../assets/fundo.png';


let BACKGROUND_IMAGE = fundo;


export default function BackgroundWrapper({ children }) {
  const { theme, colors } = useTheme();


  const gradientColors =
    theme === 'dark'
      ? ['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.55)']
      : ['rgba(255,255,255,0.85)', 'rgba(255,255,255,0.55)'];

  if (BACKGROUND_IMAGE) {
    return (
      <ImageBackground
        source={BACKGROUND_IMAGE}
        style={styles.background}
        imageStyle={{ opacity: 1 }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={theme === 'dark' ? ['rgba(0,0,0,0.45)', 'rgba(0,0,0,0.55)'] : ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.35)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={[styles.contentContainer, { backgroundColor: 'transparent' }]}>{children}</View>
      </ImageBackground>
    );
  }



}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
});