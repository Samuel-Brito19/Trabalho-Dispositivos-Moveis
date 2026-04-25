import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getAllProducts, saveSale } from '../database/database';
import { formatCurrency } from '../utils/format';

export default function SalesScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const loadProducts = async () => {
    const data = await getAllProducts();
    setProducts(data.filter((p) => p.stock > 0));
  };

  useFocusEffect(
    useCallback(() => {
      loadProducts();
      setCart([]);
    }, [])
  );

  const addToCart = (product) => {
    const existing = cart.find((item) => item.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        Alert.alert('Atenção', 'Quantidade excede o estoque disponível');
        return;
      }
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ]);
    }
  };

  const removeFromCart = (productId) => {
    const existing = cart.find((item) => item.productId === productId);
    if (existing && existing.quantity > 1) {
      setCart(
        cart.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      );
    } else {
      setCart(cart.filter((item) => item.productId !== productId));
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleFinalizeSale = async () => {
    if (cart.length === 0) {
      Alert.alert('Atenção', 'Adicione produtos ao carrinho');
      return;
    }

    Alert.alert(
      'Finalizar Venda',
      `Total: ${formatCurrency(total)}\nConfirma a venda?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            const sale = {
              items: cart,
              total,
              itemCount: totalItems,
            };
            const result = await saveSale(sale);
            if (result) {
              Alert.alert('Sucesso', 'Venda registrada com sucesso!');
              setCart([]);
              loadProducts();
            } else {
              Alert.alert('Erro', 'Não foi possível registrar a venda');
            }
          },
        },
      ]
    );
  };

  const renderProduct = ({ item }) => {
    const inCart = cart.find((i) => i.productId === item.id);
    return (
      <TouchableOpacity
        style={styles.productItem}
        onPress={() => addToCart(item)}
      >
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
          <Text style={styles.productStock}>Estoque: {item.stock}</Text>
        </View>
        {inCart && (
          <View style={styles.quantityBadge}>
            <Text style={styles.quantityBadgeText}>{inCart.quantity}</Text>
          </View>
        )}
        <Ionicons name="add-circle" size={28} color="#FF6B35" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Produtos Disponíveis</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('SalesHistory')}
        >
          <Ionicons name="time-outline" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productList}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum produto em estoque</Text>
          </View>
        }
      />

      {cart.length > 0 && (
        <View style={styles.cartContainer}>
          <Text style={styles.cartTitle}>Carrinho ({totalItems} itens)</Text>
          <ScrollView style={styles.cartItems}>
            {cart.map((item) => (
              <View key={item.productId} style={styles.cartItem}>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.cartItemName}>{item.name}</Text>
                  <Text style={styles.cartItemPrice}>
                    {item.quantity} x {formatCurrency(item.price)}
                  </Text>
                </View>
                <Text style={styles.cartItemTotal}>
                  {formatCurrency(item.price * item.quantity)}
                </Text>
                <TouchableOpacity
                  onPress={() => removeFromCart(item.productId)}
                  style={styles.removeButton}
                >
                  <Ionicons name="remove-circle" size={24} color="#F44336" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>
          <TouchableOpacity
            style={styles.finalizeButton}
            onPress={handleFinalizeSale}
          >
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={styles.finalizeButtonText}>Finalizar Venda</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  productList: {
    padding: 10,
  },
  productItem: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 4,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  productPrice: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 2,
    fontWeight: '600',
  },
  productStock: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  quantityBadge: {
    backgroundColor: '#FF6B35',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  quantityBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cartContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    maxHeight: 350,
  },
  cartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  cartItems: {
    maxHeight: 180,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    color: '#333',
  },
  cartItemPrice: {
    fontSize: 12,
    color: '#999',
  },
  cartItemTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginRight: 10,
  },
  removeButton: {
    padding: 4,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 2,
    borderTopColor: '#FF6B35',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  finalizeButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  finalizeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  empty: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    color: '#999',
    marginTop: 10,
    fontSize: 14,
  },
});
