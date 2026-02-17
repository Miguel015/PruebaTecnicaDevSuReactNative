import React, { useEffect, useState } from 'react';
import { View, Text, Button, Image, ActivityIndicator, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { productsService } from '../../../services/products';
import { Product } from '../types';
import { ErrorView } from '../../../ui/ErrorView';

type Nav = { navigate: (screen: string, params?: Record<string, unknown>) => void };
export const ProductDetailScreen: React.FC<{ route: { params: { id: string } }; navigation: Nav }> = ({ route, navigation }) => {
  const { id } = route.params;
  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError(undefined);
    try {
      const res = await productsService.get(id);
      setItem(res);
    } catch (e: unknown) {
      let msg = 'Error';
      if (e instanceof Error) msg = e.message;
      else if (typeof e === 'string') msg = e;
      else if (e && typeof e === 'object' && 'message' in (e as Record<string, unknown>)) msg = String((e as Record<string, unknown>).message);
      setError(msg || 'Error');
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [id]);

  async function handleDelete() {
    setConfirmOpen(false);
    try {
      await productsService.remove(id);
      navigation.navigate('List');
    } catch (e: unknown) {
      let msg = 'Error al eliminar';
      if (e instanceof Error) msg = e.message;
      else if (typeof e === 'string') msg = e;
      else if (e && typeof e === 'object' && 'message' in (e as Record<string, unknown>)) msg = String((e as Record<string, unknown>).message);
      setError(msg || 'Error al eliminar');
    }
  }

  return (
    <View style={styles.container}>
      <ErrorView message={error} />

      {loading && (
        <View style={styles.loading}><ActivityIndicator size="large" /></View>
      )}

      {!loading && !item && !error && (
        <View style={styles.empty}><Text>Producto no encontrado</Text></View>
      )}

      {item && (
        <View style={styles.card}>
          <View style={styles.rowTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.meta}>ID: {item.id}</Text>
              <Text style={styles.meta}>{item.description}</Text>
            </View>
            {item.logo ? <Image source={{ uri: item.logo }} style={styles.logo} /> : null}
          </View>

          <View style={styles.dates}>
            <Text style={styles.date}>Liberación: {item.date_release}</Text>
            <Text style={styles.date}>Revisión: {item.date_revision}</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('Edit', { id: item.id })}>
              <Text style={styles.btnText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnDanger]} onPress={() => setConfirmOpen(true)}>
              <Text style={styles.btnText}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal visible={confirmOpen} transparent animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={{ fontWeight: '700', marginBottom: 8 }}>Confirmar eliminación</Text>
            <Text>¿Seguro que deseas eliminar este producto?</Text>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Button title="Cancelar" onPress={() => setConfirmOpen(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button title="Eliminar" color="#a00" onPress={handleDelete} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  logo: { width: 120, height: 120, marginTop: 8 },
  modal: { position: 'absolute', left: 20, right: 20, top: '40%', backgroundColor: '#fff', padding: 12, borderRadius: 8, elevation: 6 }
});
