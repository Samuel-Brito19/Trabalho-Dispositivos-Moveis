import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getAllSales, deleteSale } from '../database/database';
import { formatCurrency, formatDate } from '../utils/format';

export default function SalesHistoryScreen() {
  const [sales, setSales] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const loadSales = async () => {
    const data = await getAllSales();
    // Ordena por data (mais recente primeiro)
    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    setSales(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadSales();
    }, [])
  );

  const handleDelete = (sale) => {
    Alert.alert(
      'Excluir venda',
      'Deseja realmente excluir essa venda? O estoque NÃO será restaurado.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await deleteSale(sale.id);
            loadSales();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const isExpanded = expandedId === item.id;
    return (
      <TouchableOpacity
        style={styles.saleCard}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
      >
        <View style={styles.saleHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.saleDate}>{formatDate(item.date)}</Text>
            <Text style={styles.saleItems}>
              {item.itemCount} {item.itemCount === 1 ? 'item' : 'itens'}
            </Text>
          </View>
          <Text style={styles.saleTotal}>{formatCurrency(item.total)}</Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={22}
            color="#666"
            style={{ marginLeft: 6 }}
          />
        </View>

        {isExpanded && (
          <View style={styles.saleDetails}>
            <Text style={styles.detailsTitle}>Itens da venda:</Text>
            {item.items.map((product, index) => (
              <View key={index} style={styles.saleItemRow}>
                <Text style={styles.saleItemName}>
                  {product.quantity}x {product.name}
                </Text>
                <Text style={styles.saleItemPrice}>
                  {formatCurrency(product.price * product.quantity)}
                </Text>
              </View>
            ))}
            <TouchableOpacity
              style={styles.deleteSaleButton}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color="#F44336" />
              <Text style={styles.deleteSaleText}>Excluir venda</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {sales.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="receipt-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Nenhuma venda registrada</Text>
        </View>
      ) : (
        <FlatList
          data={sales}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  list: {
    padding: 10,
  },
  saleCard: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    elevation: 2,
  },
  saleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saleDate: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  saleItems: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  saleTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  saleDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  detailsTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  saleItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  saleItemName: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  saleItemPrice: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  deleteSaleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#F44336',
    borderRadius: 6,
  },
  deleteSaleText: {
    color: '#F44336',
    marginLeft: 6,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
    marginTop: 10,
    fontSize: 16,
  },
});
