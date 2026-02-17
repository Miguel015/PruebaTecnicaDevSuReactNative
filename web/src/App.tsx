/* istanbul ignore file */
import React from 'react';
import './styles.css';
import { NavProvider, useNav } from './navigation';
import ListView from './views/ListView';
import DetailView from './views/DetailView';
import ProductForm from './views/ProductForm';

function Main() {
  const { view } = useNav();
  if (view.name === 'list') return <ListView />;
  if (view.name === 'create') return <ProductForm mode="create" />;
  if (view.name === 'detail') return <DetailView id={view.id} />;
  if (view.name === 'edit') return <ProductForm mode="edit" id={view.id} />;
  return <ListView />;
}

export default function App() {
  return (
    <NavProvider>
      <Main />
    </NavProvider>
  );
}

