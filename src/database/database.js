import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCTS_KEY = '@lanchonete:products';
const SALES_KEY = '@lanchonete:sales';

// ====================== PRODUTOS ======================

export const getAllProducts = async () => {
  try {
    const data = await AsyncStorage.getItem(PRODUCTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return [];
  }
};

export const saveProduct = async (product) => {
  try {
    const products = await getAllProducts();
    if (product.id) {
      // Atualização
      const index = products.findIndex((p) => p.id === product.id);
      if (index !== -1) {
        products[index] = { ...products[index], ...product };
      }
    } else {
      // Novo produto
      const newProduct = {
        ...product,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      products.push(newProduct);
    }
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return true;
  } catch (error) {
    console.error('Erro ao salvar produto:', error);
    return false;
  }
};

export const deleteProduct = async (id) => {
  try {
    const products = await getAllProducts();
    const filtered = products.filter((p) => p.id !== id);
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    return false;
  }
};

export const updateProductStock = async (id, quantityChange) => {
  try {
    const products = await getAllProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index !== -1) {
      products[index].stock = Math.max(0, products[index].stock + quantityChange);
      await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erro ao atualizar estoque:', error);
    return false;
  }
};

// ====================== VENDAS ======================

export const getAllSales = async () => {
  try {
    const data = await AsyncStorage.getItem(SALES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erro ao buscar vendas:', error);
    return [];
  }
};

export const saveSale = async (sale) => {
  try {
    const sales = await getAllSales();
    const newSale = {
      ...sale,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };
    sales.push(newSale);
    await AsyncStorage.setItem(SALES_KEY, JSON.stringify(sales));

    // Reduz estoque dos produtos vendidos
    for (const item of sale.items) {
      await updateProductStock(item.productId, -item.quantity);
    }

    return newSale;
  } catch (error) {
    console.error('Erro ao salvar venda:', error);
    return null;
  }
};

export const deleteSale = async (id) => {
  try {
    const sales = await getAllSales();
    const filtered = sales.filter((s) => s.id !== id);
    await AsyncStorage.setItem(SALES_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Erro ao deletar venda:', error);
    return false;
  }
};

// ====================== UTILITÁRIOS ======================

export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([PRODUCTS_KEY, SALES_KEY]);
    return true;
  } catch (error) {
    console.error('Erro ao limpar dados:', error);
    return false;
  }
};

export const seedInitialData = async () => {
  try {
    const products = await getAllProducts();
    if (products.length === 0) {
      const initialProducts = [
        { name: 'X-Burger', price: 15.0, stock: 30, category: 'Lanches' },
        { name: 'X-Salada', price: 17.0, stock: 25, category: 'Lanches' },
        { name: 'X-Bacon', price: 19.0, stock: 20, category: 'Lanches' },
        { name: 'Refrigerante Lata', price: 6.0, stock: 50, category: 'Bebidas' },
        { name: 'Suco Natural', price: 8.0, stock: 15, category: 'Bebidas' },
        { name: 'Água Mineral', price: 4.0, stock: 40, category: 'Bebidas' },
        { name: 'Batata Frita', price: 12.0, stock: 25, category: 'Acompanhamentos' },
      ];
      for (const product of initialProducts) {
        await saveProduct(product);
      }
    }
    return true;
  } catch (error) {
    console.error('Erro ao criar dados iniciais:', error);
    return false;
  }
};
