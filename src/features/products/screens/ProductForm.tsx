import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, Image, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Product } from '../types';
import { productsService } from '../../../services/products';
import { validateProductForCreate, validateId, ValidationErrors } from '../validators/productValidation';
import { ErrorView } from '../../../ui/ErrorView';

type Nav = { navigate: (screen: string, params?: Record<string, unknown>) => void };
type Props = { navigation: Nav; route: { params?: { id?: string } } };

export const ProductFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const editingId: string | undefined = route.params?.id;
  const isEdit = !!editingId;
  const [form, setForm] = useState<Product>({ id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const logoUrl = String(form.logo || '');
  const showLogoPreview = /^https?:\/\/.+/.test(logoUrl);

  useEffect(() => {
    if (isEdit && editingId) {
      productsService.get(editingId).then(p => setForm(p)).catch(e => setServerError((e as Error).message));
    }
  }, [editingId]);

  async function handleVerifyId(id: string) {
    const idErr = validateId(id);
    if (idErr) {
      setErrors(prev => ({ ...prev, id: idErr }));
      return;
    }
    try {
      const exists = await productsService.verifyId(id);
      if (exists) setErrors(prev => ({ ...prev, id: 'ID ya existe' }));
      else setErrors(prev => ({ ...prev, id: undefined }));
    } catch (e: unknown) {
      const err = e as Error & { message?: string };
      setServerError(err.message || 'Error al verificar ID');
    }
  }

  function onChange<K extends keyof Product>(key: K, value: Product[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    if (key === 'date_release' && form.date_revision) {
      const rev = String(form.date_revision);
      const rel = String(value);
      const expected = new Date(rel);
      expected.setFullYear(expected.getFullYear() + 1);
      if (rev !== expected.toISOString().slice(0,10)) {
        setErrors(prev => ({ ...prev, date_revision: 'Fecha revisión debe actualizarse al cambiar fecha liberación' }));
      } else {
        setErrors(prev => ({ ...prev, date_revision: undefined }));
      }
    }
  }

  async function handleSubmit() {
    setServerError(undefined);
    const v = validateProductForCreate(form);
    if (isEdit) delete v.id;
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    try {
      if (isEdit && editingId) {
        await productsService.update(editingId, form);
      } else {
        await productsService.create(form);
      }
      navigation.navigate('List');
    } catch (e: unknown) {
      const err = e as Error & { status?: number; data?: unknown };
      if (err.status === 400) {
        const body = err.data as unknown;
        if (body && typeof body === 'object' && 'message' in (body as Record<string, unknown>) && (body as Record<string, unknown>).message === 'Exists') {
          setErrors(prev => ({ ...prev, id: 'ID ya existe' }));
        } else if (body && typeof body === 'object' && 'errors' in (body as Record<string, unknown>)) {
          const errs = (body as Record<string, unknown>).errors as unknown;
          if (errs && typeof errs === 'object') {
            setErrors(prev => ({ ...prev, ...(errs as ValidationErrors) }));
          }
        } else {
          setServerError(err.message || 'Bad Request: revisar datos');
        }
      } else {
        setServerError(err.message || 'Error servidor');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm({ id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' });
    setErrors({});
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ErrorView message={serverError} />

        <View style={styles.fieldRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>ID</Text>
            <TextInput value={form.id} onChangeText={(t) => onChange('id', t)} editable={!isEdit} style={styles.input} onBlur={() => !isEdit && handleVerifyId(form.id)} placeholder="ej: prod-001" />
            {errors.id && <Text style={styles.err}>{errors.id}</Text>}
          </View>
          {showLogoPreview && (
            <Image source={{ uri: logoUrl }} style={styles.logoPreview} />
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Nombre</Text>
          <TextInput value={form.name} onChangeText={(t) => onChange('name', t)} style={styles.input} placeholder="Nombre del producto" />
          {errors.name && <Text style={styles.err}>{errors.name}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Descripción</Text>
          <TextInput value={form.description} onChangeText={(t) => onChange('description', t)} style={[styles.input, styles.multiline]} multiline placeholder="Descripción corta" />
          {errors.description && <Text style={styles.err}>{errors.description}</Text>}
        </View>

        <View style={styles.fieldRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Logo (URL)</Text>
            <TextInput value={form.logo} onChangeText={(t) => onChange('logo', t)} style={styles.input} placeholder="https://..." />
            {errors.logo && <Text style={styles.err}>{errors.logo}</Text>}
          </View>
        </View>

        <View style={styles.fieldRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.label}>Fecha liberación</Text>
            <TextInput value={form.date_release} onChangeText={(t) => onChange('date_release', t)} style={styles.input} placeholder="YYYY-MM-DD" />
            {errors.date_release && <Text style={styles.err}>{errors.date_release}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Fecha revisión</Text>
            <TextInput value={form.date_revision} onChangeText={(t) => onChange('date_revision', t)} style={styles.input} placeholder="YYYY-MM-DD" />
            {errors.date_revision && <Text style={styles.err}>{errors.date_revision}</Text>}
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={[styles.btn, submitting && styles.btnDisabled]} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.btnText}>{isEdit ? 'Guardar' : 'Enviar'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnAlt, submitting && styles.btnDisabled]} onPress={handleReset} disabled={submitting}>
            <Text style={styles.btnAltText}>Reiniciar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', paddingBottom: 40 },
  field: { marginBottom: 12 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  label: { fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#eee', padding: 10, borderRadius: 8, backgroundColor: '#fafafa' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  err: { color: '#a00', marginTop: 6 },
  logoPreview: { width: 72, height: 72, borderRadius: 8, marginLeft: 12, backgroundColor: '#f6f6f6' },
  actions: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' },
  btn: { flex: 1, backgroundColor: '#0066cc', padding: 12, borderRadius: 8, alignItems: 'center', marginRight: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  btnAlt: { padding: 12, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff', flex: 1 },
  btnAltText: { color: '#333', fontWeight: '600' },
  btnDisabled: { opacity: 0.6 }
});
