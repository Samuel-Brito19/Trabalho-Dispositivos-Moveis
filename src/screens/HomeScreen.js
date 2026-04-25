import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  getAllProducts,
  getAllSales,
  seedInitialData,
} from '../database/database';
import { formatCurrency } from '../utils/format';

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    todayRevenue: 0,
    totalRevenue: 0,
    lowStock: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    await seedInitialData();
    const products = await getAllProducts();
    const sales = await getAllSales();

    const today = new Date().toDateString();
    const todaySales = sales.filter(
      (s) => new Date(s.date).toDateString() === today
    );

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const lowStock = products.filter((p) => p.stock < 10).length;

    setStats({
      totalProducts: products.length,
      totalSales: sales.length,
      todayRevenue,
      totalRevenue,
      lowStock,
    });
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Bem-vindo à</Text>
        <Text style={styles.appTitle}>🍔 Lanchonete App</Text>
        <Text style={styles.subtitle}>Controle de Vendas e Estoque</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
          <Ionicons name="cash" size={32} color="#fff" />
          <Text style={styles.statLabel}>Faturamento Hoje</Text>
          <Text style={styles.statValue}>
            {formatCurrency(stats.todayRevenue)}
          </Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#2196F3' }]}>
          <Ionicons name="trending-up" size={32} color="#fff" />
          <Text style={styles.statLabel}>Faturamento Total</Text>
          <Text style={styles.statValue}>
            {formatCurrency(stats.totalRevenue)}
          </Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FF9800' }]}>
          <Ionicons name="receipt" size={32} color="#fff" />
          <Text style={styles.statLabel}>Total de Vendas</Text>
          <Text style={styles.statValue}>{stats.totalSales}</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#9C27B0' }]}>
          <Ionicons name="cube" size={32} color="#fff" />
          <Text style={styles.statLabel}>Produtos</Text>
          <Text style={styles.statValue}>{stats.totalProducts}</Text>
        </View>
      </View>

      {stats.lowStock > 0 && (
        <View style={styles.alertCard}>
          <Ionicons name="warning" size={24} color="#FF5722" />
          <Text style={styles.alertText}>
            {stats.lowStock} produto(s) com estoque baixo (menos de 10 unidades)
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Ações Rápidas</Text>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('Vendas')}
      >
        <Ionicons name="cart" size={24} color="#fff" />
        <Text style={styles.actionButtonText}>Registrar Nova Venda</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
        onPress={() => navigation.navigate('Produtos')}
      >
        <Ionicons name="fast-food" size={24} color="#fff" />
        <Text style={styles.actionButtonText}>Gerenciar Produtos</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
        onPress={() => navigation.navigate('Relatórios')}
      >
        <Ionicons name="bar-chart" size={24} color="#fff" />
        <Text style={styles.actionButtonText}>Ver Relatórios</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FF6B35',
    padding: 20,
    paddingBottom: 30,
  },
  welcomeText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    marginTop: -20,
  },
  statCard: {
    width: '45%',
    margin: '2.5%',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 8,
    opacity: 0.95,
  },
  statValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  alertCard: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    margin: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF5722',
  },
  alertText: {
    flex: 1,
    marginLeft: 10,
    color: '#E65100',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    margin: 15,
    marginBottom: 10,
    color: '#333',
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B35',
    marginHorizontal: 15,
    marginVertical: 6,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
  },
});
