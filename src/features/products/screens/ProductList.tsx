import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Button, TextInput, StyleSheet, RefreshControl } from 'react-native';
import { productsService } from '../../../services/products';
import { Product } from '../types';
import { ProductItem } from '../components/ProductItem';
import { ErrorView } from '../../../ui/ErrorView';

type Nav = { navigate: (screen: string, params?: Record<string, unknown>) => void };
export const ProductListScreen: React.FC<{ navigation: Nav }> = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [items, setItems] = useState<Product[]>([]);
  const [query, setQuery] = useState('');

  async function load() {
    setLoading(true);
    setError(undefined);
    try {
      const res = await productsService.list();
      setItems(res);
    } catch (e: unknown) {
      const msg = (e as Error).message || 'Error desconocido';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = items.filter(i => i.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Productos</Text>
        <Button title="Agregar" onPress={() => navigation.navigate('Create')} />
      </View>

      <View style={styles.topInfo}>
        <Text style={styles.count}>Total: {items.length}</Text>
        <Button title="Actualizar" onPress={load} />
      </View>

      <TextInput placeholder="Buscar por nombre" value={query} onChangeText={setQuery} style={styles.search} />

      <ErrorView message={error} />

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" />
        </View>
      )}

      {!loading && !error && filtered.length === 0 && (
        <View style={styles.empty}><Text>No hay productos</Text></View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={({ item }) => <ProductItem item={item} onPress={(id) => navigation.navigate('Detail', { id })} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  topInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  count: { marginVertical: 8, color: '#333' },
  search: { padding: 8, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 8, backgroundColor: '#fafafa' },
  loadingOverlay: { position: 'absolute', left: 0, right: 0, top: 80, alignItems: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }
});
