
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';


function isDark(hex) {
    if (!hex || hex.length < 7) return false;
    const c = hex.substring(1);      
    const rgb = parseInt(c, 16);   
    const r = (rgb >> 16) & 0xff;  
    const g = (rgb >>  8) & 0xff;  
    const b = (rgb >>  0) & 0xff;  
    
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return luminance < 0.5;
}

export default function CategoryBadge({ label, color = '#eee', icon }) {
  const textColor = isDark(color) ? '#FFF' : '#111';

  return (
    <View style={[styles.badge, { backgroundColor: color }]}> 
      {icon ? (
        <MaterialCommunityIcons name={icon} size={14} color={textColor} style={{ marginRight: 6 }} />
      ) : null}
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10, 
    paddingVertical: 5,
    borderRadius: 16, 
    alignSelf: 'flex-start',
  },
  text: { 
    fontSize: 12,
    fontWeight: '600',
  },
});