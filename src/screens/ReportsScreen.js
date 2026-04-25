import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getAllProducts, getAllSales } from '../database/database';
import { formatCurrency } from '../utils/format';

export default function ReportsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [report, setReport] = useState({
    totalRevenue: 0,
    totalSales: 0,
    averageTicket: 0,
    topProducts: [],
    categoryRevenue: {},
    lowStockProducts: [],
    totalStockValue: 0,
  });

  const generateReport = async () => {
    const products = await getAllProducts();
    const sales = await getAllSales();

    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const totalSales = sales.length;
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

    // Produtos mais vendidos
    const productSales = {};
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            name: item.name,
            quantity: 0,
            revenue: 0,
          };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Faturamento por categoria
    const categoryRevenue = {};
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        const category = product?.category || 'Outros';
        if (!categoryRevenue[category]) categoryRevenue[category] = 0;
        categoryRevenue[category] += item.price * item.quantity;
      });
    });

    // Produtos com estoque baixo
    const lowStockProducts = products
      .filter((p) => p.stock < 10)
      .sort((a, b) => a.stock - b.stock);

    // Valor total em estoque
    const totalStockValue = products.reduce(
      (sum, p) => sum + p.price * p.stock,
      0
    );

    setReport({
      totalRevenue,
      totalSales,
      averageTicket,
      topProducts,
      categoryRevenue,
      lowStockProducts,
      totalStockValue,
    });
  };

  useFocusEffect(
    useCallback(() => {
      generateReport();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await generateReport();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Text style={styles.sectionTitle}>Resumo Financeiro</Text>

      <View style={styles.cardRow}>
        <View style={[styles.card, { backgroundColor: '#4CAF50' }]}>
          <Ionicons name="cash" size={28} color="#fff" />
          <Text style={styles.cardLabel}>Faturamento Total</Text>
          <Text style={styles.cardValue}>
            {formatCurrency(report.totalRevenue)}
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#2196F3' }]}>
          <Ionicons name="receipt" size={28} color="#fff" />
          <Text style={styles.cardLabel}>Vendas Realizadas</Text>
          <Text style={styles.cardValue}>{report.totalSales}</Text>
        </View>
      </View>

      <View style={styles.cardRow}>
        <View style={[styles.card, { backgroundColor: '#9C27B0' }]}>
          <Ionicons name="analytics" size={28} color="#fff" />
          <Text style={styles.cardLabel}>Ticket Médio</Text>
          <Text style={styles.cardValue}>
            {formatCurrency(report.averageTicket)}
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: '#FF9800' }]}>
          <Ionicons name="cube" size={28} color="#fff" />
          <Text style={styles.cardLabel}>Valor em Estoque</Text>
          <Text style={styles.cardValue}>
            {formatCurrency(report.totalStockValue)}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>🏆 Produtos Mais Vendidos</Text>
      <View style={styles.section}>
        {report.topProducts.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma venda registrada ainda</Text>
        ) : (
          report.topProducts.map((product, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{product.name}</Text>
                <Text style={styles.itemSubtext}>
                  {product.quantity} unidades vendidas
                </Text>
              </View>
              <Text style={styles.itemValue}>
                {formatCurrency(product.revenue)}
              </Text>
            </View>
          ))
        )}
      </View>

      <Text style={styles.sectionTitle}>📊 Faturamento por Categoria</Text>
      <View style={styles.section}>
        {Object.keys(report.categoryRevenue).length === 0 ? (
          <Text style={styles.emptyText}>Sem dados de categorias</Text>
        ) : (
          Object.entries(report.categoryRevenue)
            .sort((a, b) => b[1] - a[1])
            .map(([category, revenue], index) => (
              <View key={index} style={styles.listItem}>
                <Ionicons name="pricetag" size={22} color="#FF6B35" />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{category}</Text>
                </View>
                <Text style={styles.itemValue}>{formatCurrency(revenue)}</Text>
              </View>
            ))
        )}
      </View>

      {report.lowStockProducts.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>⚠️ Estoque Baixo</Text>
          <View style={styles.section}>
            {report.lowStockProducts.map((product, index) => (
              <View key={index} style={styles.listItem}>
                <Ionicons name="warning" size={22} color="#FF5722" />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{product.name}</Text>
                  <Text style={styles.itemSubtext}>{product.category}</Text>
                </View>
                <Text style={[styles.itemValue, { color: '#FF5722' }]}>
                  {product.stock} un.
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    margin: 15,
    marginBottom: 8,
    color: '#333',
  },
  cardRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  card: {
    flex: 1,
    margin: 5,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  cardLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 6,
    opacity: 0.95,
  },
  cardValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    borderRadius: 10,
    elevation: 1,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  itemSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  itemValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
});
