import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FinanceProvider } from './src/contexts/FinanceContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import BackgroundWrapper from './src/components/common/BackgroundWrapper/BackgroundWrapper';
import Home from './src/pages/Home';
import History from './src/pages/History';
import Goals from './src/pages/Goals';
import Reports from './src/pages/Reports';
import Settings from './src/pages/Settings';
import useTheme from './src/hooks/useTheme';

const Tab = createBottomTabNavigator();

function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          
          backgroundColor: colors.cardBg, 
          borderTopColor: colors.border,
          borderBottomWidth: 10,
          borderTopWidth: 1,
          paddingBottom: 30, 
          height: 100, 
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={Home}
        options={{
          tabBarLabel: 'Início',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={History}
        options={{
          tabBarLabel: 'Histórico',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="history" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="GoalsTab"
        component={Goals}
        options={{
          tabBarLabel: 'Metas',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="target" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ReportsTab"
        component={Reports}
        options={{
          tabBarLabel: 'Relatórios',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-bar" size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={Settings}
        options={{
          tabBarLabel: 'Config',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog-outline" size={size ?? 24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <FinanceProvider>
            <BackgroundWrapper>
             <NavigationContainer theme={{ colors: { background: 'transparent' } }}>
                <TabNavigator />
              </NavigationContainer>
            </BackgroundWrapper>
            <StatusBar hidden={true} />
          </FinanceProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}